import { cn } from "@/lib/cn";

type ProgressBarProps = {
  /** Valor de 0 a 100. */
  value: number;
  /** Texto para leitores de tela. Ex.: "Progresso do pomodoro". */
  label: string;
  /** Altura em pixels (6 a 12). */
  height?: 6 | 8 | 10 | 12;
  /** `ink` = preto (padrão). `hi` = cor de destaque (o que é "agora"). */
  tone?: "ink" | "hi";
  className?: string;
};

const heights = { 6: "h-1.5", 8: "h-2", 10: "h-2.5", 12: "h-3" } as const;

/** Barra de progresso: trilho cinza e preenchimento preto. */
export function ProgressBar({
  value,
  label,
  height = 10,
  tone = "ink",
  className,
}: ProgressBarProps) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safe)}
      className={cn("bg-track w-full overflow-hidden rounded-full", heights[height], className)}
    >
      <div
        className={cn("h-full rounded-full", tone === "hi" ? "bg-hi" : "bg-accent")}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}
