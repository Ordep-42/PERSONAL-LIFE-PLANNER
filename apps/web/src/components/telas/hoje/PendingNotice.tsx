"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Texto padrão para botões que ainda não têm função na Fase 1 (protótipo funcional). */
export const PENDING_TEXT = "Este botão ainda não faz nada. A função entra em uma próxima fase.";

/**
 * Guarda o aviso mostrado quando a pessoa clica em um botão que ainda não funciona.
 * Assim o clique nunca fica "mudo": o app diz, com palavras literais, o que aconteceu.
 */
export function usePendingNotice() {
  const [message, setMessage] = useState<string | null>(null);
  return {
    message,
    /** Mostra o aviso. Sem texto, usa o aviso padrão. */
    announce: (text: string = PENDING_TEXT) => setMessage(text),
  };
}

type PendingNoticeProps = {
  message: string | null;
  className?: string;
};

/**
 * A área do aviso. O `role="status"` faz o leitor de tela ler o texto quando ele aparece.
 * A área existe sempre (mesmo vazia), porque o leitor só avisa mudanças em áreas que já estavam na página.
 */
export function PendingNotice({ message, className }: PendingNoticeProps) {
  return (
    <div
      role="status"
      className={cn(message ? "text-muted text-[14px]" : "visually-hidden", className)}
    >
      {message}
    </div>
  );
}
