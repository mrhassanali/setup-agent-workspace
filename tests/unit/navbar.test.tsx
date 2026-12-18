import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Navbar, NAVBAR_SCROLL_THRESHOLD } from "@/components/sections/navbar";
import { siteConfig } from "@/config/site";

const NAV_LABELS = ["Features", "How It Works", "For Counties", "FAQ"];

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true });
}

beforeEach(() => {
  setScrollY(0);
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 0;
  });
  window.location.hash = "";
});

afterEach(() => {
  vi.unstubAllGlobals();
  setScrollY(0);
});

function getMainNav() {
  return screen.getByRole("navigation", { name: "Main" });
}

describe("Navbar", () => {
  it("is a sticky header > nav", () => {
    const { container } = render(<Navbar />);
    const header = container.querySelector("header")!;
    expect(header).toHaveClass("sticky", "top-0");
    expect(header.querySelector(":scope > nav")).toBe(getMainNav());
  });

  it("is transparent at the top and solid with a shadow after scrolling", () => {
    const { container } = render(<Navbar />);
    const header = container.querySelector("header")!;
    expect(header).toHaveAttribute("data-scrolled", "false");
    expect(header).toHaveClass("bg-transparent", "shadow-none");

    act(() => {
      setScrollY(NAVBAR_SCROLL_THRESHOLD + 100);
      window.dispatchEvent(new Event("scroll"));
    });
    expect(header).toHaveAttribute("data-scrolled", "true");
    expect(header).toHaveClass("shadow-md");
    expect(header).not.toHaveClass("bg-transparent");

    act(() => {
      setScrollY(0);
      window.dispatchEvent(new Event("scroll"));
    });
    expect(header).toHaveAttribute("data-scrolled", "false");
  });

  it("uses only motion-safe transitions", () => {
    const { container } = render(<Navbar />);
    const header = container.querySelector("header")!;
    for (const cls of header.className.split(/\s+/)) {
      if (/^(transition|duration|ease|animate)/.test(cls)) {
        throw new Error(`unscoped motion class: ${cls}`);
      }
    }
  });

  it("shows the logo with the site name, linking home", () => {
    render(<Navbar />);
    const logo = within(getMainNav()).getByRole("img", { name: siteConfig.name });
    expect(logo.closest("a")).toHaveAttribute("href", "/");
  });

  it("shows the desktop links from siteConfig and the Request a Demo button", () => {
    render(<Navbar />);
    const nav = getMainNav();
    expect(siteConfig.nav.map((item) => item.label)).toEqual(NAV_LABELS);
    for (const item of siteConfig.nav) {
      expect(within(nav).getByRole("link", { name: item.label })).toHaveAttribute(
        "href",
        item.href,
      );
    }
    const cta = within(nav).getByRole("link", { name: "Request a Demo" });
    expect(cta).toHaveAttribute("href", "#request-demo");
    // Desktop links are hidden below md.
    expect(within(nav).getByRole("link", { name: "Features" }).closest("div")).toHaveClass(
      "hidden",
      "md:flex",
    );
  });
});

describe("Navbar mobile menu", () => {
  function getTrigger() {
    return screen.getByRole("button", { name: "Open menu" });
  }

  it("has a hamburger trigger with an accessible name, hidden at md and up, 44px", () => {
    render(<Navbar />);
    const trigger = getTrigger();
    expect(trigger).toHaveClass("md:hidden", "size-11");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("opens a sheet with the same links and the CTA, all 44px tall", async () => {
    render(<Navbar />);
    const trigger = getTrigger();
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    for (const item of [...siteConfig.nav, siteConfig.cta]) {
      const link = within(dialog).getByRole("link", { name: item.label });
      expect(link).toHaveAttribute("href", item.href);
      expect(link.className).toMatch(/\b(min-h-11|h-11)\b/);
    }
    expect(within(dialog).getByRole("button", { name: "Close menu" })).toHaveClass("size-11");
  });

  it("closes the sheet and navigates to the section when a link is tapped", async () => {
    render(<Navbar />);
    fireEvent.click(getTrigger());
    const dialog = await screen.findByRole("dialog");

    fireEvent.click(within(dialog).getByRole("link", { name: "How It Works" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(window.location.hash).toBe("#how-it-works"));
  });

  it("scrolls to the section even if the hash is already set", async () => {
    window.location.hash = "#faq";
    const target = document.createElement("section");
    target.id = "faq";
    target.scrollIntoView = vi.fn();
    document.body.appendChild(target);

    render(<Navbar />);
    fireEvent.click(getTrigger());
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("link", { name: "FAQ" }));
    await waitFor(() => expect(target.scrollIntoView).toHaveBeenCalled());
    target.remove();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Navbar />);
    const trigger = getTrigger();
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
