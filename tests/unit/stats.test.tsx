import { act, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CountUp, formatCountUp } from "@/components/common/count-up";
import { StatsSection } from "@/components/sections/stats";
import { sectionIds } from "@/config/site";
import { stats } from "@/content/landing";

function mockMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce") ? reducedMotion : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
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

/** Manual requestAnimationFrame clock. */
let rafQueue: Map<number, FrameRequestCallback>;
let rafId: number;
function flushFrame(now: number) {
  const callbacks = [...rafQueue.values()];
  rafQueue.clear();
  callbacks.forEach((cb) => cb(now));
}

function animatedText(container: HTMLElement) {
  return container.querySelector("[data-count-up]")!.textContent;
}

beforeEach(() => {
  rafQueue = new Map();
  rafId = 0;
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((cb: FrameRequestCallback) => {
      rafId += 1;
      rafQueue.set(rafId, cb);
      return rafId;
    }),
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id: number) => rafQueue.delete(id)),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  MockIntersectionObserver.instances = [];
});

describe("StatsSection", () => {
  it("keeps the section id, muted variant and labelled heading", () => {
    mockMatchMedia(false);
    const { container } = render(<StatsSection />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("id", sectionIds.stats);
    expect(section).toHaveAttribute("data-variant", "muted");
    expect(screen.getByRole("region", { name: stats.heading })).toBe(section);
  });

  it("renders one card per stat from landing.ts with its label", () => {
    mockMatchMedia(false);
    render(<StatsSection />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(stats.items.length);
    expect(items).toHaveLength(4);
    stats.items.forEach((stat, i) => {
      expect(items[i]).toHaveTextContent(stat.label);
    });
  });

  it("uses a 2-column grid on mobile and 4 columns on desktop", () => {
    mockMatchMedia(false);
    render(<StatsSection />);
    const list = screen.getByRole("list");
    expect(list).toHaveClass("grid", "grid-cols-2", "lg:grid-cols-4");
  });

  it("server-rendered HTML contains every final value", () => {
    const html = renderToString(<StatsSection />);
    for (const stat of stats.items) {
      const finalText = formatCountUp(stat.value, "en-US", stat.prefix, stat.suffix);
      // React escapes "<" in text content.
      const escaped = finalText.replace(/</g, "&lt;");
      expect(html).toContain(escaped);
      expect(html).toContain(stat.label);
    }
    expect(html).toContain("2,500+");
  });

  it("exposes the final values to assistive tech even before counting", () => {
    mockMatchMedia(false);
    render(<StatsSection />);
    for (const stat of stats.items) {
      expect(
        screen.getByText(formatCountUp(stat.value, "en-US", stat.prefix, stat.suffix), {
          selector: ".sr-only",
        }),
      ).toBeInTheDocument();
    }
  });
});

describe("CountUp", () => {
  it("formats numbers with grouping, prefix and suffix", () => {
    expect(formatCountUp(2500, "en-US", "", "+")).toBe("2,500+");
    expect(formatCountUp(2, "en-US", "<", " min")).toBe("<2 min");
  });

  it("shows the final value immediately with reduced motion and never animates", () => {
    mockMatchMedia(true);
    const { container } = render(<CountUp value={2500} suffix="+" />);
    expect(animatedText(container)).toBe("2,500+");
    expect(MockIntersectionObserver.instances).toHaveLength(0);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("shows the final value when IntersectionObserver is unavailable", () => {
    mockMatchMedia(false);
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<CountUp value={10} suffix="+" />);
    expect(animatedText(container)).toBe("10+");
  });

  it("waits at 0 until in view, then counts up to the final value", () => {
    mockMatchMedia(false);
    const { container } = render(<CountUp value={2500} suffix="+" duration={1000} />);
    expect(animatedText(container)).toBe("0+");

    const observer = MockIntersectionObserver.instances.at(-1)!;
    expect(observer.observe).toHaveBeenCalled();

    act(() => observer.trigger(false));
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    expect(animatedText(container)).toBe("0+");

    act(() => observer.trigger(true));
    expect(observer.disconnect).toHaveBeenCalled();

    act(() => flushFrame(0));
    expect(animatedText(container)).toBe("0+");
    act(() => flushFrame(500));
    const mid = Number(animatedText(container)!.replace(/\D/g, ""));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(2500);
    act(() => flushFrame(1000));
    expect(animatedText(container)).toBe("2,500+");
    // Animation finished: no more frames queued.
    expect(rafQueue.size).toBe(0);
  });

  it("runs only once", () => {
    mockMatchMedia(false);
    const { container, rerender } = render(<CountUp value={7} duration={100} />);
    const observer = MockIntersectionObserver.instances.at(-1)!;
    act(() => observer.trigger(true));
    act(() => flushFrame(0));
    act(() => flushFrame(100));
    expect(animatedText(container)).toBe("7");

    const observersBefore = MockIntersectionObserver.instances.length;
    // Re-render with a changed prop re-runs the effect; it must not reset to 0.
    rerender(<CountUp value={7} duration={200} />);
    expect(animatedText(container)).toBe("7");
    expect(MockIntersectionObserver.instances).toHaveLength(observersBefore);
  });

  it("restores the final value if unmounted mid-count", () => {
    mockMatchMedia(false);
    const { container, unmount } = render(<CountUp value={100} duration={1000} />);
    const node = container.querySelector("[data-count-up]")!;
    act(() => MockIntersectionObserver.instances.at(-1)!.trigger(true));
    act(() => flushFrame(0));
    act(() => flushFrame(200));
    unmount();
    expect(node.textContent).toBe("100");
    expect(rafQueue.size).toBe(0);
  });

  it("hides the animated digits from screen readers", () => {
    mockMatchMedia(false);
    const { container } = render(<CountUp value={10} />);
    expect(container.querySelector("[data-count-up]")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".sr-only")).toHaveTextContent("10");
  });
});
