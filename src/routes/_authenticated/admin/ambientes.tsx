import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { Field } from "@/components/admin/Field";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  adminEnvironmentsQuery,
  adminProductsQuery,
  deleteEnvironment,
  saveEnvironment,
  type AdminEnvironment,
  type AdminProduct,
} from "@/lib/admin-api";
import { ACCEPTED_IMAGE_TYPES, removeCatalogFiles, uploadCatalogImage, validateImageFile } from "@/lib/image-upload";
import { environmentSchema, fieldErrors } from "@/lib/schemas";

export const Route = createFileRoute("/_authenticated/admin/ambientes")({
  component: EnvironmentsPage,
});

function EnvironmentForm({
  environment,
  products,
  nextOrder,
  onDone,
}: {
  environment: AdminEnvironment | undefined;
  products: AdminProduct[];
  nextOrder: number;
  onDone: () => void;
}) {
  const refresh = useRefreshAll();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(environment?.name ?? "");
  const [description, setDescription] = useState(environment?.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(environment?.sort_order ?? nextOrder));
  const [published, setPublished] = useState(environment?.is_published ?? true);
  const [imageUrl, setImageUrl] = useState<string | null>(environment?.image_url ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [productIds, setProductIds] = useState<string[]>(
    environment?.product_environments.map((link) => link.product_id) ?? [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: async () => {
      const draft = {
        name,
        description,
        sort_order: /^\d+$/.test(sortOrder.trim()) ? Number(sortOrder) : Number.NaN,
        is_published: published,
        image_url: imageUrl,
        product_ids: productIds,
      };
      const check = environmentSchema.safeParse(draft);
      if (!check.success) {
        setErrors(fieldErrors(check.error));
        throw new Error("Revise os campos destacados.");
      }
      setErrors({});
      const uploaded = file ? await uploadCatalogImage(file, "environments") : null;
      try {
        await saveEnvironment(
          uploaded ? { ...check.data, image_url: uploaded.url } : check.data,
          environment,
        );
      } catch (error) {
        if (uploaded) await removeCatalogFiles([uploaded.storagePath]);
        throw error;
      }
    },
    onSuccess: async () => {
      await refresh();
      toast.success(environment ? "Ambiente salvo." : "Ambiente criado.");
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  const shown = preview ?? imageUrl;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Field label="Nome do ambiente" htmlFor="env-name" error={errors["name"]}>
        <Input id="env-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Descrição" htmlFor="env-description" error={errors["description"]}>
        <Textarea
          id="env-description"
          rows={3}
          value={description}
          maxLength={2000}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      <div>
        <p className="text-sm font-medium">Fotografia</p>
        <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          <div className="size-24 overflow-hidden bg-secondary">
            {shown ? <img src={shown} alt="" className="size-full object-cover" /> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
              <ImagePlus /> {shown ? "Trocar fotografia" : "Escolher fotografia"}
            </Button>
            {shown ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setImageUrl(null);
                }}
              >
                Remover
              </Button>
            ) : null}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            className="sr-only"
            aria-label="Fotografia do ambiente"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (!chosen) return;
              const problem = validateImageFile(chosen);
              if (problem) {
                toast.error(problem);
                return;
              }
              setFile(chosen);
              setPreview(URL.createObjectURL(chosen));
            }}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Ordem de exibição" htmlFor="env-order" hint="Números menores aparecem primeiro." error={errors["sort_order"]}>
          <Input id="env-order" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </Field>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <label htmlFor="env-published" className="cursor-pointer text-sm font-medium">
            Publicado no site
          </label>
          <Switch id="env-published" checked={published} onCheckedChange={setPublished} />
        </div>
      </div>

      <div>
        <p className="text-sm font-medium">Produtos deste ambiente</p>
        {products.length > 0 ? (
          <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto border border-border p-2">
            {products.map((product) => (
              <li key={product.id}>
                <label className="flex min-h-10 cursor-pointer items-center gap-3 px-2 text-sm hover:bg-secondary">
                  <Checkbox
                    checked={productIds.includes(product.id)}
                    onCheckedChange={(checked) =>
                      setProductIds((current) =>
                        checked === true ? [...current, product.id] : current.filter((id) => id !== product.id),
                      )
                    }
                  />
                  <span className="min-w-0 truncate">
                    {product.name} <span className="text-muted-foreground">· {product.reference_code}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Ainda não há produtos cadastrados.</p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Salvando…" : environment ? "Salvar ambiente" : "Criar ambiente"}
        </Button>
      </div>
    </form>
  );
}

function EnvironmentsPage() {
  const environments = useQuery(adminEnvironmentsQuery);
  const products = useQuery(adminProductsQuery);
  const refresh = useRefreshAll();
  const [editing, setEditing] = useState<AdminEnvironment | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminEnvironment | null>(null);

  const remove = useMutation({
    mutationFn: (environment: AdminEnvironment) => deleteEnvironment(environment),
    onSuccess: async () => {
      await refresh();
      toast.success("Ambiente excluído.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const list = environments.data ?? [];
  const nextOrder = list.reduce((max, item) => Math.max(max, item.sort_order), 0) + 1;

  return (
    <>
      <AdminPageHeader
        title="Ambientes"
        description="Organize os mosaicos pelos espaços em que podem ser aplicados."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus /> Novo ambiente
          </Button>
        }
      />

      {environments.isError ? (
        <p role="alert" className="border border-destructive/40 bg-card p-4 text-sm text-destructive">
          Não foi possível carregar os ambientes. Atualize a página para tentar novamente.
        </p>
      ) : environments.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="border border-dashed border-foreground/20 bg-card px-6 py-16 text-center">
          <h2 className="font-display text-3xl">Nenhum ambiente cadastrado</h2>
          <p className="mt-2 text-sm text-muted-foreground">Crie o primeiro ambiente para organizar o catálogo.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((environment) => (
            <li
              key={environment.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border border-border bg-card p-3 sm:p-4"
            >
              <div className="size-16 shrink-0 overflow-hidden bg-secondary sm:size-20">
                {environment.image_url ? (
                  <img src={environment.image_url} alt="" loading="lazy" className="size-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium">{environment.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {environment.product_environments.length === 1
                    ? "1 produto"
                    : `${environment.product_environments.length} produtos`}
                  {environment.is_published ? " · Publicado" : " · Oculto"}
                </p>
              </div>
              <div className="flex shrink-0">
                <Button variant="ghost" size="icon" aria-label={`Editar ${environment.name}`} onClick={() => setEditing(environment)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Excluir ${environment.name}`} onClick={() => setDeleting(environment)}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing != null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-3xl font-normal">
              {editing === "new" ? "Novo ambiente" : "Editar ambiente"}
            </DialogTitle>
            <DialogDescription>Nome, descrição, fotografia e produtos associados.</DialogDescription>
          </DialogHeader>
          {editing != null ? (
            <EnvironmentForm
              key={editing === "new" ? "new" : editing.id}
              environment={editing === "new" ? undefined : editing}
              products={products.data ?? []}
              nextOrder={nextOrder}
              onDone={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting != null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              O ambiente será removido do site. Os produtos associados continuam no catálogo.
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
