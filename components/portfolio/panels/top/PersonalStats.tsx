import { LaptopUptimes } from "./LaptopUptimes";
import { LiveAge } from "./LiveAge";

export function PersonalStats() {
  return (
    <div className="deck-strip h-11 shrink-0 flex items-center justify-between gap-3 px-3 text-[11px] font-mono tabular-nums select-none">
      <LaptopUptimes />
      <LiveAge />
    </div>
  );
}
