"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Logo } from "@/components/common/logo";
import { NavbarMobile } from "@/components/sections/navbar-mobile";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Scroll distance (px) after which the navbar switches to its solid style. */
export const NAVBAR_SCROLL_THRESHOLD = 8;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function getScrolled() {
  return window.scrollY > NAVBAR_SCROLL_THRESHOLD;
}

function getServerScrolled() {
  return false;
}

/** True once the page has scrolled past the threshold. Always false on the server. */
function useScrolled() {
  return useSyncExternalStore(subscribeToScroll, getScrolled, getServerScrolled);
}

/**
 * Sticky site navigation. Transparent over the hero, solid with a shadow once the
 * page scrolls (exposed as `data-scrolled`). Below `md` the links move into a Sheet.
 */
export function Navbar() {
  const scrolled = useScrolled();

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={cn(
        "sticky top-0 z-40 w-full border-b motion-safe:transition-[background-color,box-shadow,border-color] motion-safe:duration-200",
        scrolled
          ? "bg-background/95 supports-backdrop-filter:bg-background/80 border-border shadow-md supports-backdrop-filter:backdrop-blur"
          : "border-transparent bg-transparent shadow-none",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="focus-visible:ring-ring inline-flex min-h-11 shrink-0 items-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
        >
          <Logo priority />
        </Link>

        <div className="hidden items-center gap-2 md:flex lg:gap-4">
          <ul className="flex items-center gap-1 text-sm font-medium lg:gap-2">
            {siteConfig.nav.map((item) => (
              <li key={item.sectionId}>
                <a
                  href={item.href}
                  className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md px-2 focus-visible:ring-2 focus-visible:outline-none lg:px-3"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Button asChild className="h-11 px-4 font-semibold">
            <a href={siteConfig.cta.href}>{siteConfig.cta.label}</a>
          </Button>
        </div>

        <NavbarMobile items={siteConfig.nav} cta={siteConfig.cta} />
      </nav>
    </header>
  );
}
