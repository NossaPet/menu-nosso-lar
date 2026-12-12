import { Link } from "@tanstack/react-router";

import { DEMO_PRODUCTS } from "@/lib/demo-products";

import { Reveal } from "./Reveal";

/** Vitrine ILUSTRATIVA: só aparece quando não há produtos reais publicados. */
export function DemoShowcase() {
  return (
    // data-nosnippet: evita que motores de pesquisa tratem estes exemplos como produtos reais.
    <div data-demo="true" data-nosnippet className="mt-14">
      <p className="mb-8 inline-block rounded-full border border-brand-deep/40 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand-deep">
        Exemplos ilustrativos · catálogo real em preparação
      </p>
      <div className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_PRODUCTS.map((product, index) => (
          <Reveal key={product.id} delay={index * 90} className={index % 2 === 1 ? "lg:mt-14" : ""}>
            <div
              role="img"
              aria-label={`Padrão ilustrativo: ${product.name}`}
              className="aspect-[4/5] w-full"
              style={product.pattern}
            />
            <p className="eyebrow mt-5 text-brand-deep">Ref. {product.reference} · Demonstração</p>
            <h3 className="mt-2 font-display text-3xl leading-tight">{product.name}</h3>
            <p className="mt-1 text-base text-muted-foreground">Preço sob consulta</p>
            <Link
              to="/"
              hash="contato"
              className="link-underline mt-4 inline-block pb-1 text-xs font-medium uppercase tracking-[0.2em]"
            >
              Contactar a loja
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
