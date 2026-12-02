"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";
import { Badge } from "@/components/ui/badge";
import type { SlideViewModel } from "@/lib/queries/mappers";
import { cn } from "@/lib/utils";

const AUTOPLAY_INTERVAL_MS = 5000;

export interface HeroSliderProps {
  slides: SlideViewModel[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const reducedMotion = useReducedMotionSafe();
  const pointerStartX = useRef<number | null>(null);

  const count = slides.length;
  const isEffectivelyPaused = userPaused || isInteracting || reducedMotion;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || isEffectivelyPaused) return;
    const timer = window.setInterval(goNext, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, isEffectivelyPaused, goNext]);

  if (count === 0) return null;

  const current = slides[index] ?? slides[0];
  if (!current) return null;

  const counterText = `${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri kegiatan Product Community Indonesia"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={() => setIsInteracting(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          goNext();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          goPrev();
        }
      }}
      className="w-full select-none"
    >
      <div
        onPointerDown={(e) => {
          pointerStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerStartX.current === null) return;
          const delta = e.clientX - pointerStartX.current;
          pointerStartX.current = null;
          if (Math.abs(delta) > 40) {
            if (delta < 0) goNext();
            else goPrev();
          }
        }}
        className="relative aspect-[350/240] w-full overflow-hidden rounded-xl border-[1.5px] border-white/12 bg-ink-800 shadow-(--shadow-float) md:aspect-[8/5] lg:aspect-auto lg:h-[clamp(300px,calc(100svh-290px),460px)]"
      >
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            aria-hidden={idx !== index}
            className={cn(
              "absolute inset-0 transition-opacity duration-(--duration-base) ease-(--ease-out)",
              idx === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <Image
              src={slide.imageUrl}
              alt={slide.alt}
              fill
              priority={idx === 0}
              sizes="(max-width: 767px) 92vw, (max-width: 1023px) 688px, (max-width: 1279px) 44vw, 540px"
              className="object-cover"
            />
          </div>
        ))}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-900/75 via-ink-900/25 to-transparent" />

        <div className="absolute bottom-4 left-4 z-10 max-w-[calc(100%-32px)]">
          <Badge
            variant="caption"
            title={current.captionLong}
            className="max-w-full truncate"
          >
            <span className="md:hidden lg:inline">{current.caption}</span>
            <span className="hidden md:inline lg:hidden">
              {current.captionLong}
            </span>
          </Badge>
        </div>

      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center gap-3">
          <div
            className="grid flex-1 gap-1.5"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${idx + 1}: ${slide.caption}`}
                aria-current={idx === index ? "true" : undefined}
                onClick={() => setIndex(idx)}
                className="group/bar cursor-pointer py-[10.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)"
              >
                <span
                  className={cn(
                    "block h-[3px] w-full rounded-full transition-colors duration-(--duration-base) ease-(--ease-out)",
                    idx === index
                      ? "bg-brand-500"
                      : "bg-white/18 group-hover/bar:bg-white/40",
                  )}
                />
              </button>
            ))}
          </div>

          <span
            aria-live={isEffectivelyPaused ? "polite" : "off"}
            className="text-mono text-white/70"
          >
            {counterText}
          </span>

          <div className="flex items-center">
            <button
              type="button"
              aria-label={
                userPaused ? "Putar otomatis slide" : "Jeda slide otomatis"
              }
              onClick={() => setUserPaused((prev) => !prev)}
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) after:absolute after:-inset-1"
            >
              {userPaused ? (
                <Play className="size-4" aria-hidden="true" />
              ) : (
                <Pause className="size-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Slide sebelumnya"
              onClick={goPrev}
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) after:absolute after:-inset-1 max-sm:hidden"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              onClick={goNext}
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) after:absolute after:-inset-1 max-sm:hidden"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
