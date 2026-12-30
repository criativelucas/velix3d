import Image from "next/image";
import Banners from "@/components/Banners";
import Catalogo from "@/components/Catalogo";
import Hero3D from "@/components/Hero3D";
import ProdutoCard from "@/components/ProdutoCard";
import { CATEGORIAS, PRODUTOS, capaDe, contar, pecas } from "@/data/catalogo";
import { CONFIG, waLink } from "@/data/config";

const BENEFICIOS = [
  { t: "Acabamento caprichado", d: "Cada peça é conferida antes de chegar até você", icone: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9Z" },
  { t: "Do seu jeito", d: "Nome, frase e cores à sua escolha", icone: "M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 21ZM7.5 11h.01M10 7h.01M14 7h.01M16.5 11h.01" },
  { t: "Pronto para presentear", d: "Peças embaladas com carinho", icone: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1Z" },
  { t: "Para todo o Brasil", d: "Envio com frete pelo CEP ou retirada", icone: "M3 7h11v9H3zM14 10h4l3 3v3h-7M6.5 18.5a1.5 1.5 0 1 0 0-.01M17.5 18.5a1.5 1.5 0 1 0 0-.01" },
];

const PASSOS = [
  { t: "Conte sua ideia", d: "Mande uma foto, um desenho ou só a descrição pelo WhatsApp." },
  { t: "Receba a prévia", d: "Orçamento, prazo e uma prévia de como a peça vai ficar." },
  { t: "Aprove e pronto", d: "Com tudo certo, sua peça entra na impressora." },
  { t: "Receba em casa", d: "Retirada em Manaus ou envio para todo o Brasil." },
];

const DUVIDAS = [
  {
    q: "Quanto tempo leva para ficar pronto?",
    a: "Cada peça é feita sob encomenda, só para você. O prazo depende do modelo e da quantidade e é combinado no WhatsApp antes de começar a produção.",
  },
  {
    q: "Vocês enviam para todo o Brasil?",
    a: "Sim. O frete é calculado pelo CEP e combinado no WhatsApp. Quem está em Manaus também pode retirar.",
  },
  {
    q: "Posso personalizar com nome e cores?",
    a: "Pode. Nas peças personalizáveis há um campo para o nome ou a frase, e as cores você combina com a gente. Em kits, escreva um nome por linha.",
  },
  {
    q: "De que material são as peças?",
    a: "A maioria é impressa em PLA, um plástico de origem vegetal, leve e resistente para o dia a dia. Só evite deixar a peça no sol forte ou dentro do carro: o calor pode deformá-la.",
  },
  {
    q: "Como faço o pagamento?",
    a: "Você monta o pedido aqui no site e envia pelo WhatsApp. A gente confirma os detalhes e combina o pagamento com você.",
  },
  {
    q: "Fazem brindes para empresas e eventos?",
    a: "Fazemos: chaveiros, troféus e lembranças com a sua logo ou o nome do evento, com prévia para aprovação. Peça um orçamento informando a quantidade.",
  },
];

function Icone({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
  const novidades = PRODUTOS.filter((p) => p.novidade);

  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_70%_40%,#24365f_0%,#121a2e_62%)] text-pla">
        <div className="mx-auto grid max-w-6xl items-center gap-2 px-4 pb-14 md:min-h-[82vh] md:grid-cols-[1fr_1.2fr] md:pb-16">
          <div className="order-2 md:order-1">
            <h1 className="font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[60px]">
              <span className="block">Do conceito</span>
              <span className="block text-laranja">à criação.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-pla/80">
              Peças em impressão 3D com acabamento caprichado, cores vivas e o nome de quem você ama. Feitas sob encomenda, prontas para encantar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalogo" className="rounded-full bg-laranja px-7 py-3.5 font-bold text-navy shadow-lg shadow-laranja/20 transition hover:-translate-y-0.5 hover:brightness-110">
                Ver catálogo
              </a>
              <a href="/sob-medida/" className="rounded-full border border-pla/30 px-7 py-3.5 font-bold transition hover:border-pla hover:bg-white/5">
                Criar peça exclusiva
              </a>
            </div>
          </div>
          <div className="relative order-1 h-[44vh] md:order-2 md:h-[70vh]">
            <Hero3D />
          </div>
        </div>
      </section>

      <Banners />

      <section aria-label="Por que escolher a Velix 3D" className="bg-[#ffe7d9]">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 lg:grid-cols-4">
          {BENEFICIOS.map((b) => (
            <li key={b.t} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-laranja shadow-sm">
                <Icone d={b.icone} />
              </span>
              <span>
                <span className="block text-sm font-bold text-navy">{b.t}</span>
                <span className="block text-xs leading-snug text-grafite/70">{b.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="tit-cat">
        <h2 id="tit-cat" className="text-center font-display text-2xl font-semibold text-navy md:text-3xl">
          Encontre o presente certo
        </h2>
        <ul className="scrollbar-none -mx-4 mt-5 flex gap-5 overflow-x-auto px-4 pb-3 pt-3 md:justify-center md:gap-8">
          {CATEGORIAS.map((c) => (
            <li key={c.id} className="shrink-0">
              <a href={`#${c.id}`} className="group flex w-24 flex-col items-center text-center md:w-28">
                <span
                  className="relative size-20 overflow-hidden rounded-full ring-[3px] ring-offset-[3px] ring-offset-pla transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg md:size-24"
                  style={{ ["--tw-ring-color" as string]: c.cor }}
                >
                  <Image src={capaDe(c)} alt="" fill sizes="96px" className="object-cover transition duration-500 group-hover:scale-110" />
                </span>
                <span className="mt-3 text-sm font-bold leading-tight text-navy">{c.nome}</span>
                <span className="text-xs text-grafite/60">{pecas(contar(c.id))}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-14" aria-labelledby="tit-nov">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4">
          <div>
            <h2 id="tit-nov" className="font-display text-2xl font-semibold text-navy md:text-3xl">
              Acabou de sair da impressora
            </h2>
            <p className="mt-1 text-grafite/70">As novidades mais pedidas da temporada.</p>
          </div>
          <a href="#catalogo" className="shrink-0 text-sm font-bold text-navy underline underline-offset-4">
            Ver tudo
          </a>
        </div>
        <ul className="scrollbar-none mx-auto mt-6 flex max-w-6xl snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-6 pt-1">
          {novidades.map((p) => (
            <li key={p.slug} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-[23.5%]">
              <ProdutoCard p={p} href={`#p-${p.slug}`} sizes="(min-width: 1024px) 270px, 62vw" />
            </li>
          ))}
        </ul>
      </section>

      <Catalogo />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-20" aria-labelledby="tit-feito">
        <video
          className="aspect-[9/12] w-full max-w-sm justify-self-center rounded-3xl bg-navy object-cover shadow-2xl shadow-navy/30 md:max-w-md"
          src="/video/como-e-feito.mp4"
          poster="/video/como-e-feito.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Impressora 3D imprimindo chaveiros com nome"
        />
        <div>
          <h2 id="tit-feito" className="font-display text-3xl font-semibold leading-tight text-navy md:text-[42px]">
            Precisão em cada camada
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-grafite/80">
            Cada peça nasce de um modelo 3D e ganha forma em camadas finíssimas, com filamento de qualidade e cores vivas. Depois vem o acabamento, a
            conferência peça por peça e a embalagem para presente.
          </p>
          <ul className="mt-6 space-y-3">
            {["Detalhes nítidos e superfície bem acabada", "Cores vivas e bem definidas", "Peças leves e resistentes para o dia a dia"].map((t) => (
              <li key={t} className="flex items-center gap-3 font-semibold text-navy">
                <span className="grid size-6 place-items-center rounded-full bg-laranja/15 text-laranja">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                    <path d="M5 12.5 10 17l9-10" />
                  </svg>
                </span>
                {t}
              </li>
            ))}
          </ul>
          <a href="#catalogo" className="mt-8 inline-block rounded-full bg-navy px-6 py-3 font-bold text-pla transition hover:-translate-y-0.5">
            Escolher minha peça
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16" aria-labelledby="tit-insta">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="tit-insta" className="font-display text-2xl font-semibold text-navy md:text-3xl">
              Bastidores no Instagram
            </h2>
            <p className="mt-1 text-grafite/70">Peças novas, pedidos de clientes e a impressora em ação no {CONFIG.instagramUser}.</p>
          </div>
          <a href={CONFIG.instagram} target="_blank" rel="noreferrer" className="rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-pla transition hover:-translate-y-0.5">
            Seguir no Instagram
          </a>
        </div>
        <ul className="mt-6 grid grid-cols-3 gap-2 md:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <li key={i}>
              <a href={CONFIG.instagram} target="_blank" rel="noreferrer" className="group relative block aspect-square overflow-hidden rounded-xl">
                <Image
                  src={`/img/insta/${i}.webp`}
                  alt="Peça da Velix 3D publicada no Instagram"
                  fill
                  sizes="(min-width: 768px) 180px, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-navy/0 transition group-hover:bg-navy/30" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[radial-gradient(ellipse_at_85%_20%,#24365f_0%,#121a2e_60%)] text-pla" aria-labelledby="tit-sob">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1fr_1.3fr] md:py-20">
          <div>
            <h2 id="tit-sob" className="font-display text-3xl font-semibold leading-[1.1] tracking-tight md:text-[40px]">
              <span className="block text-white">Não achou?</span>
              <span className="block text-laranja">A gente cria pra você.</span>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-pla/80">
              Do rascunho à peça pronta: bonecos personalizados, personagens, placas, letreiros e brindes em quantidade, com o mesmo cuidado em cada detalhe.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="/sob-medida/" className="rounded-full bg-laranja px-6 py-3 font-bold text-navy transition hover:-translate-y-0.5">
                Criar minha peça
              </a>
              <a
                href={waLink("Olá, Velix 3D! Tenho uma ideia para imprimir.")}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-pla/30 px-6 py-3 font-bold transition hover:border-pla"
              >
                Falar no WhatsApp
              </a>
            </div>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2">
            {PASSOS.map((s, i) => (
              <li key={s.t} className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition hover:border-laranja/50 hover:bg-white/[0.08]">
                <span className="grid size-9 place-items-center rounded-full bg-laranja font-display text-sm font-semibold text-navy">{i + 1}</span>
                <p className="mt-3 font-bold text-white">{s.t}</p>
                <p className="mt-1 text-sm text-pla/70">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 md:py-20" aria-labelledby="tit-duv">
        <h2 id="tit-duv" className="text-center font-display text-2xl font-semibold text-navy md:text-3xl">
          Ficou alguma dúvida?
        </h2>
        <div className="mt-6 divide-y divide-navy/10 rounded-3xl border border-navy/10 bg-white px-5">
          {DUVIDAS.map((d) => (
            <details key={d.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy">
                {d.q}
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-pla transition group-open:rotate-45 group-open:bg-laranja" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-2 leading-relaxed text-grafite/80">{d.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
