import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { siteConfig } from "@/config/site";

// Stub from T4 (page shell). T5 builds the sticky/scroll/mobile behavior; keep header > nav.
export function Navbar() {
  return (
    <header className="bg-background border-b">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link href="/" className="rounded-md">
          <Logo priority />
        </Link>
        <ul className="flex flex-wrap items-center gap-4 text-sm font-medium">
          {siteConfig.nav.map((item) => (
            <li key={item.sectionId}>
              <a href={item.href} className="hover:text-primary rounded-sm">
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a href={siteConfig.cta.href} className="text-primary rounded-sm font-semibold">
              {siteConfig.cta.label}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
