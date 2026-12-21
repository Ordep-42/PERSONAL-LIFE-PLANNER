import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Chip } from "./Chip";

export type StatRow = { label: string; value: string };

type StatBlockProps = {
  /** O número grande. Ex.: "340". */
  value: string;
  /** Rótulo mono acima do número (opcional). */
  label?: string;
  /** Chip de variação. Ex.: "↑ 20%". Aparece na cor de destaque. */
  delta?: string;
  /** Texto ao lado do chip. Ex.: "vs. semana passada". */
  deltaNote?: string;
  /** Frase explicando o número. */
  description?: ReactNode;
  /** Linhas "nome · valor" separadas por divisória. */
  rows?: readonly StatRow[];
  /** Tamanho do número: `lg` = 76px, `md` = 48px. */
  size?: "lg" | "md";
  className?: string;
};

/** Bloco de estatística: número grande e fino + chip de variação + linhas de detalhe. */
export function StatBlock({
  value,
  label,
  delta,
  deltaNote,
  description,
  rows,
  size = "lg",
  className,
}: StatBlockProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2.5", className)}>
      {label ? <div className="label-mono">{label}</div> : null}
      <div
        className={cn(
          "big-number",
          size === "lg" ? "text-[76px] tracking-[-0.05em]" : "text-[48px]",
        )}
      >
        {value}
      </div>
      {delta || deltaNote ? (
        <div className="text-muted flex flex-wrap items-center gap-2 text-[13px]">
          {delta ? (
            <Chip variant="accent" mono className="text-[12px]">
              {delta}
            </Chip>
          ) : null}
          {deltaNote}
        </div>
      ) : null}
      {description ? (
        <div className="text-ink-2 text-[14px] leading-[1.45]">{description}</div>
      ) : null}
      {rows && rows.length > 0 ? (
        <dl className="mt-1 flex flex-col">
          {rows.map((row) => (
            <div
              key={row.label}
              className="border-line text-ink-2 flex justify-between gap-3 border-t py-2 text-[13px]"
            >
              <dt>{row.label}</dt>
              <dd className="m-0 font-mono">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
