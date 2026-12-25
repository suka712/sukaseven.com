"use client";

import { useEffect, useState } from "react";
import { MONITORED_SERVICES } from "@/config/services";
import type { DeviceView, Hour, StatusView } from "@/lib/status/status";
import { PanelHeader } from "../../layout/PanelHeader";

type ServiceState = {
  name: string;
  status: "pending" | "up" | "down";
  latency?: number;
};

const REFRESH_MS = 60_000;

const createInitialServices = (): ServiceState[] =>
  MONITORED_SERVICES.map(({ name }) => ({
    name,
    status: "pending",
  }));

const clock = (time: number, seconds = false) =>
  new Date(time).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: seconds ? "2-digit" : undefined,
    hour12: false,
  });

function formatUptime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  return hours > 0 ? `${hours}h` : `${Math.floor(seconds / 60)}m`;
}

function formatAgo(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
}

const HOUR_STYLE: Record<Hour, string> = {
  up: "h-2.5 bg-[#5b8fe0]",
  down: "h-2.5 bg-[#e05d6d]",
  none: "h-0.5 bg-[#3b455c]",
};

function HistoryStrip({ hours, checks, upChecks }: { hours: Hour[]; checks: number; upChecks: number }) {
  const label = checks
    ? `Up in ${upChecks} of ${checks} checks over the last 24 hours`
    : "No checks in the last 24 hours";
  return (
    <span role="img" aria-label={label} title={label} className="ml-auto flex items-end gap-px h-2.5 shrink-0">
      {hours.map((hour, i) => (
        <span key={i} className={`w-[2px] ${HOUR_STYLE[hour]}`} />
      ))}
    </span>
  );
}

function DeviceRow({ device, now }: { device: DeviceView; now: number }) {
  const { name, online, seenAt, uptimeSeconds, battery } = device;
  return (
    <div className="flex items-center gap-2.5 py-1.5 min-w-0">
      <span className={`size-1.5 rounded-full shrink-0 ${online ? "bg-[#8cb8f8]" : "bg-[#4a556e]"}`} />
      <span className={`truncate ${online ? "text-[#cad5e8]" : "text-[#8a96b0]"}`}>{name}</span>
      <span className="ml-auto text-[11px] tabular-nums shrink-0 text-[#8a96b0]">
        {online ? (
          <>
            {uptimeSeconds !== null && <span title="Time since it was last restarted">up {formatUptime(uptimeSeconds)}</span>}
            {battery && (
              <span className="ml-2.5 text-[#8cb8f8]/90">
                {battery.percent}%{battery.charging ? " charging" : ""}
              </span>
            )}
          </>
        ) : (
          seenAt !== null && `seen ${formatAgo(now - seenAt)}`
        )}
      </span>
    </div>
  );
}

function ViewKey({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`uppercase cursor-pointer transition-colors ${active ? "text-foreground" : "text-[#6d7a94] hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

export const LeftHealthPanel = () => {
  const [services, setServices] = useState<ServiceState[]>(createInitialServices);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const [wantDevices, setWantDevices] = useState(false);
  const [history, setHistory] = useState<{ view: StatusView; loadedAt: number } | null>(null);

  useEffect(() => {
    let es: EventSource | undefined;
    let stopped = false;

    // The site's own check, for when there is no recent recorded one.
    const checkLive = () => {
      if (es) return;
      es = new EventSource("/api/ping/stream");
      es.onmessage = (e) => {
        const { name, isUp, latency } = JSON.parse(e.data) as {
          name: string;
          isUp: boolean;
          latency: number;
        };
        setServices((prev) =>
          prev.map((s) =>
            s.name === name
              ? { name, status: isUp ? "up" : "down", latency }
              : s
          )
        );
        setCheckedAt(Date.now());
      };
      es.onerror = () => es?.close();
    };

    const load = async () => {
      try {
        const res = await fetch("/api/status");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const view = (await res.json()) as StatusView;
        if (stopped) return;
        setHistory(view.recording ? { view, loadedAt: Date.now() } : null);
        if (!view.fresh) return checkLive();
        setServices((prev) =>
          prev.map((s) => {
            const found = view.services.find(({ name }) => name === s.name);
            if (!found || found.state === "unknown") return s;
            return { name: s.name, status: found.state, latency: found.latency ?? undefined };
          })
        );
        setCheckedAt(view.checkedAt);
      } catch {
        if (!stopped) checkLive();
      }
    };

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
      es?.close();
    };
  }, []);

  const anyUp = services.some((s) => s.status === "up");
  const view = history?.view;
  const devices = view?.devices ?? [];
  const showDevices = wantDevices && devices.length > 0;

  return (
    <div className="flex flex-col h-full px-4 py-3">
      <div className="shrink-0 mb-2">
        <PanelHeader
          title={
            devices.length > 0 ? (
              <span className="flex gap-3">
                <ViewKey active={!showDevices} onClick={() => setWantDevices(false)}>Services</ViewKey>
                <ViewKey active={showDevices} onClick={() => setWantDevices(true)}>Laptops</ViewKey>
              </span>
            ) : (
              "Services"
            )
          }
          live={anyUp}
          rightSlot={
            checkedAt && !showDevices ? (
              <span
                className="text-[11px] font-mono tabular-nums text-[#8cb8f8]"
                title={view && !view.fresh ? "Checked just now by this site. The regular checks have stopped." : "Last checked"}
              >
                {clock(checkedAt, true)}
              </span>
            ) : undefined
          }
        />
      </div>

      <div className="flex-1 font-mono text-xs overflow-y-auto scrollbar-panel divide-y divide-[#1f2636]">
        {!showDevices && services.map((svc) => {
          const recorded = view?.services.find(({ name }) => name === svc.name);
          return (
            <div
              key={svc.name}
              className="flex items-center gap-2.5 py-1.5 min-w-0"
            >
              {svc.status === "pending" ? (
                <span className="size-1.5 rounded-full bg-[#4a556e] animate-pulse shrink-0" />
              ) : svc.status === "up" && (svc.latency ?? 0) > 500 ? (
                <span className="size-1.5 rounded-full bg-amber-400 shrink-0" />
              ) : svc.status === "up" ? (
                <span className="size-1.5 rounded-full bg-[#8cb8f8] shrink-0" />
              ) : (
                <span className="size-1.5 rounded-full bg-[#e05d6d] shrink-0" />
              )}

              <span
                className={`truncate ${
                  svc.status === "pending"
                    ? "text-[#636f88]"
                    : "text-[#cad5e8]"
                }`}
              >
                {svc.name}
              </span>

              {recorded && <HistoryStrip {...recorded} />}

              <span className={`text-right shrink-0 ${recorded ? "w-12" : "ml-auto"}`}>
                {svc.status === "up" && svc.latency !== undefined && svc.latency > 0 && (
                  <span className="text-[#8cb8f8]/90 tabular-nums text-[11px]">
                    {svc.latency}ms
                  </span>
                )}
                {svc.status === "down" && (
                  <span className="text-[#e05d6d] text-[10px] font-semibold uppercase tracking-wider">
                    down
                  </span>
                )}
              </span>
            </div>
          );
        })}
        {history && showDevices && devices.map((device) => (
          <DeviceRow key={device.name} device={device} now={history.loadedAt} />
        ))}
      </div>
    </div>
  );
};
