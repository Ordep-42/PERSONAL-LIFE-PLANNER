import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ChipVariant = "neutral" | "accent" | "dark" | "outline";

const variants: Record<ChipVariant, string> = {
  neutral: "bg-chip text-ink-2",
  // "accent" = destaque (limão no modo Calmo). Só para o que é "agora".
  accent: "bg-hi text-on-hi",
  // "dark" = preto com texto branco, como no chip "AGORA 10:41".
  dark: "bg-accent text-on-accent",
  outline: "bg-transparent text-ink-2 border border-border",
};

type ChipProps = ComponentProps<"span"> & {
  variant?: ChipVariant;
  /** Usa Geist Mono (para horários, números e contadores). */
  mono?: boolean;
};

/** Etiqueta pequena em formato de pílula. */
export function Chip({ variant = "neutral", mono = false, className, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full whitespace-nowrap",
        mono ? "px-2 py-[3px] font-mono text-[11px]" : "px-2.5 py-1 text-[13px]",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
