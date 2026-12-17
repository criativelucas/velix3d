"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// three.js só carrega no navegador e em pacote separado, depois do texto da página
const Scene = dynamic(() => import("./three/Scene"), { ssr: false, loading: () => null });

export default function Hero3D() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      <Scene active={visible} />
    </div>
  );
}
