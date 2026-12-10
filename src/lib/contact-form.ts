import { z } from "zod";

export const CONTACT_SUBJECTS = [
  "Informação sobre produtos",
  "Pedido de orçamento",
  "Disponibilidade de produtos",
  "Visita às nossas lojas",
  "Outro assunto",
] as const;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Indique o seu nome completo").max(120),
  email: z.string().trim().email("Indique um e-mail válido").max(255),
  phone: z.string().trim().regex(/^\+?[0-9 ]{6,20}$/, "Indique um número válido (ex.: +351 912 345 678)"),
  subject: z.enum(CONTACT_SUBJECTS, { error: "Escolha um assunto" }),
  message: z.string().trim().min(10, "Escreva pelo menos 10 caracteres").max(2000),
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;

export function buildContactMessage(v: ContactFormValues): string {
  return [
    "Olá! Gostaria de falar com a NOSSO LAR.",
    "",
    `Nome: ${v.name}`,
    `E-mail: ${v.email}`,
    `Telefone: ${v.phone}`,
    `Assunto: ${v.subject}`,
    "",
    "Mensagem:",
    v.message,
  ].join("\n");
}
