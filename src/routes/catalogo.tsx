import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { z } from "zod";

import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { EmptyState } from "@/components/site/EmptyState";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";
import { SiteLayout } from "@/components/site/SiteLayout";
import { catalogQuery, type CatalogProduct } from "@/lib/catalog-queries";
import { cn } from "@/lib/utils";

const TITLE = "Catálogo de mosaicos espanhóis — NOSSO LAR";
const DESCRIPTION =
  "Explore o catálogo de mosaicos espanhóis da NOSSO LAR: filtre por ambiente, busque por nome ou código e consulte o preço por caixa.";

const searchSchema = z.object({
  q: z.string().optional(),
  ambiente: z.string().optional(),
  ordem: z.string().optional(),
});

const SORTS = [
  { value: "nome", label: "Nome (A–Z)" },
  { value: "preco-asc", label: "Menor preço" },
  { value: "preco-desc", label: "Maior preço" },
] as const;

function sortProducts(products: CatalogProduct[], order: string): CatalogProduct[] {
  const byName = (a: CatalogProduct, b: CatalogProduct) => a.name.localeCompare(b.name, "pt");
  if (order !== "preco-asc" && order !== "preco-desc") return [...products].sort(byName);
  const direction = order === "preco-asc" ? 1 : -1;
  return [...products].sort((a, b) => {
    // Products without a registered price always go last.
    if (a.price_per_box == null && b.price_per_box == null) return byName(a, b);
    if (a.price_per_box == null) return 1;
    if (b.price_per_box == null) return -1;
    return (a.price_per_box - b.price_per_box) * direction || byName(a, b);
  });
}

export const Route = createFileRoute("/catalogo")({
  validateSearch: searchSchema,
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
  component: CatalogPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function CatalogPage() {
  const { data } = useSuspenseQuery(catalogQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const query = search.q ?? "";
  const order = SORTS.some((sort) => sort.value === search.ordem) ? (search.ordem ?? "nome") : "nome";
  const activeEnvironment = data.environments.find((environment) => environment.slug === search.ambiente);

  const term = query.trim().toLocaleLowerCase("pt");
  const filtered = sortProducts(
    data.products.filter((product) => {
      if (activeEnvironment && !product.environment_ids.includes(activeEnvironment.id)) return false;
      if (!term) return true;
      return (
        product.name.toLocaleLowerCase("pt").includes(term) ||
        product.reference_code.toLocaleLowerCase("pt").includes(term)
      );
    }),
    order,
  );

  const hasFilters = Boolean(term || activeEnvironment);
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center border px-5 text-[0.7rem] font-medium uppercase tracking-[0.2em] transition-all duration-500 ease-soft",
      active
        ? "border-ink bg-ink text-ink-foreground"
        : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground",
    );

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Catálogo"
        title="Mosaicos espanhóis"
        description="Consulte cada modelo com o seu código de referência, o conteúdo da caixa e o preço por caixa."
      />

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
          <label className="relative block">
            <span className="sr-only">Buscar por nome ou código</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              maxLength={80}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: event.target.value || undefined }),
                  replace: true,
                })
              }
              placeholder="Buscar por nome ou código"
              className="h-13 w-full rounded-full border border-input bg-background pl-11 pr-4 text-sm outline-hidden transition-colors duration-300 placeholder:text-muted-foreground focus:border-foreground"
            />
          </label>
          <label className="flex items-center gap-3">
            <span className="eyebrow shrink-0 text-muted-foreground">Ordenar</span>
            <select
              value={order}
              onChange={(event) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({
                    ...prev,
                    ordem: event.target.value === "nome" ? undefined : event.target.value,
                  }),
                  replace: true,
                })
              }
              className="h-13 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-sm outline-hidden transition-colors duration-300 focus:border-foreground md:w-52"
            >
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>
                  {sort.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {data.environments.length > 0 ? (
          <div
            role="group"
            aria-label="Filtrar por ambiente"
            className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            <button
              type="button"
              aria-pressed={!activeEnvironment}
              onClick={() =>
                void navigate({ to: ".", search: (prev) => ({ ...prev, ambiente: undefined }), replace: true })
              }
              className={chip(!activeEnvironment)}
            >
              Todos
            </button>
            {data.environments.map((environment) => {
              const active = activeEnvironment?.id === environment.id;
              return (
                <button
                  key={environment.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    void navigate({
                      to: ".",
                      search: (prev) => ({ ...prev, ambiente: active ? undefined : environment.slug }),
                      replace: true,
                    })
                  }
                  className={chip(active)}
                >
                  {environment.name}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filtered.length === 1 ? "1 mosaico" : `${filtered.length} mosaicos`}
            {activeEnvironment ? ` em ${activeEnvironment.name}` : ""}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => void navigate({ to: ".", search: {}, replace: true })}
              className="inline-flex min-h-11 items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-foreground hover:text-brand-deep"
            >
              <X className="size-4" strokeWidth={1.5} /> Limpar filtros
            </button>
          ) : null}
        </div>

        {filtered.length > 0 ? (
          <ul
            key={`${activeEnvironment?.id ?? "todos"}-${order}`}
            className="page-enter mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="page-enter mt-12">
            {data.products.length === 0 ? (
              <EmptyState
                title="Catálogo em preparação"
                description="Os mosaicos da NOSSO LAR serão apresentados aqui assim que forem publicados."
              />
            ) : (
              <EmptyState
                title="Nenhum mosaico encontrado"
                description="Não encontramos mosaicos com esses filtros. Experimente outro ambiente ou outra busca."
                action={
                  <button
                    type="button"
                    onClick={() => void navigate({ to: ".", search: {}, replace: true })}
                    className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ink-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
                  >
                    Limpar filtros
                  </button>
                }
              />
            )}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
