import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchCatalog, fetchProductBySlug } from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => fetchCatalog());

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((data) =>
    z
      .object({ slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(140) })
      .parse(data),
  )
  .handler(async ({ data }) => fetchProductBySlug(data.slug));
