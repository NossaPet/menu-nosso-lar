import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import logo from "@/assets/logo.png.asset.json";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { to: "/", label: "Início", exact: true },
  { to: "/catalogo", label: "Catálogo", exact: false },
  { to: "/ambientes", label: "Ambientes", exact: false },
] as const;

export function SiteHeader({ whatsappUrl }: { whatsappUrl: string | null }) {
  const [open, setOpen] = useState(false);

  const contact = whatsappUrl ? (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="hidden min-h-11 items-center rounded-full border border-brand px-5 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand transition-colors duration-500 hover:bg-brand hover:text-brand-foreground md:inline-flex"
    >
      Fale conosco
    </a>
  ) : (
    <Link
      to="/"
      hash="contato"
      className="hidden min-h-11 items-center rounded-full border border-brand px-5 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-brand transition-colors duration-500 hover:bg-brand hover:text-brand-foreground md:inline-flex"
    >
      Fale conosco
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink-foreground/10 bg-ink/95 text-ink-foreground backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link to="/" aria-label="NOSSO LAR — página inicial" className="shrink-0">
          <img src={logo.url} alt="NOSSO LAR" width={600} height={400} className="h-14 w-auto" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-10 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="link-underline pb-1 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ink-foreground/80 transition-colors duration-300 hover:text-ink-foreground data-[status=active]:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {contact}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Abrir menu"
              className="inline-flex size-11 items-center justify-center text-ink-foreground transition-colors hover:text-brand md:hidden"
            >
              <Menu className="size-6" strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-full flex-col border-l-0 bg-ink p-0 text-ink-foreground sm:max-w-sm [&>button]:hidden"
            >
              <div className="flex h-18 items-center justify-between px-5">
                <SheetTitle className="eyebrow text-ink-muted">Menu</SheetTitle>
                <SheetDescription className="sr-only">Navegação do site</SheetDescription>
                <SheetClose
                  aria-label="Fechar menu"
                  className="inline-flex size-11 items-center justify-center text-ink-foreground hover:text-brand"
                >
                  <X className="size-6" strokeWidth={1.5} />
                </SheetClose>
              </div>
              <nav aria-label="Menu" className="flex flex-1 flex-col justify-center gap-2 px-8">
                {NAV.map((item, index) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: item.exact }}
                    onClick={() => setOpen(false)}
                    className="rise-in border-b border-ink-foreground/10 py-5 font-display text-4xl text-ink-foreground transition-colors data-[status=active]:text-brand"
                    style={{ animationDelay: `${120 + index * 90}ms` }}
                  >
                    {item.label}
                  </Link>
                ))}
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rise-in mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-brand px-6 text-[0.72rem] font-medium uppercase tracking-[0.22em] text-brand-foreground"
                    style={{ animationDelay: "420ms" }}
                  >
                    Fale conosco
                  </a>
                ) : null}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
