export type ItemPedido = {
  slug: string;
  nome: string;
  preco: number | null; // null = sob consulta
  qtd: number;
  personalizacao: string;
};

export type DadosPedido = {
  nome: string;
  entrega: "retirar" | "enviar";
  destino: string; // cidade e CEP, quando enviar
  obs: string;
};

export const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/ /g, " ");

export const subtotal = (itens: ItemPedido[]) => itens.reduce((s, i) => s + (i.preco ?? 0) * i.qtd, 0);

// personalização diferente = linha diferente no pedido
export const mesmaLinha = (a: Pick<ItemPedido, "slug" | "personalizacao">, b: Pick<ItemPedido, "slug" | "personalizacao">) =>
  a.slug === b.slug && a.personalizacao.trim() === b.personalizacao.trim();

const pers = (t: string) => t.trim().split(/\n+/).map((s) => s.trim()).filter(Boolean).join(", ");

export function linhaItem(i: ItemPedido) {
  const p = pers(i.personalizacao);
  const valor = i.preco === null ? "valor a combinar" : brl(i.preco * i.qtd);
  return `${i.qtd}x ${i.nome}${p ? ` (${p})` : ""} — ${valor}`;
}

export function montarMensagem(itens: ItemPedido[], d: DadosPedido) {
  const temConsulta = itens.some((i) => i.preco === null);
  const linhas = [
    "Olá, Velix 3D! Quero fazer este pedido:",
    "",
    ...itens.map(linhaItem),
    "",
    `Subtotal: ${brl(subtotal(itens))}${temConsulta ? " + itens sob consulta" : ""}`,
    d.entrega === "retirar" ? "Entrega: vou retirar em Manaus" : `Entrega: enviar para ${d.destino.trim()}`,
    `Nome: ${d.nome.trim()}`,
  ];
  if (d.obs.trim()) linhas.push(`Obs.: ${d.obs.trim()}`);
  return linhas.join("\n");
}

// devolve a mensagem de erro do primeiro campo inválido, ou null
export function validar(d: DadosPedido): { campo: keyof DadosPedido; msg: string } | null {
  if (!d.nome.trim()) return { campo: "nome", msg: "Escreva seu nome." };
  if (d.entrega === "enviar" && d.destino.trim().length < 3)
    return { campo: "destino", msg: "Escreva a cidade e o CEP para o envio." };
  return null;
}
