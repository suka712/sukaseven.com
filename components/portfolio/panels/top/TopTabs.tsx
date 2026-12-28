"use client";

import { ArrowUpRight } from "lucide-react";
import { tabs } from "@/content/explorerLinks";
import type { Tab } from "@/types/portfolio";

export const TopTabs = () => {
  return (
    <nav
      aria-label="Workspace navigation"
      className="deck-strip h-11 flex-1 min-w-0 flex items-center gap-0.5 px-1.5 overflow-x-auto scrollbar-panel"
    >
      {tabs.map((tab) => (
        <TabItem key={tab.label} tab={tab} />
      ))}
    </nav>
  );
};

const TabItem = ({ tab }: { tab: Tab }) => {
  if (tab.isActive) {
    return (
      <div className="keycap-ice h-7 -translate-y-[1px] flex items-center gap-1.5 px-2.5 text-xs font-mono font-semibold tracking-wide shrink-0 select-none">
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
      className="h-8 flex items-center gap-1 px-2 rounded-[7px] text-xs font-mono text-[#8e9bb5] hover:text-foreground hover:bg-surface-hover transition-colors duration-150 shrink-0 group"
    >
      <span>{tab.label}</span>
      {tab.isExternal && (
        <ArrowUpRight className="size-3 text-[#5b6780] group-hover:text-[#82b0f2] group-hover:translate-x-[1px] group-hover:-translate-y-[1px] transition-all duration-150" />
      )}
    </a>
  );
};
