import type { MetadataRoute } from "next";
import { PRODUTOS } from "@/data/catalogo";
import { CONFIG } from "@/data/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${CONFIG.site}/`, priority: 1 },
    { url: `${CONFIG.site}/sob-medida/`, priority: 0.8 },
    ...PRODUTOS.map((p) => ({ url: `${CONFIG.site}/produto/${p.slug}/`, priority: 0.7 })),
  ];
}
