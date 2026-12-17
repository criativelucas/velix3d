"use client";

import type { Produto } from "@/data/catalogo";
import { usePedido } from "./Pedido";

const estilo =
  "flex h-11 w-full items-center justify-center gap-2 rounded-full px-3 text-sm font-bold whitespace-nowrap sm:px-4 sm:text-[15px] transition hover:brightness-105 active:scale-[0.98]";

// Peça simples com preço vai direto para o pedido. Personalizável ou sob consulta abre a página/janela da peça.
export default function BotaoComprar({ p, href }: { p: Produto; href: string }) {
  const { adicionar } = usePedido();

  if (p.preco === null)
    return (
      <a href={href} className={`${estilo} bg-navy text-pla`}>
        Pedir orçamento
      </a>
    );

  if (p.personalizacao)
    return (
      <a href={href} className={`${estilo} bg-laranja text-navy`}>
        <span className="sm:hidden">Comprar</span>
        <span className="hidden sm:inline">Personalizar e comprar</span>
      </a>
    );

  return (
    <button onClick={() => adicionar({ slug: p.slug, nome: p.nome, preco: p.preco, personalizacao: "" }, 1)} className={`${estilo} bg-laranja text-navy`}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
        <circle cx="9.5" cy="20" r="1.3" />
        <circle cx="17" cy="20" r="1.3" />
      </svg>
      Comprar
    </button>
  );
}
