import type { ReactNode } from "react";

/** Dark title band at the top of inner pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  imageUrl,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  imageUrl?: string | null;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt=""
            fetchPriority="high"
            width={1152}
            height={1440}
            className="hero-zoom absolute inset-0 -z-20 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink/90 via-ink/60 to-ink/20" />
        </>
      ) : null}
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="eyebrow rise-in text-brand">{eyebrow}</p>
        <h1
          className="rise-in mt-5 max-w-3xl font-display text-5xl leading-[1.02] sm:text-7xl"
          style={{ animationDelay: "120ms" }}
        >
          {title}
        </h1>
        {description ? (
          <p
            className="rise-in mt-6 max-w-xl text-base leading-relaxed text-ink-foreground/75"
            style={{ animationDelay: "240ms" }}
          >
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
