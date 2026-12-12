import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import logo from "@/assets/logo.png.asset.json";
import { Field } from "@/components/admin/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { credentialsSchema, fieldErrors } from "@/lib/schemas";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acesso administrativo — NOSSO LAR" },
      { name: "description", content: "Acesso restrito ao administrador da NOSSO LAR." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Acesso administrativo — NOSSO LAR" },
      { property: "og:description", content: "Acesso restrito ao administrador da NOSSO LAR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "entrar" | "primeiro" | "recuperar";

const COPY: Record<Mode, { title: string; lead: string; submit: string }> = {
  entrar: { title: "Acesso administrativo", lead: "Entre com o e-mail e a senha do administrador.", submit: "Entrar" },
  primeiro: {
    title: "Primeiro acesso",
    lead: "Defina a senha do e-mail autorizado. Enviaremos um link de confirmação.",
    submit: "Criar senha",
  },
  recuperar: { title: "Recuperar senha", lead: "Enviaremos um link para definir uma nova senha.", submit: "Enviar link" },
};

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already signed in (or just confirmed the e-mail): go straight to the panel.
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setNotice(null);
    const parsed = credentialsSchema.safeParse({
      email,
      password: mode === "recuperar" ? "placeholder-ok" : password,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      if (mode === "entrar") {
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) {
          setErrors({
            form:
              error.code === "email_not_confirmed"
                ? "Confirme o seu e-mail pelo link que enviamos antes de entrar."
                : "E-mail ou senha incorretos.",
          });
          return;
        }
        await navigate({ to: "/admin", replace: true });
      } else if (mode === "primeiro") {
        const { error } = await supabase.auth.signUp({
          ...parsed.data,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) {
          setErrors({
            form:
              error.code === "weak_password"
                ? "Escolha uma senha mais forte: esta é fraca ou já apareceu em vazamentos."
                : "Não foi possível concluir. Tente novamente em instantes.",
          });
          return;
        }
        setNotice("Enviamos um link de confirmação para o seu e-mail. Depois de confirmar, volte e entre.");
        setMode("entrar");
        setPassword("");
      } else {
        await supabase.auth.resetPasswordForEmail(parsed.data.email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        setNotice("Se este e-mail tiver uma conta, enviaremos um link para definir uma nova senha.");
        setMode("entrar");
      }
    } finally {
      setBusy(false);
    }
  }

  const copy = COPY[mode];
  const switchTo = (next: Mode) => {
    setMode(next);
    setErrors({});
    setNotice(null);
  };

  return (
    <div className="grid min-h-screen bg-ink text-ink-foreground lg:grid-cols-2">
      <div className="hidden flex-col justify-between p-12 lg:flex">
        <img src={logo.url} alt="NOSSO LAR" width={600} height={400} className="h-28 w-auto self-start" />
        <p className="max-w-md font-display text-5xl leading-tight">
          Painel do catálogo de <em className="not-italic text-brand">mosaicos espanhóis.</em>
        </p>
      </div>

      <div className="flex items-center justify-center bg-background px-5 py-12 text-foreground">
        <div className="page-enter w-full max-w-sm">
          <img src={logo.url} alt="NOSSO LAR" width={600} height={400} className="mb-8 h-20 w-auto bg-ink lg:hidden" />
          <h1 className="font-display text-4xl">{copy.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{copy.lead}</p>

          {notice ? (
            <p role="status" className="mt-6 border border-border bg-accent p-4 text-sm text-accent-foreground">
              {notice}
            </p>
          ) : null}

          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-8 space-y-5">
            <Field label="E-mail" htmlFor="email" error={errors["email"]}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                maxLength={255}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11"
              />
            </Field>
            {mode !== "recuperar" ? (
              <Field label="Senha" htmlFor="password" error={errors["password"]}>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                  value={password}
                  maxLength={72}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11"
                />
              </Field>
            ) : null}
            {errors["form"] ? (
              <p role="alert" className="text-sm text-destructive">
                {errors["form"]}
              </p>
            ) : null}
            <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
              {busy ? "Aguarde…" : copy.submit}
            </Button>
          </form>

          <div className="mt-6 flex flex-col items-start gap-1 text-sm">
            {mode !== "entrar" ? (
              <button type="button" onClick={() => switchTo("entrar")} className="min-h-10 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Já tenho senha — entrar
              </button>
            ) : (
              <>
                <button type="button" onClick={() => switchTo("recuperar")} className="min-h-10 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Esqueci a senha
                </button>
                <button type="button" onClick={() => switchTo("primeiro")} className="min-h-10 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Primeiro acesso do administrador
                </button>
              </>
            )}
            <Link to="/" className="inline-flex min-h-10 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Voltar ao site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
