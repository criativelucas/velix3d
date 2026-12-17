// Funções do painel do dono (sem dependência de navegador, exceto paraWebp).

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

// devolve um slug que ainda não existe ("chaveiro", "chaveiro-2", "chaveiro-3"...)
export function slugLivre(base: string, existentes: Set<string>) {
  const b = slugify(base) || "produto";
  if (!existentes.has(b)) return b;
  for (let i = 2; ; i++) if (!existentes.has(`${b}-${i}`)) return `${b}-${i}`;
}

// "30", "30,5", "1.234,90", "R$ 7,00" -> número; vazio -> null; inválido -> NaN
export function precoDeTexto(t: string): number | null {
  const s = t.replace(/[R$\s]/g, "");
  if (!s) return null;
  const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
}

export const precoParaTexto = (n: number | null) => (n === null ? "" : n.toFixed(2).replace(".", ","));

// reduz para caber em `max` px no lado maior, sem aumentar fotos pequenas
export function medidas(w: number, h: number, max = 1600) {
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * s), h: Math.round(h * s) };
}

// caminho dentro da pasta "fotos" do Supabase, ou null se a foto não for de lá (ex.: /img/produtos/...)
export function caminhoNoStorage(url: string) {
  const m = url.match(/\/storage\/v1\/object\/public\/fotos\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

// fotos que saíram do produto e não são usadas por nenhum outro: podem ser apagadas do Storage
export function fotosOrfas(antes: string[], depois: string[], outros: string[][]) {
  const emUso = new Set([...depois, ...outros.flat()]);
  return antes.filter((f) => !emUso.has(f)).flatMap((f) => caminhoNoStorage(f) ?? []);
}

// Converte a foto escolhida (câmera ou galeria) para WebP leve, já na orientação certa.
export async function paraWebp(arquivo: File, max = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const { w, h } = medidas(bmp.width, bmp.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const gerar = (tipo: string, q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, tipo, q));
  const webp = await gerar("image/webp", 0.82);
  if (webp?.type === "image/webp") return webp;
  const jpg = await gerar("image/jpeg", 0.85); // navegadores sem WebP
  if (!jpg) throw new Error("Não foi possível converter a foto.");
  return jpg;
}
