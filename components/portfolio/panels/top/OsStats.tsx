"use client";

import { useEffect, useState } from "react";

interface WakatimeData {
  os: { name: string; text: string }[];
}

const OS_LABELS: Record<string, string> = {
  Linux: "Arch",
  Mac: "macOS",
};

const DEFAULT_OS = [
  { name: "Linux", text: "0m" },
  { name: "Mac", text: "0m" },
];

export function OsStats() {
  const [data, setData] = useState<WakatimeData | null>(null);

  useEffect(() => {
    fetch("/api/wakatime")
      .then((r) => r.json())
      .then((d) => {
        if (d.error || !d.os?.length) setData({ os: DEFAULT_OS });
        else setData(d);
      })
      .catch(() => setData({ os: DEFAULT_OS }));
  }, []);

  return (
    <div className="deck-strip h-11 flex items-center px-3.5 overflow-hidden font-mono text-xs tabular-nums">
      {!data ? (
        <span className="text-muted-foreground/70">loading…</span>
      ) : (
        <div className="flex items-center gap-3 min-w-0">
          {data.os.map((o, idx) => (
            <div key={o.name} className="flex items-center gap-1.5 whitespace-nowrap">
              <span
                className={`size-1.5 rounded-full shrink-0 ${
                  idx === 0 ? "bg-[#8cb8f8]" : "bg-[#5884c8]"
                }`}
              />
              <span className="text-muted-foreground">{OS_LABELS[o.name] ?? o.name}</span>
              <span className="text-foreground font-medium">{o.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
