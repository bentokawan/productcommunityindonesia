"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { trackCtaClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#tentang", label: "Tentang" },
  { href: "/#kegiatan", label: "Kegiatan" },
  { href: "/#webinar", label: "Webinar" },
  { href: "/#template", label: "Template" },
  { href: "/#faq", label: "FAQ" },
] as const;

export interface SiteNavbarProps {
  whatsappUrl: string;
  instagramUrl: string;
}

/** Scroll jitter smaller than this does not toggle the header. */
const SCROLL_DELTA = 6;
/** Near the top the header is always shown and has no backdrop. */
const TOP_ZONE = 80;

function useHeaderScrollState() {
  const [state, setState] = useState({ hidden: false, scrolled: false });

  useEffect(() => {
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      const scrolled = y > TOP_ZONE;
      const delta = y - lastY;
      if (scrolled && Math.abs(delta) < SCROLL_DELTA) return;
      lastY = y;
      const hidden = scrolled && delta > 0;
      setState((prev) =>
        prev.hidden === hidden && prev.scrolled === scrolled
          ? prev
          : { hidden, scrolled },
      );
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return state;
}

export function SiteNavbar({ whatsappUrl, instagramUrl }: SiteNavbarProps) {
  const { hidden, scrolled } = useHeaderScrollState();

  return (
    // The wrapper keeps the header's height in the page flow while it is fixed.
    <div className="h-20 xl:h-24">
      <header
        data-tone="dark"
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b transition-[translate,background-color,border-color] duration-(--duration-base) ease-(--ease-out) motion-reduce:transition-none",
          scrolled
            ? "border-(--color-divider) bg-ink-900/90 py-1 backdrop-blur-md"
            : "border-transparent bg-transparent pt-4 xl:pt-6",
          // Keyboard users who tab back into a hidden header get it back.
          hidden && "-translate-y-full focus-within:translate-y-0",
        )}
      >
        <Container>
          <div className="flex h-16 items-center justify-between gap-6 xl:h-18">
            <Link
              href="/"
              className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus)"
            >
              <Logo variant="navbar" />
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-8 lg:flex xl:gap-10"
            >
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-nav text-white/70 underline-offset-4 transition-colors duration-(--duration-fast) hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) active:opacity-80"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden lg:block">
              <Button
                variant="primary"
                className="px-5 py-2.5 text-nav"
                external
                showExternalIcon={false}
                href={whatsappUrl}
                onClick={() => trackCtaClick("navbar", "whatsapp")}
              >
                Gabung Komunitas
              </Button>
            </div>

            <MobileMenu whatsappUrl={whatsappUrl} instagramUrl={instagramUrl} />
          </div>
        </Container>
      </header>
    </div>
  );
}
