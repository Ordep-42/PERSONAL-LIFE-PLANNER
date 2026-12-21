"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type PageTab = { href: string; label: string };

type PageTabsProps = {
  /** Nome do grupo para leitores de tela. Ex.: "Partes de Tarefas". */
  label: string;
  tabs: readonly PageTab[];
  className?: string;
};

/**
 * Abas que são endereços diferentes (ex.: Tarefas | Caixa de entrada).
 * Parecem o controle segmentado, mas cada aba é um link de verdade:
 * dá para abrir em outra aba do navegador e o botão "voltar" funciona.
 *
 * Atenção: lê o endereço da página (usePathname). Em rota dinâmica, ponha dentro de <Suspense>.
 */
export function PageTabs({ label, tabs, className }: PageTabsProps) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={label}
      className={cn(
        "bg-seg inline-flex max-w-full flex-wrap gap-1 self-start rounded-full p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full px-4 text-[15px] no-underline",
              active ? "bg-surface text-ink shadow-seg font-semibold" : "text-ink-2",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
