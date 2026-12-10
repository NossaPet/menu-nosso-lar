import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Definir nova senha — NOSSO LAR" },
      { name: "description", content: "Defina uma nova senha de acesso ao painel da NOSSO LAR." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Definir nova senha — NOSSO LAR" },
      { property: "og:description", content: "Defina uma nova senha de acesso ao painel da NOSSO LAR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // The recovery link signs the visitor in; without that session there is nothing to reset.
  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (isRecovery && session)) setReady(true);
    });
    void supabase.auth.getSession().then(({ data: current }) => {
      setReady((value) => value ?? Boolean(current.session));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8 || password.length > 72) {
      setError("A senha deve ter entre 8 e 72 caracteres.");
      return;
    }
    setError(null);
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("Não foi possível definir a senha. Peça um novo link e tente outra vez.");
      return;
    }
    toast.success("Senha atualizada.");
    await navigate({ to: "/admin", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="page-enter w-full max-w-sm">
        <h1 className="font-display text-4xl">Definir nova senha</h1>
        {ready === false ? (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              Este link não é válido ou já expirou. Peça um novo link na página de acesso.
            </p>
            <Button asChild className="mt-8">
              <Link to="/auth">Ir para o acesso</Link>
            </Button>
          </>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-8 space-y-5">
            <Field label="Nova senha" htmlFor="new-password" hint="Pelo menos 8 caracteres." error={error ?? undefined}>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                maxLength={72}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11"
              />
            </Field>
            <Button type="submit" size="lg" className="h-12 w-full" disabled={busy || ready !== true}>
              {busy ? "Aguarde…" : "Salvar nova senha"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
