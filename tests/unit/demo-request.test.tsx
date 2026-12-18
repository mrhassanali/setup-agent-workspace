import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { DemoRequestSection } from "@/components/sections/demo-request";
import { sectionIds } from "@/config/site";
import { demoRequest } from "@/content/landing";
import {
  createDemoRequestSchema,
  demoRequestDefaultValues,
  demoRequestSchema,
  submitDemoRequest,
} from "@/lib/demo-request";

const { toastSuccess } = vi.hoisted(() => ({ toastSuccess: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: toastSuccess } }));

const submitSpy = vi.hoisted(() => vi.fn());
vi.mock("@/lib/demo-request", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/demo-request")>();
  submitSpy.mockImplementation(actual.submitDemoRequest);
  return { ...actual, submitDemoRequest: submitSpy };
});

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const sectionSource = read("src/components/sections/demo-request.tsx");
const formSource = read("src/components/sections/demo-request-form.tsx");
const libSource = read("src/lib/demo-request.ts");

const { fields, errors, roleOptions } = demoRequest;

const valid = {
  fullName: "Alex Example",
  workEmail: "alex@example.org",
  organization: "Example Health",
  role: roleOptions[0].value,
  message: "",
};

beforeAll(() => {
  // Radix Select uses pointer capture and scrollIntoView, which jsdom lacks.
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("demoRequestSchema", () => {
  it("accepts valid values and trims them", () => {
    const result = demoRequestSchema.safeParse({
      ...valid,
      fullName: "  Alex Example  ",
      workEmail: " alex@example.org ",
      message: " Hello ",
    });
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      fullName: "Alex Example",
      workEmail: "alex@example.org",
      message: "Hello",
    });
  });

  it("reports a required error for every required field when empty", () => {
    const result = demoRequestSchema.safeParse(demoRequestDefaultValues);
    expect(result.success).toBe(false);
    const messages = Object.fromEntries(
      result.error!.issues.map((issue) => [issue.path[0], issue.message]),
    );
    expect(messages).toEqual({
      fullName: errors.fullNameRequired,
      workEmail: errors.workEmailRequired,
      organization: errors.organizationRequired,
      role: errors.roleRequired,
    });
  });

  it("treats whitespace-only values as empty", () => {
    const result = demoRequestSchema.safeParse({ ...valid, fullName: "   ", organization: " " });
    expect(result.success).toBe(false);
    expect(result.error!.issues.map((i) => i.message)).toEqual([
      errors.fullNameRequired,
      errors.organizationRequired,
    ]);
  });

  it.each(["not-an-email", "a@", "@b.org", "a b@c.org"])(
    "rejects the invalid email %s",
    (email) => {
      const result = demoRequestSchema.safeParse({ ...valid, workEmail: email });
      expect(result.success).toBe(false);
      expect(result.error!.issues).toHaveLength(1);
      expect(result.error!.issues[0]).toMatchObject({
        path: ["workEmail"],
        message: errors.workEmailInvalid,
      });
    },
  );

  it("only accepts role values from landing.ts", () => {
    for (const option of roleOptions) {
      expect(demoRequestSchema.safeParse({ ...valid, role: option.value }).success).toBe(true);
    }
    const result = demoRequestSchema.safeParse({ ...valid, role: "made-up" });
    expect(result.error!.issues[0].message).toBe(errors.roleRequired);
  });

  it("keeps the message optional and enforces the max length", () => {
    const max = demoRequest.messageMaxLength;
    expect(demoRequestSchema.safeParse({ ...valid, message: "" }).success).toBe(true);
    expect(demoRequestSchema.safeParse({ ...valid, message: "x".repeat(max) }).success).toBe(true);
    const result = demoRequestSchema.safeParse({ ...valid, message: "x".repeat(max + 1) });
    expect(result.error!.issues[0]).toMatchObject({
      path: ["message"],
      message: errors.messageTooLong,
    });
  });

  it("reads its limits and messages from the content passed in", () => {
    const schema = createDemoRequestSchema({
      ...demoRequest,
      messageMaxLength: 3,
      errors: { ...errors, messageTooLong: "Too long" },
    });
    const result = schema.safeParse({ ...valid, message: "abcd" });
    expect(result.error!.issues[0].message).toBe("Too long");
  });
});

