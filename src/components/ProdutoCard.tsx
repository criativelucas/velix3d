import Image from "next/image";
import { categoriaPorId, fotosDe, type Produto } from "@/data/catalogo";
import { brl } from "@/lib/pedido";
import BotaoComprar from "./BotaoComprar";

// Card do produto: sobe com sombra ao passar o mouse, a foto dá zoom e troca para a segunda (se houver).
export default function ProdutoCard({ p, href, sizes }: { p: Produto; href: string; sizes?: string }) {
  const fotos = fotosDe(p);
  const tam = sizes ?? "(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 48vw";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-navy/15 hover:shadow-[0_22px_40px_-22px_rgb(18_26_46/0.55)]">
      <a href={href} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-pla">
          <Image src={fotos[0]} alt={p.nome} fill sizes={tam} className="object-cover transition duration-500 group-hover:scale-105" />
          {fotos[1] && (
            <Image
              src={fotos[1]}
              alt=""
              fill
              sizes={tam}
              className="object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {p.novidade && <span className="rounded-md bg-laranja px-2 py-1 text-[11px] font-extrabold text-navy">Novidade</span>}
            {p.personalizacao && <span className="rounded-md bg-white/95 px-2 py-1 text-[11px] font-extrabold text-navy">Personalizável</span>}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 px-3.5 pt-3">
          <div className="flex gap-1" aria-hidden="true">
            {p.categorias.flatMap((id) => {
              const c = categoriaPorId(id);
              return c ? [<span key={id} className="size-2.5 rounded-full" style={{ background: c.cor }} />] : [];
            })}
          </div>
          <h3 className="text-[15px] font-bold leading-snug text-navy">{p.nome}</h3>
          <p className="mt-auto font-display text-[19px] font-semibold tabular-nums text-navy">
            {p.preco === null ? <span className="text-[15px] font-medium text-grafite/70">Sob consulta</span> : brl(p.preco)}
          </p>
        </div>
      </a>
      <div className="p-3.5 pt-3">
        <BotaoComprar p={p} href={href} />
      </div>
    </article>
  );
}
