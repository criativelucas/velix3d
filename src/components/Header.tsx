"use client";

import Image from "next/image";
import Link from "next/link";
import { CONFIG } from "@/data/config";
import { usePedido } from "./Pedido";

const MENU = [
  { label: "Natal", href: "/#natal" },
  { label: "Religiosos", href: "/#religiosos" },
  { label: "Amigos de monitor", href: "/#monitor" },
  { label: "Chaveiros", href: "/#chaveiros" },
  { label: "Casa e escritório", href: "/#casa" },
  { label: "Sob medida", href: "/sob-medida/" },
];

export default function Header() {
  const { qtd, abrir } = usePedido();
  return (
    <header className="sticky top-0 z-30 bg-navy text-pla">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Velix 3D, início">
          <Image src="/logo-velix.jpg" alt="" width={40} height={40} className="rounded-full" priority />
          <span className="font-display text-[17px] font-semibold">Velix 3D</span>
        </Link>
        <nav aria-label="Menu principal" className="hidden gap-6 text-sm font-medium lg:flex">
          {MENU.map((m) => (
            <a key={m.href} href={m.href} className="text-pla/75 transition hover:text-white">
              {m.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <a href={CONFIG.instagram} target="_blank" rel="noreferrer" aria-label="Instagram da Velix 3D" className="rounded-full p-2 text-pla/75 hover:text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
            </svg>
          </a>
          <button onClick={abrir} className="flex items-center gap-2 rounded-full bg-laranja py-1.5 pl-3 pr-1.5 text-sm font-semibold text-navy">
            Meu pedido
            <span className="grid min-w-6 place-items-center rounded-full bg-navy px-1.5 text-xs leading-6 text-pla tabular-nums" aria-label={`${qtd} itens`}>
              {qtd}
            </span>
          </button>
        </div>
      </div>
      <nav aria-label="Categorias" className="scrollbar-none flex gap-5 overflow-x-auto border-t border-white/10 px-4 py-2 text-[13px] font-medium lg:hidden">
        {MENU.map((m) => (
          <a key={m.href} href={m.href} className="shrink-0 text-pla/75">
            {m.label}
          </a>
        ))}
      </nav>
      <div className="overflow-hidden border-t border-white/10 bg-navy-2 py-1.5 text-xs font-medium text-pla/75" aria-hidden="true">
        <div className="marquee flex w-max gap-8 whitespace-nowrap">
          {[...CONFIG.avisos, ...CONFIG.avisos].map((a, i) => (
            <span key={i} className="flex items-center gap-8">
              {a}
              <span className="size-1.5 rounded-full" style={{ background: ["#ff6b1a", "#2fa36b", "#e2357a", "#4c7ef3", "#f4c542"][i % 5] }} />
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
