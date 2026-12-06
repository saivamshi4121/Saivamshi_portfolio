import { z } from "zod";
import { contactCopy } from "@/content/contact";

const { errors } = contactCopy;

const contactSchema = z.object({
  name: z.string({ error: errors.name }).trim().min(2, errors.name).max(80, errors.name),
  email: z.string({ error: errors.email }).trim().pipe(z.email({ error: errors.email }).max(254, errors.email)),
  message: z.string({ error: errors.message }).trim().min(10, errors.message).max(2000, errors.message),
});

export type ContactField = keyof z.infer<typeof contactSchema>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export function validateContact(input: unknown) {
  const result = contactSchema.safeParse(input);
  if (result.success) return result;

  const { fieldErrors } = z.flattenError(result.error);
  const fields: ContactErrors = {
    name: fieldErrors.name?.[0],
    email: fieldErrors.email?.[0],
    message: fieldErrors.message?.[0],
  };

  return { success: false as const, fields };
}
