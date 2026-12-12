DROP POLICY "Anyone can read site settings" ON public.site_settings;

CREATE POLICY "Admins read site settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

REVOKE SELECT ON public.site_settings FROM anon;

CREATE FUNCTION public.public_contact_info()
RETURNS TABLE (whatsapp_number text, phone_number text, contact_email text, address text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.whatsapp_number, s.phone_number, s.contact_email, s.address
  FROM public.site_settings s
  LIMIT 1
$$;

REVOKE EXECUTE ON FUNCTION public.public_contact_info() FROM public;
GRANT EXECUTE ON FUNCTION public.public_contact_info() TO anon, authenticated, service_role;