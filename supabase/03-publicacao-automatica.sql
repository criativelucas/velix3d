-- Velix 3D: republica o site sozinho quando algo muda no painel.
-- Rodar depois que o site estiver na Vercel ligado ao GitHub (precisa de um "Deploy Hook" de lá).
--
-- Como funciona: qualquer alteração marca "pendente"; a cada 2 minutos, se houver pendência,
-- o banco chama o deploy hook. Assim, várias edições seguidas geram uma publicação só.
-- O endereço do deploy hook fica numa tabela que ninguém lê pela internet.

create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.publicacao (
  id int primary key default 1 check (id = 1),
  deploy_hook text,
  pendente boolean not null default false,
  ultima timestamptz
);
insert into public.publicacao (id) values (1) on conflict (id) do nothing;
alter table public.publicacao enable row level security; -- sem regras: invisível pela internet

create or replace function public.marcar_publicacao() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin update public.publicacao set pendente = true where id = 1; return null; end $$;

drop trigger if exists publicar_produtos on public.produtos;
create trigger publicar_produtos after insert or update or delete on public.produtos
  for each statement execute function public.marcar_publicacao();
drop trigger if exists publicar_categorias on public.categorias;
create trigger publicar_categorias after insert or update or delete on public.categorias
  for each statement execute function public.marcar_publicacao();
drop trigger if exists publicar_config on public.config;
create trigger publicar_config after update on public.config
  for each statement execute function public.marcar_publicacao();

create or replace function public.publicar_se_pendente() returns void
language plpgsql security definer set search_path = ''
as $$
declare hook text;
begin
  update public.publicacao set pendente = false, ultima = now()
    where id = 1 and pendente and deploy_hook is not null
    returning deploy_hook into hook;
  if hook is not null then
    perform net.http_post(url := hook, timeout_milliseconds := 15000); -- a Vercel pode levar alguns segundos para responder
  end if;
end $$;
revoke execute on function public.publicar_se_pendente() from public, anon, authenticated;

select cron.schedule('velix-publicar', '*/2 * * * *', 'select public.publicar_se_pendente()');

-- Por fim, cole o Deploy Hook da Vercel (Project > Settings > Git > Deploy Hooks):
-- update public.publicacao set deploy_hook = 'https://api.vercel.com/v1/integrations/deploy/...' where id = 1;
