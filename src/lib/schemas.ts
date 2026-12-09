// Validation shared by the admin forms. The database enforces the same limits again.
import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres`);

export const productSchema = z.object({
  name: text(120).min(1, "Informe o nome do produto"),
  reference_code: text(40).min(1, "Informe o código de referência"),
  description: text(5000),
  price_per_box: z
    .number({ error: "Preço inválido" })
    .min(0, "O preço não pode ser negativo")
    .max(99_999_999, "Preço demasiado alto")
    .nullable(),
  pieces_per_box: z
    .number({ error: "Quantidade inválida" })
    .int("Use um número inteiro")
    .positive("Deve ser maior que zero")
    .max(100_000, "Quantidade demasiado alta")
    .nullable(),
  piece_dimensions: text(80),
  coverage_per_box_m2: z
    .number({ error: "Área inválida" })
    .positive("Deve ser maior que zero")
    .max(99_999, "Área demasiado alta")
    .nullable(),
  material: text(120),
  finish: text(120),
  colors: text(200),
  in_stock: z.boolean(),
  is_featured: z.boolean(),
  is_published: z.boolean(),
  environment_ids: z.array(z.string().min(1)).max(100),
});
export type ProductInput = z.infer<typeof productSchema>;

export const environmentSchema = z.object({
  name: text(80).min(1, "Informe o nome do ambiente"),
  description: text(2000),
  sort_order: z.number({ error: "Ordem inválida" }).int("Use um número inteiro").min(0).max(9999),
  is_published: z.boolean(),
  image_url: z.string().max(1000).nullable(),
  product_ids: z.array(z.string().min(1)).max(2000),
});
export type EnvironmentInput = z.infer<typeof environmentSchema>;

export const settingsSchema = z.object({
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^(\d{8,15})?$/, "Use apenas números, com o código do país (ex.: 351912345678)"),
  phone_number: z
    .string()
    .trim()
    .regex(/^(\+?[0-9 ]{6,20})?$/, "Use apenas números, espaços e o sinal + (ex.: +351 912 345 678)"),
  contact_email: z.union([z.literal(""), z.string().trim().email("E-mail inválido").max(255)]),
  address: text(300),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

export const credentialsSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres").max(72, "Senha demasiado longa"),
});

/** First message per field, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}
