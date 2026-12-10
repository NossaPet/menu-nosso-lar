import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { errorMessage, useRefreshAll } from "@/components/admin/useRefresh";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { adminProductsQuery, deleteProduct, setProductPublished, type AdminProduct } from "@/lib/admin-api";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/produtos/")({
  component: ProductsPage,
});

function cover(product: AdminProduct): string | null {
  const images = [...product.product_images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  );
  return (images.find((image) => image.kind === "product") ?? images[0])?.url ?? null;
}

function ProductsPage() {
  const { data, isPending, isError } = useQuery(adminProductsQuery);
  const refresh = useRefreshAll();
  const [term, setTerm] = useState("");
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);

  const publish = useMutation({
    mutationFn: ({ id, value }: { id: string; value: boolean }) => setProductPublished(id, value),
    onSuccess: async (_result, { value }) => {
      await refresh();
      toast.success(value ? "Produto publicado." : "Produto ocultado.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: (product: AdminProduct) => deleteProduct(product),
    onSuccess: async () => {
      await refresh();
      toast.success("Produto excluído.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const needle = term.trim().toLocaleLowerCase("pt");
  const products = (data ?? []).filter(
    (product) =>
      !needle ||
      product.name.toLocaleLowerCase("pt").includes(needle) ||
      product.reference_code.toLocaleLowerCase("pt").includes(needle),
  );

  return (
    <>
      <AdminPageHeader
        title="Produtos"
        description="Cadastre, edite, publique e exclua os mosaicos do catálogo."
        action={
          <Button asChild>
            <Link to="/admin/produtos/novo">
              <Plus /> Novo produto
            </Link>
          </Button>
        }
      />

      <label className="relative mb-6 block max-w-md">
        <span className="sr-only">Buscar produtos</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar por nome ou código"
          className="bg-card pl-9"
        />
      </label>

      {isError ? (
        <p role="alert" className="border border-destructive/40 bg-card p-4 text-sm text-destructive">
          Não foi possível carregar os produtos. Atualize a página para tentar novamente.
        </p>
      ) : isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border border-dashed border-foreground/20 bg-card px-6 py-16 text-center">
          <h2 className="font-display text-3xl">
            {data.length === 0 ? "Nenhum produto cadastrado" : "Nenhum produto encontrado"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {data.length === 0
              ? "Cadastre o primeiro mosaico para ele aparecer no catálogo."
              : "Tente outro nome ou código."}
          </p>
          {data.length === 0 ? (
            <Button asChild className="mt-6">
              <Link to="/admin/produtos/novo">
                <Plus /> Cadastrar produto
              </Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((product) => {
            const image = cover(product);
            return (
              <li
                key={product.id}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border border-border bg-card p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-4"
              >
                <div className="size-16 shrink-0 overflow-hidden bg-secondary sm:size-20">
                  {image ? <img src={image} alt="" loading="lazy" className="size-full object-cover" /> : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{product.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Ref. {product.reference_code} · {formatPrice(product.price_per_box) ?? "Sem preço"}
                    {product.in_stock ? "" : " · Indisponível"}
                    {product.product_images.length === 0 ? " · Sem imagens" : ""}
                  </p>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:justify-end">
                  <label className="mr-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Switch
                      checked={product.is_published}
                      disabled={publish.isPending}
                      aria-label={`Publicar ${product.name}`}
                      onCheckedChange={(value) => publish.mutate({ id: product.id, value })}
                    />
                    {product.is_published ? "Publicado" : "Oculto"}
                  </label>
                  <div className="flex">
                    <Button asChild variant="ghost" size="icon">
                      <Link to="/admin/produtos/$id" params={{ id: product.id }} aria-label={`Editar ${product.name}`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Excluir ${product.name}`}
                      onClick={() => setDeleting(product)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog open={deleting != null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              O produto e todas as suas fotografias serão removidos. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleting && remove.mutate(deleting)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
