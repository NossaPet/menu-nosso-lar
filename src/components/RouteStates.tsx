import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

/** Shared error screen for routes with loaders. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <h1 className="font-display text-4xl text-foreground">Não foi possível carregar</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Ocorreu um problema ao buscar as informações. Tente novamente em instantes.
        </p>
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="mt-8 inline-flex min-h-12 items-center bg-ink px-7 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ink-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="eyebrow text-brand-deep">404</p>
        <h1 className="mt-4 font-display text-4xl text-foreground">Página não encontrada</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          O conteúdo que procura não existe ou deixou de estar disponível.
        </p>
        <Link
          to="/catalogo"
          className="mt-8 inline-flex min-h-12 items-center bg-ink px-7 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-ink-foreground transition-colors hover:bg-brand hover:text-brand-foreground"
        >
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}
