import { z } from "zod";

export const contactFormSchema = z.object({
  message: z.string().trim().min(1, "Escreva a sua mensagem").max(2000),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;

/** The WhatsApp text is exactly what the visitor wrote. */
export function buildContactMessage(v: ContactFormValues): string {
  return v.message;
}
