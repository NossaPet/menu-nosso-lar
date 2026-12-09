import { MessageCircle, Phone } from "lucide-react";

import type { SiteSettings } from "@/lib/catalog-queries";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/format";
import { cn } from "@/lib/utils";

import { ctaBrand, ctaDark, ctaOutline, ctaOutlineLight } from "./cta";

/** WhatsApp and phone buttons. Each appears only once its number is set in the admin panel. */
export function ContactButtons({
  settings,
  message,
  tone = "light",
  className,
}: {
  settings: SiteSettings | undefined;
  message: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number, message);
  const telUrl = buildTelUrl(settings?.phone_number);

  if (!whatsappUrl && !telUrl) {
    return (
      <p className={cn("text-sm", tone === "dark" ? "text-ink-muted" : "text-muted-foreground", className)}>
        Os contatos da loja serão publicados em breve.
      </p>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row", className)}>
      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={tone === "dark" ? ctaBrand : ctaDark}
        >
          <MessageCircle className="size-4" strokeWidth={1.5} />
          Falar pelo WhatsApp
        </a>
      ) : null}
      {telUrl ? (
        <a href={telUrl} className={tone === "dark" ? ctaOutlineLight : ctaOutline}>
          <Phone className="size-4" strokeWidth={1.5} />
          Ligar agora
        </a>
      ) : null}
    </div>
  );
}
