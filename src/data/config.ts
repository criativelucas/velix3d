import { CONFIG_LOJA } from "./catalogo";

export const CONFIG = {
  // WhatsApp, Instagram, frete grátis e avisos vêm do painel (Configurações).
  // WhatsApp vazio = o WhatsApp abre para a pessoa escolher o contato. Formato: 55 + DDD + número.
  whatsapp: CONFIG_LOJA.whatsapp.replace(/\D/g, ""),
  instagram: CONFIG_LOJA.instagram,
  tiktok: CONFIG_LOJA.tiktok ?? "",
  facebook: CONFIG_LOJA.facebook ?? "",
  email: CONFIG_LOJA.email ?? "",
  instagramUser: "@velix3d_",
  cidade: "Manaus, AM",
  // endereço público do site (links de compartilhamento, Google). Trocar quando o domínio próprio estiver ativo.
  site: process.env.NEXT_PUBLIC_SITE_URL ?? "https://velix3d.vercel.app",
  // valor para frete grátis; null = sem barra de frete grátis no carrinho
  freteGratisAcima: CONFIG_LOJA.freteGratisAcima === null ? null : Number(CONFIG_LOJA.freteGratisAcima),
  retirada: CONFIG_LOJA.retirada,
  avisos: CONFIG_LOJA.avisos,
};

export function waLink(texto: string) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
}
