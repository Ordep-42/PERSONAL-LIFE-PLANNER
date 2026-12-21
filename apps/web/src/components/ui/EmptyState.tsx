import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  /** Frase literal. Ex.: "Nenhuma tarefa pendente." */
  text: string;
  /** Botão opcional para criar o primeiro registro. */
  action?: ReactNode;
  className?: string;
};

/** Aviso de lista vazia: uma frase curta e, se fizer sentido, um botão. */
export function EmptyState({ text, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-border text-muted rounded-inner flex flex-col items-start gap-3 border border-dashed px-4 py-5 text-[15px]",
        className,
      )}
    >
      <p>{text}</p>
      {action}
    </div>
  );
}
