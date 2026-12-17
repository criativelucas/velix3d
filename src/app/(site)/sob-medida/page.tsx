import type { Metadata } from "next";
import Image from "next/image";
import PedidoSobMedida from "@/components/PedidoSobMedida";

export const metadata: Metadata = {
  title: "Sob medida e brindes",
  description: "Bonecos personalizados, placas, letreiros, chaveiros e brindes para empresas e eventos, impressos em 3D em Manaus.",
  alternates: { canonical: "/sob-medida/" },
};

const EXEMPLOS = [
  { img: "/img/produtos/letra-grande-dados-de-nascimento-2.webp", t: "Letra com dados de nascimento" },
  { img: "/img/produtos/chaveiro-com-nome-2.webp", t: "Chaveiros com nome em kit" },
  { img: "/img/banners/brindes.webp", t: "Troféus para evento" },
  { img: "/img/produtos/kit-ore-e-confie-1.webp", t: "Letreiro com miniatura" },
  { img: "/img/produtos/luminaria-globo-de-natal-1.webp", t: "Luminária decorativa" },
  { img: "/img/produtos/mascote-do-flamengo-1.webp", t: "Mascote em várias cores" },
];

export default function SobMedida() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_80%_30%,#24365f_0%,#121a2e_60%)] text-pla">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1fr_1.1fr] md:py-20">
          <div>
            <h1 className="font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-white md:text-[52px]">
              <span className="block">Tem uma ideia?</span>
              <span className="block text-laranja">A gente imprime.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-pla/75">
              Bonecos personalizados, personagens, placas, letreiros e brindes em quantidade. Conte o que você imagina e receba um orçamento com prévia.
            </p>
            <ol className="mt-8 space-y-4">
              {[
                ["Conte sua ideia", "Preencha ao lado e mande uma foto de referência no WhatsApp."],
                ["Receba o orçamento", "Valor, prazo e uma prévia de como a peça vai ficar."],
                ["Aprove e pague", "Com tudo certo, a peça entra na fila da impressora."],
                ["Retire ou receba", "Retirada em Manaus ou envio para todo o Brasil."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-laranja font-display text-sm font-semibold text-navy">{i + 1}</span>
                  <div>
                    <p className="font-semibold text-white">{t}</p>
                    <p className="text-sm text-pla/70">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="text-grafite">
            <PedidoSobMedida />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="tit-ex">
        <h2 id="tit-ex" className="font-display text-2xl font-semibold text-navy md:text-3xl">
          Já saiu da nossa impressora
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
          {EXEMPLOS.map((e) => (
            <li key={e.t}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white">
                <Image src={e.img} alt={e.t} fill sizes="(min-width: 768px) 360px, 48vw" className="object-cover" />
              </div>
              <p className="mt-2 text-sm font-semibold text-navy">{e.t}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="brindes" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-20" aria-labelledby="tit-brindes">
        <div className="grid items-center gap-8 rounded-3xl bg-white p-6 md:grid-cols-2 md:p-10">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image src="/img/produtos/enfeite-de-natal-personalizado-3.webp" alt="Enfeites de Natal com nomes, embalados com cartão da Velix 3D" fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 id="tit-brindes" className="font-display text-2xl font-semibold text-navy md:text-3xl">
              Brindes para empresas, clubes e eventos
            </h2>
            <p className="mt-4 leading-relaxed text-grafite/80">
              Chaveiros, troféus, enfeites e lembranças com a sua logo, as cores da marca ou o nome de cada convidado. Antes de produzir, você aprova a arte.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Envie a logo em PNG ou vetor", "Informe a quantidade e a data do evento", "Aprove a prévia antes da produção"].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-laranja" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
