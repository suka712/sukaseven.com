"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { tabs } from "@/content/explorerLinks";
import type { Tab } from "@/types/portfolio";

// March 13, 2006 10:30:00.000 AM (UTC+7)
const TZ_OFFSET_MS = 7 * 60 * 60 * 1000;
const BIRTH_SHIFTED = new Date(Date.UTC(2006, 2, 13, 10, 30, 0, 0));

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function pad3(n: number) {
  return String(n).padStart(3, "0");
}

function computeAgeParts(nowMs: number) {
  const n = new Date(nowMs + TZ_OFFSET_MS);

  let ms = n.getUTCMilliseconds() - BIRTH_SHIFTED.getUTCMilliseconds();
  let sec = n.getUTCSeconds() - BIRTH_SHIFTED.getUTCSeconds();
  let min = n.getUTCMinutes() - BIRTH_SHIFTED.getUTCMinutes();
  let hrs = n.getUTCHours() - BIRTH_SHIFTED.getUTCHours();
  let days = n.getUTCDate() - BIRTH_SHIFTED.getUTCDate();
  let months = n.getUTCMonth() - BIRTH_SHIFTED.getUTCMonth();
  let years = n.getUTCFullYear() - BIRTH_SHIFTED.getUTCFullYear();

  if (ms < 0) {
    ms += 1000;
    sec -= 1;
  }
  if (sec < 0) {
    sec += 60;
    min -= 1;
  }
  if (min < 0) {
    min += 60;
    hrs -= 1;
  }
  if (hrs < 0) {
    hrs += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthDays = new Date(
      Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), 0)
    ).getUTCDate();
    days += prevMonthDays;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return { years, months, days, hrs, min, sec, ms };
}

function LiveAge() {
  const mainRef = useRef<HTMLSpanElement>(null);
  const msRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const { years, months, days, hrs, min, sec, ms } = computeAgeParts(
        Date.now()
      );
      if (mainRef.current) {
        mainRef.current.textContent = `${years}y ${months}m ${days}d ${pad2(
          hrs
        )}:${pad2(min)}:${pad2(sec)}`;
      }
      if (msRef.current) {
        msRef.current.textContent = `.${pad3(ms)}`;
      }
    };

    update();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
    }

    let rafId = 0;
    const loop = () => {
      update();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      title="Born March 13, 2006 at 10:30:00 AM (UTC+7)"
      className="hidden md:flex items-center gap-1.5 px-2.5 text-[11px] font-mono tabular-nums shrink-0 select-none"
    >
      <span className="size-1.5 rounded-full bg-[#82b0f2] live-dot shrink-0" />
      <span className="text-[#68758f]">aged</span>
      <span ref={mainRef} className="text-[#c8d5ec]">
        —
      </span>
      <span ref={msRef} className="text-[#82b0f2] -ml-1.5" />
    </div>
  );
}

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

      <LiveAge />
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
