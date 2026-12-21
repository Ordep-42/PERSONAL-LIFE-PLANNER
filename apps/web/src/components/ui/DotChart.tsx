import { cn } from "@/lib/cn";

type DotChartProps = {
  /** Quantos pontos "feito" (pretos) em cada coluna. */
  done: readonly number[];
  /** Quantos pontos "planejado" (vazados) em cada coluna. */
  planned?: readonly number[];
  /** Frase que descreve o gráfico para quem usa leitor de tela. */
  ariaLabel: string;
  /** Mostra o rótulo da coluna a cada N colunas (padrão: 3 → 00, 03, 06...). */
  labelEvery?: number;
  /** Texto do rótulo de cada coluna. Padrão: o número da coluna com 2 dígitos. */
  formatLabel?: (index: number) => string;
  /** Altura da área dos pontos, em pixels. */
  height?: number;
  className?: string;
};

/**
 * Gráfico de pontos por coluna (DESIGN.md, seção 2):
 * ponto preto = feito; ponto vazado = planejado; coluna vazia = um ponto cinza claro.
 */
export function DotChart({
  done,
  planned,
  ariaLabel,
  labelEvery = 3,
  formatLabel = (index) => String(index).padStart(2, "0"),
  height = 110,
  className,
}: DotChartProps) {
  return (
    <div role="img" aria-label={ariaLabel} className={cn("flex items-end gap-1 pt-1.5", className)}>
      {done.map((doneCount, column) => {
        const plannedCount = planned?.[column] ?? 0;
        const empty = doneCount === 0 && plannedCount === 0;
        return (
          <div key={column} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex flex-col-reverse items-center gap-[3px]" style={{ height }}>
              {Array.from({ length: doneCount }, (_, i) => (
                <span key={`d${i}`} className="bg-accent size-2 rounded-full" />
              ))}
              {Array.from({ length: plannedCount }, (_, i) => (
                <span
                  key={`p${i}`}
                  className="border-hollow size-2 rounded-full border-[1.5px] bg-transparent"
                />
              ))}
              {empty ? <span className="bg-dot-empty size-2 rounded-full" /> : null}
            </div>
            <span className="text-muted h-3.5 font-mono text-[11px]">
              {column % labelEvery === 0 ? formatLabel(column) : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}
