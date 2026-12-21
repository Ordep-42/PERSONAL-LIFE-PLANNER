"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { MOBILE_BAR_IDS, NAV_ITEMS, NAV_ROWS, activeNavId } from "./nav";
import { NavIcon } from "./NavIcon";

const BAR_LABEL: Record<string, string> = {
  hoje: "Hoje",
  calendario: "Calendário",
  projetos: "Projetos",
  estudo: "Estudo",
  foco: "Foco",
};

/**
 * Navegação no celular (telas com menos de 768px): barra fixa embaixo com 5 itens
 * e o botão "Mais", que abre o menu completo por cima (DESIGN.md, seção 3).
 */
export function MobileNav() {
  const pathname = usePathname();
  const activeId = activeNavId(pathname);
  const [moreOpen, setMoreOpen] = useState(false);
  const barItems = MOBILE_BAR_IDS.map((id) => NAV_ITEMS.find((item) => item.id === id)).filter(
    (item) => item !== undefined,
  );
  const activeIsInBar = barItems.some((item) => item.id === activeId);

  return (
    <nav
      aria-label="Menu principal"
      className="glass fixed right-2 bottom-2 left-2 z-40 flex items-stretch justify-between rounded-[24px] px-1.5 py-1.5 md:hidden"
      // Vidro mais fechado que o do menu lateral: aqui o conteúdo da tela sempre passa por baixo,
      // e os rótulos precisam continuar legíveis mesmo sobre um cartão escuro.
      style={{ background: "var(--glass-tip)" }}
    >
      {barItems.map((item) => {
        const active = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="text-ink flex min-h-[52px] min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl no-underline"
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-[10px]",
                active ? "bg-accent text-on-accent" : "bg-transparent",
              )}
            >
              <NavIcon d={item.icon} />
            </span>
            <span className={cn("text-[11px] leading-none", active && "font-semibold")}>
              {BAR_LABEL[item.id] ?? item.label}
            </span>
          </Link>
        );
      })}

      <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <Dialog.Trigger asChild>
          <button
            type="button"
            className="text-ink flex min-h-[52px] min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl bg-transparent"
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-[10px]",
                !activeIsInBar && activeId ? "bg-accent text-on-accent" : "bg-transparent",
              )}
            >
              <NavIcon d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} />
            </span>
            <span className="text-[11px] leading-none">Mais</span>
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 md:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            className="bg-surface text-ink fixed right-2 bottom-2 left-2 z-50 max-h-[85dvh] overflow-y-auto rounded-[24px] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.2)] md:hidden"
          >
            <div className="mb-2 flex items-center justify-between">
              <Dialog.Title className="text-[20px] font-semibold">Menu completo</Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Fechar menu"
                  className="text-ink flex size-11 items-center justify-center rounded-full bg-transparent"
                >
                  <NavIcon d="M6 6l12 12M18 6L6 18" />
                </button>
              </Dialog.Close>
            </div>
            {/* No celular não há o campo de busca do menu lateral: este link leva à tela Buscar. */}
            <Link
              href="/buscar"
              onClick={() => setMoreOpen(false)}
              className="border-border text-ink flex min-h-11 items-center gap-3 rounded-2xl border px-3 no-underline"
            >
              <span className="flex size-8 shrink-0 items-center justify-center">
                <NavIcon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
              </span>
              <span className="flex-1 text-base">Buscar em tudo</span>
            </Link>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {NAV_ROWS.map((row) => {
                if (row.kind === "head") {
                  return (
                    <li key={row.id} className="label-mono px-3 pt-3 pb-1 font-semibold">
                      {row.label}
                    </li>
                  );
                }
                const active = row.id === activeId;
                return (
                  <li key={row.id}>
                    <Link
                      href={row.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className="text-ink flex min-h-11 items-center gap-3 rounded-2xl px-3 no-underline"
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-[10px]",
                          active ? "bg-accent text-on-accent" : "bg-transparent",
                        )}
                      >
                        <NavIcon d={row.icon} />
                      </span>
                      <span className={cn("flex-1 text-base", active && "font-semibold")}>
                        {row.label}
                      </span>
                      {row.badge ? (
                        <span
                          data-decor
                          className="bg-hi text-on-hi rounded-full px-[9px] py-0.5 text-[13px] font-semibold"
                        >
                          {row.badge}
                          <span className="visually-hidden"> pendentes</span>
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </nav>
  );
}
