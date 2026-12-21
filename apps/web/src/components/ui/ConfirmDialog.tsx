"use client";

import { AlertDialog } from "radix-ui";
import { buttonClasses } from "./Button";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** O que vai acontecer, em uma frase literal. Ex.: "A tarefa será apagada." */
  description: string;
  /** Texto do botão que confirma. Ex.: "Apagar". */
  confirmLabel: string;
  onConfirm: () => void;
};

/**
 * Pergunta de confirmação antes de uma ação que não dá para desfazer (ex.: apagar).
 * O foco começa em "Cancelar", para ninguém apagar sem querer apertando Enter.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
        <AlertDialog.Content className="border-card-border bg-surface text-ink shadow-card rounded-card fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 border p-6">
          <AlertDialog.Title className="text-[20px] leading-tight font-semibold">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="text-ink-2 text-[15px] leading-normal">
            {description}
          </AlertDialog.Description>
          <div className="mt-2 flex flex-wrap justify-end gap-2.5">
            <AlertDialog.Cancel className={buttonClasses("secondary")}>Cancelar</AlertDialog.Cancel>
            <AlertDialog.Action className={buttonClasses("primary")} onClick={onConfirm}>
              {confirmLabel}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
