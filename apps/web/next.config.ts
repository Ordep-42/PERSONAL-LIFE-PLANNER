import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Padrões do Next.js 16.5: o Next monta antes tudo que é fixo na página.
  cacheComponents: true,
  partialPrefetching: true,
  // O pacote @planner/shared é TypeScript puro; o Next compila junto com o app.
  transpilePackages: ["@planner/shared"],
  // O selo do Next (só em desenvolvimento) fica à direita para não cobrir o menu.
  devIndicators: { position: "bottom-right" },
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
