import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { ctaDark } from "@/components/site/cta";
import { EmptyState } from "@/components/site/EmptyState";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery } from "@/lib/catalog-queries";

export const Route = createFileRoute("/ambientes/$slug")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const environment = catalog.environments.find((item) => item.slug === params.slug);
    if (!environment) throw notFound();
    return { name: environment.name, description: environment.description };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Ambiente — NOSSO LAR" }, { name: "robots", content: "noindex" }] };
    const title = `Mosaicos para ${loaderData.name} — NOSSO LAR`;
    const description =
      loaderData.description || `Mosaicos espanhóis da NOSSO LAR indicados para ${loaderData.name}.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: EnvironmentPage,
  errorComponent: RouteError,
  notFoundComponent: () => (
    <SiteLayout>
      <RouteNotFound />
    </SiteLayout>
  ),
});

function EnvironmentPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(catalogQuery);
  const environment = data.environments.find((item) => item.slug === slug);

  if (!environment) {
    return (
      <SiteLayout>
        <RouteNotFound />
      </SiteLayout>
    );
  }

  const products = data.products.filter((product) => product.environment_ids.includes(environment.id));

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Ambiente"
        title={environment.name}
        description={environment.description}
        imageUrl={environment.image_url}
      >
        <Link
          to="/ambientes"
          className="rise-in mt-10 inline-flex min-h-11 items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ink-foreground/80 hover:text-brand"
          style={{ animationDelay: "360ms" }}
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} /> Todos os ambientes
        </Link>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <Reveal>
          <p className="eyebrow text-brand-deep">Mosaicos indicados</p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">
            {products.length === 1 ? "1 mosaico" : `${products.length} mosaicos`} para {environment.name}
          </h2>
        </Reveal>

        {products.length > 0 ? (
          <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <li key={product.id}>
                <Reveal delay={(index % 3) * 90} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-12">
            <EmptyState
              title="Ainda sem mosaicos neste ambiente"
              description="Os mosaicos indicados para este ambiente serão apresentados aqui assim que forem publicados."
              action={
                <Link to="/catalogo" className={ctaDark}>
                  Ver catálogo completo
                </Link>
              }
            />
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
