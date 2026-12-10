import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings } from "@/lib/catalog-queries";
import { CONTACT_SUBJECTS, buildContactMessage, contactFormSchema } from "@/lib/contact-form";
import { buildWhatsAppUrl } from "@/lib/format";

import { ctaBrand } from "./cta";

type Status = "idle" | "loading" | "opened" | "no-number";
const field = "mt-2 min-h-12 w-full rounded-none border-foreground/25 bg-background text-base";
const label = "text-sm font-medium tracking-wide";

export function ContactForm({ settings }: { settings: SiteSettings | undefined }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = contactFormSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      setStatus("idle");
      return;
    }
    setErrors({});
    const url = buildWhatsAppUrl(settings?.whatsapp_number, buildContactMessage(parsed.data));
    if (!url) {
      setStatus("no-number");
      return;
    }
    setStatus("loading");
    // Abre o WhatsApp com a mensagem pronta; a pessoa ainda tem de carregar em enviar lá.
    window.setTimeout(() => {
      window.open(url, "_blank", "noopener,noreferrer");
      setStatus("opened");
    }, 400);
  }

  const err = (name: string) =>
    errors[name] ? (
      <p id={`${name}-error`} role="alert" className="mt-2 text-sm text-destructive">
        {errors[name]}
      </p>
    ) : null;
  const aria = (name: string) => ({ "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${name}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto mt-12 grid max-w-2xl gap-6 text-left sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="name" className={label}>Nome completo</label>
        <Input id="name" name="name" autoComplete="name" className={field} {...aria("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor="email" className={label}>E-mail</label>
        <Input id="email" name="email" type="email" autoComplete="email" className={field} {...aria("email")} />
        {err("email")}
      </div>
      <div>
        <label htmlFor="phone" className={label}>Telefone / WhatsApp</label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" className={field} {...aria("phone")} />
        {err("phone")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="subject" className={label}>Assunto</label>
        <select id="subject" name="subject" defaultValue="" className={`${field} border px-3`} {...aria("subject")}>
          <option value="" disabled>Escolha um assunto</option>
          {CONTACT_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {err("subject")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>Mensagem</label>
        <Textarea id="message" name="message" rows={5} className={`${field} min-h-36`} {...aria("message")} />
        {err("message")}
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={status === "loading"} className={`${ctaBrand} w-full sm:w-auto`}>
          {status === "loading" ? <><Loader2 className="size-4 animate-spin" /> A preparar…</> : "Enviar mensagem"}
        </button>
        <div aria-live="polite" className="mt-4 text-base leading-relaxed">
          {status === "opened" ? (
            <p className="text-brand-deep">Abrimos o WhatsApp com a sua mensagem pronta. Falta apenas carregar em enviar na aplicação.</p>
          ) : null}
          {status === "no-number" ? (
            <p className="text-muted-foreground">O contacto por WhatsApp ainda não está configurado. Os contactos da loja serão publicados em breve.</p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
