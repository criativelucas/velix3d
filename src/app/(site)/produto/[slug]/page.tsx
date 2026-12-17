import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProdutoCard from "@/components/ProdutoCard";
import ProdutoDetalhe from "@/components/ProdutoDetalhe";
import { PRODUTOS, fotosDe, produtoPorSlug } from "@/data/catalogo";
import { CONFIG } from "@/data/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUTOS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = produtoPorSlug((await params).slug);
  if (!p) return {};
  return {
    title: p.nome,
    description: p.descricao,
    alternates: { canonical: `/produto/${p.slug}/` },
    openGraph: { title: `${p.nome} | Velix 3D`, description: p.descricao, images: [fotosDe(p)[0]] },
  };
}

export default async function PaginaProduto({ params }: Props) {
  const p = produtoPorSlug((await params).slug);
  if (!p) notFound();

  const relacionados = PRODUTOS.filter((x) => x.slug !== p.slug && x.categorias.some((c) => p.categorias.includes(c))).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    description: p.descricao,
    image: fotosDe(p).map((f) => CONFIG.site + f),
    brand: { "@type": "Brand", name: "Velix 3D" },
    ...(p.preco !== null && {
      offers: { "@type": "Offer", price: p.preco.toFixed(2), priceCurrency: "BRL", url: `${CONFIG.site}/produto/${p.slug}/` },
    }),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/#catalogo" className="text-sm font-semibold text-navy underline underline-offset-4">
        Voltar ao catálogo
      </Link>
      <div className="mt-5 rounded-3xl bg-white p-5 md:p-8">
        <ProdutoDetalhe p={p} titulo="h1" />
      </div>
      {relacionados.length > 0 && (
        <section className="mt-14" aria-labelledby="tit-rel">
          <h2 id="tit-rel" className="font-display text-2xl font-semibold text-navy">
            Combina com
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {relacionados.map((r) => (
              <li key={r.slug}>
                <ProdutoCard p={r} href={`/produto/${r.slug}/`} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
