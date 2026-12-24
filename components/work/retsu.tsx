import { Figure, Sequence } from "./figures";

export function CommitSequence() {
  return (
    <Sequence
      id="commit"
      lanes={["App", "Leader", "Node 2", "Node 3"]}
      messages={[
        { from: 0, to: 1, label: "add this job" },
        { from: 1, to: 1, label: "on disk: 1 of 3" },
        { from: 1, to: 2, label: "copy" },
        { from: 1, to: 3, label: "copy" },
        { from: 2, to: 1, label: "on disk: 2 of 3" },
        { from: 1, to: 0, label: "accepted" },
        { from: 3, to: 1, label: "on disk: 3 of 3" },
      ]}
      alt="An app asks the leader to add a job. The leader writes it to disk and copies it to two other nodes. When the first of them has it on disk, two of three do, and the leader answers accepted. The third node catches up afterwards."
      caption="The app hears yes once two of the three machines have the job on disk. The third can be slow, or gone."
    />
  );
}

const timeouts = [
  { name: "Default, 1 s election timeout", median: 2.1, worst: 2.7 },
  { name: "300 ms election timeout", median: 0.63, worst: 1.2 },
];
const SCALE = 3; // seconds across the full width

export function FailoverChart() {
  return (
    <Figure caption="Seconds from killing the leader to a client's next accepted job. The bar is the median and the line marks the worst case, over 10 kills with 8 clients on one laptop.">
      <div className="flex flex-col gap-5">
        {timeouts.map((t) => (
          <div key={t.name}>
            <div className="flex flex-wrap justify-between gap-x-4 text-[13px] mb-1.5">
              <span className="font-semibold text-[#e6ecf7]">{t.name}</span>
              <span className="text-[#cedbf0]">
                {t.median} s median, {t.worst} s worst
              </span>
            </div>
            <div className="relative h-5 border-l border-[#3a5e96]" aria-hidden="true">
              <div
                className="h-full bg-[#5b8fe0] rounded-r-[4px]"
                style={{ width: `${(t.median / SCALE) * 100}%` }}
                title={`Median ${t.median} s`}
              />
              <div
                className="absolute -inset-y-0.5 w-[2px] bg-[#cedbf0]"
                style={{ left: `${(t.worst / SCALE) * 100}%` }}
                title={`Worst ${t.worst} s`}
              />
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}
