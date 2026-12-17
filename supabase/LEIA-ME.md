# Ligar o painel (Supabase)

O painel `/painel` guarda produtos, fotos e configurações no Supabase (plano grátis).
Enquanto ele não estiver ligado, o site usa o catálogo de `src/data/semente.json`.

## 1. Criar o projeto

1. Crie uma conta em https://supabase.com com o e-mail da Velix.
2. **New project**: nome `velix3d`, região **South America (São Paulo)**. Guarde a senha do banco num lugar seguro.

## 2. Criar as tabelas e o catálogo inicial

No menu **SQL Editor**, cole e rode, nesta ordem:

1. `01-estrutura.sql` (tabelas, regras de acesso e pasta de fotos)
2. `02-dados-iniciais.sql` (as 30 peças, categorias e configurações atuais)

## 3. Criar o login do dono

1. **Authentication > Sign In / Providers**: desligue **Allow new users to sign up**. Só o dono entra.
2. **Authentication > Users > Add user > Create new user**: e-mail e senha do dono, com **Auto Confirm User** marcado.
3. No **SQL Editor**, autorize esse e-mail a editar:

   ```sql
   insert into public.admins (email) values ('email-do-dono@exemplo.com');
   ```

4. **Authentication > URL Configuration**: em **Site URL** coloque o endereço do site (ex.: `https://velix3d.com.br`) e em **Redirect URLs** adicione `https://velix3d.com.br/painel/` (usado no "Esqueci minha senha").

## 4. Ligar o site ao Supabase

Em **Project Settings > API** copie a **Project URL** e a chave **anon / publishable**.
Na Vercel, em **Settings > Environment Variables**, crie:

| Nome | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave anon / publishable |

Depois faça um novo deploy. A partir daí o site é montado com os dados do banco.
A chave anon é pública por natureza; quem protege os dados são as regras do `01-estrutura.sql`.
Nunca coloque a chave `service_role` no site.

## 5. Publicação automática (opcional, recomendado)

Para o site se atualizar sozinho depois de salvar no painel:

1. Ligue o projeto da Vercel a um repositório no GitHub (Settings > Git).
2. Em **Settings > Git > Deploy Hooks**, crie um hook (branch `main`) e copie o endereço.
3. No **SQL Editor**, rode `03-publicacao-automatica.sql` e depois:

   ```sql
   update public.publicacao set deploy_hook = 'COLE-AQUI-O-ENDERECO-DO-HOOK' where id = 1;
   ```

Cada alteração no painel marca o site para republicar; a cada 2 minutos o banco dispara uma publicação, se houver mudança.

## Fotos

- As fotos das 30 peças iniciais ficam no próprio site (`public/img/produtos`).
- Fotos novas enviadas pelo painel são reduzidas no celular (WebP, até 1600 px) e guardadas no Supabase, na pasta `fotos`.
- Foto removida de um produto é apagada do Supabase quando nenhum outro produto a usa.
