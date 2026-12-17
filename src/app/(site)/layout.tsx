import Header from "@/components/Header";
import { PedidoProvider } from "@/components/Pedido";
import Rodape, { WhatsFlutuante } from "@/components/Rodape";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <PedidoProvider>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Rodape />
      <WhatsFlutuante />
    </PedidoProvider>
  );
}
