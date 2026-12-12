// Pure formatting helpers shared by the public catalog and the admin panel.

/** Price per box, e.g. 85 -> "€ 85,00". Returns null when no price is registered. */
export function formatPrice(value: number | null | undefined): string | null {
  if (value == null || Number.isNaN(value)) return null;
  const formatted = new Intl.NumberFormat("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: true,
  }).format(value);
  return `${formatted.replace(/\u00a0|\u202f/g, ".")} Kz`;
}


/** Decimal with a comma, e.g. 0.8 -> "0,80". */
export function formatDecimal(value: number | null | undefined, digits = 2): string | null {
  if (value == null || Number.isNaN(value)) return null;
  return value.toFixed(digits).replace(".", ",");
}

/** Parses "85,50" or "85.50" typed by the admin. Returns null for an empty field, NaN when invalid. */
export function parseDecimalInput(raw: string): number | null {
  const text = raw.trim().replace(/\s/g, "");
  if (text === "") return null;
  if (!/^\d+([.,]\d+)?$/.test(text)) return Number.NaN;
  return Number(text.replace(",", "."));
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export const GENERAL_WHATSAPP_MESSAGE =
  "Olá! Gostaria de obter mais informações sobre os mosaicos da NOSSO LAR.";

/** Automatic WhatsApp message for a product, in the wording the owner defined. */
export function productWhatsAppMessage(name: string, referenceCode: string): string {
  return `Olá! Tenho interesse no mosaico ${name}, referência ${referenceCode}. Gostaria de obter mais informações.`;
}

/** wa.me link, or null while no WhatsApp number is configured. */
export function buildWhatsAppUrl(number: string | null | undefined, message: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** tel: link, or null while no phone number is configured. */
export function buildTelUrl(phone: string | null | undefined): string | null {
  const cleaned = (phone ?? "").replace(/[^\d+]/g, "");
  if (cleaned.replace(/\D/g, "").length < 6) return null;
  return `tel:${cleaned}`;
}

/** WhatsApp numbers of the floating button; each click goes to one of them with equal chance. */
export const FLOATING_WHATSAPP_NUMBERS = ["244929819770", "244929836105"] as const;

/** Picks one of the floating-button numbers; `random` is a value in [0, 1). */
export function pickFloatingWhatsAppNumber(random: number = Math.random()): string {
  const index = Math.min(Math.floor(random * FLOATING_WHATSAPP_NUMBERS.length), FLOATING_WHATSAPP_NUMBERS.length - 1);
  return FLOATING_WHATSAPP_NUMBERS[index] ?? FLOATING_WHATSAPP_NUMBERS[0];
}
