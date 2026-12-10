import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { adminEnvironmentsQuery, adminProductQuery } from "@/lib/admin-api";

export const Route = createFileRoute("/_authenticated/admin/produtos/$id")({
  component: EditProductPage,
});

function EditProductPage() {
  const { id } = Route.useParams();
  const product = useQuery(adminProductQuery(id));
  const environments = useQuery(adminEnvironmentsQuery);

  const back = (
    <Link to="/admin/produtos" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Produtos
    </Link>
  );

  if (product.isPending || environments.isPending) {
    return (
      <>
        {back}
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mt-8 h-96 w-full" />
      </>
    );
  }

  if (product.isError || !product.data) {
    return (
      <>
        {back}
        <AdminPageHeader title="Produto não encontrado" description="Este produto não existe ou foi excluído." />
      </>
    );
  }

  return (
    <>
      {back}
      <AdminPageHeader
        title={product.data.name}
        description={`Ref. ${product.data.reference_code}`}
        action={
          product.data.is_published ? (
            <Button asChild variant="outline">
              <Link to="/produto/$slug" params={{ slug: product.data.slug }}>
                <ExternalLink /> Ver no site
              </Link>
            </Button>
          ) : undefined
        }
      />
      <div className="space-y-8">
        <ImageManager product={product.data} />
        <ProductForm
          key={product.data.updated_at}
          product={product.data}
          environments={environments.data ?? []}
          onSaved={() => undefined}
        />
      </div>
    </>
  );
}
