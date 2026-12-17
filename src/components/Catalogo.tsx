"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIAS, PRODUTOS, categoriaPorId, contar, produtoPorSlug, type CategoriaId } from "@/data/catalogo";
import ProdutoCard from "./ProdutoCard";
import ProdutoDetalhe from "./ProdutoDetalhe";

type Ordem = "destaques" | "menor" | "maior";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Catalogo() {
  const [cat, setCat] = useState<CategoriaId | "todos">("todos");
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("destaques");
  const [aberto, setAberto] = useState<string | null>(null);
  const secao = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // Links "#p-slug" abrem o produto numa janela; "#natal" etc. filtram o catálogo.
  useEffect(() => {
    const ler = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h.startsWith("p-") && produtoPorSlug(h.slice(2))) return setAberto(h.slice(2));
      setAberto(null);
      if (categoriaPorId(h)) {
        setCat(h as CategoriaId);
        setBusca("");
        secao.current?.scrollIntoView({ behavior: "smooth" });
      }
    };
    const clique = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#p-"], a[href^="/#p-"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const slug = a.getAttribute("href")!.split("#p-")[1];
      history.pushState({ produto: true }, "", `#p-${slug}`);
      setAberto(slug);
    };
    const t = setTimeout(ler); // hash da URL ao abrir a página
    window.addEventListener("hashchange", ler);
    window.addEventListener("popstate", ler);
    document.addEventListener("click", clique);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", ler);
      window.removeEventListener("popstate", ler);
      document.removeEventListener("click", clique);
    };
  }, []);

  useEffect(() => {
    const d = dialog.current!;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  const fechar = () => {
    if (history.state?.produto) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      setAberto(null);
    }
  };

  const lista = useMemo(() => {
    const q = semAcento(busca.trim());
    const l = PRODUTOS.filter((p) => (cat === "todos" || p.categorias.includes(cat)) && (!q || semAcento(p.nome + " " + p.descricao).includes(q)));
    if (ordem === "destaques") return l;
    // sob consulta vai para o fim
    const v = (n: number | null) => (n === null ? Infinity : n);
    return [...l].sort((a, b) => (ordem === "menor" ? v(a.preco) - v(b.preco) : (b.preco ?? -1) - (a.preco ?? -1)));
  }, [cat, busca, ordem]);

  const produto = aberto ? produtoPorSlug(aberto) : undefined;

  return (
    <section id="catalogo" ref={secao} className="mx-auto max-w-6xl scroll-mt-28 px-4 py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-navy md:text-4xl">Todas as peças</h2>
          <p className="mt-1 text-grafite/70">Escolha, personalize e monte seu pedido em poucos cliques.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <label className="relative flex-1 sm:w-64">
            <span className="sr-only">Buscar peça</span>
            <svg className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-grafite/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar peça"
              className="w-full rounded-full border border-navy/15 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-laranja"
            />
          </label>
          <label>
            <span className="sr-only">Ordenar</span>
            <select
              value={ordem}
              onChange={(e) => setOrdem(e.target.value as Ordem)}
              className="h-full rounded-full border border-navy/15 bg-white px-3 text-sm outline-none focus:border-laranja"
            >
              <option value="destaques">Destaques</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>
      </div>

      <div className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrar por categoria">
        <Chip ativo={cat === "todos"} cor="#121a2e" onClick={() => setCat("todos")} rotulo="Todas" n={PRODUTOS.length} />
        {CATEGORIAS.map((c) => (
          <Chip key={c.id} ativo={cat === c.id} cor={c.cor} onClick={() => setCat(c.id)} rotulo={c.nome} n={contar(c.id)} />
        ))}
      </div>

      {lista.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-white px-6 py-12 text-center">
          <p className="font-display text-lg text-navy">Nenhuma peça encontrada para “{busca}”.</p>
          <p className="mt-2 text-grafite/70">Tente outra palavra ou peça uma impressão sob medida.</p>
          <a href="/sob-medida/" className="mt-5 inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-pla">
            Encomendar sob medida
          </a>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {lista.map((p) => (
            <li key={p.slug}>
              <ProdutoCard p={p} href={`#p-${p.slug}`} />
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        onClose={() => aberto && fechar()}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        aria-label={produto?.nome}
        className="produto-dialog m-auto max-h-[92dvh] w-[min(980px,calc(100%-24px))] overflow-y-auto rounded-3xl bg-white p-0 text-navy backdrop:bg-navy/60 backdrop:backdrop-blur-sm max-md:mb-0 max-md:w-full max-md:max-w-full max-md:rounded-b-none"
      >
        {produto && (
          <div className="relative p-5 md:p-8">
            <button
              onClick={() => dialog.current?.close()}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow-sm hover:bg-pla"
              aria-label="Fechar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <ProdutoDetalhe key={produto.slug} p={produto} />
          </div>
        )}
      </dialog>
    </section>
  );
}

function Chip({ ativo, cor, onClick, rotulo, n }: { ativo: boolean; cor: string; onClick: () => void; rotulo: string; n: number }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={ativo}
      className="flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition"
      style={ativo ? { background: cor, borderColor: cor, color: "#fff" } : { borderColor: "rgb(18 26 46 / 0.15)", background: "#fff" }}
    >
      <span className="size-2.5 rounded-full ring-2 ring-white/70" style={{ background: ativo ? "#fff" : cor }} aria-hidden="true" />
      {rotulo}
      <span className={ativo ? "text-white/75" : "text-grafite/50"}>{n}</span>
    </button>
  );
}
