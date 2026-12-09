// Admin data access. Everything runs as the signed-in user, so the database's row-level
// security is what authorises each read and write; these helpers add no privileges of their own.
import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

import { slugify } from "./format";
import { removeCatalogFiles, storagePathFromUrl, uploadCatalogImage } from "./image-upload";
import type { EnvironmentInput, ProductInput, SettingsInput } from "./schemas";

type Tables = Database["public"]["Tables"];
export type ProductRow = Tables["products"]["Row"];
export type EnvironmentRow = Tables["environments"]["Row"];
export type ProductImageRow = Tables["product_images"]["Row"];
export type ImageKind = Database["public"]["Enums"]["product_image_kind"];
export type AdminProduct = ProductRow & {
  product_images: ProductImageRow[];
  product_environments: { environment_id: string }[];
};
export type AdminEnvironment = EnvironmentRow & { product_environments: { product_id: string }[] };

type DbError = { code?: string; message: string };

function friendly(error: DbError, fallback: string): Error {
  console.error(error.message);
  if (error.code === "23505") {
    return new Error("Já existe um registro com este nome ou código de referência.");
  }
  if (error.code === "42501") return new Error("Você não tem permissão para esta operação.");
  if (error.code === "23514") return new Error("Algum valor informado não é aceito. Revise os campos.");
  return new Error(fallback);
}

const PRODUCT_SELECT = "*, product_images(*), product_environments(environment_id)";

export async function listProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).order("name");
  if (error) throw friendly(error, "Não foi possível carregar os produtos.");
  return data;
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  if (error) throw friendly(error, "Não foi possível carregar o produto.");
  return data;
}

export async function listEnvironments(): Promise<AdminEnvironment[]> {
  const { data, error } = await supabase
    .from("environments")
    .select("*, product_environments(product_id)")
    .order("sort_order")
    .order("name");
  if (error) throw friendly(error, "Não foi possível carregar os ambientes.");
  return data;
}

export async function getSettings() {
  const { data, error } = await supabase
    .from("site_settings")
    .select("whatsapp_number, phone_number, contact_email, address")
    .maybeSingle();
  if (error) throw friendly(error, "Não foi possível carregar as configurações.");
  return data ?? { whatsapp_number: "", phone_number: "", contact_email: "", address: "" };
}

export const adminProductsQuery = queryOptions({ queryKey: ["admin", "products"], queryFn: listProducts });
export const adminEnvironmentsQuery = queryOptions({
  queryKey: ["admin", "environments"],
  queryFn: listEnvironments,
});
export const adminSettingsQuery = queryOptions({ queryKey: ["admin", "settings"], queryFn: getSettings });
export const adminProductQuery = (id: string) =>
  queryOptions({ queryKey: ["admin", "products", id], queryFn: () => getAdminProduct(id) });

/** Query keys to refresh after any change: the admin lists and the public catalog. */
export const CHANGED_KEYS = [["admin"], ["catalog"], ["product"]] as const;

async function replaceProductEnvironments(productId: string, environmentIds: string[]) {
  const { error: removeError } = await supabase.from("product_environments").delete().eq("product_id", productId);
  if (removeError) throw friendly(removeError, "Não foi possível atualizar os ambientes do produto.");
  if (environmentIds.length === 0) return;
  const { error } = await supabase
    .from("product_environments")
    .insert(environmentIds.map((environment_id) => ({ product_id: productId, environment_id })));
  if (error) throw friendly(error, "Não foi possível atualizar os ambientes do produto.");
}

export async function createProduct(input: ProductInput): Promise<string> {
  const { environment_ids, ...fields } = input;
  const slug = slugify(`${fields.name}-${fields.reference_code}`) || crypto.randomUUID();
  const { data, error } = await supabase.from("products").insert({ ...fields, slug }).select("id").single();
  if (error) throw friendly(error, "Não foi possível cadastrar o produto.");
  await replaceProductEnvironments(data.id, environment_ids);
  return data.id;
}

export async function updateProduct(id: string, input: ProductInput): Promise<void> {
  const { environment_ids, ...fields } = input;
  // The address (slug) stays as created, so links already shared keep working.
  const { error } = await supabase.from("products").update(fields).eq("id", id);
  if (error) throw friendly(error, "Não foi possível salvar o produto.");
  await replaceProductEnvironments(id, environment_ids);
}

export async function setProductPublished(id: string, is_published: boolean): Promise<void> {
  const { error } = await supabase.from("products").update({ is_published }).eq("id", id);
  if (error) throw friendly(error, "Não foi possível alterar a publicação.");
}

export async function deleteProduct(product: AdminProduct): Promise<void> {
  const { error } = await supabase.from("products").delete().eq("id", product.id);
  if (error) throw friendly(error, "Não foi possível excluir o produto.");
  await removeCatalogFiles(product.product_images.map((image) => image.storage_path));
}

