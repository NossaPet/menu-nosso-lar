import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { ContactButtons } from "@/components/site/ContactButtons";
import { Lightbox, ProductGallery } from "@/components/site/ProductGallery";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery, productQuery } from "@/lib/catalog-queries";
import { formatDecimal, formatPrice, productWhatsAppMessage } from "@/lib/format";

export const Route = createFileRoute("/produto/$slug")({
  loader: async ({ context, params }) => {
    const [product] = await Promise.all([
      context.queryClient.ensureQueryData(productQuery(params.slug)),
      context.queryClient.ensureQueryData(catalogQuery),
    ]);
    return { name: product.name, code: product.reference_code, description: product.description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Mosaico — NOSSO LAR" }, { name: "robots", content: "noindex" }] };
    const title = `${loaderData.name} (ref. ${loaderData.code}) — Mosaico espanhol | NOSSO LAR`;
    const description = (
      loaderData.description || `Mosaico espanhol ${loaderData.name}, referência ${loaderData.code}, no catálogo NOSSO LAR.`
    ).slice(0, 160);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <SiteLayout>
      <RouteNotFound />
    </SiteLayout>
  ),
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const [applicationIndex, setApplicationIndex] = useState<number | null>(null);

  const price = formatPrice(product.price_per_box);
  const coverage = formatDecimal(product.coverage_per_box_m2);
  const environments = catalog.environments.filter((environment) =>
    product.environment_ids.includes(environment.id),
  );
  const related = catalog.products
    .filter(
      (item) =>
        item.id !== product.id && item.environment_ids.some((id) => product.environment_ids.includes(id)),
    )
    .slice(0, 3);

  // Only values the store registered are shown; nothing is calculated or assumed.
  const specs: [string, string][] = [];
  if (product.pieces_per_box != null) specs.push(["Peças por caixa", `${product.pieces_per_box} unidades`]);
  if (product.piece_dimensions) specs.push(["Dimensão de cada peça", product.piece_dimensions]);
  if (coverage) specs.push(["Área coberta por caixa", `${coverage} m²`]);
  if (product.material) specs.push(["Material", product.material]);
  if (product.finish) specs.push(["Acabamento", product.finish]);
  if (product.colors) specs.push(["Cores", product.colors]);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
        <nav aria-label="Caminho" className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Início
          </Link>
          <span aria-hidden>/</span>
          <Link to="/catalogo" className="hover:text-foreground">
            Catálogo
          </Link>
          <span aria-hidden>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20 lg:py-16">
        <ProductGallery images={product.product_images} name={product.name} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-brand-deep">Ref. {product.reference_code}</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl">{product.name}</h1>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-y border-border py-6">
            <p>
              {price ? (
                <>
                  <span className="font-display text-5xl">{price}</span>
                  <span className="ml-2 text-sm text-muted-foreground">por caixa</span>
                </>
              ) : (
                <span className="font-display text-3xl">Preço sob consulta</span>
              )}
            </p>
            <p className="inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.2em]">
              <span
                aria-hidden
                className={`size-2 rounded-full ${product.in_stock ? "bg-brand" : "bg-muted-foreground"}`}
              />
              {product.in_stock ? "Disponível em estoque" : "Indisponível no momento"}
            </p>
          </div>

          {product.description ? (
            <p className="mt-8 whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
          ) : null}

          {specs.length > 0 ? (
            <dl className="mt-8 divide-y divide-border border-y border-border text-sm">
              {specs.map(([term, value]) => (
                <div key={term} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 py-3.5">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {environments.length > 0 ? (
            <div className="mt-8">
              <h2 className="eyebrow text-muted-foreground">Ambientes recomendados</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {environments.map((environment) => (
                  <li key={environment.id}>
                    <Link
                      to="/ambientes/$slug"
                      params={{ slug: environment.slug }}
                      className="inline-flex min-h-10 items-center border border-border px-4 text-xs transition-colors duration-300 hover:border-foreground"
                    >
                      {environment.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <ContactButtons
            settings={catalog.settings}
            message={productWhatsAppMessage(product.name, product.reference_code)}
            className="mt-10"
          />
        </div>
      </section>

      {product.application_images.length > 0 ? (
        <section className="border-t border-border bg-secondary/60">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal>
              <p className="eyebrow text-brand-deep">Aplicações</p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl">{product.name} em ambientes</h2>
            </Reveal>
            <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
              {product.application_images.map((image, index) => (
                <li key={image.id}>
                  <Reveal delay={(index % 3) * 90}>
                    <button
                      type="button"
                      onClick={() => setApplicationIndex(index)}
                      aria-label={`Ampliar fotografia de aplicação ${index + 1}`}
                      className="group block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-secondary"
                    >
                      <img
                        src={image.url}
                        alt={`${product.name} aplicado em ambiente`}
                        loading="lazy"
                        width={800}
                        height={1000}
                        className="size-full object-cover transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.06]"
                      />
                    </button>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Lightbox
              images={product.application_images}
              index={applicationIndex}
              onIndexChange={setApplicationIndex}
              onClose={() => setApplicationIndex(null)}
              label={`${product.name} aplicado em ambiente`}
            />
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <Reveal>
            <p className="eyebrow text-brand-deep">Produtos relacionados</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Também pode gostar</h2>
          </Reveal>
          <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <li key={item.id}>
                <Reveal delay={index * 90} className="h-full">
                  <ProductCard product={item} />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </SiteLayout>
  );
}
