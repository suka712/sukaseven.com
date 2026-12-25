// The id matches the sender's key in STATUS_KEYS. The name is public, so keep
// hostnames and anything else identifying out of it.
export const MONITORED_DEVICES = [
  { id: "laptop-1", name: "Laptop 1" },
  { id: "laptop-2", name: "Laptop 2" },
  { id: "laptop-3", name: "Laptop 3" },
] as const;
