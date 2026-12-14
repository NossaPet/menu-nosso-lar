import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import { Home, LayoutGrid, Mail, MessageCircle, Sofa } from "lucide-react";
import type { ReactNode } from "react";

import { catalogQuery } from "@/lib/catalog-queries";
import {
  FLOATING_WHATSAPP_NUMBERS,
  GENERAL_WHATSAPP_MESSAGE,
  buildWhatsAppUrl,
  pickFloatingWhatsAppNumber,
} from "@/lib/format";

import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

const TABS = [
  { to: "/", label: "Início", icon: Home, hash: undefined },
  { to: "/catalogo", label: "Catálogo", icon: LayoutGrid, hash: undefined },
  { to: "/ambientes", label: "Ambientes", icon: Sofa, hash: undefined },
  { to: "/", label: "Contato", icon: Mail, hash: "contato" },
] as const;

/** Header, footer and floating WhatsApp button around every public page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  // Every public route loads the catalog in its loader, so this reads from the cache.
  const { data } = useQuery(catalogQuery);
  const pathname = useLocation({ select: (location) => location.pathname });
  const whatsappUrl = buildWhatsAppUrl(data?.settings.whatsapp_number, GENERAL_WHATSAPP_MESSAGE);

  return (
    <div className="flex min-h-screen flex-col pb-20 md:pb-0">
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
      <a
        href={buildWhatsAppUrl(FLOATING_WHATSAPP_NUMBERS[0], GENERAL_WHATSAPP_MESSAGE) ?? undefined}
        onClick={(event) => {
          // Sorteia um dos dois números a cada clique (50% cada).
          const url = buildWhatsAppUrl(pickFloatingWhatsAppNumber(), GENERAL_WHATSAPP_MESSAGE);
          if (url) event.currentTarget.href = url;
        }}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Conversar pelo WhatsApp"
        className="wa-float fixed right-4 top-1/2 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform duration-500 ease-soft hover:scale-110 sm:right-5"
      >
        <MessageCircle className="size-7" strokeWidth={1.75} />
      </a>
      <nav
        aria-label="Navegação rápida"
        className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 rounded-full border border-border bg-card/95 p-1.5 shadow-lift backdrop-blur-md md:hidden"
      >
        {TABS.map(({ to, label, icon: Icon, hash }) => (
          <Link
            key={label}
            to={to}
            {...(hash ? { hash, activeOptions: { exact: true, includeHash: true } } : { activeOptions: { exact: to === "/" } })}
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] font-semibold text-muted-foreground transition-colors data-[status=active]:bg-ink data-[status=active]:text-brand"
          >
            <Icon className="size-5" strokeWidth={1.75} />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
