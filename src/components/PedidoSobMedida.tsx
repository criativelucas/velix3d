"use client";

import { useState } from "react";
import { waLink } from "@/data/config";
import { IconeWhats } from "./Pedido";

const TIPOS = ["Boneco ou personagem", "Placa ou letreiro", "Chaveiros e lembrancinhas", "Brindes para empresa ou evento", "Outra peça"];

// Monta a mensagem de orçamento e abre o WhatsApp. A foto de referência vai pelo próprio chat.
export default function PedidoSobMedida() {
  const [tipo, setTipo] = useState(TIPOS[0]);
  const [ideia, setIdeia] = useState("");
  const [qtd, setQtd] = useState("1");
  const [quando, setQuando] = useState("");
  const [erro, setErro] = useState("");

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (ideia.trim().length < 5) {
      setErro("Conte em poucas palavras o que você quer imprimir.");
      document.getElementById("sm-ideia")?.focus();
      return;
    }
    const linhas = ["Olá, Velix 3D! Quero um orçamento sob medida.", "", `Tipo: ${tipo}`, `Ideia: ${ideia.trim()}`, `Quantidade: ${qtd || "1"}`];
    if (quando.trim()) linhas.push(`Preciso para: ${quando.trim()}`);
    linhas.push("", "Vou mandar uma foto de referência aqui no chat.");
    window.open(waLink(linhas.join("\n")), "_blank", "noopener");
  };

  return (
    <form onSubmit={enviar} noValidate className="space-y-4 rounded-3xl bg-white p-5 md:p-7">
      <fieldset>
        <legend className="text-sm font-semibold text-navy">O que você quer imprimir?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIPOS.map((t) => (
            <label key={t} className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm ${tipo === t ? "border-laranja bg-laranja/10 font-semibold" : "border-navy/15"}`}>
              <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm font-semibold text-navy" htmlFor="sm-ideia">
        Descreva a ideia
        <span className="block text-xs font-normal text-grafite/60">Tamanho, cores, nomes, para quem é...</span>
      </label>
      <textarea
        id="sm-ideia"
        value={ideia}
        onChange={(e) => {
          setIdeia(e.target.value);
          setErro("");
        }}
        rows={4}
        aria-invalid={!!erro}
        aria-describedby={erro ? "sm-erro" : undefined}
        className="w-full resize-y rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 outline-none focus:border-laranja"
      />
      {erro && (
        <p id="sm-erro" className="text-sm font-medium text-red-700">
          {erro}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-navy">
          Quantidade
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={qtd}
            onChange={(e) => setQtd(e.target.value)}
            className="mt-1 w-full rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 font-normal outline-none focus:border-laranja"
          />
        </label>
        <label className="block text-sm font-semibold text-navy">
          Para quando? <span className="font-normal text-grafite/60">(opcional)</span>
          <input
            value={quando}
            onChange={(e) => setQuando(e.target.value)}
            placeholder="Ex.: 20 de dezembro"
            className="mt-1 w-full rounded-xl border border-navy/15 bg-pla/60 px-3 py-2.5 font-normal outline-none focus:border-laranja"
          />
        </label>
      </div>
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-whats px-5 py-3.5 font-semibold text-navy hover:brightness-105">
        <IconeWhats /> Pedir orçamento pelo WhatsApp
      </button>
      <p className="text-center text-xs text-grafite/60">Abre o WhatsApp com a mensagem pronta. A foto de referência você manda direto no chat.</p>
    </form>
  );
}
