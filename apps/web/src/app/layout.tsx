import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Caveat, Geist, Geist_Mono } from "next/font/google";
import { StoreHydration } from "@/components/layout/StoreHydration";
import { DEFAULT_MODE, DEFAULT_PALETTE, DISPLAY_STORAGE_KEY } from "@/lib/display-modes";
import "./globals.css";

/*
 * Fontes (CLAUDE.md, seção 4). O next/font baixa os arquivos uma vez, na hora do build,
 * e serve a partir do próprio app. O navegador não faz pedidos ao Google.
 * Cada fonte vira uma variável CSS (ex.: --font-geist-sans) usada no tokens.css.
 */
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: {
    default: "Personal Life Planner",
    template: "%s · Planner",
  },
  description: "Plataforma integrada de organização pessoal, produtividade e aprendizagem",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

/*
 * Este pequeno script roda antes de a página aparecer. Ele lê do localStorage o modo de tela
 * e a paleta que a pessoa escolheu e já coloca no <html>. Sem ele, a tela piscaria no modo
 * Calmo por um instante antes de trocar (ruim para quem tem sensibilidade sensorial).
 */
const displayBootScript = `(function(){try{var d=document.documentElement;var m="${DEFAULT_MODE}",p="${DEFAULT_PALETTE}";var raw=localStorage.getItem("${DISPLAY_STORAGE_KEY}");if(raw){var s=JSON.parse(raw).state||{};if(s.mode)m=s.mode;if(s.palette)p=s.palette;}d.dataset.mode=m;d.dataset.palette=p;d.dataset.motion=(m==="foco"||m==="sobrecarga"||m==="baixo")?"none":"on";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-mode={DEFAULT_MODE}
      data-palette={DEFAULT_PALETTE}
      data-motion="on"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${atkinson.variable} ${caveat.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayBootScript }} />
      </head>
      <body className="min-h-full">
        <StoreHydration />
        {children}
      </body>
    </html>
  );
}
