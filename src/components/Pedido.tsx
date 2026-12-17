"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Image from "next/image";
import { CONFIG, waLink } from "@/data/config";
import { brl, montarMensagem, subtotal, validar, type DadosPedido, type ItemPedido } from "@/lib/pedido";
import { pedidoStore } from "@/lib/pedidoStore";

type Ctx = {
  itens: ItemPedido[];
  qtd: number;
  adicionar: (item: Omit<ItemPedido, "qtd">, qtd: number) => void;
  abrir: () => void;
};

const PedidoCtx = createContext<Ctx | null>(null);

export function usePedido() {
  const c = useContext(PedidoCtx);
  if (!c) throw new Error("usePedido fora do PedidoProvider");
  return c;
}

export function PedidoProvider({ children }: { children: ReactNode }) {
  const itens = useSyncExternalStore(pedidoStore.subscribe, pedidoStore.get, pedidoStore.getServer);
  const [aberto, setAberto] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fechar = useCallback(() => setAberto(false), []);

  const ctx: Ctx = {
    itens,
    qtd: itens.reduce((s, i) => s + i.qtd, 0),
    adicionar: (item, qtd) => {
      pedidoStore.adicionar(item, qtd);
      setToast(`${qtd}x ${item.nome}`);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 3500);
    },
    abrir: () => {
      setToast(null);
      setAberto(true);
    },
  };

  return (
    <PedidoCtx.Provider value={ctx}>
      {children}
      <Gaveta aberto={aberto} fechar={fechar} itens={itens} />
      <div
        role="status"
        aria-live="polite"
        className={`fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-navy px-4 py-3 text-sm text-pla shadow-xl transition duration-300 md:bottom-6 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <span>
          <strong className="font-semibold">Adicionado ao pedido:</strong> {toast}
        </span>
        <button onClick={ctx.abrir} className="shrink-0 rounded-full bg-laranja px-3 py-1.5 font-semibold text-navy">
          Ver pedido
        </button>
      </div>
    </PedidoCtx.Provider>
  );
}

const DADOS_VAZIOS: DadosPedido = { nome: "", entrega: "retirar", destino: "", obs: "" };

function Gaveta({ aberto, fechar, itens }: { aberto: boolean; fechar: () => void; itens: ItemPedido[] }) {
  const [dados, setDados] = useState<DadosPedido>(DADOS_VAZIOS);
  const [erro, setErro] = useState<ReturnType<typeof validar>>(null);
  const painel = useRef<HTMLElement>(null);
  const total = subtotal(itens);
  const temConsulta = itens.some((i) => i.preco === null);
  const removidos = pedidoStore.removidos();
  const frete = CONFIG.freteGratisAcima;

  useEffect(() => {
    if (!aberto) return;
    painel.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [aberto, fechar]);

  const campo = (k: keyof DadosPedido, v: string) => {
    setDados((d) => ({ ...d, [k]: v }));
    if (erro?.campo === k) setErro(null);
  };

  const enviar = () => {
    const e = validar(dados);
    setErro(e);
    if (e) {
      document.getElementById(`pedido-${e.campo}`)?.focus();
      return;
    }
    window.open(waLink(montarMensagem(itens, dados)), "_blank", "noopener");
  };

  return (
    <div className={`fixed inset-0 z-50 ${aberto ? "" : "pointer-events-none"}`} inert={!aberto}>
      <button
        aria-label="Fechar pedido"
        tabIndex={-1}
        onClick={fechar}
        className={`absolute inset-0 bg-navy/50 backdrop-blur-[2px] transition-opacity duration-300 ${aberto ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        ref={painel}
        tabIndex={-1}
        aria-label="Meu pedido"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl outline-none transition-transform duration-300 ease-out ${
          aberto ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-navy/10 px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Meu pedido</h2>
          <button onClick={fechar} className="rounded-full p-2 hover:bg-pla" aria-label="Fechar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {removidos > 0 && (
            <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {removidos === 1 ? "Um item saiu do catálogo e foi removido." : `${removidos} itens saíram do catálogo e foram removidos.`}
            </p>
          )}
          {itens.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-lg">Seu pedido está vazio</p>
              <p className="mt-2 text-sm text-grafite/70">Escolha uma peça no catálogo e toque em “Adicionar ao pedido”.</p>
              <a href="/#catalogo" onClick={fechar} className="mt-6 inline-block rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-pla">
                Ver catálogo
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-navy/10">
              {itens.map((i, k) => (
                <li key={`${i.slug}-${k}`} className="flex gap-3 py-3">
                  <Image src={`/img/produtos/${i.slug}-1.webp`} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl bg-pla object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{i.nome}</p>
                    {i.personalizacao.trim() && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-grafite/70">Personalização: {i.personalizacao.trim().replace(/\n+/g, ", ")}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-navy/15">
                        <button className="px-3 py-1 text-lg leading-none" aria-label={`Diminuir ${i.nome}`} onClick={() => pedidoStore.alterar(k, i.qtd - 1)}>
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm tabular-nums">{i.qtd}</span>
                        <button className="px-3 py-1 text-lg leading-none" aria-label={`Aumentar ${i.nome}`} onClick={() => pedidoStore.alterar(k, i.qtd + 1)}>
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{i.preco === null ? "Sob consulta" : brl(i.preco * i.qtd)}</span>
                    </div>
                    <button onClick={() => pedidoStore.remover(k)} className="mt-1 text-xs text-grafite/60 underline underline-offset-2 hover:text-grafite">
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {itens.length > 0 && (
            <form
              className="mt-4 space-y-3 border-t border-navy/10 pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                enviar();
              }}
              noValidate
            >
              <label className="block text-sm font-medium">
                Seu nome
                <input
                  id="pedido-nome"
                  value={dados.nome}
                  onChange={(e) => campo("nome", e.target.value)}
                  autoComplete="name"
                  aria-invalid={erro?.campo === "nome"}
                  aria-describedby={erro?.campo === "nome" ? "erro-pedido" : undefined}
                  className="mt-1 w-full rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
                />
              </label>
              <fieldset>
                <legend className="text-sm font-medium">Entrega</legend>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {(["retirar", "enviar"] as const).map((op) => (
                    <label
                      key={op}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm ${dados.entrega === op ? "border-laranja bg-laranja/10" : "border-navy/15"}`}
                    >
                      <input type="radio" name="entrega" value={op} checked={dados.entrega === op} onChange={() => campo("entrega", op)} className="sr-only" />
                      <span className="font-semibold">{op === "retirar" ? "Retirar" : "Enviar"}</span>
                      <span className="block text-xs text-grafite/70">{op === "retirar" ? "em Manaus, sem custo" : "para todo o Brasil"}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {dados.entrega === "enviar" && (
                <label className="block text-sm font-medium">
                  Cidade e CEP
                  <input
                    id="pedido-destino"
                    value={dados.destino}
                    onChange={(e) => campo("destino", e.target.value)}
                    placeholder="Ex.: Belém/PA, 66000-000"
                    aria-invalid={erro?.campo === "destino"}
                    aria-describedby={erro?.campo === "destino" ? "erro-pedido" : undefined}
                    className="mt-1 w-full rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
                  />
                </label>
              )}
              <label className="block text-sm font-medium">
                Observações <span className="font-normal text-grafite/60">(opcional)</span>
                <textarea
                  value={dados.obs}
                  onChange={(e) => campo("obs", e.target.value)}
                  rows={2}
                  placeholder="Cores, data que precisa receber..."
                  className="mt-1 w-full resize-none rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
                />
              </label>
              {erro && (
                <p id="erro-pedido" className="text-sm font-medium text-red-700">
                  {erro.msg}
                </p>
              )}
            </form>
          )}
        </div>

        {itens.length > 0 && (
          <footer className="border-t border-navy/10 px-5 py-4">
            {frete !== null && total < frete && (
              <div className="mb-3">
                <p className="text-xs text-grafite/70">Faltam {brl(frete - total)} para o frete grátis</p>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-pla">
                  <div className="h-full rounded-full bg-laranja" style={{ width: `${(total / frete) * 100}%` }} />
                </div>
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-grafite/70">Subtotal</span>
              <span className="font-display text-xl font-semibold tabular-nums">{brl(total)}</span>
            </div>
            <p className="mt-0.5 text-xs text-grafite/60">
              {temConsulta ? "Itens sob consulta e frete são combinados no WhatsApp." : "O frete é combinado no WhatsApp."}
            </p>
            <button
              onClick={enviar}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-whats px-5 py-3.5 font-semibold text-navy transition hover:brightness-105"
            >
              <IconeWhats /> Enviar pedido pelo WhatsApp
            </button>
            <button onClick={() => pedidoStore.limpar()} className="mt-2 w-full text-center text-xs text-grafite/60 underline underline-offset-2">
              Limpar pedido
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

export function IconeWhats({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z" />
    </svg>
  );
}
