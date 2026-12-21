"use client";

import { useState, type FormEvent } from "react";
import type { UserAssessment } from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { formatDecimal, parseDecimal } from "@/lib/academic";

type GradeModalProps = {
  assessment: UserAssessment;
  onClose: () => void;
  /** `null` = deixar a nota como pendente. */
  onSave: (grade: number | null) => void;
};

/** Mensagem usada quando a nota digitada não vale. */
export const GRADE_ERROR = "A nota precisa ser um número de 0 a 10. Exemplo: 8,5.";

/** Lê o campo de nota. Vazio = pendente (`null`). Inválido = "erro". */
export function readGrade(text: string): number | null | "erro" {
  if (text.trim() === "") return null;
  const value = parseDecimal(text);
  return value === null || value > 10 ? "erro" : value;
}

/** Janela para lançar ou alterar a nota de uma avaliação. */
export function GradeModal({ assessment, onClose, onSave }: GradeModalProps) {
  const [text, setText] = useState(
    assessment.grade === null ? "" : formatDecimal(assessment.grade),
  );
  const [error, setError] = useState<string | undefined>(undefined);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const grade = readGrade(text);
    if (grade === "erro") {
      setError(GRADE_ERROR);
      return;
    }
    onSave(grade);
  }

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      eyebrow="Avaliação"
      title={assessment.grade === null ? "Lançar nota" : "Alterar nota"}
      description={assessment.title}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormField
          htmlFor="nota-valor"
          label="Nota"
          hint="De 0 a 10. Deixe vazio para a nota ficar como pendente."
          error={error}
        >
          <input
            id="nota-valor"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (error) setError(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(
              "nota-valor",
              error,
              "De 0 a 10. Deixe vazio para a nota ficar como pendente.",
            )}
            className={FIELD_CLASSES}
          />
        </FormField>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">Salvar nota</Button>
        </div>
      </form>
    </Modal>
  );
}
