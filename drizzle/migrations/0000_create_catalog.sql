
create type public.app_role as enum ('admin');
create type public.product_image_kind as enum ('product', 'application');

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

-- admin allowlist (never reachable from the app)
create table public.admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.grant_admin_if_allowed()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_emails where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.grant_admin_if_allowed() from public, anon, authenticated;

create trigger on_auth_user_confirmed_grant_admin
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_admin_if_allowed();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end $$;

-- environments
create table public.environments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  description text not null default '' check (char_length(description) <= 2000),
  image_url text check (image_url is null or char_length(image_url) <= 1000),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index environments_published_idx on public.environments (is_published, sort_order);
grant select on public.environments to anon;
grant select, insert, update, delete on public.environments to authenticated;
grant all on public.environments to service_role;
alter table public.environments enable row level security;
create policy "Anyone can read published environments" on public.environments
  for select to anon, authenticated using (is_published);
create policy "Admins manage environments" on public.environments
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger environments_updated_at before update on public.environments
  for each row execute function public.set_updated_at();

-- products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 140),
  reference_code text not null unique check (char_length(reference_code) between 1 and 40),
  description text not null default '' check (char_length(description) <= 5000),
  price_per_box numeric(10,2) check (price_per_box is null or price_per_box >= 0),
  pieces_per_box integer check (pieces_per_box is null or pieces_per_box > 0),
  piece_dimensions text not null default '' check (char_length(piece_dimensions) <= 80),
  coverage_per_box_m2 numeric(8,2) check (coverage_per_box_m2 is null or coverage_per_box_m2 > 0),
  material text not null default '' check (char_length(material) <= 120),
  finish text not null default '' check (char_length(finish) <= 120),
  colors text not null default '' check (char_length(colors) <= 200),
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_published_idx on public.products (is_published, name);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anyone can read published products" on public.products
  for select to anon, authenticated using (is_published);
create policy "Admins manage products" on public.products
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- product <-> environment
create table public.product_environments (
  product_id uuid not null references public.products(id) on delete cascade,
  environment_id uuid not null references public.environments(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (product_id, environment_id)
);
create index product_environments_environment_idx on public.product_environments (environment_id);
grant select on public.product_environments to anon;
grant select, insert, update, delete on public.product_environments to authenticated;
grant all on public.product_environments to service_role;
alter table public.product_environments enable row level security;
create policy "Anyone can read links of published items" on public.product_environments
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_id and p.is_published)
    and exists (select 1 from public.environments e where e.id = environment_id and e.is_published)
  );
create policy "Admins manage product environments" on public.product_environments
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- product images
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  kind public.product_image_kind not null default 'product',
  url text not null check (char_length(url) <= 1000),
  storage_path text not null check (char_length(storage_path) <= 500),
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, kind, sort_order);
create unique index product_images_one_primary on public.product_images (product_id) where is_primary;
grant select on public.product_images to anon;
grant select, insert, update, delete on public.product_images to authenticated;
grant all on public.product_images to service_role;
alter table public.product_images enable row level security;
create policy "Anyone can read images of published products" on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );
create policy "Admins manage product images" on public.product_images
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- site settings (single row)
create table public.site_settings (
  id boolean primary key default true check (id),
  whatsapp_number text not null default '' check (whatsapp_number ~ '^[0-9]{0,15}$'),
  phone_number text not null default '' check (phone_number ~ '^\+?[0-9 ]{0,20}$'),
  contact_email text not null default '' check (char_length(contact_email) <= 255),
  address text not null default '' check (char_length(address) <= 300),
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone can read site settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admins insert site settings" on public.site_settings
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update site settings" on public.site_settings
  for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

insert into public.site_settings (id) values (true);

insert into public.environments (name, slug, description, sort_order) values
  ('Banheiros', 'banheiros', 'Mosaicos que transformam o banho em um ritual de calma e elegância.', 1),
  ('Cozinhas', 'cozinhas', 'Superfícies com caráter para o coração da casa.', 2),
  ('Salas', 'salas', 'Pisos e paredes que dão identidade aos espaços de convívio.', 3),
  ('Piscinas', 'piscinas', 'Revestimentos que realçam a luz e o movimento da água.', 4),
  ('Áreas externas', 'areas-externas', 'Terraços, pátios e varandas com a tradição do mosaico espanhol.', 5),
  ('Fachadas', 'fachadas', 'A primeira impressão de um projeto, assinada em mosaico.', 6),
  ('Áreas comerciais', 'areas-comerciais', 'Restaurantes, hotéis e lojas com presença marcante.', 7),
  ('Outros ambientes', 'outros-ambientes', 'Soluções para projetos especiais e espaços únicos.', 8);

-- storage: only admins write to the catalog bucket
create policy "Admins read catalog files" on storage.objects
  for select to authenticated using (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin'));
create policy "Admins upload catalog files" on storage.objects
  for insert to authenticated with check (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update catalog files" on storage.objects
  for update to authenticated using (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin')) with check (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete catalog files" on storage.objects
  for delete to authenticated using (bucket_id = 'catalog' and public.has_role(auth.uid(), 'admin'));
