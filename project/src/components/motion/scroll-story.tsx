"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-wide scroll storytelling: a reading-progress line, and `data-reveal` /
 * `data-reveal-group` elements that arrive as they are reached.
 */
export function ScrollStory() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
        },
      );

      const arrive = (targets: Element[], trigger: Element) =>
        gsap.from(targets, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger, start: "top 88%", once: true },
        });

      gsap.utils
        .toArray<Element>("[data-reveal]")
        .forEach((el) => arrive([el], el));
      gsap.utils
        .toArray<Element>("[data-reveal-group]")
        .forEach((group) => arrive(Array.from(group.children), group));
    });

    return () => mm.revert();
  }, [pathname]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-brand-500"
    />
  );
}
