"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Personalizacao } from "@/data/catalogo";
import { brl } from "@/lib/pedido";
import { fotosOrfas, paraWebp, precoDeTexto, precoParaTexto, slugify, slugLivre } from "@/lib/painel";
import { supabase } from "@/lib/supabase";
import { Chave, campo, rotulo, type Avisar } from "./Painel";

export type ProdutoDB = {
  slug: string;
  nome: string;
  preco: number | null;
  categorias: string[];
  fotos: string[];
  descricao: string;
  personalizacao: Personalizacao | null;
  novidade: boolean;
  visivel: boolean;
  ordem: number;
};

export type CategoriaDB = { id: string; nome: string; cor: string; capa: string | null; ordem: number; visivel: boolean };

const ERRO_REDE = "Não foi possível salvar. Verifique a internet e tente de novo.";

export default function Produtos({ avisar }: { avisar: Avisar }) {
  const [lista, setLista] = useState<ProdutoDB[] | null>(null);
  const [cats, setCats] = useState<CategoriaDB[]>([]);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [editando, setEditando] = useState<{ p: ProdutoDB; novo: boolean } | null>(null);

  const carregar = useCallback(async () => {
    const sb = supabase();
    const [p, c] = await Promise.all([sb.from("produtos").select("*").order("ordem"), sb.from("categorias").select("*").order("ordem")]);
    if (p.error || c.error) return setErro("Não foi possível carregar os produtos. Verifique a internet e recarregue a página.");
    setErro("");
    setLista((p.data as ProdutoDB[]).map((x) => ({ ...x, preco: x.preco === null ? null : Number(x.preco) })));
    setCats(c.data as CategoriaDB[]);
  }, []);

  useEffect(() => {
    const t = setTimeout(carregar);
    return () => clearTimeout(t);
  }, [carregar]);

  const visiveis = useMemo(() => {
    if (!lista) return [];
    const q = slugify(busca);
    return lista.filter(
      (p) =>
        (filtro === "todos" || (filtro === "visiveis" && p.visivel) || (filtro === "ocultos" && !p.visivel) || p.categorias.includes(filtro)) &&
        (!q || p.slug.includes(q) || slugify(p.nome).includes(q)),
    );
  }, [lista, busca, filtro]);

  const ordenavel = filtro === "todos" && !busca.trim();

  const alternar = async (p: ProdutoDB) => {
    const troca = (v: boolean) => setLista((l) => l!.map((x) => (x.slug === p.slug ? { ...x, visivel: v } : x)));
    troca(!p.visivel);
    const { data, error } = await supabase().from("produtos").update({ visivel: !p.visivel }).eq("slug", p.slug).select("slug");
    if (error || !data?.length) {
      troca(p.visivel);
      return avisar(ERRO_REDE, true);
    }
    avisar(p.visivel ? `“${p.nome}” saiu do site.` : `“${p.nome}” voltou para o site.`);
  };

  const mover = async (i: number, d: -1 | 1) => {
    const l = lista!;
    const a = l[i];
    const b = l[i + d];
    if (!b) return;
    const nova = [...l];
    nova[i] = { ...b, ordem: a.ordem };
    nova[i + d] = { ...a, ordem: b.ordem };
    setLista(nova);
    const sb = supabase();
    const [r1, r2] = await Promise.all([
      sb.from("produtos").update({ ordem: b.ordem }).eq("slug", a.slug),
      sb.from("produtos").update({ ordem: a.ordem }).eq("slug", b.slug),
    ]);
    if (r1.error || r2.error) {
      avisar(ERRO_REDE, true);
      carregar();
    }
  };

  // ordens repetidas (ex.: dados antigos) impediriam a troca; renumera uma vez se precisar
  useEffect(() => {
    if (!lista || new Set(lista.map((p) => p.ordem)).size === lista.length) return;
    const sb = supabase();
    Promise.all(lista.map((p, i) => sb.from("produtos").update({ ordem: i }).eq("slug", p.slug))).then(carregar);
  }, [lista, carregar]);

  if (erro) return <p className="rounded-2xl bg-red-50 p-4 text-red-800">{erro}</p>;
  if (!lista) return <p className="text-grafite/70">Carregando produtos...</p>;

  const novoVazio: ProdutoDB = {
    slug: "",
    nome: "",
    preco: null,
    categorias: [],
    fotos: [],
    descricao: "",
    personalizacao: null,
    novidade: true,
    visivel: true,
    ordem: 0,
  };

  return (
    <section aria-labelledby="tit-prod">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="tit-prod" className="font-display text-2xl font-semibold text-navy">
            Produtos
          </h1>
          <p className="text-sm text-grafite/70">
            {lista.length} produtos, {lista.filter((p) => p.visivel).length} no site
          </p>
        </div>
        <button onClick={() => setEditando({ p: novoVazio, novo: true })} className="rounded-full bg-laranja px-5 py-2.5 font-bold text-navy">
          + Novo produto
        </button>
      </div>

      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar produto"
        aria-label="Buscar produto"
        className={`${campo} mt-4`}
      />
      <div className="scrollbar-none -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrar produtos">
        {[
          { id: "todos", nome: "Todos" },
          { id: "visiveis", nome: "No site" },
          { id: "ocultos", nome: "Ocultos" },
          ...cats.map((c) => ({ id: c.id, nome: c.nome })),
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltro(f.id)}
            aria-pressed={filtro === f.id}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${filtro === f.id ? "border-navy bg-navy text-pla" : "border-navy/15 bg-white text-navy"}`}
          >
            {f.nome}
          </button>
        ))}
      </div>

      {!ordenavel && <p className="mt-3 text-xs text-grafite/60">Para mudar a ordem, escolha “Todos” e limpe a busca.</p>}

      <ul className="mt-4 space-y-2">
        {visiveis.map((p) => {
          const i = lista.indexOf(p);
          return (
            <li key={p.slug} className={`flex items-center gap-2 rounded-2xl bg-white p-2.5 ring-1 ring-navy/10 ${p.visivel ? "" : "opacity-60"}`}>
              <button onClick={() => setEditando({ p, novo: false })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-pla">
                  {p.fotos[0] && <Image src={p.fotos[0]} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-navy">{p.nome}</span>
                  <span className="flex items-center gap-2 text-sm text-grafite/70">
                    {p.preco === null ? "Sob consulta" : brl(p.preco)}
                    <span className="flex gap-1" aria-hidden="true">
                      {p.categorias.map((id) => {
                        const c = cats.find((x) => x.id === id);
                        return c ? <span key={id} className="size-2 rounded-full" style={{ background: c.cor }} /> : null;
                      })}
                    </span>
                  </span>
                </span>
              </button>
              {ordenavel && (
                <span className="flex flex-col">
                  <button onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${p.nome}`} className="rounded px-1.5 text-lg leading-none text-navy disabled:opacity-20">
                    ▲
                  </button>
                  <button
                    onClick={() => mover(i, 1)}
                    disabled={i === lista.length - 1}
                    aria-label={`Descer ${p.nome}`}
                    className="rounded px-1.5 text-lg leading-none text-navy disabled:opacity-20"
                  >
                    ▼
                  </button>
                </span>
              )}
              <Chave ligada={p.visivel} onChange={() => alternar(p)} rotulo={`${p.nome} visível no site`} />
            </li>
          );
        })}
      </ul>
      {visiveis.length === 0 && <p className="mt-6 text-center text-grafite/70">Nenhum produto encontrado.</p>}

      {editando && (
        <Editor
          key={editando.p.slug || "novo"}
          inicial={editando.p}
          novo={editando.novo}
          cats={cats}
          todos={lista}
          avisar={avisar}
          onFechar={() => setEditando(null)}
          onDuplicar={(p) => setEditando({ p: { ...p, slug: "", nome: `${p.nome} (cópia)`, visivel: false }, novo: true })}
          onSalvo={() => {
            setEditando(null);
            carregar();
          }}
        />
      )}
    </section>
  );
}

