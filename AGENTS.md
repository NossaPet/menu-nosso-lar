<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public catalog reads go through `src/lib/catalog.functions.ts` (server, publishable key, RLS as anon); one `catalogQuery` feeds every public page. Why: SSR/SEO and a single cache to invalidate.
- Admin reads/writes use the browser Supabase client in `src/lib/admin-api.ts`, authorised only by RLS (`has_role(auth.uid(), 'admin')`). Why: no privileged server path to audit; never use `supabaseAdmin` for admin CRUD.
- Admin role is granted only by the `auth.users` trigger from `public.admin_emails` after e-mail confirmation. Why: nobody can self-register as admin; add admins by inserting into that table.
- The `catalog` storage bucket is private (workspace blocks public buckets); images are served read-only by `src/routes/api/public/media/$.ts` and stored in the DB as `/api/public/media/<path>`. Why: writes stay admin-only via storage policies.
- Images are validated, resized and re-encoded to WebP in the browser (`src/lib/image-upload.ts`) before upload.
- Formatting and contact links (price per box, WhatsApp message) live in `src/lib/format.ts` with tests in `src/test/format.test.ts`.
- Public UI in `src/components/site`, admin UI in `src/components/admin`; admin routes under `src/routes/_authenticated/admin`.
- Design tokens only (`brand`, `ink`, `font-display`); UI copy in Portuguese.
- `site_settings` is admin-only by RLS; the public site reads contact fields through the `public_contact_info()` database function. Why: only the chosen contact columns are public; expose a new public field by adding it to that function.
