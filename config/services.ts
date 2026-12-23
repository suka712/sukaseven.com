export const MONITORED_SERVICES = [
  { name: "KatanaID",    url: "https://katanaid.com" },
  { name: "Caphene",     url: "https://caphene.space" },
  { name: "Caphene API", url: "https://api.caphene.space/health" },
  { name: "AnyuDock",    url: "https://anyudock.cloud" },
  { name: "Inyeon",      url: "https://inyeon-upstream.vercel.app" },
  { name: "Tldraw",      url: "https://tldraw.sukaseven.com" },
] as const;

export type ServiceName = (typeof MONITORED_SERVICES)[number]["name"];
