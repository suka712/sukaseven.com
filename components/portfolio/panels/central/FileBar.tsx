import type { FileNodeStatus } from "@/types/portfolio";

const statusConfig: Record<
  FileNodeStatus,
  { label: string; dot: string; badge: string }
> = {
  live: {
    label: "LIVE",
    dot: "bg-[#82b0f2] live-dot",
    badge: "border-[#3a5e96]/70 bg-[#152440] text-[#b8d6ff]",
  },
  wip: {
    label: "WIP",
    dot: "bg-amber-400",
    badge: "border-amber-500/35 bg-amber-500/10 text-amber-300",
  },
  archived: {
    label: "ARCHIVED",
    dot: "bg-[#7c88a3]",
    badge: "border-[#364159] bg-[#141a26] text-[#909cb5]",
  },
};

/** The line above a title: which explorer file this is, and its status. */
export function FileBar({ path, status: name }: { path: string; status?: FileNodeStatus }) {
  const status = name ? statusConfig[name] : null;

  return (
    <div className="flex items-center justify-between gap-4 mb-4">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="size-[5px] rounded-full bg-[#82b0f2] shrink-0" />
        <span className="w-3 h-px bg-[#3b5e94] shrink-0" />
        <span className="text-xs font-mono text-[#96b1d9] tracking-tight truncate">~/{path}</span>
      </div>

      {status && (
        <div
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold tracking-wider shrink-0 ${status.badge}`}
        >
          <span className={`size-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </div>
      )}
    </div>
  );
}
