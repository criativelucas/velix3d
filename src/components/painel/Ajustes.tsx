"use client";

import { useEffect, useState } from "react";
import { precoDeTexto, precoParaTexto, slugLivre } from "@/lib/painel";
import { supabase } from "@/lib/supabase";
import { Chave, campo, rotulo, type Avisar } from "./Painel";
import type { CategoriaDB } from "./Produtos";

const ERRO_REDE = "Não foi possível salvar. Verifique a internet e tente de novo.";

export function Categorias({ avisar }: { avisar: Avisar }) {
  const [lista, setLista] = useState<CategoriaDB[] | null>(null);
  const [ids, setIds] = useState<string[]>([]); // ids que já estão no banco
  const [nova, setNova] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = async () => {
    const { data, error } = await supabase().from("categorias").select("*").order("ordem");
    if (error) return setErro("Não foi possível carregar as categorias. Recarregue a página.");
    setLista(data as CategoriaDB[]);
    setIds(data.map((c) => c.id));
  };

  useEffect(() => {
    const t = setTimeout(carregar);
    return () => clearTimeout(t);
  }, []);

  if (erro) return <p className="rounded-2xl bg-red-50 p-4 text-red-800">{erro}</p>;
  if (!lista) return <p className="text-grafite/70">Carregando categorias...</p>;

  const muda = (i: number, d: Partial<CategoriaDB>) => setLista((l) => l!.map((c, k) => (k === i ? { ...c, ...d } : c)));
  const mover = (i: number, d: number) =>
    setLista((l) => {
      const n = [...l!];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  const adicionar = () => {
    if (!nova.trim()) return;
    const id = slugLivre(nova, new Set(lista.map((c) => c.id)));
    setLista([...lista, { id, nome: nova.trim(), cor: "#121a2e", capa: null, ordem: lista.length, visivel: true }]);
    setNova("");
  };

  const remover = (c: CategoriaDB) => {
    if (!confirm(`Remover a categoria “${c.nome}”?\n\nOs produtos continuam no site, só deixam de aparecer nesse filtro.`)) return;
    setLista(lista.filter((x) => x.id !== c.id));
  };

  const salvar = async () => {
    if (lista.some((c) => !c.nome.trim())) return avisar("Toda categoria precisa de um nome.", true);
    setSalvando(true);
    const sb = supabase();
    const linhas = lista.map((c, i) => ({ ...c, nome: c.nome.trim(), ordem: i }));
    const removidas = ids.filter((id) => !lista.some((c) => c.id === id));
    const r1 = await sb.from("categorias").upsert(linhas);
    const r2 = removidas.length ? await sb.from("categorias").delete().in("id", removidas) : { error: null };
    setSalvando(false);
    if (r1.error || r2.error) return avisar(ERRO_REDE, true);
    avisar("Categorias salvas. O site atualiza em alguns minutos.");
    carregar();
  };

  return (
    <section aria-labelledby="tit-cats">
      <h1 id="tit-cats" className="font-display text-2xl font-semibold text-navy">
        Categorias
      </h1>
      <p className="text-sm text-grafite/70">Nome, cor e ordem dos filtros do catálogo. As alterações valem depois de tocar em “Salvar categorias”.</p>

      <ul className="mt-4 space-y-2">
        {lista.map((c, i) => (
          <li key={c.id} className={`flex items-center gap-2 rounded-2xl bg-white p-2.5 ring-1 ring-navy/10 ${c.visivel ? "" : "opacity-60"}`}>
            <input
              type="color"
              value={c.cor}
              onChange={(e) => muda(i, { cor: e.target.value })}
              aria-label={`Cor de ${c.nome}`}
              className="size-10 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
            <input value={c.nome} onChange={(e) => muda(i, { nome: e.target.value })} maxLength={60} aria-label="Nome da categoria" className={`${campo} mt-0`} />
            <span className="flex flex-col">
              <button onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${c.nome}`} className="px-1.5 text-lg leading-none text-navy disabled:opacity-20">
                ▲
              </button>
              <button
                onClick={() => mover(i, 1)}
                disabled={i === lista.length - 1}
                aria-label={`Descer ${c.nome}`}
                className="px-1.5 text-lg leading-none text-navy disabled:opacity-20"
              >
                ▼
              </button>
            </span>
            <Chave ligada={c.visivel} onChange={() => muda(i, { visivel: !c.visivel })} rotulo={`${c.nome} visível no site`} />
            <button onClick={() => remover(c)} aria-label={`Remover ${c.nome}`} className="rounded-full px-2 py-1 text-lg text-red-700">
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2">
        <input
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && adicionar()}
          placeholder="Nova categoria"
          aria-label="Nome da nova categoria"
          className={`${campo} mt-0`}
        />
        <button onClick={adicionar} className="shrink-0 rounded-full border border-navy/20 bg-white px-4 font-semibold text-navy">
          Adicionar
        </button>
      </div>

      <button onClick={salvar} disabled={salvando} className="mt-6 w-full rounded-full bg-laranja py-3.5 font-bold text-navy disabled:opacity-60">
        {salvando ? "Salvando..." : "Salvar categorias"}
      </button>
    </section>
  );
}

type Config = { whatsapp: string; instagram: string; tiktok: string; facebook: string; email: string; frete: string; retirada: string; avisos: string };

// "(92) 99123-4567" -> "5592991234567"; vazio é permitido
function whatsNormalizado(t: string) {
  const d = t.replace(/\D/g, "");
  if (!d) return "";
  const n = d.length === 10 || d.length === 11 ? `55${d}` : d;
  return /^55\d{10,11}$/.test(n) ? n : null;
}

export function Configuracoes({ avisar }: { avisar: Avisar }) {
  const [c, setC] = useState<Config | null>(null);
  const [erros, setErros] = useState<Partial<Record<keyof Config, string>>>({});
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const t = setTimeout(async () => {
      const { data, error } = await supabase().from("config").select("*").eq("id", 1).single();
      if (error) return setErro("Não foi possível carregar as configurações. Recarregue a página.");
      setC({
        whatsapp: data.whatsapp,
        instagram: data.instagram,
        tiktok: data.tiktok ?? "",
        facebook: data.facebook ?? "",
        email: data.email ?? "",
        frete: precoParaTexto(data.frete_gratis_acima === null ? null : Number(data.frete_gratis_acima)),
        retirada: data.retirada,
        avisos: (data.avisos as string[]).join("\n"),
      });
    });
    return () => clearTimeout(t);
  }, []);

  if (erro) return <p className="rounded-2xl bg-red-50 p-4 text-red-800">{erro}</p>;
  if (!c) return <p className="text-grafite/70">Carregando configurações...</p>;

  const muda = (k: keyof Config, v: string) => {
    setC({ ...c, [k]: v });
    setErros((e) => ({ ...e, [k]: undefined }));
  };

  const salvar = async () => {
    const e: typeof erros = {};
    const whats = whatsNormalizado(c.whatsapp);
    if (whats === null) e.whatsapp = "Número inválido. Use DDD + número, ex.: (92) 99123-4567.";
    const frete = precoDeTexto(c.frete);
    if (Number.isNaN(frete)) e.frete = "Valor inválido. Exemplo: 299,00 (ou deixe vazio).";
    if (!/^https:\/\/(www\.)?instagram\.com\/.+/.test(c.instagram.trim())) e.instagram = "Use o link do perfil, ex.: https://www.instagram.com/velix3d_/";
    if (c.tiktok.trim() && !/^https:\/\/(www\.)?tiktok\.com\/@.+/.test(c.tiktok.trim())) e.tiktok = "Use o link do perfil, ex.: https://www.tiktok.com/@velixtresd.impres (ou deixe vazio).";
    if (c.facebook.trim() && !/^https:\/\/(www\.|m\.)?facebook\.com\/.+/.test(c.facebook.trim())) e.facebook = "Use o link da página, ex.: https://www.facebook.com/velixtresdimpressoes (ou deixe vazio).";
    if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) e.email = "E-mail inválido (ou deixe vazio).";
    setErros(e);
    if (Object.keys(e).length) return avisar("Confira os campos destacados.", true);
    setSalvando(true);
    const { data, error } = await supabase()
      .from("config")
      .update({
        whatsapp: whats,
        instagram: c.instagram.trim(),
        tiktok: c.tiktok.trim().split("?")[0],
        facebook: c.facebook.trim().split("?")[0],
        email: c.email.trim().toLowerCase(),
        frete_gratis_acima: frete,
        retirada: c.retirada.trim(),
        avisos: c.avisos
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 8),
      })
      .eq("id", 1)
      .select("id");
    setSalvando(false);
    if (error || !data?.length) return avisar(ERRO_REDE, true);
    setC({ ...c, whatsapp: whats ?? "" });
    avisar("Configurações salvas. O site atualiza em alguns minutos.");
  };

  const msg = (k: keyof Config) => erros[k] && <p className="mt-1 text-sm font-medium text-red-700">{erros[k]}</p>;

  return (
    <section aria-labelledby="tit-config" className="space-y-5">
      <div>
        <h1 id="tit-config" className="font-display text-2xl font-semibold text-navy">
          Configurações
        </h1>
        <p className="text-sm text-grafite/70">Dados de contato e avisos que aparecem no site.</p>
      </div>
      <label className={rotulo}>
        WhatsApp que recebe os pedidos
        <input type="tel" value={c.whatsapp} onChange={(e) => muda("whatsapp", e.target.value)} placeholder="(92) 99123-4567" className={campo} />
        <span className="mt-1 block text-xs font-normal text-grafite/60">Com DDD. Todos os botões de WhatsApp do site usam este número.</span>
        {msg("whatsapp")}
      </label>
      <label className={rotulo}>
        Link do Instagram
        <input type="url" value={c.instagram} onChange={(e) => muda("instagram", e.target.value)} className={campo} />
        {msg("instagram")}
      </label>
      <label className={rotulo}>
        Link do TikTok <span className="font-normal text-grafite/60">(opcional)</span>
        <input type="url" value={c.tiktok} onChange={(e) => muda("tiktok", e.target.value)} className={campo} />
        {msg("tiktok")}
      </label>
      <label className={rotulo}>
        Link do Facebook <span className="font-normal text-grafite/60">(opcional)</span>
        <input type="url" value={c.facebook} onChange={(e) => muda("facebook", e.target.value)} className={campo} />
        {msg("facebook")}
      </label>
      <label className={rotulo}>
        E-mail de contato <span className="font-normal text-grafite/60">(aparece no rodapé)</span>
        <input type="email" value={c.email} onChange={(e) => muda("email", e.target.value)} className={campo} />
        {msg("email")}
      </label>
      <label className={rotulo}>
        Frete grátis a partir de (R$)
        <input inputMode="decimal" value={c.frete} onChange={(e) => muda("frete", e.target.value)} placeholder="Deixe vazio se não houver" className={campo} />
        <span className="mt-1 block text-xs font-normal text-grafite/60">Quando preenchido, o carrinho mostra quanto falta para o frete grátis.</span>
        {msg("frete")}
      </label>
      <label className={rotulo}>
        Local de retirada
        <input value={c.retirada} onChange={(e) => muda("retirada", e.target.value)} placeholder="Ex.: Bairro, Manaus, AM" maxLength={120} className={campo} />
      </label>
      <label className={rotulo}>
        Avisos da faixa do topo
        <textarea value={c.avisos} onChange={(e) => muda("avisos", e.target.value)} rows={5} className={campo} />
        <span className="mt-1 block text-xs font-normal text-grafite/60">Um aviso por linha, até 8.</span>
      </label>
      <button onClick={salvar} disabled={salvando} className="w-full rounded-full bg-laranja py-3.5 font-bold text-navy disabled:opacity-60">
        {salvando ? "Salvando..." : "Salvar configurações"}
      </button>
    </section>
  );
}
