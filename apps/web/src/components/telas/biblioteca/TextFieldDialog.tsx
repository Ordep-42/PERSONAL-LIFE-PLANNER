"use client";

import { useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";

type TextFieldDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  /** Rótulo do único campo. Ex.: "Nome da pasta". */
  fieldLabel: string;
  /** Id do campo (precisa ser único na tela). */
  fieldId: string;
  submitLabel: string;
  /**
   * Confere e grava o texto. Devolve a mensagem de erro, ou `null` se deu certo
   * (aí a janela fecha).
   */
  onSubmit: (value: string) => string | null;
};

/** Janela com um campo de texto só (ex.: "Nova pasta", "Adicionar etiqueta"). */
export function TextFieldDialog({
  open,
  onOpenChange,
  title,
  description,
  fieldLabel,
  fieldId,
  submitLabel,
  onSubmit,
}: TextFieldDialogProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);

  function close(next: boolean) {
    if (!next) {
      setValue("");
      setError(undefined);
    }
    onOpenChange(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = onSubmit(value);
    if (problem) {
      setError(problem);
      return;
    }
    close(false);
  }

  return (
    <Modal open={open} onOpenChange={close} title={title} description={description}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField htmlFor={fieldId} label={fieldLabel} error={error}>
          <input
            id={fieldId}
            type="text"
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(fieldId, error)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}
