"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { buildReminder, type ReminderFormField, type ReminderFormValues } from "@/lib/reminders";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

type ReminderFormProps = {
  /** Data que já vem preenchida (hoje), AAAA-MM-DD. */
  initialDate: string;
  onSaved: (title: string) => void;
  onCancel: () => void;
};

type Errors = Partial<Record<ReminderFormField, string>>;

/** Formulário "Novo lembrete": título, data e horário. Validado pelo schema Zod. */
export function ReminderForm({ initialDate, onSaved, onCancel }: ReminderFormProps) {
  const add = useWorkspaceStore((s) => s.add);
  const [values, setValues] = useState<ReminderFormValues>({
    title: "",
    date: initialDate,
    time: "09:00",
  });
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function update(field: ReminderFormField, value: string) {
    setValues({ ...values, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildReminder(values, newId("rm"));
    if (!result.ok) {
      setErrors(result.errors);
      const first = (["title", "date", "time"] as const).find((field) => result.errors[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#lembrete-${first}`)?.focus();
      return;
    }
    add("reminders", result.reminder);
    onSaved(result.reminder.title);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="lembrete-title" label="Título" error={errors.title}>
        <input
          id="lembrete-title"
          type="text"
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={describedBy("lembrete-title", errors.title)}
          className={FIELD_CLASSES}
        />
      </FormField>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3.5">
        <FormField htmlFor="lembrete-date" label="Data" error={errors.date}>
          <input
            id="lembrete-date"
            type="date"
            value={values.date}
            onChange={(event) => update("date", event.target.value)}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={describedBy("lembrete-date", errors.date)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField htmlFor="lembrete-time" label="Horário" error={errors.time}>
          <input
            id="lembrete-time"
            type="time"
            value={values.time}
            onChange={(event) => update("time", event.target.value)}
            aria-invalid={errors.time ? true : undefined}
            aria-describedby={describedBy("lembrete-time", errors.time)}
            className={FIELD_CLASSES}
          />
        </FormField>
      </div>
      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Salvar lembrete</Button>
      </div>
    </form>
  );
}
