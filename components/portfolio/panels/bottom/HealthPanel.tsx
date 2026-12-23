"use client";

import { useEffect, useState } from "react";
import { MONITORED_SERVICES } from "@/config/services";
import { PanelHeader } from "../../layout/PanelHeader";

type ServiceState = {
  name: string;
  status: "pending" | "up" | "down";
  latency?: number;
};

const createInitialServices = (): ServiceState[] =>
  MONITORED_SERVICES.map(({ name }) => ({
    name,
    status: "pending",
  }));

export const LeftHealthPanel = () => {
  const [services, setServices] = useState<ServiceState[]>(createInitialServices);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  useEffect(() => {
    const es = new EventSource("/api/ping/stream");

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
      setCheckedAt(new Date());
    };

    es.onerror = () => es.close();

    return () => es.close();
  }, []);

  const anyUp = services.some((s) => s.status === "up");

  return (
    <div className="flex flex-col h-full px-4 py-3">
      <div className="shrink-0 mb-2">
        <PanelHeader
          title="Services"
          live={anyUp}
          rightSlot={
            checkedAt ? (
              <span className="text-[11px] font-mono tabular-nums text-[#8cb8f8]">
                {checkedAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
                })}
              </span>
            ) : undefined
          }
        />
      </div>

      <div className="flex-1 font-mono text-xs overflow-y-auto scrollbar-panel divide-y divide-[#1f2636]">
        {services.map((svc) => (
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

            {svc.status === "up" && svc.latency !== undefined && svc.latency > 0 && (
              <span className="text-[#8cb8f8]/90 ml-auto tabular-nums text-[11px] shrink-0">
                {svc.latency}ms
              </span>
            )}
            {svc.status === "down" && (
              <span className="text-[#e05d6d] ml-auto text-[10px] font-semibold uppercase tracking-wider shrink-0">
                down
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
