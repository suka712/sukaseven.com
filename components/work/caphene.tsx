import { Figure } from "./figures";

export function BatchFigure() {
  return (
    <Figure caption="One person's list for a day, in the order it's shown.">
      <ol
        className="!m-0 !list-none !p-0 grid grid-cols-5 @min-[660px]/study:grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5"
        aria-label="Fifteen suggestions. Numbers 5, 10 and 15 are picked at random, the rest are ranked."
      >
        {Array.from({ length: 15 }, (_, i) => {
          const random = (i + 1) % 5 === 0;
          return (
            <li
              key={i}
              title={random ? "Picked at random" : "Best remaining match"}
              className={`!m-0 flex h-11 items-center justify-center rounded-md text-[13px] font-semibold ${
                random ? "border border-dashed border-[#82b0f2] text-[#cedbf0]" : "bg-[#2f5aa0] text-white"
              }`}
            >
              {i + 1}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-[#cedbf0]">
        <span className="inline-flex items-center gap-2">
          <i className="size-3 rounded-[3px] bg-[#2f5aa0]" />
          Best remaining match
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="size-3 rounded-[3px] border border-dashed border-[#82b0f2]" />
          Picked at random
        </span>
      </div>
    </Figure>
  );
}
