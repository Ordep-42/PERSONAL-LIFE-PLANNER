"use client";

import { Tooltip as RadixTooltip } from "radix-ui";
import type { ReactElement, ReactNode } from "react";

type TooltipProps = {
  /** Texto do balão. */
  content: ReactNode;
  /** Selo opcional ao lado do texto (ex.: número de pendências). */
  badge?: ReactNode;
  /** De que lado o balão aparece. */
  side?: "top" | "right" | "bottom" | "left";
  /** O elemento que recebe o balão. Precisa ser um botão ou link. */
  children: ReactElement;
};

/**
 * Balão de vidro claro (DESIGN.md, seção 2). Usa o Radix, que já cuida do teclado:
 * o balão aparece no foco e some com Esc.
 */
export function Tooltip({ content, badge, side = "top", children }: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={200}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            sideOffset={8}
            className="text-ink z-50 flex items-center gap-2 rounded-xl px-3 py-2 text-[15px] font-semibold whitespace-nowrap"
            style={{
              background: "var(--glass-tip)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: "1px solid var(--glass-border-strong)",
              boxShadow: "0 6px 18px rgba(0,0,0,0.16)",
            }}
          >
            {content}
            {badge ? (
              <span className="bg-danger rounded-full px-[7px] py-px text-[12px] text-white">
                {badge}
              </span>
            ) : null}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
