// Catálogo: vem de src/data/atual.json, gerado antes de cada build por scripts/catalogo.mjs
// (do banco Supabase, quando configurado; senão, de semente.json).
import dados from "./atual.json";

export type CategoriaId = string;

export type Categoria = { id: CategoriaId; nome: string; cor: string; capa: string | null; ordem: number };

export type Personalizacao = { dica: string; max: number; multilinha?: boolean };

export type Produto = {
  slug: string;
  nome: string;
  preco: number | null; // null = sob consulta
  categorias: CategoriaId[];
  fotos: string[];
  descricao: string;
  personalizacao: Personalizacao | null;
  novidade: boolean;
  ordem: number;
};

export type ConfigLoja = {
  whatsapp: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  email: string;
  freteGratisAcima: number | null;
  retirada: string;
  avisos: string[];
};

const FOTO_VAZIA = "/logo-velix.jpg";

export const CATEGORIAS: Categoria[] = (dados.categorias as Categoria[]).toSorted((a, b) => a.ordem - b.ordem);
export const PRODUTOS: Produto[] = (dados.produtos as Produto[])
  .map((p) => ({ ...p, preco: p.preco === null ? null : Number(p.preco), fotos: p.fotos.length ? p.fotos : [FOTO_VAZIA] }))
  // peças sob encomenda (sem preço) sempre no fim das listas
  .toSorted((a, b) => Number(a.preco === null) - Number(b.preco === null) || a.ordem - b.ordem);
export const CONFIG_LOJA = dados.config as ConfigLoja;

export const fotosDe = (p: Produto) => p.fotos;
export const produtoPorSlug = (slug: string) => PRODUTOS.find((p) => p.slug === slug);
export const categoriaPorId = (id: string) => CATEGORIAS.find((c) => c.id === id);
export const contar = (id: CategoriaId) => PRODUTOS.filter((p) => p.categorias.includes(id)).length;
export const pecas = (n: number) => (n === 1 ? "1 peça" : `${n} peças`);
export const capaDe = (c: Categoria) => c.capa ?? PRODUTOS.find((p) => p.categorias.includes(c.id))?.fotos[0] ?? FOTO_VAZIA;

export type Banner = {
  id: string;
  selo: string;
  titulo: string;
  texto: string;
  img: string;
  alt: string;
  pos?: string; // enquadramento da foto (object-position)
  cor: string;
  cta: { label: string; href: string };
  whats: string;
  extras: [string, string];
};

export const BANNERS: Banner[] = [
  {
    id: "natal",
    selo: "Coleção de Natal",
    titulo: "Natal com detalhes que encantam",
    texto: "Renas caneladas, presépios, árvores e enfeites com o nome da família. Peças que enfeitam a casa e viram tradição.",
    img: "/img/banners/natal.webp",
    alt: "Trio de renas caneladas vermelha, verde e marrom sobre bandeja",
    pos: "center 38%",
    cor: "#9e1b25",
    cta: { label: "Ver coleção de Natal", href: "/#natal" },
    whats: "Olá, Velix 3D! Quero encomendar peças de Natal.",
    extras: ["Personalize com nomes", "Envio para todo o Brasil"],
  },
  {
    id: "chaveiros",
    selo: "Chaveiros personalizados",
    titulo: "Seu nome, sua cor, seu chaveiro",
    texto: "Letras firmes, cores vivas e acabamento liso. Perfeitos para lembrancinhas de aniversário, escola, casamento e eventos.",
    img: "/img/banners/chaveiros.webp",
    alt: "Chaveiros coloridos com nomes e frases",
    cor: "#b4215f",
    cta: { label: "Ver chaveiros", href: "/#chaveiros" },
    whats: "Olá, Velix 3D! Quero um orçamento de chaveiros com nome.",
    extras: ["Kits para festas", "Você escolhe as cores"],
  },
  {
    id: "religiosos",
    selo: "Linha religiosa",
    titulo: "Fé em cada detalhe",
    texto: "Santos, presépios e miniaturas com traços delicados. Chegam com cartão, prontos para presentear e abençoar.",
    img: "/img/banners/religiosos.webp",
    alt: "Miniatura de São José na embalagem com cartão",
    pos: "center 12%",
    cor: "#243c73",
    cta: { label: "Ver linha religiosa", href: "/#religiosos" },
    whats: "Olá, Velix 3D! Quero encomendar uma peça religiosa.",
    extras: ["Acompanha cartão", "Ideal para presentear"],
  },
  {
    id: "brindes",
    selo: "Brindes personalizados",
    titulo: "Brindes que as pessoas guardam",
    texto: "Troféus, chaveiros e lembranças com a logo e as cores do seu evento ou empresa. Você aprova a prévia antes da produção.",
    img: "/img/banners/brindes.webp",
    alt: "Troféus personalizados de aniversário de um moto clube",
    pos: "center 32%",
    cor: "#1c2742",
    cta: { label: "Pedir orçamento", href: "/sob-medida/#brindes" },
    whats: "Olá, Velix 3D! Quero um orçamento de brindes para um evento.",
    extras: ["Prévia antes de produzir", "Pedidos em quantidade"],
  },
  {
    id: "sob-medida",
    selo: "Sob medida",
    titulo: "Imaginou? A gente imprime.",
    texto: "Bonecos, personagens, placas e peças únicas criadas do zero para você. Mande a ideia e receba o orçamento com prévia.",
    img: "/img/banners/sob-medida.webp",
    alt: "Impressora 3D trabalhando com carretéis de filamento",
    pos: "center 62%",
    cor: "#4a2fa8",
    cta: { label: "Criar minha peça", href: "/sob-medida/" },
    whats: "Olá, Velix 3D! Tenho uma ideia para imprimir.",
    extras: ["Orçamento sem compromisso", "Peça exclusiva"],
  },
];
