import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminEnvironmentsQuery, adminProductsQuery, adminSettingsQuery } from "@/lib/admin-api";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const products = useQuery(adminProductsQuery);
  const environments = useQuery(adminEnvironmentsQuery);
  const settings = useQuery(adminSettingsQuery);

  const list = products.data ?? [];
  const stats: [string, number | undefined][] = [
    ["Produtos cadastrados", products.data ? list.length : undefined],
    ["Produtos publicados", products.data ? list.filter((p) => p.is_published).length : undefined],
    ["Produtos ocultos", products.data ? list.filter((p) => !p.is_published).length : undefined],
    ["Ambientes", environments.data?.length],
    ["Produtos sem imagens", products.data ? list.filter((p) => p.product_images.length === 0).length : undefined],
    ["Produtos indisponíveis", products.data ? list.filter((p) => !p.in_stock).length : undefined],
  ];
  const missingContact =
    settings.data && !settings.data.whatsapp_number && !settings.data.phone_number;

  return (
    <>
      <AdminPageHeader
        title="Painel"
        description="Visão geral do catálogo NOSSO LAR."
        action={
          <Button asChild>
            <Link to="/admin/produtos/novo">
              <Plus /> Novo produto
            </Link>
          </Button>
        }
      />

      {products.isError || environments.isError ? (
        <p role="alert" className="mb-6 border border-destructive/40 bg-card p-4 text-sm text-destructive">
          Não foi possível carregar os indicadores. Atualize a página para tentar novamente.
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="border border-border bg-card p-5 shadow-soft sm:p-6">
            <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
            <dd className="mt-3 font-display text-5xl leading-none">
              {value === undefined ? <Skeleton className="h-12 w-14" /> : value}
            </dd>
          </div>
        ))}
      </dl>

      {missingContact ? (
        <div className="mt-8 flex flex-col gap-4 border border-border bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-sm">
            Os botões de WhatsApp e de ligação só aparecem no site depois de informar os números de contato.
          </p>
          <Button asChild variant="outline" className="shrink-0">
            <Link to="/admin/configuracoes">Informar contatos</Link>
          </Button>
        </div>
      ) : null}
    </>
  );
}
