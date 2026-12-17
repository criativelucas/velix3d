"use client";

import Image from "next/image";
import { useState } from "react";
import { categoriaPorId, fotosDe, type Produto } from "@/data/catalogo";
import { waLink } from "@/data/config";
import { brl } from "@/lib/pedido";
import { IconeWhats, usePedido } from "./Pedido";

export default function ProdutoDetalhe({ p, titulo: Titulo = "h2" }: { p: Produto; titulo?: "h1" | "h2" }) {
  const { adicionar } = usePedido();
  const fotos = fotosDe(p);
  const [foto, setFoto] = useState(0);
  const [texto, setTexto] = useState("");
  const [qtd, setQtd] = useState(1);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);
  const pers = p.personalizacao;
  const consulta = p.preco === null;
  const persTexto = texto.trim().replace(/\n+/g, ", ");

  const add = () => {
    if (pers && !texto.trim()) {
      setErro(`Escreva a personalização: ${pers.dica.toLowerCase()}.`);
      document.getElementById(`pers-${p.slug}`)?.focus();
      return;
    }
    adicionar({ slug: p.slug, nome: p.nome, preco: p.preco, personalizacao: texto }, qtd);
    setTexto("");
    setQtd(1);
  };

  const compartilhar = async () => {
    const url = `${location.origin}/produto/${p.slug}/`;
    try {
      if (navigator.share) await navigator.share({ title: p.nome, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2500);
      }
    } catch {
      /* pessoa cancelou o compartilhamento */
    }
  };

  const msgWhats = consulta
    ? `Olá, Velix 3D! Quero um orçamento de ${qtd}x ${p.nome}${persTexto ? ` (${persTexto})` : ""}.`
    : `Olá, Velix 3D! Quero ${qtd}x ${p.nome}${persTexto ? ` (${persTexto})` : ""}.`;

  return (
    <div className="grid gap-6 md:grid-cols-[1.05fr_1fr] md:gap-10">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-pla">
          <Image src={fotos[foto]} alt={p.nome} fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" priority={Titulo === "h1"} />
        </div>
        {fotos.length > 1 && (
          <div className="mt-3 flex gap-2" role="group" aria-label="Fotos do produto">
            {fotos.map((f, i) => (
              <button
                key={f}
                onClick={() => setFoto(i)}
                aria-label={`Foto ${i + 1} de ${fotos.length}`}
                aria-pressed={foto === i}
                className={`relative size-16 overflow-hidden rounded-xl ring-2 transition ${foto === i ? "ring-laranja" : "ring-transparent opacity-70 hover:opacity-100"}`}
              >
                <Image src={f} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <div className="flex flex-wrap gap-1.5">
          {p.categorias.flatMap((id) => {
            const c = categoriaPorId(id);
            if (!c) return [];
            return (
              <a key={id} href={`/#${id}`} className="flex items-center gap-1.5 rounded-full bg-pla px-2.5 py-1 text-xs font-semibold text-grafite hover:bg-navy/10">
                <span className="size-2 rounded-full" style={{ background: c.cor }} aria-hidden="true" />
                {c.nome}
              </a>
            );
          })}
        </div>
        <Titulo className="mt-3 font-display text-2xl font-semibold leading-tight text-navy md:text-3xl">{p.nome}</Titulo>
        <p className="mt-2 font-display text-2xl tabular-nums text-navy">{consulta ? "Sob consulta" : brl(p.preco!)}</p>
        <p className="mt-4 max-w-prose leading-relaxed text-grafite/85">{p.descricao}</p>
        <ul className="mt-4 grid gap-2 text-sm font-medium text-navy sm:grid-cols-2">
          {["Feito sob encomenda para você", "Acabamento conferido peça por peça", "Pronto para presentear", "Envio para todo o Brasil"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-laranja/15 text-laranja" aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M5 12.5 10 17l9-10" />
                </svg>
              </span>
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-grafite/60">O prazo de produção é combinado no WhatsApp.</p>

        {pers && (
          <label className="mt-5 block text-sm font-semibold text-navy" htmlFor={`pers-${p.slug}`}>
            Personalização
            <span className="block text-xs font-normal text-grafite/60">{pers.dica}</span>
          </label>
        )}
        {pers &&
          (pers.multilinha ? (
            <textarea
              id={`pers-${p.slug}`}
              value={texto}
              maxLength={pers.max}
              rows={3}
              onChange={(e) => {
                setTexto(e.target.value);
                setErro("");
              }}
              aria-invalid={!!erro}
              aria-describedby={erro ? `erro-${p.slug}` : undefined}
              className="mt-1.5 w-full resize-y rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
            />
          ) : (
            <input
              id={`pers-${p.slug}`}
              value={texto}
              maxLength={pers.max}
              onChange={(e) => {
                setTexto(e.target.value);
                setErro("");
              }}
              aria-invalid={!!erro}
              aria-describedby={erro ? `erro-${p.slug}` : undefined}
              className="mt-1.5 w-full rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
            />
          ))}
        {erro && (
          <p id={`erro-${p.slug}`} className="mt-1.5 text-sm font-medium text-red-700">
            {erro}
          </p>
        )}

        <div className="mt-6 flex items-stretch gap-3">
          <div className="flex items-center rounded-full border border-navy/15">
            <button className="px-4 text-xl leading-none" aria-label="Diminuir quantidade" onClick={() => setQtd((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span className="min-w-7 text-center tabular-nums" aria-live="polite">
              {qtd}
            </span>
            <button className="px-4 text-xl leading-none" aria-label="Aumentar quantidade" onClick={() => setQtd((q) => q + 1)}>
              +
            </button>
          </div>
          <button onClick={add} className="flex-1 rounded-full bg-laranja px-5 py-3.5 font-semibold text-navy transition hover:brightness-105 active:scale-[0.98]">
            Adicionar ao pedido
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <a href={waLink(msgWhats)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold text-[#128c4b] hover:underline">
            <IconeWhats className="size-4" />
            {consulta ? "Pedir orçamento pelo WhatsApp" : "Pedir só este pelo WhatsApp"}
          </a>
          <button onClick={compartilhar} className="text-grafite/70 underline underline-offset-2 hover:text-grafite">
            {copiado ? "Link copiado" : "Compartilhar"}
          </button>
        </div>
      </div>
    </div>
  );
}
