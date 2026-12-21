import { cn } from "@/lib/cn";
import { formatCountdown } from "@/lib/dates";

type TimerProps = {
  /** Segundos que faltam. */
  secondsLeft: number;
  /** Duração total do bloco, em segundos (para calcular o anel). */
  totalSeconds: number;
  /** Diâmetro do anel em pixels. */
  size?: number;
  /** `dark` = sobre fundo preto (tela Foco): trilho #3A3A3A e progresso limão. */
  tone?: "dark" | "light";
  /** Texto pequeno abaixo do número (opcional). */
  caption?: string;
  className?: string;
};

/**
 * Cronômetro: número grande e fino dentro de um anel de progresso (SVG).
 * Este componente só desenha. Quem conta o tempo é o hook `useFocusTimer`.
 */
export function Timer({
  secondsLeft,
  totalSeconds,
  size = 260,
  tone = "dark",
  caption,
  className,
}: TimerProps) {
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const done = totalSeconds > 0 ? 1 - Math.max(0, secondsLeft) / totalSeconds : 0;
  const progress = Math.min(1, Math.max(0, done));
  const text = formatCountdown(secondsLeft);
  const minutesLeft = Math.ceil(Math.max(0, secondsLeft) / 60);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Faltam ${minutesLeft} minutos. ${Math.round(progress * 100)}% do bloco concluído.`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke={tone === "dark" ? "#3A3A3A" : "var(--track)"}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={tone === "dark" ? "#DCF56E" : "var(--accent)"}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        {/* aria-hidden: o tempo muda a cada segundo; o leitor de tela usa o rótulo do anel. */}
        <span
          aria-hidden="true"
          className={cn("big-number leading-none", tone === "dark" ? "text-white" : "text-ink")}
          style={{ fontSize: Math.round(size * 0.27) }}
        >
          {text}
        </span>
        {caption ? (
          <span className={cn("text-[14px]", tone === "dark" ? "text-[#B8B8B8]" : "text-muted")}>
            {caption}
          </span>
        ) : null}
      </div>
    </div>
  );
}
