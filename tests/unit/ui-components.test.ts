import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const components = [
  "button",
  "card",
  "badge",
  "accordion",
  "sheet",
  "navigation-menu",
  "input",
  "textarea",
  "label",
  "select",
  "separator",
  "sonner",
  "form",
];

describe("shadcn/ui components", () => {
  it.each(components)("src/components/ui/%s.tsx exists", (name) => {
    expect(existsSync(join(process.cwd(), "src/components/ui", `${name}.tsx`))).toBe(true);
  });

  it("cn merges Tailwind classes", async () => {
    const { cn } = await import("@/lib/utils");
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4");
  });

  it("Button renders with the primary token classes", async () => {
    const { render, screen } = await import("@testing-library/react");
    const { createElement } = await import("react");
    const { Button } = await import("@/components/ui/button");
    render(createElement(Button, null, "Request a Demo"));
    expect(screen.getByRole("button", { name: "Request a Demo" })).toHaveClass("bg-primary");
  });
});
