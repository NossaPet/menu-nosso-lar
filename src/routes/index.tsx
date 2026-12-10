import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";

import hero from "@/assets/hero.webp.asset.json";
import brandPhoto from "@/assets/marca.webp.asset.json";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { ContactButtons } from "@/components/site/ContactButtons";
import { ctaBrand, ctaDark, ctaOutlineLight } from "@/components/site/cta";
import { EmptyState } from "@/components/site/EmptyState";
import { EnvironmentCard } from "@/components/site/EnvironmentCard";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery } from "@/lib/catalog-queries";
import { GENERAL_WHATSAPP_MESSAGE } from "@/lib/format";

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
  const inspirations = environments.filter((environment) => environment.image_url).slice(0, 5);
  const countFor = (environmentId: string) =>
    products.filter((product) => product.environment_ids.includes(environmentId)).length;

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden bg-ink text-ink-foreground">
        <img
          src={hero.url}
          alt="Sala com piso em mosaico espanhol preto, branco e verde"
          fetchPriority="high"
          width={1792}
          height={1008}
          className="hero-zoom absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/45 to-ink/10" />
        <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pb-24">
          <p className="eyebrow rise-in inline-flex items-center gap-3 border border-ink-foreground/20 bg-ink/40 px-4 py-2.5 text-brand backdrop-blur-sm">
            <span aria-hidden className="size-1.5 bg-brand" />
            Mosaicos espanhóis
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
                <dd className="mt-2 text-sm leading-snug text-ink-foreground/70">{detail}</dd>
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
            <Reveal className="mt-14">
              <EmptyState
                title="Catálogo em preparação"
                description="Os mosaicos da NOSSO LAR serão apresentados aqui assim que forem publicados."
              />
            </Reveal>
          )}
        </div>
      </section>

      {/* Inspiration gallery */}
      {inspirations.length >= 3 ? (
        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <Reveal>
            <p className="eyebrow flex items-center gap-4 text-brand-deep"><span className="font-display text-xl tracking-normal">03</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />Galeria de inspirações</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Ideias para imaginar o seu projeto.
            </h2>
          </Reveal>
          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
            {inspirations.map((environment, index) => (
              <Reveal
                key={environment.id}
                delay={index * 80}
                className={index === 0 ? "col-span-2 md:row-span-2" : ""}
              >
                <Link
                  to="/ambientes/$slug"
                  params={{ slug: environment.slug }}
                  className={`group relative block overflow-hidden bg-secondary ${index === 0 ? "aspect-square md:aspect-auto md:h-full" : "aspect-square"}`}
                >
                  <img
                    src={environment.image_url ?? ""}
                    alt={`Inspiração: ${environment.name}`}
                    loading="lazy"
                    width={1152}
                    height={1440}
                    className="size-full object-cover transition-transform duration-[1600ms] ease-soft group-hover:scale-[1.06]"
                  />
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-ink/85 px-5 py-4 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-ink-foreground transition-transform duration-500 ease-soft group-hover:translate-y-0 group-focus-visible:translate-y-0">
                    {environment.name}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* Brand */}
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <div className="relative">
              <img
                src={brandPhoto.url}
                alt="Mosaicos espanhóis em preto, branco e verde empilhados"
                loading="lazy"
                width={1152}
                height={1440}
                className="aspect-[4/5] w-full object-cover"
              />
              <span aria-hidden className="absolute -bottom-4 -right-4 hidden h-28 w-28 bg-brand sm:block" />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="eyebrow flex items-center gap-4 text-brand"><span className="font-display text-xl tracking-normal">04</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />A marca</p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              NOSSO LAR, onde a tradição espanhola encontra o seu projeto.
            </h2>
            <p className="mt-8 max-w-lg leading-relaxed text-ink-foreground/75">
              Selecionamos mosaicos espanhóis pela qualidade da matéria, pelo rigor do desenho e pela
              forma como transformam um espaço. Cada peça do catálogo é apresentada com as suas
              medidas, o conteúdo de cada caixa e o preço por caixa, para que possa planejar com
              confiança.
            </p>
            <dl className="mt-12 grid grid-cols-1 gap-8 border-t border-ink-foreground/15 pt-10 sm:grid-cols-3">
              {[
                ["Origem", "Mosaicos de tradição espanhola"],
                ["Clareza", "Preço e conteúdo por caixa"],
                ["Proximidade", "Atendimento direto com a loja"],
              ].map(([term, detail]) => (
                <div key={term}>
                  <dt className="eyebrow text-brand">{term}</dt>
                  <dd className="mt-3 text-sm leading-relaxed text-ink-foreground/75">{detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <section id="contato" className="scroll-mt-24">
        <div className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
          <Reveal>
            <p className="eyebrow flex items-center gap-4 text-brand-deep"><span className="font-display text-xl tracking-normal">05</span><span aria-hidden className="h-px w-10 bg-current opacity-50" />Contato</p>
            <h2 className="mt-5 font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Vamos conversar sobre o seu projeto?
            </h2>
            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted-foreground">
              Fale diretamente com a NOSSO LAR para tirar dúvidas sobre modelos, quantidades e
              disponibilidade.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4">
              <ContactButtons settings={settings} message={GENERAL_WHATSAPP_MESSAGE} className="justify-center" />
              <Link to="/catalogo" className={`${ctaDark} sm:hidden`}>
                Explorar o catálogo
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteLayout>
  );
}