describe("submitDemoRequest", () => {
  it("is a local stub with a TODO that makes no network request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const actual = await vi.importActual<typeof import("@/lib/demo-request")>("@/lib/demo-request");
    await expect(actual.submitDemoRequest(valid)).resolves.toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    expect(libSource).toContain("// TODO: wire to API");
    expect(libSource).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|https?:\/\//);
  });
});

function getControls() {
  return {
    fullName: screen.getByLabelText(fields.fullName.label),
    workEmail: screen.getByLabelText(fields.workEmail.label),
    organization: screen.getByLabelText(fields.organization.label),
    role: screen.getByRole("combobox", { name: fields.role.label }),
    message: screen.getByLabelText(new RegExp(`^${fields.message.label}`)),
    submit: screen.getByRole("button", { name: demoRequest.submitLabel }),
  };
}

function pickRole(trigger: HTMLElement, label: string) {
  fireEvent.keyDown(trigger, { key: "Enter" });
  const option = screen.getByRole("option", { name: label });
  fireEvent.click(option);
}

describe("DemoRequestSection", () => {
  it("is a dark teal section with the request-demo id, heading and text from landing.ts", () => {
    const { container } = render(<DemoRequestSection />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("id", sectionIds.requestDemo);
    expect(section).toHaveAttribute("id", "request-demo");
    expect(section).toHaveAttribute("data-variant", "primary");
    expect(section).toHaveClass("bg-primary", "text-primary-foreground");
    expect(screen.getByRole("region", { name: demoRequest.heading })).toBe(section);
    expect(screen.getByRole("heading", { level: 2, name: demoRequest.heading })).toBeVisible();
    expect(screen.getByText(demoRequest.text)).toBeInTheDocument();
    expect(screen.getByRole("form", { name: demoRequest.heading })).toBeInTheDocument();
  });

  it("renders every field with a visible label, and role options from landing.ts", () => {
    render(<DemoRequestSection />);
    const controls = getControls();
    for (const name of ["fullName", "workEmail", "organization", "role", "message"] as const) {
      const label = screen.getByText(fields[name].label, { selector: "label" });
      expect(label).toBeVisible();
      expect(label).toHaveAttribute("for", controls[name].id);
    }
    expect(screen.getByText(demoRequest.optionalLabel)).toBeInTheDocument();
    expect(controls.workEmail).toHaveAttribute("type", "email");
    for (const name of ["fullName", "workEmail", "organization", "role"] as const) {
      expect(controls[name]).toHaveAttribute("aria-required", "true");
      expect(controls[name]).toHaveAttribute("aria-invalid", "false");
      expect(controls[name]).not.toHaveAttribute("aria-describedby");
    }

    fireEvent.keyDown(controls.role, { key: "Enter" });
    const listbox = screen.getByRole("listbox");
    expect(
      within(listbox)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(roleOptions.map((o) => o.label));
  });

  it("shows linked errors for all required fields on an empty submit and focuses the first", async () => {
    render(<DemoRequestSection />);
    const controls = getControls();
    fireEvent.click(controls.submit);

    const required = {
      fullName: errors.fullNameRequired,
      workEmail: errors.workEmailRequired,
      organization: errors.organizationRequired,
      role: errors.roleRequired,
    } as const;

    for (const [name, message] of Object.entries(required)) {
      const control = controls[name as keyof typeof required];
      await waitFor(() => expect(control).toHaveAttribute("aria-invalid", "true"));
      const error = screen.getByText(message);
      expect(control.getAttribute("aria-describedby")).toBe(error.id);
      expect(control).toHaveAccessibleDescription(message);
    }
    expect(controls.message).toHaveAttribute("aria-invalid", "false");
    await waitFor(() => expect(controls.fullName).toHaveFocus());
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it("moves focus to the first invalid field when earlier fields are valid", async () => {
    render(<DemoRequestSection />);
    const controls = getControls();
    fireEvent.change(controls.fullName, { target: { value: valid.fullName } });
    fireEvent.change(controls.workEmail, { target: { value: valid.workEmail } });
    fireEvent.change(controls.organization, { target: { value: valid.organization } });
    fireEvent.click(controls.submit);
    await waitFor(() => expect(controls.role).toHaveFocus());
    expect(controls.role).toHaveAccessibleDescription(errors.roleRequired);
  });

  it("shows an email error for an invalid email", async () => {
    render(<DemoRequestSection />);
    const controls = getControls();
    fireEvent.change(controls.fullName, { target: { value: valid.fullName } });
    fireEvent.change(controls.workEmail, { target: { value: "not-an-email" } });
    fireEvent.click(controls.submit);
    await waitFor(() => expect(controls.workEmail).toHaveAttribute("aria-invalid", "true"));
    expect(controls.workEmail).toHaveAccessibleDescription(errors.workEmailInvalid);
    expect(controls.workEmail).toHaveFocus();
    expect(screen.queryByText(errors.workEmailRequired)).not.toBeInTheDocument();
  });

  it("shows the max length error for a long message", async () => {
    render(<DemoRequestSection />);
    const controls = getControls();
    fireEvent.change(controls.message, {
      target: { value: "x".repeat(demoRequest.messageMaxLength + 1) },
    });
    fireEvent.click(controls.submit);
    await waitFor(() => expect(controls.message).toHaveAttribute("aria-invalid", "true"));
    expect(controls.message).toHaveAccessibleDescription(errors.messageTooLong);
  });

  it("submits valid values to the stub, shows a success toast and resets the form", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<DemoRequestSection />);
    const controls = getControls();
    fireEvent.change(controls.fullName, { target: { value: valid.fullName } });
    fireEvent.change(controls.workEmail, { target: { value: valid.workEmail } });
    fireEvent.change(controls.organization, { target: { value: valid.organization } });
    pickRole(controls.role, roleOptions[1].label);
    expect(controls.role).toHaveTextContent(roleOptions[1].label);
    fireEvent.change(controls.message, { target: { value: "Hello" } });

    await act(async () => {
      fireEvent.click(controls.submit);
    });

    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
    expect(submitSpy.mock.calls[0][0]).toEqual({
      ...valid,
      role: roleOptions[1].value,
      message: "Hello",
    });
    await waitFor(() =>
      expect(toastSuccess).toHaveBeenCalledWith(demoRequest.success.title, {
        description: demoRequest.success.description,
      }),
    );
    await waitFor(() => expect(controls.fullName).toHaveValue(""));
    expect(controls.workEmail).toHaveValue("");
    expect(controls.organization).toHaveValue("");
    expect(controls.message).toHaveValue("");
    expect(controls.role).toHaveTextContent(fields.role.placeholder!);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("keeps the client boundary in the form only and hardcodes no copy or colors", () => {
    expect(sectionSource).not.toMatch(/^["']use client["']/m);
    expect(formSource).toMatch(/^["']use client["']/m);
    expect(formSource).toMatch(/from "@\/components\/ui\/select"/);
    expect(formSource).toMatch(/from "@\/components\/ui\/form"/);
    expect(formSource).not.toMatch(/fetch\(|action=|"use server"/);
    for (const source of [sectionSource, formSource]) {
      expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|\[(?:#|rgb|hsl|oklch)/i);
      expect(source).not.toContain(demoRequest.heading);
      for (const message of Object.values(errors)) expect(source).not.toContain(message);
      for (const option of roleOptions) expect(source).not.toContain(option.label);
    }
    expect(typeof submitDemoRequest).toBe("function");
  });
});
