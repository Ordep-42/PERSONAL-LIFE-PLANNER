"use client";

import { useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { buildPersonalGoal, type GoalFormValues } from "@/lib/habits";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

const TARGET_HINT = "Como você vai saber que a meta foi cumprida. Ex.: 12 artigos fichados.";

type GoalFormProps = {
  onSaved: (title: string) => void;
  onCancel: () => void;
};

/** Formulário "Nova meta": título, motivo e indicador de sucesso. A meta começa em 0%. */
export function GoalForm({ onSaved, onCancel }: GoalFormProps) {
  const add = useWorkspaceStore((s) => s.add);
  const [values, setValues] = useState<GoalFormValues>({ title: "", why: "", target: "" });
  const [error, setError] = useState<string | undefined>(undefined);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildPersonalGoal(values, newId("pg"));
    if (!result.ok) {
      setError(result.errors.title);
      event.currentTarget.querySelector<HTMLElement>("#meta-titulo")?.focus();
      return;
    }
    add("goals", result.value);
    onSaved(result.value.title);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="meta-titulo" label="Título" error={error}>
        <input
          id="meta-titulo"
          type="text"
          value={values.title}
          onChange={(event) => {
            setValues({ ...values, title: event.target.value });
            if (error) setError(undefined);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy("meta-titulo", error)}
          className={FIELD_CLASSES}
        />
      </FormField>
      <FormField htmlFor="meta-motivo" label="Motivo (opcional)">
        <textarea
          id="meta-motivo"
          rows={3}
          value={values.why}
          onChange={(event) => setValues({ ...values, why: event.target.value })}
          className={`${FIELD_CLASSES} py-2.5 leading-normal`}
        />
      </FormField>
      <FormField
        htmlFor="meta-indicador"
        label="Indicador de sucesso (opcional)"
        hint={TARGET_HINT}
      >
        <input
          id="meta-indicador"
          type="text"
          value={values.target}
          onChange={(event) => setValues({ ...values, target: event.target.value })}
          aria-describedby={describedBy("meta-indicador", undefined, TARGET_HINT)}
          className={FIELD_CLASSES}
        />
      </FormField>
      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Salvar meta</Button>
      </div>
    </form>
  );
}