export async function addProductImages(
  product: AdminProduct,
  kind: ImageKind,
  files: File[],
): Promise<void> {
  const sameKind = product.product_images.filter((image) => image.kind === kind);
  let nextOrder = sameKind.reduce((max, image) => Math.max(max, image.sort_order), -1) + 1;
  let needsPrimary = kind === "product" && !product.product_images.some((image) => image.is_primary);

  for (const file of files) {
    const uploaded = await uploadCatalogImage(file, `products/${product.id}`);
    const { error } = await supabase.from("product_images").insert({
      product_id: product.id,
      kind,
      url: uploaded.url,
      storage_path: uploaded.storagePath,
      sort_order: nextOrder,
      is_primary: needsPrimary,
    });
    if (error) {
      await removeCatalogFiles([uploaded.storagePath]);
      throw friendly(error, "Não foi possível guardar a imagem.");
    }
    nextOrder += 1;
    needsPrimary = false;
  }
}

export async function setPrimaryImage(productId: string, imageId: string): Promise<void> {
  const { error: clearError } = await supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId)
    .eq("is_primary", true);
  if (clearError) throw friendly(clearError, "Não foi possível definir a imagem principal.");
  const { error } = await supabase.from("product_images").update({ is_primary: true }).eq("id", imageId);
  if (error) throw friendly(error, "Não foi possível definir a imagem principal.");
}

/** Saves a new order for images of one kind: position in the list becomes the sort order. */
export async function reorderImages(orderedIds: string[]): Promise<void> {
  const results = await Promise.all(
    orderedIds.map((id, index) => supabase.from("product_images").update({ sort_order: index }).eq("id", id)),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw friendly(failed.error, "Não foi possível reordenar as imagens.");
}

export async function replaceImage(image: ProductImageRow, file: File): Promise<void> {
  const uploaded = await uploadCatalogImage(file, `products/${image.product_id}`);
  const { error } = await supabase
    .from("product_images")
    .update({ url: uploaded.url, storage_path: uploaded.storagePath })
    .eq("id", image.id);
  if (error) {
    await removeCatalogFiles([uploaded.storagePath]);
    throw friendly(error, "Não foi possível substituir a imagem.");
  }
  await removeCatalogFiles([image.storage_path]);
}

export async function deleteImage(image: ProductImageRow, siblings: ProductImageRow[]): Promise<void> {
  const { error } = await supabase.from("product_images").delete().eq("id", image.id);
  if (error) throw friendly(error, "Não foi possível excluir a imagem.");
  await removeCatalogFiles([image.storage_path]);
  // Keep a main photo: promote the next product photo when the main one is removed.
  if (image.is_primary) {
    const next = siblings
      .filter((item) => item.id !== image.id && item.kind === "product")
      .sort((a, b) => a.sort_order - b.sort_order)[0];
    if (next) await setPrimaryImage(image.product_id, next.id);
  }
}

async function replaceEnvironmentProducts(environmentId: string, productIds: string[]) {
  const { error: removeError } = await supabase
    .from("product_environments")
    .delete()
    .eq("environment_id", environmentId);
  if (removeError) throw friendly(removeError, "Não foi possível atualizar os produtos do ambiente.");
  if (productIds.length === 0) return;
  const { error } = await supabase
    .from("product_environments")
    .insert(productIds.map((product_id) => ({ product_id, environment_id: environmentId })));
  if (error) throw friendly(error, "Não foi possível atualizar os produtos do ambiente.");
}

export async function saveEnvironment(input: EnvironmentInput, existing?: EnvironmentRow): Promise<void> {
  const { product_ids, ...fields } = input;
  if (existing) {
    const { error } = await supabase.from("environments").update(fields).eq("id", existing.id);
    if (error) throw friendly(error, "Não foi possível salvar o ambiente.");
    if (existing.image_url !== fields.image_url) {
      const oldPath = storagePathFromUrl(existing.image_url);
      if (oldPath) await removeCatalogFiles([oldPath]);
    }
    await replaceEnvironmentProducts(existing.id, product_ids);
    return;
  }
  const slug = slugify(fields.name) || crypto.randomUUID();
  const { data, error } = await supabase.from("environments").insert({ ...fields, slug }).select("id").single();
  if (error) throw friendly(error, "Não foi possível criar o ambiente.");
  await replaceEnvironmentProducts(data.id, product_ids);
}

export async function deleteEnvironment(environment: EnvironmentRow): Promise<void> {
  const { error } = await supabase.from("environments").delete().eq("id", environment.id);
  if (error) throw friendly(error, "Não foi possível excluir o ambiente.");
  const path = storagePathFromUrl(environment.image_url);
  if (path) await removeCatalogFiles([path]);
}

export async function saveSettings(input: SettingsInput): Promise<void> {
  const { error } = await supabase.from("site_settings").upsert({ id: true, ...input });
  if (error) throw friendly(error, "Não foi possível salvar as configurações.");
}
