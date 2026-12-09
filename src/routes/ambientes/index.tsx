import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { EmptyState } from "@/components/site/EmptyState";
import { EnvironmentCard } from "@/components/site/EnvironmentCard";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery } from "@/lib/catalog-queries";

const TITLE = "Ambientes — mosaicos por espaço de aplicação | NOSSO LAR";
const DESCRIPTION =
  "Encontre mosaicos espanhóis por ambiente: banheiros, cozinhas, salas, piscinas, áreas externas, fachadas e áreas comerciais.";

export const Route = createFileRoute("/ambientes/")({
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
  component: EnvironmentsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function EnvironmentsPage() {
  const { data } = useSuspenseQuery(catalogQuery);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Ambientes"
        title="Um mosaico para cada espaço"
        description="Escolha o ambiente do seu projeto e veja os mosaicos indicados para ele."
      />
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        {data.environments.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.environments.map((environment, index) => (
              <Reveal key={environment.id} delay={(index % 4) * 90}>
                <EnvironmentCard
                  environment={environment}
                  productCount={
                    data.products.filter((product) => product.environment_ids.includes(environment.id)).length
                  }
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Ambientes em preparação"
            description="Os ambientes de aplicação serão apresentados aqui em breve."
          />
        )}
      </section>
    </SiteLayout>
  );
}
