import { SLOT_MS, type CheckRun, type DeviceReport } from "./status.ts";

const DAY_MS = 86_400_000;
const KEEP_SECONDS = 8 * 86_400;
const DEVICES_KEY = "status:devices";

const dayKey = (at: number) => `status:checks:${new Date(at).toISOString().slice(0, 10)}`;

export interface StatusStore {
  saveRun(run: CheckRun): Promise<void>;
  saveDevice(id: string, report: DeviceReport): Promise<void>;
  load(now: number): Promise<{ runs: CheckRun[]; devices: Record<string, DeviceReport> }>;
}

type Command = (string | number)[];

/**
 * Keeps results in Redis over Upstash's REST API.
 *
 * Retsu delivers a check at least once, so the same check may be reported twice.
 * Each run is stored under its five-minute slot: a repeat replaces the first
 * report instead of counting as another check.
 */
export function redisStore(url: string, token: string, fetcher: typeof fetch = fetch): StatusStore {
  async function pipeline(commands: Command[]): Promise<unknown[]> {
    const res = await fetcher(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`status store: HTTP ${res.status}`);
    const replies = (await res.json()) as { result?: unknown; error?: string }[];
    return replies.map((r) => {
      if (r.error) throw new Error(`status store: ${r.error}`);
      return r.result;
    });
  }

  return {
    async saveRun({ at, results }) {
      const key = dayKey(at);
      await pipeline([
        ["HSET", key, Math.floor(at / SLOT_MS), JSON.stringify({ at, results })],
        ["EXPIRE", key, KEEP_SECONDS],
      ]);
    },

    async saveDevice(id, { at, uptimeSeconds, battery }) {
      await pipeline([["HSET", DEVICES_KEY, id, JSON.stringify({ at, uptimeSeconds, battery })]]);
    },

    async load(now) {
      const [yesterday, today, devices] = await pipeline([
        ["HVALS", dayKey(now - DAY_MS)],
        ["HVALS", dayKey(now)],
        ["HGETALL", DEVICES_KEY],
      ]);
      const runs = [...(yesterday as string[]), ...(today as string[])].map(
        (v) => JSON.parse(v) as CheckRun
      );
      const flat = devices as string[];
      const byId: Record<string, DeviceReport> = {};
      for (let i = 0; i + 1 < flat.length; i += 2) {
        byId[flat[i]] = JSON.parse(flat[i + 1]) as DeviceReport;
      }
      return { runs, devices: byId };
    },
  };
}
