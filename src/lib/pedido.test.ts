import { test } from "node:test";
import assert from "node:assert/strict";
import { brl, mesmaLinha, montarMensagem, subtotal, validar, type ItemPedido } from "./pedido.ts";

const itens: ItemPedido[] = [
  { slug: "sagrada-familia", nome: "Sagrada Família", preco: 30, qtd: 1, personalizacao: "" },
  { slug: "enfeite", nome: "Enfeite de Natal personalizado", preco: 7, qtd: 2, personalizacao: "Gael\n\n Diana " },
  { slug: "renas", nome: "Renas decorativas", preco: null, qtd: 1, personalizacao: "" },
];

test("subtotal ignora itens sob consulta", () => {
  assert.equal(subtotal(itens), 44);
  assert.equal(brl(44), "R$ 44,00");
});

test("mensagem do WhatsApp", () => {
  const msg = montarMensagem(itens, { nome: " Ana ", entrega: "enviar", destino: "Belém/PA, 66000-000", obs: "" });
  assert.equal(
    msg,
    [
      "Olá, Velix 3D! Quero fazer este pedido:",
      "",
      "1x Sagrada Família — R$ 30,00",
      "2x Enfeite de Natal personalizado (Gael, Diana) — R$ 14,00",
      "1x Renas decorativas — valor a combinar",
      "",
      "Subtotal: R$ 44,00 + itens sob consulta",
      "Entrega: enviar para Belém/PA, 66000-000",
      "Nome: Ana",
    ].join("\n"),
  );
});

test("personalização diferente vira linha diferente", () => {
  assert.ok(mesmaLinha({ slug: "a", personalizacao: "Gael " }, { slug: "a", personalizacao: "Gael" }));
  assert.ok(!mesmaLinha({ slug: "a", personalizacao: "Gael" }, { slug: "a", personalizacao: "Diana" }));
});

test("validação do formulário", () => {
  assert.equal(validar({ nome: "", entrega: "retirar", destino: "", obs: "" })?.campo, "nome");
  assert.equal(validar({ nome: "Ana", entrega: "enviar", destino: "", obs: "" })?.campo, "destino");
  assert.equal(validar({ nome: "Ana", entrega: "retirar", destino: "", obs: "" }), null);
});
