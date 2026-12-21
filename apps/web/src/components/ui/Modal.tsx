"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rótulo pequeno acima do título. Ex.: "Novo registro". */
  eyebrow?: string;
  title: string;
  /** Frase curta que explica a janela (lida pelo leitor de tela ao abrir). */
  description?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Janela por cima da tela (ex.: "Nova tarefa").
 * Usa o Dialog do Radix: o foco fica preso dentro da janela, Esc fecha,
 * e ao fechar o foco volta para o botão que abriu.
 */
export function Modal({
  open,
  onOpenChange,
  eyebrow,
  title,
  description,
  children,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
        <Dialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            "border-card-border bg-surface text-ink shadow-card rounded-card fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto border p-6",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {eyebrow ? <div className="label-mono">{eyebrow}</div> : null}
              <Dialog.Title className="mt-1 text-[22px] leading-tight font-semibold">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="text-muted mt-1.5 text-[15px] leading-normal">
                  {description}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="visually-hidden">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Fechar"
                className="text-ink-2 hover:bg-surface-2 -mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
