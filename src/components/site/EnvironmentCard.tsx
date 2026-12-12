import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { CatalogEnvironment } from "@/lib/catalog-queries";
import { cn } from "@/lib/utils";

export function EnvironmentCard({
  environment,
  productCount,
  className,
}: {
  environment: CatalogEnvironment;
  productCount: number;
  className?: string;
}) {
  return (
    <Link
      to="/ambientes/$slug"
      params={{ slug: environment.slug }}
      className={cn(
        "group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-ink text-ink-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {environment.image_url ? (
        <img
          src={environment.image_url}
          alt=""
          loading="lazy"
          width={1152}
          height={1440}
          className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1600ms] ease-soft group-hover:scale-[1.06]"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink/85 via-ink/15 to-transparent transition-opacity duration-700 group-hover:from-ink/95" />
      <div className="p-6 sm:p-7">
        <p className="eyebrow text-brand">
          {productCount === 1 ? "1 mosaico" : `${productCount} mosaicos`}
        </p>
        <h3 className="mt-2 font-display text-3xl leading-none">{environment.name}</h3>
        <span className="mt-4 inline-flex items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-ink-foreground/80 transition-all duration-500 group-hover:gap-4 group-hover:text-ink-foreground">
          Explorar <ArrowRight className="size-4" strokeWidth={1.5} />
        </span>
      </div>
    </Link>
  );
}
