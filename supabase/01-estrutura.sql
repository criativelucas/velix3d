-- Velix 3D: estrutura do banco (tabelas, regras de acesso e fotos).
-- Rodar uma vez no SQL Editor do Supabase. Pode rodar de novo sem estragar nada.

-- Categorias do catálogo
create table if not exists public.categorias (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nome text not null check (length(nome) between 1 and 60),
  cor text not null default '#121a2e' check (cor ~ '^#[0-9a-fA-F]{6}$'),
  capa text,
  ordem int not null default 0,
  visivel boolean not null default true
);

-- Produtos
create table if not exists public.produtos (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  nome text not null check (length(nome) between 1 and 120),
  preco numeric(10, 2) check (preco is null or preco >= 0), -- null = sob consulta
  categorias text[] not null default '{}',
  fotos text[] not null default '{}',
  descricao text not null default '' check (length(descricao) <= 2000),
  personalizacao jsonb, -- {"dica": "...", "max": 20, "multilinha": false}
  novidade boolean not null default false,
  visivel boolean not null default true,
  ordem int not null default 0,
  atualizado_em timestamptz not null default now()
);

-- Configurações da loja (uma linha só)
create table if not exists public.config (
  id int primary key default 1 check (id = 1),
  whatsapp text not null default '',
  instagram text not null default 'https://www.instagram.com/velix3d_/',
  frete_gratis_acima numeric(10, 2) check (frete_gratis_acima is null or frete_gratis_acima > 0),
  retirada text not null default 'Manaus, AM',
  avisos text[] not null default '{}'
);
alter table public.config
  add column if not exists tiktok text not null default '',
  add column if not exists facebook text not null default '',
  add column if not exists email text not null default '';
insert into public.config (id) values (1) on conflict (id) do nothing;

-- Quem pode editar (e-mail da conta do dono)
create table if not exists public.admins (email text primary key);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.tocar_atualizado() returns trigger
language plpgsql set search_path = ''
as $$ begin new.atualizado_em = now(); return new; end $$;
drop trigger if exists produtos_atualizado on public.produtos;
create trigger produtos_atualizado before update on public.produtos
  for each row execute function public.tocar_atualizado();

-- Regras de acesso: o público só lê o que está visível; só o dono grava.
alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
alter table public.config enable row level security;
alter table public.admins enable row level security; -- sem regras: ninguém lê pela internet

drop policy if exists "ler categorias" on public.categorias;
create policy "ler categorias" on public.categorias for select using (visivel or public.is_admin());
drop policy if exists "dono edita categorias" on public.categorias;
create policy "dono edita categorias" on public.categorias for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ler produtos" on public.produtos;
create policy "ler produtos" on public.produtos for select using (visivel or public.is_admin());
drop policy if exists "dono edita produtos" on public.produtos;
create policy "dono edita produtos" on public.produtos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ler config" on public.config;
create policy "ler config" on public.config for select using (true);
drop policy if exists "dono edita config" on public.config;
create policy "dono edita config" on public.config for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Fotos: pasta pública para leitura; só o dono envia, troca ou apaga.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "dono envia fotos" on storage.objects;
create policy "dono envia fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and public.is_admin());
drop policy if exists "dono troca fotos" on storage.objects;
create policy "dono troca fotos" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and public.is_admin());
drop policy if exists "dono apaga fotos" on storage.objects;
create policy "dono apaga fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and public.is_admin());

-- Depois de rodar, cadastre o e-mail do dono (o mesmo do login do painel):
-- insert into public.admins (email) values ('email-do-dono@exemplo.com');
