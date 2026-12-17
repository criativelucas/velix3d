// Gera src/data/atual.json antes do dev/build.
// Com Supabase configurado (.env.local ou variáveis da hospedagem), baixa o catálogo do banco.
// Sem Supabase, usa src/data/semente.json.
import { copyFileSync, writeFileSync } from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const destino = new URL("../src/data/atual.json", import.meta.url);

if (!url || !chave) {
  copyFileSync(new URL("../src/data/semente.json", import.meta.url), destino);
  console.log("catálogo: Supabase não configurado, usando semente.json");
  process.exit(0);
}

async function ler(tabela, query) {
  const r = await fetch(`${url}/rest/v1/${tabela}?${query}`, { headers: { apikey: chave, Authorization: `Bearer ${chave}` } });
  if (!r.ok) throw new Error(`catálogo: falha ao ler ${tabela} (HTTP ${r.status}): ${await r.text()}`);
  return r.json();
}

const [categorias, produtos, configs] = await Promise.all([
  ler("categorias", "select=id,nome,cor,capa,ordem&visivel=eq.true&order=ordem"),
  ler("produtos", "select=slug,nome,preco,categorias,fotos,descricao,personalizacao,novidade,ordem&visivel=eq.true&order=ordem"),
  ler("config", "select=whatsapp,instagram,tiktok,facebook,email,freteGratisAcima:frete_gratis_acima,retirada,avisos&id=eq.1"),
]);
if (!configs[0]) throw new Error("catálogo: tabela config vazia. Rode supabase/01-estrutura.sql.");

writeFileSync(destino, JSON.stringify({ categorias, produtos, config: configs[0] }, null, 2));
console.log(`catálogo: ${produtos.length} produtos e ${categorias.length} categorias baixados do Supabase`);
