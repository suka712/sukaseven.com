"use client";

import { formatMsToSecond } from "@/utils/format";
import { LucideMusic, Music, Pause } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { PanelHeader, CollapsibleContent } from "../../layout/PanelHeader";

interface Play {
  is_playing: boolean;
  timestamp: number;
  progress_ms: number;
  duration_ms: number;
  track: string;
  artist: string;
  album: string;
  album_art: string;
  url: string;
}

const usePlayProgress = (data: Play | null) => {
  const [elapsed, setElapsed] = useState(0);
  const [trackedKey, setTrackedKey] = useState<string>("");

  const key = data ? `${data.track}-${data.timestamp}-${data.progress_ms}` : "";
  if (key !== trackedKey) {
    setTrackedKey(key);
    setElapsed(0);
  }

  useEffect(() => {
    if (!data || !data.is_playing) return;

    const startedAt = Date.now();
    const trackInterval = setInterval(() => {
      setElapsed(Date.now() - startedAt);
    }, 1000);

    return () => clearInterval(trackInterval);
  }, [data]);

  if (!data) return 0;
  return Math.min(data.progress_ms + elapsed, data.duration_ms);
};

export function ListeningTo() {
  const UPDATE_INTERVAL = 60_000;

  const [data, setData] = useState<Play | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const progress = usePlayProgress(data);

  useEffect(() => {
    const fetchNowPlaying = () => {
      fetch("/api/play")
        .then((res) => (res.ok ? res.json() : null))
        .then(setData)
        .catch(() => setData(null));
    };

    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, UPDATE_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const pct =
    data && data.duration_ms > 0
      ? Math.min(100, (progress / data.duration_ms) * 100)
      : 0;

  return (
    <div className="px-4 py-3">
      <PanelHeader
        title={data?.is_playing ? "Now playing" : "Last played"}
        live={Boolean(data?.is_playing)}
        rightSlot={
          data?.is_playing ? (
            <div className="flex items-end gap-[2px] h-3" aria-hidden="true">
              <span className="w-[2px] h-full bg-[#8cb8f8] rounded-full eq-bar-1" />
              <span className="w-[2px] h-full bg-[#8cb8f8] rounded-full eq-bar-2" />
              <span className="w-[2px] h-full bg-[#8cb8f8] rounded-full eq-bar-3" />
            </div>
          ) : undefined
        }
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <CollapsibleContent collapsed={collapsed}>
        <div className="mt-2.5">
          {data ? (
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group"
            >
              <div className="flex justify-center items-center relative size-10 rounded-lg overflow-hidden shrink-0 bg-[#161a24] border border-[#353e54] shadow-[0_2px_0_0_#0a0c12]">
                {data.album_art ? (
                  <Image
                    src={data.album_art}
                    alt={data.album}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <LucideMusic className="size-4 text-muted-foreground" />
                )}
                {!data.is_playing && (
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <Pause className="size-3 text-white/90" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-foreground group-hover:text-[#8cb8f8] transition-colors truncate">
                  {data.track}
                </div>
                <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                  {data.artist}
                </div>

                <div className="mt-1.5 flex items-center gap-2 text-[10px] font-mono tabular-nums text-[#7e8ba6]">
                  <div className="flex-1 h-1 rounded-full bg-[#0b0d13] border border-[#242b3b] overflow-hidden">
                    <div
                      className="h-full bg-[#8cb8f8] rounded-full transition-[width] duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="shrink-0">
                    {formatMsToSecond(progress)}/{formatMsToSecond(data.duration_ms)}
                  </span>
                </div>
              </div>
            </a>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-lg bg-[#161a24] border border-[#2d3548] shrink-0">
                <Music className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground font-mono truncate">
                  loading…
                </div>
              </div>
            </div>
          )}
        </div>
      </CollapsibleContent>
    </div>
  );
}
