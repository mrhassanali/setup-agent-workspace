/**
 * Platform-level site settings for the Smart Healthcare landing page.
 *
 * This is not tenant (county) configuration: it must never contain
 * county-specific names or values. Colors are referenced by token name only;
 * the actual values live in `src/app/globals.css`.
 */

/** Section ids shared by the navbar, page sections and tests. */
export const sectionIds = {
  stats: "stats",
  features: "features",
  howItWorks: "how-it-works",
  careCategories: "care-categories",
  forCounties: "for-counties",
  testimonials: "testimonials",
  faq: "faq",
  requestDemo: "request-demo",
} as const;

export type SectionKey = keyof typeof sectionIds;
export type SectionId = (typeof sectionIds)[SectionKey];

export type NavItem = {
  label: string;
  sectionId: SectionId;
  href: `#${SectionId}`;
};

export type BrandColorToken = "primary" | "primary-foreground" | "accent" | "accent-text";

export type SiteConfig = {
  name: string;
  description: string;
  contactEmail: string;
  url: string;
  nav: readonly NavItem[];
  cta: NavItem;
  brandColors: Readonly<Record<"primary" | "onPrimary" | "accent" | "accentText", BrandColorToken>>;
};

export const DEFAULT_SITE_URL = "http://localhost:3000";

/** Returns the site URL from `NEXT_PUBLIC_SITE_URL`, falling back to localhost. No trailing slash. */
export function resolveSiteUrl(
  value: string | undefined = process.env.NEXT_PUBLIC_SITE_URL,
): string {
  const trimmed = value?.trim();
  return (trimmed ? trimmed : DEFAULT_SITE_URL).replace(/\/+$/, "");
}

function navItem(label: string, sectionId: SectionId): NavItem {
  return { label, sectionId, href: `#${sectionId}` };
}

export const siteConfig: SiteConfig = {
  name: "Smart Healthcare",
  description:
    "Smart Healthcare helps counties and healthcare organizations connect residents with the right care, right when they need it.",
  // TODO: replace with the real contact email (open question 3).
  contactEmail: "hello@example.com",
  url: resolveSiteUrl(),
  nav: [
    navItem("Features", sectionIds.features),
    navItem("How It Works", sectionIds.howItWorks),
    navItem("For Counties", sectionIds.forCounties),
    navItem("FAQ", sectionIds.faq),
  ],
  cta: navItem("Request a Demo", sectionIds.requestDemo),
  brandColors: {
    primary: "primary",
    onPrimary: "primary-foreground",
    accent: "accent",
    accentText: "accent-text",
  },
};