type Form = {
  nome: string;
  precoTxt: string;
  consulta: boolean;
  categorias: string[];
  descricao: string;
  pers: boolean;
  dica: string;
  max: string;
  multilinha: boolean;
  novidade: boolean;
  visivel: boolean;
  fotos: string[];
};

const paraForm = (p: ProdutoDB): Form => ({
  nome: p.nome,
  precoTxt: precoParaTexto(p.preco),
  consulta: p.preco === null && (p.slug !== "" || p.nome !== ""), // novo em branco começa pedindo preço
  categorias: p.categorias,
  descricao: p.descricao,
  pers: !!p.personalizacao,
  dica: p.personalizacao?.dica ?? "Nome que vai na peça",
  max: String(p.personalizacao?.max ?? 20),
  multilinha: !!p.personalizacao?.multilinha,
  novidade: p.novidade,
  visivel: p.visivel,
  fotos: p.fotos,
});

function validar(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!f.nome.trim()) e.nome = "Escreva o nome do produto.";
  if (!f.consulta) {
    const v = precoDeTexto(f.precoTxt);
    if (v === null) e.precoTxt = "Informe o preço ou marque “Sob consulta”.";
    else if (Number.isNaN(v)) e.precoTxt = "Preço inválido. Exemplo: 29,90";
  }
  if (f.fotos.length === 0) e.fotos = "Adicione pelo menos uma foto.";
  if (f.pers && !(Number(f.max) >= 1 && Number(f.max) <= 500)) e.max = "Use um número entre 1 e 500.";
  return e;
}

