"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig, type NavItem } from "@/config/site";

export type NavbarMobileProps = {
  items: readonly NavItem[];
  cta: NavItem;
};

/** Scrolls to an in-page anchor and records it in the URL hash. */
function goToAnchor(href: NavItem["href"]) {
  if (window.location.hash === href) {
    document.getElementById(href.slice(1))?.scrollIntoView();
  } else {
    window.location.hash = href;
  }
}

/**
 * Mobile navigation (below `md`): a hamburger button that opens a Sheet with the
 * nav links and the CTA. Choosing a link closes the sheet, then scrolls to the
 * section. Escape or the close button closes it and returns focus to the trigger.
 */
export function NavbarMobile({ items, cta }: NavbarMobileProps) {
  const [open, setOpen] = useState(false);
  const pendingHref = useRef<NavItem["href"] | null>(null);

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, href: NavItem["href"]) {
    // Wait until the sheet has closed (and released its scroll lock) before navigating.
    event.preventDefault();
    pendingHref.current = href;
    setOpen(false);
  }

  function handleCloseAutoFocus(event: Event) {
    const href = pendingHref.current;
    if (!href) return; // Escape / close button: focus returns to the trigger.
    pendingHref.current = null;
    event.preventDefault();
    window.requestAnimationFrame(() => goToAnchor(href));
  }

  const linkClass =
    "focus-visible:ring-ring flex min-h-11 w-full items-center rounded-md px-3 text-base font-medium hover:bg-muted focus-visible:ring-2 focus-visible:outline-none";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11 md:hidden" aria-label="Open menu">
          <MenuIcon className="size-6" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        onCloseAutoFocus={handleCloseAutoFocus}
        className="w-4/5 max-w-sm"
      >
        <SheetHeader className="flex-row items-center justify-between gap-2">
          <SheetTitle>{siteConfig.name}</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Close menu">
              <XIcon className="size-6" aria-hidden="true" />
            </Button>
          </SheetClose>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-1 flex-col gap-6 px-4 pb-6">
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.sectionId}>
                <a
                  href={item.href}
                  className={linkClass}
                  onClick={(event) => handleLinkClick(event, item.href)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Button asChild className="h-11 w-full text-base font-semibold">
            <a href={cta.href} onClick={(event) => handleLinkClick(event, cta.href)}>
              {cta.label}
            </a>
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
