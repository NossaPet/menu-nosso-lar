import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";

import { getCatalog, getProduct } from "./catalog.functions";

export type {
  CatalogData,
  CatalogEnvironment,
  CatalogProduct,
  ProductDetail,
  SiteSettings,
} from "./catalog.server";

/** Published products, environments and contact settings: one read shared by every public page. */
export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 15_000,
});

export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async () => {
      const product = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? await getProduct({ data: { slug } }) : null;
      if (!product) throw notFound();
      return product;
    },
    staleTime: 15_000,
  });
