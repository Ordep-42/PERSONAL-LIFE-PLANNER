import { cn } from "@/lib/cn";

type StatusNoticeProps = {
  /** Texto do aviso. Vazio = nada aparece. */
  message: string;
  className?: string;
};

/**
 * Aviso curto e literal (ex.: "O envio de arquivos entra na Fase 4.").
 * O elemento existe sempre, com role="status": assim o leitor de tela lê o aviso
 * quando o texto muda, sem tirar o foco de onde a pessoa está.
 */
export function StatusNotice({ message, className }: StatusNoticeProps) {
  return (
    <p
      role="status"
      className={cn(
        message
          ? "bg-surface-2 text-ink-2 rounded-inner px-4 py-2.5 text-[14px] leading-normal"
          : "visually-hidden",
        className,
      )}
    >
      {message}
    </p>
  );
}
