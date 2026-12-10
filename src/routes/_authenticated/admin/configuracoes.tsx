import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { Field } from "@/components/admin/Field";
import { errorMessage, useRefreshAll } from "@/components/admin/useRefresh";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { adminSettingsQuery, saveSettings } from "@/lib/admin-api";
import { fieldErrors, settingsSchema, type SettingsInput } from "@/lib/schemas";

export const Route = createFileRoute("/_authenticated/admin/configuracoes")({
  component: SettingsPage,
});

function SettingsForm({ initial }: { initial: SettingsInput }) {
  const refresh = useRefreshAll();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (key: keyof SettingsInput, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const parsed = settingsSchema.safeParse({
        ...form,
        whatsapp_number: form.whatsapp_number.replace(/[\s+()-]/g, ""),
      });
      if (!parsed.success) {
        setErrors(fieldErrors(parsed.error));
        throw new Error("Revise os campos destacados.");
      }
      setErrors({});
      await saveSettings(parsed.data);
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Configurações salvas.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-2xl space-y-5 border border-border bg-card p-5 sm:p-8">
      <Field
        label="WhatsApp"
        htmlFor="whatsapp"
        hint="Com o código do país, só números. Ex.: 351912345678"
        error={errors["whatsapp_number"]}
      >
        <Input id="whatsapp" inputMode="tel" value={form.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} />
      </Field>
      <Field label="Telefone para ligação" htmlFor="phone" hint="Ex.: +351 912 345 678" error={errors["phone_number"]}>
        <Input id="phone" inputMode="tel" value={form.phone_number} onChange={(e) => set("phone_number", e.target.value)} />
      </Field>
      <Field label="E-mail de contato" htmlFor="contact-email" error={errors["contact_email"]}>
        <Input id="contact-email" type="email" value={form.contact_email} onChange={(e) => set("contact_email", e.target.value)} />
      </Field>
      <Field label="Endereço" htmlFor="address" error={errors["address"]}>
        <Textarea id="address" rows={3} maxLength={300} value={form.address} onChange={(e) => set("address", e.target.value)} />
      </Field>
      <div className="flex justify-end pt-2">
        <Button type="submit" size="lg" disabled={save.isPending}>
          {save.isPending ? "Salvando…" : "Salvar configurações"}
        </Button>
      </div>
    </form>
  );
}

function SettingsPage() {
  const settings = useQuery(adminSettingsQuery);
  return (
    <>
      <AdminPageHeader
        title="Configurações"
        description="Contatos mostrados no site e usados nos botões de WhatsApp e de ligação."
      />
      {settings.isError ? (
        <p role="alert" className="border border-destructive/40 bg-card p-4 text-sm text-destructive">
          Não foi possível carregar as configurações.
        </p>
      ) : settings.isPending ? (
        <Skeleton className="h-96 w-full max-w-2xl" />
      ) : (
        <SettingsForm initial={settings.data} />
      )}
    </>
  );
}
