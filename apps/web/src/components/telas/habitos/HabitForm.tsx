"use client";

import { useState, type FormEvent } from "react";
import {
  HABIT_FREQUENCY_LABEL,
  habitFrequencySchema,
  type HabitFrequency,
} from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { buildUserHabit } from "@/lib/habits";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

type HabitFormProps = {
  onSaved: (name: string) => void;
  onCancel: () => void;
};

/** Formulário "Novo hábito": nome e frequência. O hábito começa com a semana desmarcada. */
export function HabitForm({ onSaved, onCancel }: HabitFormProps) {
  const add = useWorkspaceStore((s) => s.add);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<HabitFrequency>("diario");
  const [error, setError] = useState<string | undefined>(undefined);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildUserHabit(name, frequency, newId("uh"));
    if (!result.ok) {
      setError(result.errors.name);
      event.currentTarget.querySelector<HTMLElement>("#habito-nome")?.focus();
      return;
    }
    add("habits", result.value);
    onSaved(result.value.name);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="habito-nome" label="Nome do hábito" error={error}>
        <input
          id="habito-nome"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError(undefined);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy("habito-nome", error)}
          className={FIELD_CLASSES}
        />
      </FormField>
      <FormField htmlFor="habito-frequencia" label="Frequência">
        <select
          id="habito-frequencia"
          value={frequency}
          onChange={(event) => setFrequency(habitFrequencySchema.parse(event.target.value))}
          className={FIELD_CLASSES}
        >
          {habitFrequencySchema.options.map((option) => (
            <option key={option} value={option}>
              {HABIT_FREQUENCY_LABEL[option]}
            </option>
          ))}
        </select>
      </FormField>
      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Salvar hábito</Button>
      </div>
    </form>
  );
}
