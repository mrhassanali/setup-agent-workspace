import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { siteConfig } from "@/config/site";
import { footer, type FooterLink } from "@/content/landing";

/**
 * Internal page routes that exist today. Footer links to any other internal
 * route (for example `/terms`) are hidden until that page is built, so the
 * footer never links to a 404. Open question 4 in the E18-S01 plan is still
 * unanswered; hiding is the safest of the proposed options.
 * TODO: add "/terms" here once the Terms page exists (open question 4).
 */
export const PUBLISHED_ROUTES: ReadonlySet<string> = new Set(["/", "/privacy"]);

export type ResolvedFooterLink = {
  label: string;
  href: string;
  kind: "route" | "anchor" | "mailto";
};

/**
 * Turns a footer link from `landing.ts` into a concrete href, or `null` when
 * it should be hidden. Section anchors are prefixed with `/` so they also work
 * from other pages such as `/privacy`.
 */
export function resolveFooterLink(link: FooterLink): ResolvedFooterLink | null {
  if (link.contactEmail) {
    return { label: link.label, href: `mailto:${siteConfig.contactEmail}`, kind: "mailto" };
  }
  if (link.href.startsWith("#")) {
    return { label: link.label, href: `/${link.href}`, kind: "anchor" };
  }
  if (link.href.startsWith("/")) {
    return PUBLISHED_ROUTES.has(link.href)
      ? { label: link.label, href: link.href, kind: "route" }
      : null;
  }
  return { label: link.label, href: link.href, kind: "anchor" };
}

const linkClass =
  "text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-6 items-center rounded-sm py-1 text-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none motion-safe:transition-colors";

/**
 * Section 11: site footer. Description, link columns, emergency note and the
 * "rights reserved" text come from `footer` in `src/content/landing.ts`; the
 * site name and contact email come from `siteConfig`. Server Component.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const columns = footer.columns
    .map((column) => ({
      title: column.title,
      links: column.links
        .map(resolveFooterLink)
        .filter((link): link is ResolvedFooterLink => link !== null),
    }))
    .filter((column) => column.links.length > 0);

  return (
    <footer className="bg-muted text-foreground border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="min-w-0">
            <Link
              href="/"
              className="focus-visible:ring-ring inline-block rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <Logo />
            </Link>
            <p className="text-muted-foreground mt-4 max-w-md text-sm text-pretty">
              {footer.description}
            </p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className={`${linkClass} mt-4 gap-2 font-medium break-all`}
              data-testid="footer-contact-email"
            >
              <Mail aria-hidden="true" className="size-4 shrink-0" />
              {siteConfig.contactEmail}
            </a>
          </div>

          <nav aria-label="Footer" className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title} className="min-w-0" data-testid="footer-column">
                <h2 className="text-foreground text-sm font-semibold">{column.title}</h2>
                <ul className="mt-3 space-y-1">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.kind === "route" ? (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      ) : (
                        <a href={link.href} className={linkClass}>
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p
          className="bg-background text-foreground mt-10 flex items-start gap-3 rounded-xl border p-4 text-sm font-medium"
          data-testid="footer-emergency-note"
        >
          <Phone aria-hidden="true" className="text-primary mt-0.5 size-4 shrink-0" />
          <span>{footer.emergencyNote}</span>
        </p>

        <p className="text-muted-foreground mt-8 border-t pt-6 text-sm">
          &copy; {year} {siteConfig.name}. {footer.rightsReserved}
        </p>
      </div>
    </footer>
  );
}
