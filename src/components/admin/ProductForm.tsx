import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createProduct, updateProduct, type AdminEnvironment, type AdminProduct } from "@/lib/admin-api";
import { parseDecimalInput } from "@/lib/format";
import { fieldErrors, productSchema } from "@/lib/schemas";

import { Field } from "./Field";
import { errorMessage, useRefreshAll } from "./useRefresh";

const decimalText = (value: number | null) => (value == null ? "" : String(value).replace(".", ","));

function initialState(product: AdminProduct | undefined) {
  return {
    name: product?.name ?? "",
    reference_code: product?.reference_code ?? "",
    description: product?.description ?? "",
    price: decimalText(product?.price_per_box ?? null),
    pieces: product?.pieces_per_box == null ? "" : String(product.pieces_per_box),
    piece_dimensions: product?.piece_dimensions ?? "",
    coverage: decimalText(product?.coverage_per_box_m2 ?? null),
    material: product?.material ?? "",
    finish: product?.finish ?? "",
    colors: product?.colors ?? "",
    in_stock: product?.in_stock ?? true,
    is_featured: product?.is_featured ?? false,
    is_published: product?.is_published ?? false,
    environment_ids: product?.product_environments.map((link) => link.environment_id) ?? [],
  };
}

export function ProductForm({
  product,
  environments,
  onSaved,
}: {
  product?: AdminProduct | undefined;
  environments: AdminEnvironment[];
  onSaved: (id: string) => void;
}) {
  const [form, setForm] = useState(() => initialState(product));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const refresh = useRefreshAll();

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const parsed = productSchema.safeParse({
        name: form.name,
        reference_code: form.reference_code,
        description: form.description,
        price_per_box: parseDecimalInput(form.price),
        pieces_per_box: parseDecimalInput(form.pieces),
        piece_dimensions: form.piece_dimensions,
        coverage_per_box_m2: parseDecimalInput(form.coverage),
        material: form.material,
        finish: form.finish,
        colors: form.colors,
        in_stock: form.in_stock,
        is_featured: form.is_featured,
        is_published: form.is_published,
        environment_ids: form.environment_ids,
      });
      if (!parsed.success) {
        setErrors(fieldErrors(parsed.error));
        throw new Error("Revise os campos destacados.");
      }
      setErrors({});
      if (product) {
        await updateProduct(product.id, parsed.data);
        return product.id;
      }
      return createProduct(parsed.data);
    },
    onSuccess: async (id) => {
      await refresh();
      toast.success(product ? "Produto salvo." : "Produto cadastrado.");
      onSaved(id);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  const toggleEnvironment = (id: string, checked: boolean) =>
    set(
      "environment_ids",
      checked ? [...form.environment_ids, id] : form.environment_ids.filter((item) => item !== id),
    );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <section className="border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl">Informações do produto</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Nome do produto" htmlFor="name" error={errors["name"]}>
            <Input id="name" value={form.name} maxLength={120} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Código de referência" htmlFor="reference_code" error={errors["reference_code"]}>
            <Input
              id="reference_code"
              value={form.reference_code}
              maxLength={40}
              onChange={(e) => set("reference_code", e.target.value)}
            />
          </Field>
          <Field label="Descrição" htmlFor="description" error={errors["description"]} className="sm:col-span-2">
            <Textarea
              id="description"
              rows={5}
              value={form.description}
              maxLength={5000}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl">Preço e caixa</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Deixe em branco o que não quiser mostrar. Nada é calculado automaticamente.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Preço por caixa (€)" htmlFor="price" hint="Ex.: 85,00" error={errors["price_per_box"]}>
            <Input id="price" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} />
          </Field>
          <Field label="Peças por caixa" htmlFor="pieces" hint="Ex.: 20" error={errors["pieces_per_box"]}>
            <Input id="pieces" inputMode="numeric" value={form.pieces} onChange={(e) => set("pieces", e.target.value)} />
          </Field>
          <Field
            label="Dimensões de cada peça"
            htmlFor="piece_dimensions"
            hint="Ex.: 20 x 20 cm"
            error={errors["piece_dimensions"]}
          >
            <Input
              id="piece_dimensions"
              value={form.piece_dimensions}
              maxLength={80}
              onChange={(e) => set("piece_dimensions", e.target.value)}
            />
          </Field>
          <Field
            label="Área coberta por caixa (m²)"
            htmlFor="coverage"
            hint="Ex.: 0,80"
            error={errors["coverage_per_box_m2"]}
          >
            <Input
              id="coverage"
              inputMode="decimal"
              value={form.coverage}
              onChange={(e) => set("coverage", e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl">Características</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Field label="Material" htmlFor="material" error={errors["material"]}>
            <Input id="material" value={form.material} maxLength={120} onChange={(e) => set("material", e.target.value)} />
          </Field>
          <Field label="Acabamento" htmlFor="finish" error={errors["finish"]}>
            <Input id="finish" value={form.finish} maxLength={120} onChange={(e) => set("finish", e.target.value)} />
          </Field>
          <Field label="Cores" htmlFor="colors" error={errors["colors"]}>
            <Input id="colors" value={form.colors} maxLength={200} onChange={(e) => set("colors", e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl">Ambientes de aplicação</h2>
        {environments.length > 0 ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {environments.map((environment) => (
              <li key={environment.id}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 border border-border px-4 text-sm transition-colors hover:border-foreground/40">
                  <Checkbox
                    checked={form.environment_ids.includes(environment.id)}
                    onCheckedChange={(checked) => toggleEnvironment(environment.id, checked === true)}
                  />
                  <span className="min-w-0 truncate">{environment.name}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Ainda não há ambientes cadastrados.</p>
        )}
      </section>

      <section className="border border-border bg-card p-5 sm:p-8">
        <h2 className="font-display text-2xl">Publicação e estoque</h2>
        <div className="mt-6 space-y-5">
          {(
            [
              ["is_published", "Publicado no catálogo", "Quando desligado, o produto fica oculto para os visitantes."],
              ["in_stock", "Disponível em estoque", "Mostra o produto como disponível ou indisponível."],
              ["is_featured", "Produto em destaque", "Aparece na seleção da página inicial."],
            ] as const
          ).map(([key, label, hint]) => (
            <div key={key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <label htmlFor={key} className="min-w-0 cursor-pointer">
                <span className="block text-sm font-medium">{label}</span>
                <span className="block text-xs text-muted-foreground">{hint}</span>
              </label>
              <Switch id={key} checked={form[key]} onCheckedChange={(checked) => set(key, checked)} />
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur-sm sm:-mx-8 sm:px-8">
        <Button type="submit" size="lg" disabled={save.isPending}>
          {save.isPending ? "Salvando…" : product ? "Salvar alterações" : "Cadastrar produto"}
        </Button>
      </div>
    </form>
  );
}
