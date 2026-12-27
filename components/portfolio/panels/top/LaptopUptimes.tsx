"use client";

import { useEffect, useState } from "react";
import type { DeviceView, StatusView } from "@/lib/status/status";

const REFRESH_MS = 60_000;

function formatUptime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  return hours > 0 ? `${hours}h` : `${minutes}m`;
}

export function LaptopUptimes() {
  const [laptops, setLaptops] = useState<DeviceView[]>([]);

  useEffect(() => {
    let stopped = false;
    const load = async () => {
      try {
        const res = await fetch("/api/status");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const view = (await res.json()) as StatusView;
        // Without the store nothing is known, which is not the same as off.
        if (!stopped) setLaptops(view.recording ? view.devices : []);
      } catch {
        if (!stopped) setLaptops([]);
      }
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  if (laptops.length === 0) return null;
  return (
    <ul
      aria-label="Laptop uptime"
      title="How long each of my laptops has been on"
      className="flex items-center gap-2.5 text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 select-none"
    >
      {laptops.map(({ name, uptimeSeconds }) => (
        <li key={name} className="flex gap-1">
          <span className="text-[#68758f]">{name}</span>
          <span className={uptimeSeconds === null ? "text-[#68758f]" : "text-[#c8d5ec]"}>
            {uptimeSeconds === null ? "off" : formatUptime(uptimeSeconds)}
          </span>
        </li>
      ))}
    </ul>
  );
}
