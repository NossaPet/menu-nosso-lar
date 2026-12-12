import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import type { CatalogProduct } from "@/lib/catalog-queries";
import { formatDecimal, formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const price = formatPrice(product.price_per_box);
  const coverage = formatDecimal(product.coverage_per_box_m2);

  return (
    <Link
      to="/produto/$slug"
      params={{ slug: product.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-700 ease-soft hover:-translate-y-1 hover:border-foreground/20 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={`Mosaico ${product.name}`}
            loading="lazy"
            width={800}
            height={1000}
            className="size-full object-cover transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.07]"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <span className="eyebrow text-muted-foreground">Fotografia em breve</span>
          </div>
        )}
        {!product.in_stock ? (
          <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink-foreground">
            Indisponível
          </span>
        ) : null}
        <span className="absolute bottom-4 right-4 inline-flex size-11 translate-y-3 rounded-full items-center justify-center bg-brand text-brand-foreground opacity-0 transition-all duration-500 ease-soft group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-5" strokeWidth={1.5} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-muted-foreground">Ref. {product.reference_code}</p>
        <h3 className="mt-3 font-display text-xl leading-tight text-foreground">{product.name}</h3>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {product.pieces_per_box != null ? (
            <div>
              <dt className="sr-only">Peças por caixa</dt>
              <dd>{product.pieces_per_box} peças / caixa</dd>
            </div>
          ) : null}
          {coverage ? (
            <div>
              <dt className="sr-only">Área coberta por caixa</dt>
              <dd>{coverage} m² / caixa</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-auto pt-6">
        <div className="flex items-end justify-between gap-4 border-t border-border pt-5">
          <p>
            {price ? (
              <>
                <span className="font-display text-2xl text-foreground">{price}</span>
                <span className="ml-1.5 text-xs text-muted-foreground">por caixa</span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">Preço sob consulta</span>
            )}
          </p>
          <span className="link-underline pb-0.5 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-foreground group-hover:[background-size:100%_1px]">
            Ver detalhes
          </span>
        </div>
        </div>
      </div>
    </Link>
  );
}
