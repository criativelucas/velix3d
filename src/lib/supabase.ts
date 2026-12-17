import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Chave pública (anon/publishable): pode ficar no navegador. A proteção real são as regras do banco.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigurado = Boolean(url && chave);

let cliente: SupabaseClient | null = null;
export function supabase() {
  if (!url || !chave) throw new Error("Supabase não configurado");
  return (cliente ??= createClient(url, chave));
}
