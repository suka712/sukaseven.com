"use client";

import { PanelHeader } from "../../layout/PanelHeader";

const shortcuts = [
  { key: "Click file", desc: "Open in reader" },
  { key: "Terminal", desc: "ls, cat, cd, open" },
  { key: "Rail keys", desc: "Collapse decks" },
  { key: "Drag seam", desc: "Resize left rail" },
  { key: "Top keys", desc: "Launch live apps" },
  { key: "Access", desc: "Sign in to tools" },
];

export function NavigationGuide() {
  return (
    <div className="px-4 py-3 h-full flex flex-col">
      <div className="shrink-0 mb-2.5">
        <PanelHeader title="Guide" />
      </div>
      <div className="flex flex-col gap-2 text-xs overflow-y-auto scrollbar-panel pr-0.5">
        {shortcuts.map((s) => (
          <div
            key={s.key}
            className="flex items-center justify-between gap-2.5 min-w-0"
          >
            <span className="font-mono text-[10px] font-medium text-[#c8d4e8] bg-[#111520] border border-[#252d40] shadow-[2px_2px_0_0_#171d2b] rounded px-1.5 py-0.5 shrink-0">
              {s.key}
            </span>
            <span className="text-[11px] text-[#8f9cb5] truncate text-right">
              {s.desc}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
