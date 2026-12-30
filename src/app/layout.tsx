import type { Metadata, Viewport } from "next";
import { Figtree, Unbounded } from "next/font/google";
import { CONFIG } from "@/data/config";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(CONFIG.site),
  title: { default: "Velix 3D | Impressão 3D personalizada em Manaus", template: "%s | Velix 3D" },
  description: "Presentes e peças personalizadas em impressão 3D, com acabamento caprichado: Natal, linha religiosa, chaveiros com nome e brindes. Envio para todo o Brasil.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "Velix 3D", images: ["/img/banners/chaveiros.webp"] },
  icons: { icon: "/logo-velix.jpg" },
};

export const viewport: Viewport = { themeColor: "#121a2e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${figtree.variable} ${unbounded.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
