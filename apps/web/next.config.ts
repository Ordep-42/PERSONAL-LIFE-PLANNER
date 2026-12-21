import path from "node:path";
import type { NextConfig } from "next";

/*
 * Build para o Docker: com NEXT_OUTPUT=standalone o Next gera uma pasta com tudo o que o app
 * precisa para rodar sozinho (.next/standalone). O Dockerfile da raiz liga esta variável.
 * Sem ela (pnpm dev, pnpm build, pnpm start) nada muda.
 */
const standalone = process.env.NEXT_OUTPUT === "standalone";

const nextConfig: NextConfig = {
  ...(standalone
    ? { output: "standalone" as const, outputFileTracingRoot: path.join(__dirname, "../..") }
    : {}),
  // Padrões do Next.js 16.5: o Next monta antes tudo que é fixo na página.
  cacheComponents: true,
  partialPrefetching: true,
  // O pacote @planner/shared é TypeScript puro; o Next compila junto com o app.
  transpilePackages: ["@planner/shared"],
  // O selo redondo do Next (só em desenvolvimento) fica desligado: ele cobria o avatar do menu
  // no computador e o botão "Mais" no celular. Os erros continuam aparecendo na tela normalmente.
  devIndicators: false,
  // A página inicial "/" só leva para a tela Hoje.
  async redirects() {
    return [{ source: "/", destination: "/hoje", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
