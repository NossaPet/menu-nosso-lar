import { useQueryClient } from "@tanstack/react-query";
import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { signOutAndClear } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    // The role is read from the database; the same check guards every write there.
    const { data, error } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: !error && data === true };
  },
  head: () => ({
    meta: [{ title: "Painel administrativo — NOSSO LAR" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/50 px-5">
        <div className="max-w-md border border-border bg-card p-8 text-center">
          <h1 className="font-display text-4xl">Acesso não autorizado</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            A conta {user.email} não tem permissão para acessar o painel administrativo.
          </p>
          <Button
            className="mt-8"
            onClick={() => {
              void signOutAndClear(queryClient).then(() => navigate({ to: "/auth", replace: true }));
            }}
          >
            Sair
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AdminShell email={user.email}>
      <Outlet />
    </AdminShell>
  );
}
