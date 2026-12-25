import { verify } from "./signature.ts";
import { SLOT_MS, buildStatus, parseReport } from "./status.ts";
import type { StatusStore } from "./store.ts";

const MAX_BODY = 8 * 1024;

export type StatusDeps = {
  store: StatusStore | null;
  /** Secret by sender. The sender's id is also its device id. */
  keys: Record<string, string>;
  services: readonly { name: string; url: string }[];
  devices: readonly { id: string; name: string }[];
  now?: () => number;
};

const reply = (status: number, body: object, headers?: HeadersInit) =>
  Response.json(body, { status, headers });

export async function handleReport(req: Request, deps: StatusDeps): Promise<Response> {
  if (!deps.store) return reply(503, { error: "status store not configured" });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) {
    return reply(413, { error: "too large" });
  }
  const body = await req.text();
  if (body.length > MAX_BODY) return reply(413, { error: "too large" });

  const sender = req.headers.get("x-status-key") ?? "";
  const secret = Object.hasOwn(deps.keys, sender) ? deps.keys[sender] : "";
  if (!secret || !verify(secret, body, req.headers.get("x-status-signature") ?? "")) {
    return reply(401, { error: "bad signature" });
  }

  const report = parseReport(body, deps.services);
  if (!report) return reply(400, { error: "bad report" });

  // The time is inside the signed body, so an old report cannot be sent again
  // later as if it were new.
  const now = (deps.now ?? Date.now)();
  if (Math.abs(now - report.at) > SLOT_MS) {
    return reply(409, { error: "report is not from the last five minutes; check the sender's clock" });
  }

  try {
    if (report.type === "checks") await deps.store.saveRun(report);
    else await deps.store.saveDevice(sender, report);
  } catch (err) {
    console.error(err);
    return reply(502, { error: "could not save the report" });
  }
  return reply(200, { ok: true });
}

export async function handleStatus(deps: StatusDeps): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  let stored = null;
  try {
    stored = deps.store ? await deps.store.load(now) : null;
  } catch (err) {
    console.error(err);
  }
  return reply(200, buildStatus(now, deps.services, deps.devices, stored), {
    // Shared by everyone who opens the page, so visits do not become store reads.
    "Cache-Control": "public, max-age=0, s-maxage=30",
  });
}
