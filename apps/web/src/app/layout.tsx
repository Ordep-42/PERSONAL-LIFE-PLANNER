import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Caveat, Geist, Geist_Mono, Inter } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { StoreHydration } from "@/components/layout/StoreHydration";
import {
  DEFAULT_DENSITY,
  DEFAULT_FONT,
  DEFAULT_MODE,
  DEFAULT_PALETTE,
  DEFAULT_SCHEME,
  DISPLAY_STORAGE_KEY,
} from "@/lib/display-modes";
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
// Inter é a fonte do app do grupo. Só é usada se a pessoa escolher em Configurações → Aparência.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });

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
 * Este pequeno script roda antes de a página aparecer. Ele lê do localStorage a aparência que
 * a pessoa escolheu (modo, paleta, tema, densidade, fonte, tamanho) e já coloca no <html>.
 * Sem ele, a tela piscaria no modo Calmo por um instante antes de trocar (ruim para quem tem
 * sensibilidade sensorial). Faz o mesmo que lib/display-apply.ts, em JavaScript simples.
 */
const displayBootScript = `(function(){try{var d=document.documentElement,s={};var raw=localStorage.getItem("${DISPLAY_STORAGE_KEY}");if(raw)s=JSON.parse(raw).state||{};var m=s.mode||"${DEFAULT_MODE}",p=s.palette||"${DEFAULT_PALETTE}",c=s.scheme||"${DEFAULT_SCHEME}";d.dataset.mode=m;d.dataset.palette=p;d.dataset.motion=(m==="foco"||m==="sobrecarga"||m==="baixo")?"none":"on";d.dataset.scheme=c==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"escuro":"claro"):c;d.dataset.density=s.density||"${DEFAULT_DENSITY}";d.dataset.font=s.font||"${DEFAULT_FONT}";d.style.setProperty("--ui-zoom",String((s.textScale||100)/100));var h=/^#[0-9a-fA-F]{6}$/;if(p==="personalizada"&&h.test(s.customPrimary)&&h.test(s.customPale)){var l=function(x){var f=function(i){var v=parseInt(x.substr(i,2),16)/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(1)+0.7152*f(3)+0.0722*f(5)};var L=l(s.customPrimary);d.style.setProperty("--g-primary",s.customPrimary);d.style.setProperty("--g-pale",s.customPale);d.style.setProperty("--g-on-primary",(1.05/(L+0.05))>=((L+0.05)/(l("#141b17")+0.05))?"#ffffff":"#141b17")}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-mode={DEFAULT_MODE}
      data-palette={DEFAULT_PALETTE}
      data-motion="on"
      data-scheme={DEFAULT_SCHEME}
      data-density={DEFAULT_DENSITY}
      data-font={DEFAULT_FONT}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${atkinson.variable} ${caveat.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayBootScript }} />
      </head>
      <body className="min-h-full">
        <StoreHydration />
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
