import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { Icon, iconMap } from "@/components/common/icon";
import { Logo } from "@/components/common/logo";
import { Reveal } from "@/components/common/reveal";
import { Section, type SectionVariant } from "@/components/common/section";
import { MAIN_CONTENT_ID, SkipLink } from "@/components/common/skip-link";
import { CareCategoriesSection } from "@/components/sections/care-categories";
import { DemoRequestSection } from "@/components/sections/demo-request";
import { FaqSection } from "@/components/sections/faq";
import { FeaturesSection } from "@/components/sections/features";
import { ForCountiesSection } from "@/components/sections/for-counties";
import { HeroSection } from "@/components/sections/hero";
import { HowItWorksSection } from "@/components/sections/how-it-works";
import { StatsSection } from "@/components/sections/stats";
import { TestimonialsSection } from "@/components/sections/testimonials";
import { sectionIds } from "@/config/site";
import * as landing from "@/content/landing";

vi.mock("next/font/google", () => ({
  Plus_Jakarta_Sans: () => ({ variable: "font-jakarta-mock", className: "" }),
}));

/** Required order of the sections inside <main> (hero has no anchor id). */
const MAIN_SECTION_ORDER = [
  null,
  sectionIds.stats,
  sectionIds.features,
  sectionIds.howItWorks,
  sectionIds.careCategories,
  sectionIds.forCounties,
  sectionIds.testimonials,
  sectionIds.faq,
  sectionIds.requestDemo,
];

function mockMatchMedia(reducedMotion: boolean) {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion: reduce") ? reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  vi.stubGlobal("matchMedia", matchMedia);
  return matchMedia;
}

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
  takeRecords = vi.fn(() => []);
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  trigger(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.instances = [];
});

