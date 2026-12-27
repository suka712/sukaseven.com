// The id matches the sender's key in STATUS_KEYS. The name is public, so keep
// hostnames and anything else identifying out of it.
export const MONITORED_DEVICES = [
  { id: "laptop-1", name: "mac" },
  { id: "laptop-2", name: "arc" },
  { id: "laptop-3", name: "deb" },
] as const;
