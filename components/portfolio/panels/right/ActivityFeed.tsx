"use client";

import { useEffect, useState } from "react";
import { Code, Music2 } from "lucide-react";
import { formatTimeAgo } from "@/utils/format";
import { PanelHeader } from "../../layout/PanelHeader";

type CommitItem = {
  kind: "commit";
  repo: string;
  message: string;
  sha: string;
  timestamp: string;
};

type SpotifyItem = {
  kind: "spotify";
  track: string;
  artist: string;
  url: string;
  is_playing: boolean;
  timestamp: number;
};

type ActivityItem = CommitItem | SpotifyItem;

export const ActivityFeed = () => {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/github").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/play").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([gh, spotify]) => {
        const result: ActivityItem[] = [];

        if (Array.isArray(gh?.recentCommits)) {
          for (const c of gh.recentCommits) {
            result.push({
              kind: "commit",
              repo: c.repo,
              message: c.message,
              sha: c.sha,
              timestamp: c.timestamp,
            });
          }
        }

        if (spotify?.track && spotify.track.trim() !== "") {
          result.push({
            kind: "spotify",
            track: spotify.track,
            artist: spotify.artist,
            url: spotify.url,
            is_playing: !!spotify.is_playing,
            timestamp:
              typeof spotify.timestamp === "number"
                ? spotify.timestamp
                : Date.now(),
          });
        }

        result.sort((a, b) => {
          const ta =
            a.kind === "spotify"
              ? a.timestamp > 1e12
                ? a.timestamp
                : a.timestamp * 1000
              : new Date(a.timestamp).getTime();
          const tb =
            b.kind === "spotify"
              ? b.timestamp > 1e12
                ? b.timestamp
                : b.timestamp * 1000
              : new Date(b.timestamp).getTime();
          return tb - ta;
        });

        setItems(result);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-3 h-full flex flex-col min-h-0">
      <div className="shrink-0 mb-3">
        <PanelHeader title="Activity" tone="katana" />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-panel min-h-0 pr-1">
        {loading ? (
          <span className="text-xs text-muted-foreground/70 font-mono">
            fetching…
          </span>
        ) : items.length === 0 ? (
          <span className="text-xs text-muted-foreground/70 font-mono">
            no recent activity
          </span>
        ) : (
          <div className="relative pl-[18px] flex flex-col gap-3">
            {/* Precision-centered schematic rail with upward traveling light beam */}
            <div className="pointer-events-none absolute left-[5px] -translate-x-1/2 top-[7px] bottom-2 w-px overflow-hidden timeline-rail">
              <div className="w-full timeline-beam" />
            </div>

            {items.map((item, i) => (
              <ActivityRow key={i} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function ActivityRow({ item }: { item: ActivityItem }) {
  if (item.kind === "commit") {
    return (
      <div className="relative flex flex-col text-xs min-w-0">
        <div className="absolute left-[-13px] -translate-x-1/2 top-[5px] size-[5px] rounded-full bg-[#82b0f2] ring-2 ring-[#0c0e14]" />
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Code className="size-3 text-[#78a6eb] shrink-0" />
            <span className="text-[#c8daf5] font-medium truncate">{item.repo}</span>
          </div>
          <span className="text-[#6e7b96] tabular-nums shrink-0 whitespace-nowrap">
            {formatTimeAgo(new Date(item.timestamp))}
          </span>
        </div>
        <p className="text-[#96a3bc] mt-0.5 leading-snug line-clamp-2 wrap-break-word">
          {item.message}
        </p>
      </div>
    );
  }

  const tsMs = item.timestamp > 1e12 ? item.timestamp : item.timestamp * 1000;

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative flex flex-col text-xs min-w-0 group"
    >
      <div className="absolute left-[-13px] -translate-x-1/2 top-[5px] size-[5px] rounded-full bg-emerald-400 ring-2 ring-[#0c0e14]" />
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Music2 className="size-3 text-emerald-400 shrink-0" />
          <span className="text-emerald-300 shrink-0">
            {item.is_playing ? "listening" : "played"}
          </span>
        </div>
        <span className="text-[#6e7b96] tabular-nums shrink-0 whitespace-nowrap">
          {formatTimeAgo(new Date(tsMs))}
        </span>
      </div>
      <p className="text-[#c5d0e4] mt-0.5 truncate group-hover:text-[#8cb8f8] transition-colors">
        {item.track}
      </p>
    </a>
  );
}
