"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { BANNERS } from "@/data/catalogo";
import { waLink } from "@/data/config";
import { IconeWhats } from "./Pedido";

// Carrossel leve: rolagem nativa com snap (arrasta no celular) + troca automática pela barra de progresso.
// A barra é uma animação CSS: quando termina, passa para o próximo; pausar a animação pausa o carrossel.
export default function Banners() {
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  const n = BANNERS.length;

  const ir = (i: number) => {
    const el = trilho.current!;
    const k = (i + n) % n;
    el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" });
    setAtual(k);
  };

  const onScroll = () => {
    const el = trilho.current!;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== atual) setAtual(i);
  };

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques"
      className="group/car relative"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      onTouchStart={() => setPausado(true)}
    >
      <div ref={trilho} onScroll={onScroll} className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto">
        {BANNERS.map((b, i) => (
          <article
            key={b.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${n}: ${b.titulo}`}
            className="relative w-full shrink-0 snap-start overflow-hidden text-white md:h-[480px]"
            style={{ backgroundColor: b.cor, "--c": b.cor } as CSSProperties}
          >
            {/* foto à direita; a cor forte do lado do texto vai sumindo até a foto aparecer */}
            <div className="relative h-72 sm:h-96 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[56%]">
              <Image
                src={b.img}
                alt={b.alt}
                fill
                sizes="(min-width: 768px) 56vw, 100vw"
                className="object-cover"
                style={{ objectPosition: b.pos ?? "center" }}
                priority={i === 0}
              />
              <div className="banner-degrade absolute inset-0" />
            </div>
            <div className="relative mx-auto max-w-6xl px-5 pb-16 md:flex md:h-full md:items-center md:px-4 md:pb-6">
              <div className="-mt-10 max-w-[520px] md:mt-0">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                  <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
                  {b.selo}
                </span>
                <h2 className="mt-4 font-display text-[30px] font-semibold leading-[1.06] drop-shadow-sm md:text-[46px]">{b.titulo}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-white/90 md:text-lg">{b.texto}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={b.cta.href}
                    className="rounded-full bg-white px-6 py-3 text-sm font-bold text-navy shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-pla"
                  >
                    {b.cta.label}
                  </a>
                  <a
                    href={waLink(b.whats)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-full border border-white/50 bg-black/10 px-5 py-3 text-sm font-bold backdrop-blur-sm transition hover:border-white hover:bg-black/20"
                  >
                    Encomendar pelo <IconeWhats className="size-4" /> WhatsApp
                  </a>
                </div>
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-white/85">
                  {b.extras.map((x) => (
                    <li key={x} className="flex items-center gap-1.5">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                        <path d="M5 12.5 10 17l9-10" />
                      </svg>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* progresso, estilo barra de impressão */}
      <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
        {BANNERS.map((b, i) => (
          <button key={b.id} onClick={() => ir(i)} aria-label={`Mostrar: ${b.titulo}`} aria-current={i === atual} className="py-2">
            <span className={`block h-1.5 overflow-hidden rounded-full bg-white/35 transition-all ${i === atual ? "w-14" : "w-6 hover:bg-white/60"}`}>
              {i === atual && (
                <span
                  key={atual}
                  className="progresso-banner block h-full rounded-full bg-white"
                  style={{ animationPlayState: pausado ? "paused" : "running" }}
                  onAnimationEnd={() => ir(atual + 1)}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      {[
        { d: -1, label: "Banner anterior", pos: "left-4", path: "m15 6-6 6 6 6" },
        { d: 1, label: "Próximo banner", pos: "right-4", path: "m9 6 6 6-6 6" },
      ].map((s) => (
        <button
          key={s.d}
          onClick={() => ir(atual + s.d)}
          aria-label={s.label}
          className={`absolute ${s.pos} top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy opacity-0 shadow-lg transition group-hover/car:opacity-100 focus-visible:opacity-100 md:grid`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d={s.path} />
          </svg>
        </button>
      ))}
    </section>
  );
}
