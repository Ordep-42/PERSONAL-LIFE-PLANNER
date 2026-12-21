import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Relatórios dos testes de tela (Playwright):
    "playwright-report/**",
    "test-results/**",
    // Arquivos prontos de terceiros (leitor de PDF), copiados por scripts/copiar-worker-pdf.mjs:
    "public/pdfjs/**",
  ]),
]);

export default eslintConfig;
