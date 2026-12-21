import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

type ChannelToggleProps = {
  label: string;
  on: boolean;
  onToggle: () => void;
};

/**
 * Chip que liga e desliga um canal de aviso. `aria-pressed` diz ao leitor de tela se está ligado.
 * Ligado = preto com o sinal ✓ (a diferença não depende só da cor).
 */
export function ChannelToggle({ label, on, onToggle }: ChannelToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[14px]",
        on ? "bg-accent text-on-accent border-transparent" : "bg-surface text-ink border-border",
      )}
    >
      {on ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : null}
      {label}
    </button>
  );
}
