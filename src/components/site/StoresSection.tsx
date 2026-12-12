import { MapPin, Navigation, Phone } from "lucide-react";

import type { SiteSettings } from "@/lib/catalog-queries";
import { buildTelUrl } from "@/lib/format";
import { STORES, type Store } from "@/lib/stores";

import { ctaOutlineLight } from "./cta";
import { Reveal } from "./Reveal";

function directionsUrl(store: Store): string | null {
  if (store.mapsUrl) return store.mapsUrl;
  if (!store.address.trim()) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`;
}

export function StoresSection({ settings }: { settings: SiteSettings | undefined }) {
  // Dados reais: lista em src/lib/stores.ts ou, em alternativa, a morada das Configurações do painel.
  const stores: Store[] =
    STORES.length > 0
      ? STORES
      : settings?.address
        ? [{ id: "principal", name: "NOSSO LAR", location: "", address: settings.address, phones: settings.phone_number ? [settings.phone_number] : [] }]
        : [];

  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="grid gap-8 lg:grid-cols-2 lg:items-end lg:gap-24">
          <div>
            <p className="eyebrow flex items-center gap-4 text-brand">
              <span className="font-display text-xl tracking-normal">03</span>
              <span aria-hidden className="h-px w-10 bg-current opacity-50" />
              Lojas
            </p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Nossas lojas
            </h2>
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-ink-foreground/80">
            Visite os nossos espaços e descubra de perto os detalhes, padrões e acabamentos dos mosaicos que podem
            transformar o seu projeto.
          </p>
        </Reveal>

        <div className="mt-16 space-y-20">
          {stores.length === 0 ? (
            <Reveal className="grid gap-8 lg:grid-cols-2">
              <div
                aria-hidden
                className="aspect-[4/3] w-full rounded-3xl border border-ink-foreground/15"
                style={{
                  backgroundImage: "repeating-conic-gradient(var(--ink-soft) 0 25%, transparent 0 50%)",
                  backgroundSize: "48px 48px",
                }}
              />
              <div className="flex flex-col justify-center">
                <p className="eyebrow text-brand">Informação a preencher</p>
                <h3 className="mt-3 font-display text-4xl">Loja em breve</h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-ink-foreground/75">
                  Fotografia, morada e contacto das lojas serão publicados aqui assim que estiverem disponíveis.
                </p>
              </div>
            </Reveal>
          ) : (
            stores.map((store, index) => {
              const phones = (store.phones ?? []).filter((n) => buildTelUrl(n));
              const firstTel = phones[0] ? buildTelUrl(phones[0]) : null;
              const maps = directionsUrl(store);
              return (
                <Reveal key={store.id} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
                  <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                    {store.photoUrl ? (
                      <img src={store.photoUrl} alt={`Loja ${store.name}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    ) : (
                      <div
                        aria-hidden
                        className="aspect-[4/3] w-full"
                        style={{
                          backgroundImage: "repeating-conic-gradient(var(--ink-soft) 0 25%, transparent 0 50%)",
                          backgroundSize: "48px 48px",
                        }}
                      />
                    )}
                  </div>
                  <div>
                    {store.location ? <p className="eyebrow text-brand">{store.location}</p> : null}
                    <h3 className="mt-3 font-display text-4xl sm:text-5xl">{store.name}</h3>
                    <ul className="mt-6 space-y-4 text-base leading-relaxed text-ink-foreground/80">
                      <li className="flex items-start gap-3">
                        <MapPin className="mt-1 size-4 shrink-0 text-brand" strokeWidth={1.5} />
                        <span className="whitespace-pre-line">{store.address}</span>
                      </li>
                      {phones.map((number) => (
                        <li key={number} className="flex items-center gap-3">
                          <Phone className="size-4 shrink-0 text-brand" strokeWidth={1.5} />
                          <a href={buildTelUrl(number) ?? undefined} className="link-underline">{number}</a>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      {maps ? (
                        <a href={maps} target="_blank" rel="noopener noreferrer" className={ctaOutlineLight}>
                          <Navigation className="size-4" strokeWidth={1.5} /> Como chegar
                        </a>
                      ) : null}
                      {firstTel ? (
                        <a href={firstTel} className={ctaOutlineLight}>Ligar</a>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
