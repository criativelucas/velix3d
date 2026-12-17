import Image from "next/image";
import { CONFIG, waLink } from "@/data/config";
import { CATEGORIAS } from "@/data/catalogo";
import { IconeWhats } from "./Pedido";
import Redes, { REDES_LISTA } from "./Redes";

// "5592984188146" -> "(92) 98418-8146"
const telefone = (n: string) => {
  const m = n.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : "";
};
// "https://www.tiktok.com/@velixtresd.impres" -> "@velixtresd.impres"
const perfil = (url: string) => {
  const p = url.replace(/\/+$/, "").split("/").pop() ?? "";
  return p.startsWith("@") ? p : `@${p}`;
};

export default function Rodape() {
  return (
    <footer className="bg-navy text-pla/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/logo-velix.jpg" alt="" width={48} height={48} className="rounded-full" />
            <span className="font-display text-xl font-semibold text-white">Velix 3D</span>
          </div>
          <Redes className="-ml-2 mt-4 text-pla/80" item="rounded-full p-2 hover:bg-white/10 hover:text-white" />
          <p className="mt-3 max-w-xs leading-relaxed">Do conceito à criação. Presentes e peças personalizadas em impressão 3D, com acabamento caprichado e envio para todo o Brasil.</p>
        </div>
        <nav aria-label="Categorias no rodapé">
          <h2 className="font-display text-sm font-semibold text-white">Catálogo</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {CATEGORIAS.map((c) => (
              <li key={c.id}>
                <a href={`/#${c.id}`} className="hover:text-white">
                  {c.nome}
                </a>
              </li>
            ))}
            <li>
              <a href="/sob-medida/" className="hover:text-white">
                Sob medida e brindes
              </a>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-sm font-semibold text-white">Fale com a gente</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={waLink("Olá, Velix 3D!")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                <IconeWhats className="size-4" /> WhatsApp {telefone(CONFIG.whatsapp)}
              </a>
            </li>
            {REDES_LISTA.map((r) => (
              <li key={r.nome}>
                <a href={r.url} target="_blank" rel="noreferrer" className="hover:text-white">
                  {r.nome} {perfil(r.url)}
                </a>
              </li>
            ))}
            {CONFIG.email && (
              <li>
                <a href={`mailto:${CONFIG.email}`} className="hover:text-white">
                  {CONFIG.email}
                </a>
              </li>
            )}
            <li>{CONFIG.cidade}, com envio para todo o Brasil</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-xs text-pla/50">© {new Date().getFullYear()} Velix 3D</p>
    </footer>
  );
}

export function WhatsFlutuante() {
  return (
    <a
      href={waLink("Olá, Velix 3D!")}
      target="_blank"
      rel="noreferrer"
      aria-label="Conversar no WhatsApp"
      className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-whats text-navy shadow-lg transition hover:scale-105"
    >
      <IconeWhats className="size-7" />
    </a>
  );
}
