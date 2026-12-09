import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { fetchSitemapSlugs } = await import("@/lib/catalog.server");
        const url = new URL(request.url);
        const forwardedHost = url.hostname === "localhost" ? request.headers.get("x-forwarded-host") : null;
        const origin = forwardedHost ? `https://${forwardedHost}` : url.origin;
        const { products, environments } = await fetchSitemapSlugs();
        const paths = [
          "/",
          "/catalogo",
          "/ambientes",
          ...environments.map((slug) => `/ambientes/${slug}`),
          ...products.map((slug) => `/produto/${slug}`),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=600" },
        });
      },
    },
  },
});
