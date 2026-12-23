"use client";

import { ArrowUpRight } from "lucide-react";
import { tabs } from "@/content/explorerLinks";
import type { Tab } from "@/types/portfolio";

export const TopTabs = () => {
  return (
    <nav
      aria-label="Workspace navigation"
      className="deck-strip h-11 w-full flex items-center justify-between gap-2 px-1.5 overflow-x-auto scrollbar-panel"
    >
      <div className="flex items-center gap-1 min-w-0">
        {tabs.map((tab) => (
          <TabItem key={tab.label} tab={tab} />
        ))}
      </div>

      {/* Subtle right-aligned workspace badge to keep the bar visually balanced */}
      <div className="hidden md:flex items-center gap-1.5 px-2.5 text-[11px] font-mono text-[#68758f] shrink-0 select-none">
        <span className="size-1.5 rounded-full bg-[#82b0f2] live-dot" />
        <span>war-room</span>
      </div>
    </nav>
  );
};

const TabItem = ({ tab }: { tab: Tab }) => {
  if (tab.isActive) {
    return (
      <div className="keycap-ice h-7 -translate-y-[1px] flex items-center gap-1.5 px-3 text-xs font-mono font-semibold tracking-wide shrink-0 select-none">
        <span className="size-1.5 rounded-full bg-[#070e1a]" />
        <span>{tab.label}</span>
      </div>
    );
  }

  return (
    <a
      href={tab.url}
      target={tab.isExternal ? "_blank" : undefined}
      rel={tab.isExternal ? "noopener noreferrer" : undefined}
      className="h-8 flex items-center gap-1 px-3 rounded-[7px] text-xs font-mono text-[#8e9bb5] hover:text-foreground hover:bg-surface-hover transition-colors duration-150 shrink-0 group"
    >
      <span>{tab.label}</span>
      {tab.isExternal && (
        <ArrowUpRight className="size-3 text-[#5b6780] group-hover:text-[#82b0f2] group-hover:translate-x-[1px] group-hover:-translate-y-[1px] transition-all duration-150" />
      )}
    </a>
  );
};
