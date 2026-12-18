import { z } from "zod";
import { demoRequest, type DemoRequestContent } from "@/content/landing";

/**
 * Builds the zod schema for the "Request a demo" form. Error messages, the
 * allowed role values and the message length limit all come from the content
 * passed in (by default `demoRequest` in `src/content/landing.ts`).
 */
export function createDemoRequestSchema(content: DemoRequestContent = demoRequest) {
  const { errors, roleOptions, messageMaxLength } = content;
  const roleValues = roleOptions.map((option) => option.value);

  return z.object({
    fullName: z.string().trim().min(1, errors.fullNameRequired),
    workEmail: z
      .string()
      .trim()
      .min(1, errors.workEmailRequired)
      .pipe(z.email(errors.workEmailInvalid)),
    organization: z.string().trim().min(1, errors.organizationRequired),
    role: z.string().refine((value) => roleValues.includes(value), errors.roleRequired),
    message: z.string().trim().max(messageMaxLength, errors.messageTooLong),
  });
}

export const demoRequestSchema = createDemoRequestSchema();

/** Raw form values (what the inputs hold). */
export type DemoRequestFormValues = z.input<typeof demoRequestSchema>;
/** Validated, trimmed values passed to `submitDemoRequest`. */
export type DemoRequestData = z.output<typeof demoRequestSchema>;

export const demoRequestDefaultValues: DemoRequestFormValues = {
  fullName: "",
  workEmail: "",
  organization: "",
  role: "",
  message: "",
};

export type DemoRequestResult = { ok: true };

/**
 * Local stub for sending a demo request. It does not make any network request
 * and does not store the data anywhere.
 */
export async function submitDemoRequest(data: DemoRequestData): Promise<DemoRequestResult> {
  // TODO: wire to API
  void data;
  return { ok: true };
}
