import type { ReactNode } from "react";

export function Figure({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="work-figure">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A table of numbers that always carries the conditions it was measured under. */
export function Measured({ on, children }: { on: string; children: ReactNode }) {
  return (
    <div className="work-figure work-measured">
      <p className="work-conditions">{on}</p>
      <div className="overflow-x-auto scrollbar-panel">{children}</div>
    </div>
  );
}

type Message = {
  from: number;
  /** The same lane as `from` marks something that happens there. */
  to: number;
  label: string;
  alert?: boolean;
};

const BLUE = "#82b0f2";
const RED = "#d45565";

/** Who tells whom what, from top to bottom. */
export function Sequence({
  id,
  lanes,
  messages,
  alt,
  caption,
}: {
  id: string;
  lanes: string[];
  messages: Message[];
  alt: string;
  caption: string;
}) {
  const top = 74;
  const step = 40;
  const bottom = top + messages.length * step - 12;
  const gap = 540 / (lanes.length - 1);
  const laneX = (i: number) => 60 + i * gap;

  return (
    <Figure caption={caption}>
      {/* A narrow panel has no room for the lanes, so it gets the same steps as a list. */}
      <ol className="work-steps @min-[660px]/study:hidden">
        {messages.map((m, i) => (
          <li key={i}>
            <span style={{ color: m.alert ? "#ee8d99" : "#93bcf7" }}>
              {m.from === m.to ? lanes[m.from] : `${lanes[m.from]} → ${lanes[m.to]}`}
            </span>
            {m.label}
          </li>
        ))}
      </ol>
      <div className="hidden @min-[660px]/study:block">
        <svg viewBox={`0 0 660 ${bottom + 8}`} className="block w-full" role="img" aria-label={alt}>
          <defs>
            {[BLUE, RED].map((color, i) => (
              <marker
                key={color}
                id={`${id}-${i}`}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M0 0 8 4 0 8z" fill={color} />
              </marker>
            ))}
          </defs>
          {lanes.map((lane, i) => (
            <g key={lane}>
              <line x1={laneX(i)} x2={laneX(i)} y1={40} y2={bottom} stroke="#2a436e" strokeDasharray="3 4" />
              <rect x={laneX(i) - 50} y={8} width={100} height={30} rx={7} fill="#122038" stroke="#3a5e96" />
              <text x={laneX(i)} y={28} textAnchor="middle" fontSize={13} fontWeight={600} fill="#e6ecf7">
                {lane}
              </text>
            </g>
          ))}
          {messages.map((m, i) => {
            const y = top + i * step;
            const from = laneX(m.from);
            const to = laneX(m.to);
            const color = m.alert ? RED : BLUE;
            if (m.from === m.to) {
              return (
                <g key={i}>
                  <circle cx={from} cy={y - 4} r={5} fill={color} />
                  <text x={from - 14} y={y} textAnchor="end" fontSize={12.5} fill="#cedbf0">
                    {m.label}
                  </text>
                </g>
              );
            }
            const dir = Math.sign(to - from);
            return (
              <g key={i}>
                <line
                  x1={from + dir * 3}
                  x2={to - dir * 3}
                  y1={y}
                  y2={y}
                  stroke={color}
                  strokeWidth={1.5}
                  markerEnd={`url(#${id}-${m.alert ? 1 : 0})`}
                />
                {/* Beside the sender, so a long arrow's label never sits on a lane. */}
                <text x={from + (dir * gap) / 2} y={y - 8} textAnchor="middle" fontSize={12.5} fill="#cedbf0">
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </Figure>
  );
}
