"use client";

import { ChevronRight } from "lucide-react";

interface PanelHeaderProps {
  title: React.ReactNode;
  collapsed?: boolean;
  onToggle?: () => void;
  rightSlot?: React.ReactNode;
  live?: boolean;
  tone?: "default" | "katana" | "crimson";
}

const dotStyles = {
  default: "bg-[#6f7e9c] ring-1 ring-[#3b455c]",
  katana: "bg-[#82b0f2] ring-1 ring-[#c7e1ff]/50",
  crimson: "bg-[#d45565] ring-1 ring-[#ffb3bc]/45",
};

export function PanelHeader({
  title,
  collapsed,
  onToggle,
  rightSlot,
  live = false,
  tone = "default",
}: PanelHeaderProps) {
  const isCollapsible = typeof onToggle === "function" && typeof collapsed === "boolean";

  return (
    <div
      className={`flex items-center justify-between gap-2 select-none ${
        isCollapsible ? "cursor-pointer group" : ""
      }`}
      onClick={isCollapsible ? onToggle : undefined}
    >
      {/* CAD callout leader-line marker */}
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className={`size-[5px] rounded-full shrink-0 transition-colors duration-200 ${
            live
              ? "bg-[#82b0f2] live-dot shadow-[0_0_0_2px_rgba(130,176,242,0.22)]"
              : dotStyles[tone]
          }`}
        />
        <span className="w-2.5 h-px bg-[#2c3549] shrink-0" />
        <span className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#98a4bd] group-hover:text-foreground transition-colors duration-150 truncate">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightSlot}
        {isCollapsible && (
          <button
            type="button"
            aria-label={collapsed ? "Expand module" : "Collapse module"}
            aria-expanded={!collapsed}
            className="text-[#6d7a94] group-hover:text-foreground transition-colors duration-150 p-0.5 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            <ChevronRight
              className={`size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                collapsed ? "rotate-0" : "rotate-90"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );
}

export function CollapsibleContent({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        gridTemplateRows: collapsed ? "0fr" : "1fr",
        opacity: collapsed ? 0 : 1,
      }}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
