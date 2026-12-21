import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type PageShellProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Área de conteúdo de uma tela. Padding de 40px 48px no computador (DESIGN.md, seção 1)
 * e menor no celular. O `id="conteudo"` é o destino do link "Pular para o conteúdo".
 */
export function PageShell({ children, className }: PageShellProps) {
  return (
    <main
      id="conteudo"
      tabIndex={-1}
      className={cn(
        "flex min-w-0 flex-col gap-6 px-4 py-6 outline-none md:gap-7 md:px-12 md:py-10",
        className,
      )}
    >
      {children}
    </main>
  );
}