describe("home page shell", () => {
  it("renders header > nav, main#main-content with 9 sections in order, and footer", () => {
    const { container } = render(<HomePage />);

    const header = container.querySelector("header");
    expect(header).not.toBeNull();
    expect(header!.querySelector("nav")).not.toBeNull();

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", MAIN_CONTENT_ID);
    expect(main).toHaveAttribute("tabindex", "-1");

    const sections = Array.from(main.children);
    expect(sections).toHaveLength(9);
    sections.forEach((section) => expect(section.tagName).toBe("SECTION"));
    expect(sections.map((s) => s.getAttribute("id"))).toEqual(MAIN_SECTION_ORDER);
    expect(within(sections[0] as HTMLElement).getByRole("heading", { level: 1 })).toBeVisible();

    expect(screen.getByRole("contentinfo").tagName).toBe("FOOTER");
    // header, main, footer in that order.
    const landmarks = Array.from(container.children).map((el) => el.tagName);
    expect(landmarks).toEqual(["HEADER", "MAIN", "FOOTER"]);
  });

  it("has exactly one h1", () => {
    render(<HomePage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

describe("section stubs", () => {
  const stubs: [string, ComponentType, string | null, string, 1 | 2][] = [
    ["hero", HeroSection, null, landing.hero.headline, 1],
    ["stats", StatsSection, sectionIds.stats, landing.stats.heading, 2],
    ["features", FeaturesSection, sectionIds.features, landing.features.heading, 2],
    ["how-it-works", HowItWorksSection, sectionIds.howItWorks, landing.howItWorks.heading, 2],
    [
      "care-categories",
      CareCategoriesSection,
      sectionIds.careCategories,
      landing.careCategories.heading,
      2,
    ],
    ["for-counties", ForCountiesSection, sectionIds.forCounties, landing.forCounties.heading, 2],
    ["testimonials", TestimonialsSection, sectionIds.testimonials, landing.testimonials.heading, 2],
    ["faq", FaqSection, sectionIds.faq, landing.faq.heading, 2],
    ["demo-request", DemoRequestSection, sectionIds.requestDemo, landing.demoRequest.heading, 2],
  ];

  it.each(stubs)(
    "%s renders a labelled section with its id and heading",
    (_n, Stub, id, heading, level) => {
      const { container } = render(<Stub />);
      const section = container.querySelector("section");
      expect(section).not.toBeNull();
      expect(section!.getAttribute("id")).toBe(id);
      const h = screen.getByRole("heading", { level, name: heading });
      expect(section).toContainElement(h);
      // The section is a named region labelled by its heading.
      expect(screen.getByRole("region", { name: heading })).toBe(section);
    },
  );

  it("navbar renders header > nav with the site nav links and CTA", () => {
    const { container } = render(<HomePage />);
    const nav = container.querySelector("header > nav") as HTMLElement;
    expect(nav).not.toBeNull();
    for (const label of ["Features", "How It Works", "For Counties", "FAQ", "Request a Demo"]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
  });
});

describe("Section", () => {
  const variants: [SectionVariant, string][] = [
    ["default", "bg-background"],
    ["muted", "bg-muted"],
    ["primary", "bg-primary"],
  ];

  it.each(variants)("variant %s uses token class %s and scroll-margin-top", (variant, cls) => {
    const { container } = render(<Section id="x" variant={variant} heading="Title" />);
    const section = container.querySelector("section")!;
    expect(section).toHaveClass(cls, "scroll-mt-20");
    expect(section).toHaveAttribute("data-variant", variant);
    expect(section.className).not.toMatch(/#[0-9a-f]{3,8}\b|\[(?:#|rgb|hsl|oklch)/i);
  });

  it("defaults to the default variant and h2 heading labelled by id", () => {
    const { container } = render(<Section id="demo" heading="Demo" intro="Intro text" />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("data-variant", "default");
    expect(section).toHaveAttribute("aria-labelledby", "demo-heading");
    expect(screen.getByRole("heading", { level: 2, name: "Demo" })).toHaveAttribute(
      "id",
      "demo-heading",
    );
    expect(screen.getByText("Intro text")).toBeInTheDocument();
  });
});

describe("Reveal", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  it("shows content immediately when reduced motion is requested", () => {
    mockMatchMedia(true);
    render(
      <Reveal>
        <p>Revealed</p>
      </Reveal>,
    );
    const wrapper = screen.getByText("Revealed").parentElement!;
    expect(wrapper).toHaveAttribute("data-reveal", "visible");
    expect(wrapper.className).not.toMatch(/opacity-0/);
    expect(wrapper.className).not.toMatch(/translate-y/);
    expect(MockIntersectionObserver.instances).toHaveLength(0);
  });

  it("animates in only via motion-safe classes when motion is allowed", () => {
    mockMatchMedia(false);
    render(
      <Reveal>
        <p>Animated</p>
      </Reveal>,
    );
    const wrapper = screen.getByText("Animated").parentElement!;
    expect(wrapper).toHaveAttribute("data-reveal", "hidden");
    expect(wrapper).toHaveClass("motion-safe:opacity-0", "motion-safe:translate-y-6");
    // Every motion/hiding class is scoped to motion-safe.
    for (const cls of wrapper.className.split(/\s+/)) {
      if (/opacity|translate|transition|duration|ease/.test(cls)) {
        expect(cls.startsWith("motion-safe:")).toBe(true);
      }
    }

    expect(MockIntersectionObserver.instances).toHaveLength(1);
    act(() => MockIntersectionObserver.instances[0].trigger(true));
    expect(wrapper).toHaveAttribute("data-reveal", "visible");
    expect(wrapper).not.toHaveClass("motion-safe:opacity-0");
    expect(MockIntersectionObserver.instances[0].disconnect).toHaveBeenCalled();
  });

  it("shows content when IntersectionObserver is unavailable", () => {
    mockMatchMedia(false);
    vi.stubGlobal("IntersectionObserver", undefined);
    render(
      <Reveal>
        <p>Fallback</p>
      </Reveal>,
    );
    expect(screen.getByText("Fallback").parentElement).toHaveAttribute("data-reveal", "visible");
  });
});

describe("Icon", () => {
  it("maps every content icon name to a lucide component", () => {
    expect(Object.keys(iconMap).sort()).toEqual([...landing.iconNames].sort());
  });

  it.each(landing.iconNames)("%s renders an aria-hidden svg by default", (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("is exposed with role img when given an aria-label", () => {
    render(<Icon name="Phone" aria-label="Call" />);
    const svg = screen.getByRole("img", { name: "Call" });
    expect(svg).not.toHaveAttribute("aria-hidden");
  });
});

describe("Logo", () => {
  it("renders public/logo.svg through next/image with alt text", () => {
    render(<Logo />);
    const img = screen.getByRole("img", { name: "Smart Healthcare" });
    expect(img.getAttribute("src")).toContain("logo.svg");
  });

  it("logo.svg exists in public/", () => {
    const svg = readFileSync(join(process.cwd(), "public/logo.svg"), "utf8");
    expect(svg).toMatch(/^<svg[\s>]/);
    expect(svg).toContain("Smart Healthcare");
  });
});

describe("root layout", () => {
  async function renderLayout() {
    const { default: RootLayout } = await import("@/app/layout");
    const html = renderToStaticMarkup(
      <RootLayout>
        <HomePage />
      </RootLayout>,
    );
    return new DOMParser().parseFromString(html, "text/html");
  }

  it("mounts the Sonner Toaster exactly once", async () => {
    const doc = await renderLayout();
    expect(doc.querySelectorAll('section[aria-label^="Notifications"]')).toHaveLength(1);
    const source = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(source.match(/<Toaster\b/g)).toHaveLength(1);
  });

  it("puts the skip link first in tab order, targeting main", async () => {
    const doc = await renderLayout();
    const focusable = doc.body.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0] as HTMLAnchorElement;
    expect(first.textContent).toBe("Skip to content");
    expect(first.getAttribute("href")).toBe(`#${MAIN_CONTENT_ID}`);
    expect(doc.getElementById(MAIN_CONTENT_ID)?.tagName).toBe("MAIN");
  });

  it("skip link is visually hidden until focused", () => {
    render(<SkipLink />);
    const link = screen.getByRole("link", { name: "Skip to content" });
    expect(link).toHaveClass("sr-only", "focus:not-sr-only");
  });
});
