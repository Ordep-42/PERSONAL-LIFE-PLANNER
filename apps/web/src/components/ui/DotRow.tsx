import { cn } from "@/lib/cn";

export type DotState = "done" | "empty" | "today" | "today-done";

type DotRowProps = {
  /** Estado de cada bolinha, na ordem. */
  dots: readonly DotState[];
  /** Frase que descreve a linha para leitores de tela. Ex.: "4 de 7 dias feitos". */
  ariaLabel: string;
  /** Tamanho da bolinha em pixels. */
  size?: number;
  /** Espaço entre as bolinhas em pixels. */
  gap?: number;
  className?: string;
};

/**
 * Linha de bolinhas (semana de hábitos, conteúdos de uma disciplina).
 * feito = cheia; não feito = vazada; hoje = borda de 2px (difere também na claridade).
 */
export function DotRow({ dots, ariaLabel, size = 14, gap = 8, className }: DotRowProps) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={cn("flex items-center", className)}
      style={{ gap }}
    >
      {dots.map((state, index) => (
        <span
          key={index}
          className={cn(
            "box-border shrink-0 rounded-full",
            state === "done" && "bg-accent",
            state === "empty" && "border-hollow border-[1.5px] bg-transparent",
            state === "today" && "border-ink border-2 bg-transparent",
            state === "today-done" && "border-ink bg-accent border-2",
          )}
          style={{ width: size, height: size }}
        />
      ))}
    </div>
  );
}
