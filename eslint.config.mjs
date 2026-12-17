import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Links com "#" (ex.: "/#natal") usam navegação nativa de propósito: o catálogo reage ao evento hashchange.
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  // Cena 3D muta objetos do three.js (materiais, animações) de propósito, fora do ciclo do React.
  { files: ["src/components/three/**"], rules: { "react-hooks/immutability": "off" } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
