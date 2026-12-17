import { test } from "node:test";
import assert from "node:assert/strict";
import { caminhoNoStorage, fotosOrfas, medidas, precoDeTexto, precoParaTexto, slugify, slugLivre } from "./painel.ts";

test("slug a partir do nome", () => {
  assert.equal(slugify("Árvore de Natal — Grande!"), "arvore-de-natal-grande");
  assert.equal(slugify("  São José  "), "sao-jose");
  assert.equal(slugLivre("Chaveiro", new Set(["chaveiro", "chaveiro-2"])), "chaveiro-3");
  assert.equal(slugLivre("???", new Set()), "produto");
});

test("preço digitado em português", () => {
  assert.equal(precoDeTexto("30"), 30);
  assert.equal(precoDeTexto("7,5"), 7.5);
  assert.equal(precoDeTexto("R$ 1.234,90"), 1234.9);
  assert.equal(precoDeTexto("19.90"), 19.9);
  assert.equal(precoDeTexto(""), null);
  assert.ok(Number.isNaN(precoDeTexto("abc")));
  assert.ok(Number.isNaN(precoDeTexto("-3")));
  assert.equal(precoParaTexto(7), "7,00");
});

test("redução de foto", () => {
  assert.deepEqual(medidas(4032, 3024), { w: 1600, h: 1200 });
  assert.deepEqual(medidas(800, 600), { w: 800, h: 600 });
});

test("fotos que podem ser apagadas", () => {
  const sb = (p: string) => `https://abc.supabase.co/storage/v1/object/public/fotos/${p}`;
  assert.equal(caminhoNoStorage(sb("produtos/x/1.webp")), "produtos/x/1.webp");
  assert.equal(caminhoNoStorage("/img/produtos/x-1.webp"), null);
  const antes = [sb("a.webp"), sb("b.webp"), "/img/produtos/x-1.webp", sb("c.webp")];
  const depois = [sb("a.webp")];
  const outros = [[sb("c.webp")]]; // c ainda é usada por outro produto
  assert.deepEqual(fotosOrfas(antes, depois, outros), ["b.webp"]);
});
