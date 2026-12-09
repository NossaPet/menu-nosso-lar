import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, LayoutDashboard, LogOut, Menu, Package, Settings, Shapes } from "lucide-react";
import { useState, type ReactNode } from "react";

import logo from "@/assets/logo.png.asset.json";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { signOutAndClear } from "@/lib/auth";

const NAV = [
  { to: "/admin", label: "Painel", icon: LayoutDashboard, exact: true },
  { to: "/admin/produtos", label: "Produtos", icon: Package, exact: false },
  { to: "/admin/ambientes", label: "Ambientes", icon: Shapes, exact: false },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings, exact: false },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  return (
    <nav aria-label="Painel administrativo" className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact }}
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-3 px-4 text-sm text-sidebar-foreground/70 transition-colors duration-300 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-primary"
        >
          <item.icon className="size-4 shrink-0" strokeWidth={1.5} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleSignOut() {
    await signOutAndClear(queryClient);
    await navigate({ to: "/auth", replace: true });
  }

  const footer = (
    <div className="mt-auto space-y-1 border-t border-sidebar-border pt-4">
      <p className="truncate px-4 pb-2 text-xs text-sidebar-foreground/50">{email}</p>
      <Link
        to="/"
        className="flex min-h-11 items-center gap-3 px-4 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
      >
        <ExternalLink className="size-4" strokeWidth={1.5} /> Ver site
      </Link>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        className="flex min-h-11 w-full items-center gap-3 px-4 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
      >
        <LogOut className="size-4" strokeWidth={1.5} /> Sair
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary/50 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex">
        <img src={logo.url} alt="NOSSO LAR" width={600} height={400} className="mb-6 h-20 w-auto self-start" />
        <NavLinks />
        {footer}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-sidebar px-4 text-sidebar-foreground lg:hidden">
          <img src={logo.url} alt="NOSSO LAR" width={600} height={400} className="h-12 w-auto" />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label="Abrir menu" className="inline-flex size-11 items-center justify-center">
              <Menu className="size-6" strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col border-r-0 bg-sidebar p-4 text-sidebar-foreground">
              <SheetTitle className="eyebrow px-4 pb-4 pt-2 text-sidebar-foreground/60">Painel</SheetTitle>
              <SheetDescription className="sr-only">Navegação do painel administrativo</SheetDescription>
              <NavLinks onNavigate={() => setOpen(false)} />
              {footer}
            </SheetContent>
          </Sheet>
        </header>
        <main className="page-enter mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">{children}</main>
      </div>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string | undefined;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
