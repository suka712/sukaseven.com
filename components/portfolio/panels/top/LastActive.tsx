"use client";

import { formatTimeAgo } from "@/utils/format";
import { getLatestGithubEvent, GithubEvent } from "@/utils/getData";
import { useEffect, useState } from "react";

export const LastActive = () => {
  const [event, setEvent] = useState<GithubEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const latest = await getLatestGithubEvent();
        if (active) setEvent(latest);
      } catch {
        if (active) setError("Unavailable");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const shortRepo = event?.repoName.includes("/")
    ? event.repoName.split("/").pop()
    : event?.repoName;

  const fullTitle = event
    ? `[${formatTimeAgo(event.time)}] ${event.action} ${event.repoName}`
    : undefined;

  return (
    <div
      title={fullTitle}
      className="deck-strip h-11 w-full flex items-center gap-2 px-3 text-xs font-mono overflow-hidden"
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${
          error ? "bg-[#d45565]" : "bg-[#82b0f2] live-dot"
        }`}
      />
      {error ? (
        <span className="text-muted-foreground truncate">github offline</span>
      ) : isLoading || !event ? (
        <span className="text-muted-foreground truncate">syncing…</span>
      ) : (
        <span className="text-muted-foreground truncate min-w-0">
          <span className="text-[#9ec2f7] tabular-nums">
            {formatTimeAgo(event.time)}
          </span>
          <span className="mx-1 text-[#455069]">·</span>
          <a
            href={event.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground font-medium hover:text-[#82b0f2] transition-colors"
          >
            {shortRepo}
          </a>
        </span>
      )}
    </div>
  );
};
