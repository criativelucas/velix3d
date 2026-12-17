// Gera supabase/02-dados-iniciais.sql a partir de src/data/semente.json (rodar uma vez).
import { readFileSync, writeFileSync } from "node:fs";

const d = JSON.parse(readFileSync(new URL("../src/data/semente.json", import.meta.url), "utf8"));
const q = (v) => (v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(q).join(", ")}]::text[]`;

const linhas = ["-- Velix 3D: catálogo inicial (gerado por scripts/gerar-sql-inicial.mjs). Rodar uma vez, depois de 01-estrutura.sql.", ""];
linhas.push("insert into public.categorias (id, nome, cor, capa, ordem) values");
linhas.push(d.categorias.map((c) => `  (${q(c.id)}, ${q(c.nome)}, ${q(c.cor)}, ${q(c.capa)}, ${c.ordem})`).join(",\n") + "\non conflict (id) do nothing;", "");
linhas.push("insert into public.produtos (slug, nome, preco, categorias, fotos, descricao, personalizacao, novidade, ordem) values");
linhas.push(
  d.produtos
    .map((p) => `  (${q(p.slug)}, ${q(p.nome)}, ${q(p.preco)}, ${arr(p.categorias)}, ${arr(p.fotos)}, ${q(p.descricao)}, ${p.personalizacao ? `${q(JSON.stringify(p.personalizacao))}::jsonb` : "null"}, ${p.novidade}, ${p.ordem})`)
    .join(",\n") + "\non conflict (slug) do nothing;",
  "",
);
const c = d.config;
linhas.push(`update public.config set whatsapp = ${q(c.whatsapp)}, instagram = ${q(c.instagram)}, tiktok = ${q(c.tiktok)}, facebook = ${q(c.facebook)}, email = ${q(c.email)}, frete_gratis_acima = ${q(c.freteGratisAcima)}, retirada = ${q(c.retirada)}, avisos = ${arr(c.avisos)} where id = 1;`, "");
writeFileSync(new URL("../supabase/02-dados-iniciais.sql", import.meta.url), linhas.join("\n"));
console.log("supabase/02-dados-iniciais.sql gerado");
