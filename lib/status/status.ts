export const SLOT_MS = 5 * 60_000;
const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;

// Two missed reports and a little slack. Past this, nothing is claimed.
export const STALE_MS = 12 * 60_000;

/** One run of the service checks. A service that was down has null for its time. */
export type CheckRun = { at: number; results: Record<string, number | null> };

export type DeviceReport = {
  at: number;
  uptimeSeconds: number;
  battery: { percent: number; charging: boolean } | null;
};

export type Report =
  | ({ type: "checks" } & CheckRun)
  | ({ type: "device" } & DeviceReport);

export type Hour = "up" | "down" | "none";

export type ServiceView = {
  name: string;
  url: string;
  /** "unknown" means nobody has checked lately, which is not the same as down. */
  state: "up" | "down" | "unknown";
  latency: number | null;
  checkedAt: number | null;
  /** The last 24 hours, oldest first. "none" is an hour without a check. */
  hours: Hour[];
  checks: number;
  upChecks: number;
};

export type DeviceView = {
  name: string;
  online: boolean;
  seenAt: number | null;
  uptimeSeconds: number | null;
  battery: DeviceReport["battery"];
};

export type StatusView = {
  /** False when no store is set up or it cannot be read. */
  recording: boolean;
  /** Whether the newest check is recent enough to show as the current state. */
  fresh: boolean;
  checkedAt: number | null;
  services: ServiceView[];
  devices: DeviceView[];
};

type Service = { name: string; url: string };
type Device = { id: string; name: string };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isCount = (v: unknown, max: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;

/** Returns null for anything that is not a well-formed report. */
export function parseReport(body: string, services: readonly Service[]): Report | null {
  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    return null;
  }
  if (!isRecord(raw) || !isCount(raw.at, Number.MAX_SAFE_INTEGER)) return null;
  const at = Math.floor(raw.at);

  if (raw.type === "device") {
    if (!isCount(raw.uptimeSeconds, 10 * 365 * 86_400)) return null;
    let battery: DeviceReport["battery"] = null;
    if (raw.battery != null) {
      const b = raw.battery;
      if (!isRecord(b) || !isCount(b.percent, 100) || typeof b.charging !== "boolean") return null;
      battery = { percent: Math.round(b.percent), charging: b.charging };
    }
    return { type: "device", at, uptimeSeconds: Math.floor(raw.uptimeSeconds), battery };
  }

  if (raw.type === "checks" && isRecord(raw.results)) {
    const results: CheckRun["results"] = {};
    for (const { name } of services) {
      const ms = raw.results[name];
      if (ms === undefined) continue;
      if (ms !== null && !isCount(ms, 60_000)) return null;
      results[name] = ms === null ? null : Math.round(ms);
    }
    if (Object.keys(results).length === 0) return null;
    return { type: "checks", at, results };
  }
  return null;
}

export function buildStatus(
  now: number,
  services: readonly Service[],
  devices: readonly Device[],
  stored: { runs: CheckRun[]; devices: Record<string, DeviceReport> } | null
): StatusView {
  const runs = (stored?.runs ?? [])
    .filter((r) => r.at > now - DAY_MS && r.at <= now + SLOT_MS)
    .sort((a, b) => a.at - b.at);
  const last = runs.at(-1);
  const isFresh = (at: number | undefined) => at !== undefined && now - at < STALE_MS;

  return {
    recording: stored !== null,
    fresh: isFresh(last?.at),
    checkedAt: last?.at ?? null,
    services: services.map(({ name, url }) => {
      const hours = Array<Hour>(24).fill("none");
      let checks = 0;
      let upChecks = 0;
      let latest: { at: number; ms: number | null } | undefined;
      for (const run of runs) {
        const ms = run.results[name];
        if (ms === undefined) continue;
        checks++;
        if (ms !== null) upChecks++;
        latest = { at: run.at, ms };
        const hour = 23 - Math.max(0, Math.floor((now - run.at) / HOUR_MS));
        // One failed check marks the whole hour, so short outages stay visible.
        if (hours[hour] !== "down") hours[hour] = ms === null ? "down" : "up";
      }
      const fresh = isFresh(latest?.at);
      return {
        name,
        url,
        state: !latest || !fresh ? "unknown" : latest.ms === null ? "down" : "up",
        latency: fresh ? (latest?.ms ?? null) : null,
        checkedAt: latest?.at ?? null,
        hours,
        checks,
        upChecks,
      };
    }),
    // Devices that never reported are left out.
    devices: devices.flatMap(({ id, name }) => {
      const d = stored?.devices[id];
      if (!d) return [];
      const online = isFresh(d.at);
      return [
        {
          name,
          online,
          seenAt: d.at,
          uptimeSeconds: online ? d.uptimeSeconds : null,
          battery: online ? d.battery : null,
        },
      ];
    }),
  };
}
