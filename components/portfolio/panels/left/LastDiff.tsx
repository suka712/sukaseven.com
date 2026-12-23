"use client";

import { useEffect, useState } from "react";
import { formatTimeAgo } from "@/utils/format";
import { PanelHeader, CollapsibleContent } from "../../layout/PanelHeader";

interface LastDiffData {
  repo: string;
  sha: string;
  timestamp: string;
  file: {
    name: string;
    fullPath: string;
    additions: number;
    deletions: number;
    patch: string;
  };
}

function DiffPreview({ data }: { data: LastDiffData }) {
  const addedLines = data.file.patch
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1))
    .filter((l) => l.trim())
    .slice(0, 4);

  const total = data.file.additions + data.file.deletions;
  const addCount = total > 0 ? Math.max(1, Math.round((data.file.additions / total) * 6)) : 0;
  const delCount = total > 0 ? Math.max(0, 6 - addCount) : 0;

  return (
    <div className="mt-2.5 space-y-2.5">
      {/* Segmented hardware LED diff bar */}
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <div className="flex items-center gap-1.5">
          <span className="text-[#8cb8f8] font-medium">+{data.file.additions}</span>
          <span className="text-[#4a556e]">/</span>
          <span className="text-[#e05d6d] font-medium">-{data.file.deletions}</span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: addCount }).map((_, i) => (
            <span
              key={`a-${i}`}
              className="h-1.5 w-3 rounded-[2px] bg-[#8cb8f8] border border-[#c7e1ff]/40"
            />
          ))}
          {Array.from({ length: delCount }).map((_, i) => (
            <span
              key={`d-${i}`}
              className="h-1.5 w-3 rounded-[2px] bg-[#9d3e4b] border border-[#e05d6d]/50"
            />
          ))}
        </div>
      </div>

      {/* Recessed diff snippet bay */}
      {addedLines.length > 0 && (
        <div className="rounded-md bg-[#0b0d13] border border-[#232a3a] px-2.5 py-2 space-y-0.5 font-mono text-[11px] text-[#9aa8c4] leading-relaxed shadow-[inset_0_2px_0_rgba(0,0,0,0.4)]">
          {addedLines.map((line, i) => (
            <div key={i} className="truncate">
              <span className="text-[#5e8cd1] mr-1.5 select-none">+</span>
              {line}
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="text-[11px] font-mono text-[#727f99] truncate">
        {data.file.name} · {formatTimeAgo(new Date(data.timestamp))}
      </div>
    </div>
  );
}

export const LastDiff = () => {
  const [data, setData] = useState<LastDiffData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.lastDiff) setData(d.lastDiff);
      })
      .catch(() => null)
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div className="px-4 py-3 flex flex-col min-h-0">
      <PanelHeader
        title="Last changed"
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <CollapsibleContent collapsed={collapsed}>
        {!loaded ? (
          <div className="mt-2 text-xs text-muted-foreground/70 font-mono">
            fetching…
          </div>
        ) : !data ? (
          <div className="mt-2 text-xs text-muted-foreground/70 font-mono">
            no recent diff
          </div>
        ) : (
          <DiffPreview data={data} />
        )}
      </CollapsibleContent>
    </div>
  );
};
