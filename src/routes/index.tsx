import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";

import hero from "@/assets/sala-inicial.webp.asset.json";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { ContactForm } from "@/components/site/ContactForm";
import { DemoShowcase } from "@/components/site/DemoShowcase";
import { StoresSection } from "@/components/site/StoresSection";
import { ctaBrand, ctaOutlineLight } from "@/components/site/cta";
import { EmptyState } from "@/components/site/EmptyState";
import { EnvironmentCard } from "@/components/site/EnvironmentCard";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery } from "@/lib/catalog-queries";

const TITLE = "NOSSO LAR — Mosaicos espanhóis para projetos de alto padrão";
const DESCRIPTION =
  "Catálogo de mosaicos espanhóis da NOSSO LAR: revestimentos para banheiros, cozinhas, salas, piscinas, fachadas e áreas externas, com preço por caixa.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data } = useSuspenseQuery(catalogQuery);
  const { products, environments, settings } = data;
  const featured = products.filter((product) => product.is_featured).slice(0, 6);
  const showcase = featured.length > 0 ? featured : products.slice(0, 6);
  const countFor = (environmentId: string) =>
    products.filter((product) => product.environment_ids.includes(environmentId)).length;

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden bg-ink text-ink-foreground">
        <img
          src={hero.url}
          alt="Sala de estar com piso claro polido, sofá bege e iluminação quente"
          fetchPriority="high"
          width={1448}
          height={1086}
          className="hero-zoom absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/45 to-ink/10" />
        <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pb-24">
          <p className="eyebrow rise-in inline-flex items-center gap-3 border border-ink-foreground/20 bg-ink/40 px-4 py-2.5 text-brand backdrop-blur-sm">
            <span aria-hidden className="text-base leading-none">🇪🇸</span>
            Mosaicos de acabamento espanhol
          </p>
          <h1
            className="rise-in mt-6 max-w-4xl font-display text-[3.5rem] leading-[0.95] tracking-tight text-balance sm:text-7xl lg:text-[7.5rem]"
            style={{ animationDelay: "150ms" }}
          >
            A arte do mosaico, <em className="text-brand">no seu lar.</em>
          </h1>
          <p
            className="rise-in mt-8 max-w-xl text-base leading-relaxed text-ink-foreground/80 sm:text-lg"
            style={{ animationDelay: "300ms" }}
          >
            Uma seleção de mosaicos espanhóis para quem projeta espaços com caráter, do banheiro à
            fachada.
          </p>
          <div className="rise-in mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "450ms" }}>
            <Link to="/catalogo" className={ctaBrand}>
              Explorar o catálogo
              <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
            <Link to="/ambientes" className={ctaOutlineLight}>
              Ver ambientes
            </Link>
          </div>
          <dl
            className="rise-in mt-14 hidden max-w-3xl grid-cols-3 gap-8 border-t border-ink-foreground/20 pt-6 sm:grid"
            style={{ animationDelay: "600ms" }}
          >
            {[
              ["Origem", "Mosaicos de tradição espanhola"],
              ["Clareza", "Preço e conteúdo por caixa"],
              ["Proximidade", "Atendimento direto com a loja"],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="eyebrow text-brand">{term}</dt>
                <dd className="mt-2 text-base leading-snug text-ink-foreground/75">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ArrowDown
          aria-hidden
          className="absolute bottom-8 right-8 hidden size-5 animate-bounce text-ink-foreground/60 sm:block"
          strokeWidth={1.5}
        />
      </section>

      {/* Environments */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-4 text-brand-deep"><span className="font-display text-xl tracking-normal">01</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />Ambientes de aplicação</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Um mosaico para cada espaço.
            </h2>
          </div>
          <Link
            to="/ambientes"
            className="link-underline self-start pb-1 text-[0.72rem] font-medium uppercase tracking-[0.22em] md:self-auto"
          >
            Todos os ambientes
          </Link>
        </Reveal>

        {environments.length > 0 ? (
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {environments.slice(0, 5).map((environment, index) => (
              <Reveal
                key={environment.id}
                delay={(index % 4) * 90}
                className={index === 0 ? "sm:col-span-2 lg:row-span-2" : ""}
              >
                <EnvironmentCard
                  environment={environment}
                  productCount={countFor(environment.id)}
                  className={index === 0 ? "aspect-[4/5] sm:aspect-[16/10] lg:aspect-auto lg:h-full" : ""}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-14">
            <EmptyState
              title="Ambientes em preparação"
              description="Os ambientes de aplicação serão apresentados aqui em breve."
            />
          </div>
        )}
      </section>

      {/* Featured products */}
      <section className="border-y border-border bg-secondary/60">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-4 text-brand-deep"><span className="font-display text-xl tracking-normal">02</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />Produtos em destaque</p>
              <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
                Seleção NOSSO LAR.
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="link-underline self-start pb-1 text-[0.72rem] font-medium uppercase tracking-[0.22em] md:self-auto"
            >
              Ver catálogo completo
            </Link>
          </Reveal>

          {showcase.length > 0 ? (
            <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((product, index) => (
                <Reveal key={product.id} delay={(index % 3) * 90} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : (
            <DemoShowcase />
          )}
        </div>
      </section>

      {/* Stores */}
      <StoresSection settings={settings} />

      {/* Contact */}
      <section id="contato" className="scroll-mt-24">
        <div className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
          <Reveal>
            <p className="eyebrow flex items-center gap-4 text-brand-deep"><span className="font-display text-xl tracking-normal">04</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />Contato</p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Vamos conversar sobre o seu projeto?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Fale connosco para esclarecer dúvidas sobre modelos, quantidades, acabamentos e disponibilidade.
            </p>
            <ContactForm settings={settings} />
          </Reveal>
        </div>
      </section>
    </SiteLayout>
  );
}
