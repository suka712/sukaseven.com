"use client";

import { useEffect, useState } from "react";
import { GitHubCalendar } from "react-github-calendar";
import { getLanguageIcon } from "@/utils/format";
import { PanelHeader } from "../../layout/PanelHeader";

interface GitHubStats {
  lastPushedRepo: string;
}

interface WakaStats {
  lifetimeLanguages: { name: string; percent: number; text: string }[];
}

export function StatsTerminal() {
  const [github, setGithub] = useState<GitHubStats | null>(null);
  const [waka, setWaka] = useState<WakaStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/github").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/wakatime").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([gh, wk]) => {
        setGithub(gh);
        setWaka(wk);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col h-full px-4 py-3">
      <div className="shrink-0 mb-2.5">
        <PanelHeader
          title="Contributions"
          rightSlot={
            github?.lastPushedRepo ? (
              <span className="text-[11px] font-mono text-muted-foreground">
                Latest:{" "}
                <span className="text-[#8cb8f8] font-medium">
                  {github.lastPushedRepo}
                </span>
              </span>
            ) : undefined
          }
        />
      </div>

      <div className="flex-1 font-mono overflow-y-auto scrollbar-panel space-y-2.5 text-xs">
        {loading ? (
          <span className="text-muted-foreground/70">fetching…</span>
        ) : (
          <>
            <GitHubCalendar
              username="suka712"
              blockSize={9}
              blockMargin={2.5}
              fontSize={10}
              colorScheme="dark"
              theme={{
                dark: ["#181d29", "#1e3354", "#2b5085", "#4c7ec7", "#8cb8f8"],
              }}
            />

            {waka && waka.lifetimeLanguages.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5 pb-1">
                {waka.lifetimeLanguages.map((l) => (
                  <div
                    key={l.name}
                    className="flex items-center gap-1.5 rounded-md bg-[#10131c] border border-[#242b3c] shadow-[2px_2px_0_0_#161c29] px-2 py-1 text-[11px] tabular-nums"
                  >
                    {getLanguageIcon(l.name)}
                    <span className="text-[#d8e1f0]">{l.name}</span>
                    <span className="text-[#7c89a3]">{l.percent}%</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
