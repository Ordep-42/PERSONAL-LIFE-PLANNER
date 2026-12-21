import { Suspense } from "react";
import { GlassSidebar } from "@/components/layout/GlassSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { SkipLink } from "@/components/layout/SkipLink";

/**
 * Layout das telas que têm o menu.
 * - No computador: menu lateral de vidro à esquerda; o conteúdo começa a 112px da borda.
 * - No celular: barra fixa embaixo; o conteúdo ganha espaço no fim para não ficar escondido.
 *
 * O <Suspense> é pedido pelo Next.js 16: o menu lê o endereço da página (usePathname),
 * e isso só é conhecido no navegador em rotas como /biblioteca/[id].
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-dvh">
      <SkipLink />
      <Suspense fallback={null}>
        <GlassSidebar />
        <MobileNav />
      </Suspense>
      <div className="pb-24 md:pb-0 md:pl-28">{children}</div>
    </div>
  );
}
