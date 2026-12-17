import { CONFIG } from "@/data/config";

// Ícones das redes da Velix (só aparecem as que estiverem preenchidas no painel).
const REDES = [
  {
    nome: "Instagram",
    url: CONFIG.instagram,
    icone: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    nome: "TikTok",
    url: CONFIG.tiktok,
    icone: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6c0-1.72 1.66-3.01 3.37-2.48V9.66C7.18 9.2 4.16 11.88 4.16 15.3c0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
      </svg>
    ),
  },
  {
    nome: "Facebook",
    url: CONFIG.facebook,
    icone: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14A26 26 0 0 0 14.64 2C11.93 2 10 3.66 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
      </svg>
    ),
  },
].filter((r) => r.url);

export default function Redes({ className = "", item = "rounded-full p-2" }: { className?: string; item?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      {REDES.map((r) => (
        <a key={r.nome} href={r.url} target="_blank" rel="noreferrer" aria-label={`${r.nome} da Velix 3D`} className={item}>
          {r.icone}
        </a>
      ))}
    </div>
  );
}

export const REDES_LISTA = REDES.map(({ nome, url }) => ({ nome, url }));
