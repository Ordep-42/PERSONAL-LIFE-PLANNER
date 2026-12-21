"use client";

import { cn } from "@/lib/cn";

type SwitchProps = {
  /** id do texto que dá nome ao interruptor (aria-labelledby). */
  labelledBy: string;
  /** id do texto de ajuda, se houver. */
  describedBy?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/**
 * Interruptor liga/desliga. É um <button role="switch">: Espaço ou Enter trocam o estado.
 * O estado aparece também em texto ("Ligada" / "Desligada"), não só na cor.
 */
export function Switch({ labelledBy, describedBy, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className="text-ink inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full text-[15px]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "border-border relative inline-block h-[26px] w-[46px] rounded-full border",
          checked ? "bg-accent border-transparent" : "bg-surface-2",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-[18px] rounded-full",
            checked ? "bg-on-accent left-[23px]" : "bg-muted left-[3px]",
          )}
        />
      </span>
      <span aria-hidden="true">{checked ? "Ligada" : "Desligada"}</span>
    </button>
  );
}
