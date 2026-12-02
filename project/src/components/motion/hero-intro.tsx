"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero opening sequence: copy rises in reading order, then the photo opens.
 * While scrolling away, the photo lags behind the copy.
 */
export function HeroIntro({ children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(q("[data-intro]"), {
          y: 24,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.1,
          delay: 0.15,
          clearProps: "all",
        })
        .from(
          q("[data-intro-media]"),
          {
            clipPath: "inset(12% 8% 12% 8% round 24px)",
            scale: 0.96,
            duration: 0.9,
            clearProps: "all",
          },
          0.2,
        );
    });

    mm.add(
      "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
      () => {
        gsap.to(q("[data-intro-media]"), {
          y: 56,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} {...props}>
      {children}
    </div>
  );
}
