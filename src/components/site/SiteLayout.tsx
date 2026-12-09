import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";

import { catalogQuery } from "@/lib/catalog-queries";
import { GENERAL_WHATSAPP_MESSAGE, buildWhatsAppUrl } from "@/lib/format";

import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Header, footer and floating WhatsApp button around every public page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  // Every public route loads the catalog in its loader, so this reads from the cache.
  const { data } = useQuery(catalogQuery);
  const pathname = useLocation({ select: (location) => location.pathname });
  const whatsappUrl = buildWhatsAppUrl(data?.settings.whatsapp_number, GENERAL_WHATSAPP_MESSAGE);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-brand-foreground"
      >
        Ir para o conteúdo
      </a>
      <SiteHeader whatsappUrl={whatsappUrl} />
      <main id="conteudo" key={pathname} className="page-enter flex-1">
        {children}
      </main>
      <SiteFooter settings={data?.settings} environments={data?.environments ?? []} />
      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Conversar pelo WhatsApp"
          className="fixed bottom-5 right-5 z-30 inline-flex size-14 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-lift transition-transform duration-500 ease-soft hover:scale-110"
        >
          <MessageCircle className="size-6" strokeWidth={1.5} />
        </a>
      ) : null}
    </div>
  );
}
