import type { MetadataRoute } from "next";

/**
 * Manifesto do app (PWA). É o que permite "instalar" o Planner no celular ou no computador,
 * como o app do grupo (V3) fazia com o `manifest.webmanifest`.
 * O Next.js serve este arquivo em /manifest.webmanifest e já coloca o <link> na página.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Personal Life Planner",
    short_name: "Planner",
    description: "Plataforma integrada de organização pessoal, produtividade e aprendizagem",
    lang: "pt-BR",
    start_url: "/hoje",
    display: "standalone",
    background_color: "#ededed",
    theme_color: "#141414",
    icons: [{ src: "/icone.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
