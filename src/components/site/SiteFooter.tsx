import { Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import logo from "@/assets/logo.png.asset.json";
import type { CatalogEnvironment, SiteSettings } from "@/lib/catalog-queries";
import { GENERAL_WHATSAPP_MESSAGE, buildTelUrl, buildWhatsAppUrl } from "@/lib/format";
import { STORES } from "@/lib/stores";

export function SiteFooter({
  settings,
  environments,
}: {
  settings: SiteSettings | undefined;
  environments: CatalogEnvironment[];
}) {
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number, GENERAL_WHATSAPP_MESSAGE);
  const telUrl = buildTelUrl(settings?.phone_number);
  const storePhones = STORES.flatMap((store) =>
    (store.phones ?? []).map((phone) => ({ phone, location: store.location })),
  );
  const hasContact = Boolean(
    storePhones.length > 0 || whatsappUrl || telUrl || settings?.contact_email || settings?.address,
  );

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <img
            src={logo.url}
            alt="NOSSO LAR"
            width={600}
            height={400}
            loading="lazy"
            className="-ml-2 h-24 w-auto"
          />
          <p className="mt-6 max-w-xs text-base leading-relaxed text-ink-muted">Mosaico de acabamento espanhol.</p>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-3 text-base text-ink-foreground/90 transition-colors hover:text-brand"
            >
              <MessageCircle className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
              Fale connosco pelo WhatsApp
            </a>
          ) : null}
        </div>

        <div>
          <h2 className="eyebrow text-brand">Navegação</h2>
          <ul className="mt-6 space-y-3 text-base text-ink-muted">
            <li>
              <Link to="/" className="transition-colors hover:text-ink-foreground">
                Início
              </Link>
            </li>
            <li>
              <Link to="/catalogo" className="transition-colors hover:text-ink-foreground">
                Catálogo de mosaicos
              </Link>
            </li>
            <li>
              <Link to="/ambientes" className="transition-colors hover:text-ink-foreground">
                Ambientes
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-brand">Ambientes</h2>
          <ul className="mt-6 space-y-3 text-base text-ink-muted">
            {environments.slice(0, 8).map((environment) => (
              <li key={environment.id}>
                <Link
                  to="/ambientes/$slug"
                  params={{ slug: environment.slug }}
                  className="transition-colors hover:text-ink-foreground"
                >
                  {environment.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-brand">Contato</h2>
          {hasContact ? (
            <ul className="mt-6 space-y-4 text-base text-ink-muted">
              {storePhones.map(({ phone, location }) => (
                <li key={phone}>
                  <a
                    href={buildTelUrl(phone) ?? undefined}
                    className="inline-flex items-center gap-3 transition-colors hover:text-ink-foreground"
                  >
                    <Phone className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
                    <span>
                      {phone}
                      <span className="block text-xs">{location}</span>
                    </span>
                  </a>
                </li>
              ))}
              {whatsappUrl ? (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 transition-colors hover:text-ink-foreground"
                  >
                    <MessageCircle className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {telUrl ? (
                <li>
                  <a href={telUrl} className="inline-flex items-center gap-3 transition-colors hover:text-ink-foreground">
                    <Phone className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
                    {settings?.phone_number}
                  </a>
                </li>
              ) : null}
              {settings?.contact_email ? (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-3 break-all transition-colors hover:text-ink-foreground"
                  >
                    <Mail className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
                    {settings.contact_email}
                  </a>
                </li>
              ) : null}
              {settings?.address ? (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.5} />
                  <span className="whitespace-pre-line">{settings.address}</span>
                </li>
              ) : null}
            </ul>
          ) : (
            <p className="mt-6 text-base leading-relaxed text-ink-muted">
              Os contatos da loja serão publicados em breve.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} NOSSO LAR. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
