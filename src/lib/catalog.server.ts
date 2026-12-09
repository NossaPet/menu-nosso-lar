// Public catalog reads. Runs on the server with the publishable key, so row-level
// security decides what a visitor can see: only published products and environments.
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

export type CatalogEnvironment = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
};

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  reference_code: string;
  price_per_box: number | null;
  pieces_per_box: number | null;
  piece_dimensions: string;
  coverage_per_box_m2: number | null;
  in_stock: boolean;
  is_featured: boolean;
  image_url: string | null;
  environment_ids: string[];
};

export type SiteSettings = {
  whatsapp_number: string;
  phone_number: string;
  contact_email: string;
  address: string;
};

export type CatalogData = {
  products: CatalogProduct[];
  environments: CatalogEnvironment[];
  settings: SiteSettings;
};

export type ProductImage = { id: string; url: string };

export type ProductDetail = Omit<CatalogProduct, "image_url"> & {
  description: string;
  material: string;
  finish: string;
  colors: string;
  updated_at: string;
  product_images: ProductImage[];
  application_images: ProductImage[];
};

const EMPTY_SETTINGS: SiteSettings = {
  whatsapp_number: "",
  phone_number: "",
  contact_email: "",
  address: "",
};

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys are not JWTs: send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

type ImageRow = { id: string; url: string; kind: string; is_primary: boolean; sort_order: number };

function sortImages<T extends { is_primary: boolean; sort_order: number }>(images: T[]): T[] {
  return [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  );
}

function coverImage(images: ImageRow[]): string | null {
  const sorted = sortImages(images);
  const cover = sorted.find((image) => image.kind === "product") ?? sorted[0];
  return cover?.url ?? null;
}

export async function fetchCatalog(): Promise<CatalogData> {
  const db = publicClient();
  const [productsRes, environmentsRes, settingsRes] = await Promise.all([
    db
      .from("products")
      .select(
        "id, name, slug, reference_code, price_per_box, pieces_per_box, piece_dimensions, coverage_per_box_m2, in_stock, is_featured, product_images(id, url, kind, is_primary, sort_order), product_environments(environment_id)",
      )
      .eq("is_published", true)
      .order("name"),
    db
      .from("environments")
      .select("id, name, slug, description, image_url")
      .eq("is_published", true)
      .order("sort_order")
      .order("name"),
    db
      .from("site_settings")
      .select("whatsapp_number, phone_number, contact_email, address")
      .maybeSingle(),
  ]);

  if (productsRes.error || environmentsRes.error) {
    console.error("catalog read failed", productsRes.error ?? environmentsRes.error);
    throw new Error("Não foi possível carregar o catálogo.");
  }

  const environments = environmentsRes.data;
  const publishedEnvironmentIds = new Set(environments.map((environment) => environment.id));

  const products = productsRes.data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    reference_code: row.reference_code,
    price_per_box: row.price_per_box,
    pieces_per_box: row.pieces_per_box,
    piece_dimensions: row.piece_dimensions,
    coverage_per_box_m2: row.coverage_per_box_m2,
    in_stock: row.in_stock,
    is_featured: row.is_featured,
    image_url: coverImage(row.product_images),
    environment_ids: row.product_environments
      .map((link) => link.environment_id)
      .filter((id) => publishedEnvironmentIds.has(id)),
  }));

  return { products, environments, settings: settingsRes.data ?? EMPTY_SETTINGS };
}

export async function fetchProductBySlug(slug: string): Promise<ProductDetail | null> {
  const db = publicClient();
  const { data, error } = await db
    .from("products")
    .select(
      "id, name, slug, reference_code, description, price_per_box, pieces_per_box, piece_dimensions, coverage_per_box_m2, material, finish, colors, in_stock, is_featured, updated_at, product_images(id, url, kind, is_primary, sort_order), product_environments(environment_id)",
    )
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("product read failed", error);
    throw new Error("Não foi possível carregar o produto.");
  }
  if (!data) return null;

  const images = sortImages(data.product_images);
  const pick = (kind: string) =>
    images.filter((image) => image.kind === kind).map(({ id, url }) => ({ id, url }));

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    reference_code: data.reference_code,
    description: data.description,
    price_per_box: data.price_per_box,
    pieces_per_box: data.pieces_per_box,
    piece_dimensions: data.piece_dimensions,
    coverage_per_box_m2: data.coverage_per_box_m2,
    material: data.material,
    finish: data.finish,
    colors: data.colors,
    in_stock: data.in_stock,
    is_featured: data.is_featured,
    updated_at: data.updated_at,
    environment_ids: data.product_environments.map((link) => link.environment_id),
    product_images: pick("product"),
    application_images: pick("application"),
  };
}

export async function fetchSitemapSlugs(): Promise<{ products: string[]; environments: string[] }> {
  const db = publicClient();
  const [products, environments] = await Promise.all([
    db.from("products").select("slug").eq("is_published", true),
    db.from("environments").select("slug").eq("is_published", true),
  ]);
  return {
    products: (products.data ?? []).map((row) => row.slug),
    environments: (environments.data ?? []).map((row) => row.slug),
  };
}
