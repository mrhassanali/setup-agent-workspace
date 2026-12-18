"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { demoRequest } from "@/content/landing";
import {
  demoRequestDefaultValues,
  demoRequestSchema,
  submitDemoRequest,
  type DemoRequestData,
  type DemoRequestFormValues,
} from "@/lib/demo-request";

/**
 * Like `FormControl`, but `aria-describedby` only points at the error message
 * while there is one (no dangling id to a description that is never rendered).
 */
function FieldControl(props: ComponentProps<typeof FormControl>) {
  const { error, formMessageId } = useFormField();
  return <FormControl aria-describedby={error ? formMessageId : undefined} {...props} />;
}

// Larger touch targets than the shadcn defaults, and red-on-white errors so
// they keep AA contrast inside the white card on the dark teal section.
const controlClass = "h-11 bg-background text-base md:text-sm";
const labelClass = "text-foreground data-[error=true]:text-destructive";
const messageClass = "text-destructive font-medium";

/**
 * Client-side "Request a demo" form. Validation uses the zod schema from
 * `src/lib/demo-request.ts`; react-hook-form moves focus to the first invalid
 * field on submit. A valid submit calls the local `submitDemoRequest` stub
 * (no network request), shows a success toast and resets the form.
 */
export function DemoRequestForm({ labelledBy }: { labelledBy?: string }) {
  const { fields, roleOptions, optionalLabel, submitLabel, submittingLabel, success } = demoRequest;

  const form = useForm<DemoRequestFormValues, unknown, DemoRequestData>({
    resolver: zodResolver(demoRequestSchema),
    defaultValues: demoRequestDefaultValues,
    shouldFocusError: true,
  });

  async function onSubmit(values: DemoRequestData) {
    await submitDemoRequest(values);
    toast.success(success.title, { description: success.description });
    form.reset(demoRequestDefaultValues);
  }

  const { isSubmitting } = form.formState;

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        aria-labelledby={labelledBy}
        data-testid="demo-request-form"
        className="bg-card text-card-foreground mx-auto grid max-w-2xl gap-5 rounded-xl border p-5 shadow-sm sm:grid-cols-2 sm:p-8"
      >
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{fields.fullName.label}</FormLabel>
              <FieldControl>
                <Input
                  {...field}
                  autoComplete="name"
                  aria-required="true"
                  placeholder={fields.fullName.placeholder}
                  className={controlClass}
                />
              </FieldControl>
              <FormMessage className={messageClass} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="workEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{fields.workEmail.label}</FormLabel>
              <FieldControl>
                <Input
                  {...field}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  aria-required="true"
                  placeholder={fields.workEmail.placeholder}
                  className={controlClass}
                />
              </FieldControl>
              <FormMessage className={messageClass} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="organization"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{fields.organization.label}</FormLabel>
              <FieldControl>
                <Input
                  {...field}
                  autoComplete="organization"
                  aria-required="true"
                  placeholder={fields.organization.placeholder}
                  className={controlClass}
                />
              </FieldControl>
              <FormMessage className={messageClass} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{fields.role.label}</FormLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                disabled={field.disabled}
              >
                <FieldControl>
                  <SelectTrigger
                    ref={field.ref}
                    onBlur={field.onBlur}
                    aria-required="true"
                    className={`${controlClass} w-full`}
                  >
                    <SelectValue placeholder={fields.role.placeholder} />
                  </SelectTrigger>
                </FieldControl>
                <SelectContent position="popper" className="motion-reduce:animate-none">
                  {roleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="min-h-10">
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className={messageClass} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className={labelClass}>
                {fields.message.label}
                <span className="text-muted-foreground font-normal">{optionalLabel}</span>
              </FormLabel>
              <FieldControl>
                <Textarea
                  {...field}
                  rows={4}
                  placeholder={fields.message.placeholder}
                  className="bg-background min-h-28 text-base md:text-sm"
                />
              </FieldControl>
              <FormMessage className={messageClass} />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="focus-visible:ring-ring h-11 w-full px-6 text-base font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 sm:col-span-2 sm:w-auto sm:justify-self-start"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </form>
    </Form>
  );
}
