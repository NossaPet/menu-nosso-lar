import { useState, type FormEvent } from "react";

import { Textarea } from "@/components/ui/textarea";
import { buildContactMessage, contactFormSchema } from "@/lib/contact-form";
import { buildWhatsAppUrl, pickFloatingWhatsAppNumber } from "@/lib/format";

import { ctaBrand } from "./cta";

export function ContactForm() {
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = Object.fromEntries(new FormData(event.currentTarget).entries());
    const parsed = contactFormSchema.safeParse(raw);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Escreva a sua mensagem");
      setOpened(false);
      return;
    }
    setError(null);
    // Cada envio sorteia um dos dois números (50% cada) e abre o WhatsApp com a mensagem pronta.
    const url = buildWhatsAppUrl(pickFloatingWhatsAppNumber(), buildContactMessage(parsed.data));
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto mt-12 grid max-w-2xl gap-6 text-left">
      <div>
        <label htmlFor="message" className="text-sm font-medium tracking-wide">Mensagem</label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          className="mt-2 min-h-36 w-full rounded-none border-foreground/25 bg-background text-base"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "message-error" : undefined}
        />
        {error ? <p id="message-error" role="alert" className="mt-2 text-sm text-destructive">{error}</p> : null}
      </div>
      <div>
        <button type="submit" className={`${ctaBrand} w-full sm:w-auto`}>Enviar mensagem</button>
        <div aria-live="polite" className="mt-4 text-base leading-relaxed">
          {opened ? (
            <p className="text-brand-deep">Abrimos o WhatsApp com a sua mensagem pronta. Falta apenas carregar em enviar na aplicação.</p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
