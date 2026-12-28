"use client";

import { useEffect, useRef } from "react";

// March 13, 2006 at 10:30 AM (UTC+7)
const birthday = (year: number) => Date.UTC(year, 2, 13, 3, 30);
const BIRTH_YEAR = 2006;

// A millisecond is about 3e-11 of a year, so it takes 11 decimals to see one.
const DECIMALS = 11;

/** Age in years, where the fraction is how far it is to the next birthday. */
function ageInYears(now: number): string {
  let year = new Date(now).getUTCFullYear();
  if (now < birthday(year)) year--;
  const last = birthday(year);
  return (year - BIRTH_YEAR + (now - last) / (birthday(year + 1) - last)).toFixed(DECIMALS);
}

export function LiveAge() {
  const slowRef = useRef<HTMLSpanElement>(null);
  const fastRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const update = () => {
      const age = ageInYears(Date.now());
      if (slowRef.current) slowRef.current.textContent = age.slice(0, -3);
      if (fastRef.current) fastRef.current.textContent = age.slice(-3);
    };
    update();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
    }

    let frame = 0;
    const loop = () => {
      update();
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      title="My age in years. Born March 13, 2006 at 10:30 AM (UTC+7)"
      className="@max-[830px]/topbar:hidden flex gap-1 whitespace-nowrap"
    >
      <span className="@max-[860px]/topbar:hidden text-[#68758f]">aged</span>
      <span>
        <span ref={slowRef} className="text-[#c8d5ec]">
          —
        </span>
        <span ref={fastRef} className="text-[#82b0f2]" />
      </span>
    </div>
  );
}
