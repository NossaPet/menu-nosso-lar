import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { adminEnvironmentsQuery } from "@/lib/admin-api";

export const Route = createFileRoute("/_authenticated/admin/produtos/novo")({
  component: NewProductPage,
});

function NewProductPage() {
  const environments = useQuery(adminEnvironmentsQuery);
  const navigate = useNavigate();

  return (
    <>
      <Link to="/admin/produtos" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Produtos
      </Link>
      <AdminPageHeader
        title="Novo produto"
        description="Depois de cadastrar, você poderá adicionar as fotografias."
      />
      <ProductForm
        environments={environments.data ?? []}
        onSaved={(id) => void navigate({ to: "/admin/produtos/$id", params: { id } })}
      />
    </>
  );
}
