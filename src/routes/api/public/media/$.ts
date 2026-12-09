import { createFileRoute } from "@tanstack/react-router";

// Serves catalog photographs from the private storage bucket. Read-only and limited to image
// files inside the two catalog folders; uploads and deletions go through admin-only storage rules.
const MEDIA_PATH = /^(products|environments)\/[a-z0-9-]+(\/[a-z0-9-]+)?\.(webp|jpg|jpeg|png|avif)$/;

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (path.length > 200 || !MEDIA_PATH.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("catalog").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        return new Response(data, {
          headers: {
            "Content-Type": data.type.startsWith("image/") ? data.type : "image/webp",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