function Editor({
  inicial,
  novo,
  cats,
  todos,
  avisar,
  onFechar,
  onDuplicar,
  onSalvo,
}: {
  inicial: ProdutoDB;
  novo: boolean;
  cats: CategoriaDB[];
  todos: ProdutoDB[];
  avisar: Avisar;
  onFechar: () => void;
  onDuplicar: (p: ProdutoDB) => void;
  onSalvo: () => void;
}) {
  const original = useMemo(() => paraForm(inicial), [inicial]);
  const [f, setF] = useState<Form>(original);
  const [erros, setErros] = useState<ReturnType<typeof validar>>({});
  const [enviando, setEnviando] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const sujo = novo || JSON.stringify(f) !== JSON.stringify(original);

  useEffect(() => {
    if (!sujo) return;
    const aviso = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", aviso);
    return () => window.removeEventListener("beforeunload", aviso);
  }, [sujo]);

  const muda = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    if (erros[k]) setErros((e) => ({ ...e, [k]: undefined }));
  };

  const fechar = () => {
    if (sujo && JSON.stringify(f) !== JSON.stringify(original) && !confirm("Descartar as alterações deste produto?")) return;
    onFechar();
  };

  const enviarFotos = async (arquivos: FileList | null) => {
    if (!arquivos?.length) return;
    const pasta = novo ? slugify(f.nome) || "rascunho" : inicial.slug;
    for (const arq of Array.from(arquivos)) {
      setEnviando((n) => n + 1);
      try {
        const blob = await paraWebp(arq);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        const caminho = `produtos/${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const sb = supabase();
        const { error } = await sb.storage.from("fotos").upload(caminho, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) throw error;
        const url = sb.storage.from("fotos").getPublicUrl(caminho).data.publicUrl;
        setF((x) => ({ ...x, fotos: [...x.fotos, url] }));
        setErros((e) => ({ ...e, fotos: undefined }));
      } catch {
        avisar(`Não foi possível enviar “${arq.name}”. Tente de novo.`, true);
      } finally {
        setEnviando((n) => n - 1);
      }
    }
  };

  const moverFoto = (i: number, d: number) =>
    setF((x) => {
      const fotos = [...x.fotos];
      const j = d === -99 ? 0 : i + d;
      const [item] = fotos.splice(i, 1);
      fotos.splice(j, 0, item);
      return { ...x, fotos };
    });

  const salvar = async () => {
    const e = validar(f);
    setErros(e);
    if (Object.keys(e).length) return avisar("Confira os campos destacados.", true);
    setSalvando(true);
    const outros = todos.filter((p) => p.slug !== inicial.slug);
    const slug = novo ? slugLivre(f.nome, new Set(todos.map((p) => p.slug))) : inicial.slug;
    const registro = {
      slug,
      nome: f.nome.trim(),
      preco: f.consulta ? null : precoDeTexto(f.precoTxt),
      categorias: f.categorias,
      fotos: f.fotos,
      descricao: f.descricao.trim(),
      personalizacao: f.pers ? { dica: f.dica.trim() || "Nome ou frase", max: Number(f.max), multilinha: f.multilinha } : null,
      novidade: f.novidade,
      visivel: f.visivel,
      ...(novo ? { ordem: Math.min(0, ...todos.map((p) => p.ordem)) - 1 } : {}),
    };
    const sb = supabase();
    const res = novo
      ? await sb.from("produtos").insert(registro).select("slug")
      : await sb.from("produtos").update(registro).eq("slug", slug).select("slug");
    if (res.error || !res.data?.length) {
      setSalvando(false);
      return avisar(ERRO_REDE, true);
    }
    const orfas = fotosOrfas(novo ? [] : inicial.fotos, f.fotos, outros.map((p) => p.fotos));
    if (orfas.length) await sb.storage.from("fotos").remove(orfas);
    avisar("Salvo. O site atualiza em alguns minutos.");
    onSalvo();
  };

  const excluir = async () => {
    if (!confirm(`Excluir “${inicial.nome}” de vez?\n\nIsso não pode ser desfeito. Para só tirar do site, desligue “Visível no site”.`)) return;
    const sb = supabase();
    const { data, error } = await sb.from("produtos").delete().eq("slug", inicial.slug).select("slug");
    if (error || !data?.length) return avisar(ERRO_REDE, true);
    const orfas = fotosOrfas(inicial.fotos, [], todos.filter((p) => p.slug !== inicial.slug).map((p) => p.fotos));
    if (orfas.length) await sb.storage.from("fotos").remove(orfas);
    avisar(`“${inicial.nome}” foi excluído.`);
    onSalvo();
  };

  const erro = (k: keyof Form) =>
    erros[k] && (
      <p id={`erro-${k}`} className="mt-1 text-sm font-medium text-red-700">
        {erros[k]}
      </p>
    );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy/50" role="dialog" aria-modal="true" aria-labelledby="tit-editor">
      <div className="flex h-full w-full max-w-2xl flex-col bg-pla shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-navy/10 bg-white px-4 py-3">
          <h2 id="tit-editor" className="truncate font-display text-lg font-semibold text-navy">
            {novo ? "Novo produto" : inicial.nome}
          </h2>
          <button onClick={fechar} className="rounded-full px-3 py-1.5 text-sm font-semibold text-navy hover:bg-pla">
            Fechar
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <section aria-labelledby="tit-fotos">
            <h3 id="tit-fotos" className={rotulo}>
              Fotos <span className="font-normal text-grafite/60">(a primeira é a capa)</span>
            </h3>
            <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {f.fotos.map((url, i) => (
                <li key={url} className="relative aspect-square overflow-hidden rounded-xl bg-white ring-1 ring-navy/10">
                  <Image src={url} alt={`Foto ${i + 1}`} fill sizes="160px" className="object-cover" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-md bg-laranja px-1.5 py-0.5 text-[11px] font-bold text-navy">Capa</span>}
                  <span className="absolute inset-x-0 bottom-0 flex justify-between bg-navy/70 p-1 text-sm text-white">
                    <button onClick={() => moverFoto(i, -1)} disabled={i === 0} aria-label={`Mover foto ${i + 1} para a esquerda`} className="px-1.5 disabled:opacity-30">
                      ◀
                    </button>
                    {i > 0 && (
                      <button onClick={() => moverFoto(i, -99)} aria-label={`Usar foto ${i + 1} como capa`} className="px-1.5 text-xs font-bold">
                        Capa
                      </button>
                    )}
                    <button
                      onClick={() => moverFoto(i, 1)}
                      disabled={i === f.fotos.length - 1}
                      aria-label={`Mover foto ${i + 1} para a direita`}
                      className="px-1.5 disabled:opacity-30"
                    >
                      ▶
                    </button>
                    <button onClick={() => muda("fotos", f.fotos.filter((_, k) => k !== i))} aria-label={`Remover foto ${i + 1}`} className="px-1.5 font-bold">
                      ✕
                    </button>
                  </span>
                </li>
              ))}
              <li>
                <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-navy/25 bg-white text-center text-sm font-semibold text-navy hover:border-laranja">
                  <span>
                    <span className="block text-2xl leading-none">+</span>
                    {enviando ? `Enviando ${enviando}...` : "Adicionar fotos"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      enviarFotos(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </li>
            </ul>
            {erro("fotos")}
          </section>

          <label className={rotulo}>
            Nome
            <input value={f.nome} onChange={(e) => muda("nome", e.target.value)} maxLength={120} aria-invalid={!!erros.nome} className={campo} />
            {erro("nome")}
          </label>

          <div>
            <label className={rotulo}>
              Preço (R$)
              <input
                inputMode="decimal"
                value={f.precoTxt}
                disabled={f.consulta}
                onChange={(e) => muda("precoTxt", e.target.value)}
                placeholder="Ex.: 29,90"
                aria-invalid={!!erros.precoTxt}
                className={`${campo} disabled:bg-pla disabled:text-grafite/50`}
              />
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm text-navy">
              <input type="checkbox" checked={f.consulta} onChange={(e) => muda("consulta", e.target.checked)} className="size-4 accent-laranja" />
              Sob consulta (o cliente pede orçamento)
            </label>
            {erro("precoTxt")}
          </div>

          <fieldset>
            <legend className={rotulo}>Categorias</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {cats.map((c) => {
                const ativo = f.categorias.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => muda("categorias", ativo ? f.categorias.filter((x) => x !== c.id) : [...f.categorias, c.id])}
                    className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold"
                    style={ativo ? { background: c.cor, borderColor: c.cor, color: "#fff" } : { borderColor: "rgb(18 26 46 / .15)", background: "#fff" }}
                  >
                    <span className="size-2.5 rounded-full" style={{ background: ativo ? "#fff" : c.cor }} aria-hidden="true" />
                    {c.nome}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className={rotulo}>
            Descrição
            <textarea value={f.descricao} onChange={(e) => muda("descricao", e.target.value)} rows={4} maxLength={2000} className={campo} />
          </label>

          <div className="rounded-2xl bg-white p-4 ring-1 ring-navy/10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-navy">Cliente escreve nome ou frase</span>
              <Chave ligada={f.pers} onChange={() => muda("pers", !f.pers)} rotulo="Cliente escreve nome ou frase" />
            </div>
            {f.pers && (
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_120px]">
                <label className={rotulo}>
                  Dica para o cliente
                  <input value={f.dica} onChange={(e) => muda("dica", e.target.value)} maxLength={80} className={campo} />
                </label>
                <label className={rotulo}>
                  Máx. letras
                  <input inputMode="numeric" value={f.max} onChange={(e) => muda("max", e.target.value)} aria-invalid={!!erros.max} className={campo} />
                </label>
                <label className="flex items-center gap-2 text-sm text-navy sm:col-span-2">
                  <input type="checkbox" checked={f.multilinha} onChange={(e) => muda("multilinha", e.target.checked)} className="size-4 accent-laranja" />
                  Várias linhas (para kits: um nome por linha)
                </label>
                {erro("max")}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-navy/10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-navy">Visível no site</span>
              <Chave ligada={f.visivel} onChange={() => muda("visivel", !f.visivel)} rotulo="Visível no site" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-navy">Selo “Novidade”</span>
              <Chave ligada={f.novidade} onChange={() => muda("novidade", !f.novidade)} rotulo="Selo Novidade" />
            </div>
          </div>

          {!novo && (
            <div className="flex flex-wrap gap-3 border-t border-navy/10 pt-5 text-sm">
              <button onClick={() => onDuplicar(inicial)} className="rounded-full border border-navy/20 bg-white px-4 py-2 font-semibold text-navy">
                Duplicar produto
              </button>
              <button onClick={excluir} className="rounded-full border border-red-200 bg-white px-4 py-2 font-semibold text-red-700">
                Excluir produto
              </button>
            </div>
          )}
        </div>

        <footer className="border-t border-navy/10 bg-white p-4">
          <button
            onClick={salvar}
            disabled={salvando || enviando > 0}
            className="w-full rounded-full bg-laranja py-3.5 font-bold text-navy transition hover:brightness-105 disabled:opacity-60"
          >
            {salvando ? "Salvando..." : enviando > 0 ? "Aguarde as fotos..." : "Salvar"}
          </button>
        </footer>
      </div>
    </div>
  );
}
