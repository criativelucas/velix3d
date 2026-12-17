import { produtoPorSlug } from "@/data/catalogo";
import { mesmaLinha, type ItemPedido } from "./pedido";

// Carrinho salvo no navegador. Lido com useSyncExternalStore (sem piscar na hidratação).
const KEY = "velix-pedido";
const VAZIO: ItemPedido[] = [];
let itens: ItemPedido[] = VAZIO;
let carregado = false;
let removidos = 0;
const subs = new Set<() => void>();

function carregar() {
  if (carregado || typeof window === "undefined") return;
  carregado = true;
  try {
    const salvos = JSON.parse(localStorage.getItem(KEY) || "[]") as ItemPedido[];
    // preço e nome sempre do catálogo atual; item que saiu do catálogo é removido
    const atuais = salvos.flatMap((i) => {
      const p = produtoPorSlug(i.slug);
      return p ? [{ ...i, nome: p.nome, preco: p.preco }] : [];
    });
    removidos = salvos.length - atuais.length;
    itens = atuais;
  } catch {
    itens = VAZIO;
  }
}

function salvar(next: ItemPedido[]) {
  itens = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  subs.forEach((f) => f());
}

export const pedidoStore = {
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => subs.delete(fn);
  },
  get() {
    carregar();
    return itens;
  },
  getServer: () => VAZIO,
  removidos: () => removidos,
  adicionar(item: Omit<ItemPedido, "qtd">, qtd: number) {
    const atual = pedidoStore.get();
    const i = atual.findIndex((x) => mesmaLinha(x, item));
    salvar(i >= 0 ? atual.map((x, k) => (k === i ? { ...x, qtd: x.qtd + qtd } : x)) : [...atual, { ...item, qtd }]);
  },
  alterar(index: number, qtd: number) {
    salvar(pedidoStore.get().map((x, k) => (k === index ? { ...x, qtd: Math.max(1, qtd) } : x)));
  },
  remover(index: number) {
    salvar(pedidoStore.get().filter((_, k) => k !== index));
  },
  limpar() {
    removidos = 0;
    salvar([]);
  },
};
