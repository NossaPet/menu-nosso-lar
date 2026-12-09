import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ImagePlus, RefreshCw, Star, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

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
import {
  addProductImages,
  deleteImage,
  reorderImages,
  replaceImage,
  setPrimaryImage,
  type AdminProduct,
  type ImageKind,
  type ProductImageRow,
} from "@/lib/admin-api";
import { ACCEPTED_IMAGE_TYPES, validateImageFile } from "@/lib/image-upload";

import { errorMessage, useRefreshAll } from "./useRefresh";

const ACCEPT = ACCEPTED_IMAGE_TYPES.join(",");

function ImageSection({
  product,
  kind,
  title,
  description,
}: {
  product: AdminProduct;
  kind: ImageKind;
  title: string;
  description: string;
}) {
  const refresh = useRefreshAll();
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<ProductImageRow | null>(null);
  const [deleting, setDeleting] = useState<ProductImageRow | null>(null);

  const images = product.product_images
    .filter((image) => image.kind === kind)
    .sort((a, b) => a.sort_order - b.sort_order);

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onSuccess: () => refresh(),
    onError: async (error) => {
      toast.error(errorMessage(error));
      await refresh();
    },
  });
  const busy = action.isPending;

  function handleAdd(fileList: FileList | null) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    const problem = files.map(validateImageFile).find(Boolean);
    if (problem) {
      toast.error(problem);
      return;
    }
    action.mutate(async () => {
      await addProductImages(product, kind, files);
      toast.success(files.length === 1 ? "Imagem adicionada." : `${files.length} imagens adicionadas.`);
    });
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    const ids = images.map((image) => image.id);
    const current = ids[index];
    const other = ids[target];
    if (current === undefined || other === undefined) return;
    ids[index] = other;
    ids[target] = current;
    action.mutate(() => reorderImages(ids));
  }

  return (
    <section className="border border-border bg-card p-5 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-display text-2xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Button type="button" variant="outline" disabled={busy} onClick={() => addInput.current?.click()}>
          <ImagePlus /> {busy ? "Enviando…" : "Adicionar imagens"}
        </Button>
        <input
          ref={addInput}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          aria-label={`Adicionar imagens: ${title}`}
          onChange={(event) => {
            handleAdd(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={replaceInput}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          aria-label={`Substituir imagem: ${title}`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file || !replacing) return;
            const target = replacing;
            setReplacing(null);
            const problem = validateImageFile(file);
            if (problem) {
              toast.error(problem);
              return;
            }
            action.mutate(async () => {
              await replaceImage(target, file);
              toast.success("Imagem substituída.");
            });
          }}
        />
      </div>

      {images.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={image.id} className="border border-border bg-background">
              <div className="relative aspect-square overflow-hidden bg-secondary">
                <img src={image.url} alt="" loading="lazy" className="size-full object-cover" />
                {image.is_primary ? (
                  <span className="absolute left-2 top-2 bg-brand px-2 py-1 text-[0.6rem] font-medium uppercase tracking-[0.18em] text-brand-foreground">
                    Principal
                  </span>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 p-1.5">
                <div className="flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={busy || index === 0}
                    aria-label="Mover para antes"
                    onClick={() => move(index, -1)}
                  >
                    <ArrowLeft />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={busy || index === images.length - 1}
                    aria-label="Mover para depois"
                    onClick={() => move(index, 1)}
                  >
                    <ArrowRight />
                  </Button>
                </div>
                <div className="flex">
                  {kind === "product" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={busy || image.is_primary}
                      aria-label="Definir como imagem principal"
                      onClick={() =>
                        action.mutate(async () => {
                          await setPrimaryImage(product.id, image.id);
                          toast.success("Imagem principal definida.");
                        })
                      }
                    >
                      <Star className={image.is_primary ? "fill-current text-brand-deep" : ""} />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    aria-label="Substituir imagem"
                    onClick={() => {
                      setReplacing(image);
                      replaceInput.current?.click();
                    }}
                  >
                    <RefreshCw />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={busy}
                    aria-label="Excluir imagem"
                    onClick={() => setDeleting(image)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => addInput.current?.click()}
          className="mt-6 flex w-full flex-col items-center gap-3 border border-dashed border-foreground/20 px-6 py-12 text-center transition-colors hover:border-foreground/50"
        >
          <ImagePlus className="size-6 text-muted-foreground" strokeWidth={1.5} />
          <span className="text-sm text-muted-foreground">
            Nenhuma imagem ainda. Toque para escolher fotografias (JPG, PNG, WebP ou AVIF).
          </span>
        </button>
      )}

      <AlertDialog open={deleting != null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta imagem?</AlertDialogTitle>
            <AlertDialogDescription>A fotografia será removida do catálogo. Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = deleting;
                if (!target) return;
                action.mutate(async () => {
                  await deleteImage(target, product.product_images);
                  toast.success("Imagem excluída.");
                });
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

export function ImageManager({ product }: { product: AdminProduct }) {
  return (
    <div className="space-y-8">
      <ImageSection
        product={product}
        kind="product"
        title="Fotografias do produto"
        description="A imagem principal é a que aparece nos cartões do catálogo."
      />
      <ImageSection
        product={product}
        kind="application"
        title="Ambientes aplicados"
        description="Fotografias do mosaico aplicado em ambientes reais."
      />
    </div>
  );
}
