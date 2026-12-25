import { MONITORED_DEVICES } from "@/config/devices";
import { MONITORED_SERVICES } from "@/config/services";
import type { StatusDeps } from "./handlers";
import { redisStore } from "./store";

function readKeys(): Record<string, string> {
  try {
    return JSON.parse(process.env.STATUS_KEYS || "{}");
  } catch {
    console.error("STATUS_KEYS is not valid JSON");
    return {};
  }
}

export function statusDeps(): StatusDeps {
  const { STATUS_REDIS_URL: url, STATUS_REDIS_TOKEN: token } = process.env;
  return {
    store: url && token ? redisStore(url, token) : null,
    keys: readKeys(),
    services: MONITORED_SERVICES,
    devices: MONITORED_DEVICES,
  };
}
