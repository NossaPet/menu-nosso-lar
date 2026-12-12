import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type GalleryImage = { id: string; url: string };

/** Fullscreen viewer with previous/next navigation and click-to-zoom. */
export function Lightbox({
  images,
  index,
  onIndexChange,
  onClose,
  label,
}: {
  images: GalleryImage[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  label: string;
}) {
  const [zoomed, setZoomed] = useState(false);
  const count = images.length;
  const current = index == null ? undefined : images[index];

  const step = useCallback(
    (delta: number) => {
      if (index == null || count === 0) return;
      setZoomed(false);
      onIndexChange((index + delta + count) % count);
    },
    [index, count, onIndexChange],
  );

  useEffect(() => {
    if (index == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  return (
    <Dialog
      open={index != null}
      onOpenChange={(open) => {
        if (!open) {
          setZoomed(false);
          onClose();
        }
      }}
    >
      <DialogContent className="flex h-dvh max-h-dvh w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-ink p-0 text-ink-foreground sm:rounded-none [&>button]:hidden">
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <DialogDescription className="sr-only">Fotografia ampliada</DialogDescription>
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <p className="eyebrow text-ink-muted">
            {index != null ? `${index + 1} / ${count}` : ""}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="inline-flex size-11 items-center justify-center hover:text-brand"
          >
            <X className="size-6" strokeWidth={1.5} />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-auto">
          {current ? (
            <button
              type="button"
              onClick={() => setZoomed((value) => !value)}
              aria-label={zoomed ? "Reduzir fotografia" : "Ampliar fotografia"}
              className={cn(
                "flex min-h-full min-w-full items-center justify-center",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
              )}
            >
              <img
                key={current.id}
                src={current.url}
                alt={label}
                className={cn(
                  "page-enter transition-[max-width,max-height] duration-500",
                  zoomed ? "max-w-none" : "max-h-[calc(100dvh-8rem)] max-w-full object-contain",
                )}
              />
            </button>
          ) : null}
        </div>
        {count > 1 ? (
          <div className="flex h-16 shrink-0 items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Fotografia anterior"
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink-foreground/25 hover:border-brand hover:text-brand"
            >
              <ChevronLeft className="size-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Próxima fotografia"
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink-foreground/25 hover:border-brand hover:text-brand"
            >
              <ChevronRight className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/** Main product photo with thumbnails; clicking opens the fullscreen viewer. */
export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const current = images[active] ?? images[0];

  if (!current) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center bg-secondary">
        <span className="eyebrow text-muted-foreground">Fotografia em breve</span>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightbox(active)}
        aria-label="Ampliar fotografia"
        className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-secondary"
      >
        <img
          key={current.id}
          src={current.url}
          alt={`Mosaico ${name}`}
          fetchPriority="high"
          width={1200}
          height={1500}
          className="page-enter size-full object-cover transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.05]"
        />
        <span className="absolute bottom-4 right-4 inline-flex size-11 items-center justify-center bg-background/90 text-foreground">
          <ZoomIn className="size-5" strokeWidth={1.5} />
        </span>
      </button>

      {images.length > 1 ? (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Ver fotografia ${index + 1}`}
                aria-current={index === active}
                className={cn(
                  "block aspect-square w-full overflow-hidden bg-secondary outline-offset-2 transition-opacity duration-300",
                  index === active ? "outline outline-2 outline-brand-deep" : "opacity-60 hover:opacity-100",
                )}
              >
                <img src={image.url} alt="" loading="lazy" width={200} height={200} className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Lightbox
        images={images}
        index={lightbox}
        onIndexChange={setLightbox}
        onClose={() => setLightbox(null)}
        label={`Mosaico ${name}`}
      />
    </div>
  );
}
