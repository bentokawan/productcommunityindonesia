"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Counts up to a stat such as "1000+". The real value is what gets server-rendered. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const match = /^(\d+)(\D*)$/.exec(value);
    if (!el || !match) return;
    const target = Number(match[1]);
    const suffix = match[2] ?? "";
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { n: 0 };
      gsap.to(state, {
        n: target,
        duration: 1.2,
        delay: 0.4,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = `${Math.round(state.n)}${suffix}`;
        },
      });
      return () => {
        el.textContent = value;
      };
    });

    return () => mm.revert();
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
