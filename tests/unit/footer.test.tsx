import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PrivacyPage, { metadata } from "@/app/privacy/page";
import { LOGO_ALT } from "@/components/common/logo";
import { MAIN_CONTENT_ID } from "@/components/common/skip-link";
import { Footer, resolveFooterLink } from "@/components/sections/footer";
import { siteConfig } from "@/config/site";
import { footer, privacy } from "@/content/landing";

const footerSource = readFileSync(
  join(process.cwd(), "src/components/sections/footer.tsx"),
  "utf8",
);

describe("Footer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the footer landmark with the logo and description from landing.ts", () => {
    render(<Footer />);
    const contentinfo = screen.getByRole("contentinfo");
    expect(within(contentinfo).getByRole("img", { name: LOGO_ALT })).toBeInTheDocument();
    expect(within(contentinfo).getByText(footer.description)).toBeInTheDocument();
  });

  it("renders the Product, Company and Legal columns from landing.ts", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    const headings = within(nav)
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(footer.columns.map((column) => column.title));
    expect(headings).toEqual(["Product", "Company", "Legal"]);
  });

  it("links Product items to page sections, working from any page", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "Features" })).toHaveAttribute(
      "href",
      "/#features",
    );
    expect(within(nav).getByRole("link", { name: "How It Works" })).toHaveAttribute(
      "href",
      "/#how-it-works",
    );
    expect(within(nav).getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/#faq");
  });

  it("follows the open question 4 fallback: About -> #for-counties, Contact -> mailto, Terms hidden", () => {
    render(<Footer />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/#for-counties",
    );
    expect(within(nav).getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      `mailto:${siteConfig.contactEmail}`,
    );
    // No /terms page exists yet, so the footer must not link to a 404.
    expect(within(nav).queryByRole("link", { name: "Terms" })).not.toBeInTheDocument();
    expect(resolveFooterLink({ label: "Terms", href: "/terms" })).toBeNull();
  });

  it("links Privacy to /privacy", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  });

  it("shows the contact email from siteConfig as a mailto: link", () => {
    render(<Footer />);
    const email = screen.getByRole("link", { name: siteConfig.contactEmail });
    expect(email).toHaveAttribute("href", `mailto:${siteConfig.contactEmail}`);
  });

  it("shows the emergency note", () => {
    render(<Footer />);
    expect(screen.getByTestId("footer-emergency-note")).toHaveTextContent(
      "In an emergency, call 911. For a mental health crisis, call or text 988.",
    );
    expect(footer.emergencyNote).toBe(
      "In an emergency, call 911. For a mental health crisis, call or text 988.",
    );
  });

  it("computes the copyright year from the current date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2031-06-15T12:00:00Z"));
    const { unmount } = render(<Footer />);
    expect(screen.getByText(/©\s*2031/)).toHaveTextContent(
      `© 2031 ${siteConfig.name}. ${footer.rightsReserved}`,
    );
    unmount();

    vi.setSystemTime(new Date("2042-01-02T12:00:00Z"));
    render(<Footer />);
    expect(screen.getByText(/©\s*2042/)).toBeInTheDocument();
    expect(footerSource).toContain("new Date().getFullYear()");
  });

  it("does not hardcode the contact email or site name", () => {
    expect(footerSource).not.toContain(siteConfig.contactEmail);
    expect(footerSource).not.toContain(`"${siteConfig.name}"`);
  });
});

describe("/privacy page", () => {
  it("exports its own metadata from landing.ts", () => {
    expect(metadata.title).toBe(privacy.title);
    expect(metadata.description).toBe(privacy.metaDescription);
  });

  it("renders one h1, the placeholder sections, main content, footer and a link back home", () => {
    render(<PrivacyPage />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(privacy.title);
    expect(screen.getByText(privacy.intro)).toBeInTheDocument();
    for (const section of privacy.sections) {
      expect(screen.getByRole("heading", { level: 2, name: section.heading })).toBeInTheDocument();
    }
    expect(screen.getByRole("main")).toHaveAttribute("id", MAIN_CONTENT_ID);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: privacy.backLink.label })).toHaveAttribute(
      "href",
      privacy.backLink.href,
    );
  });
});
