"use client";

import { useRef, useState, type FormEvent } from "react";
import { userEventSchema, type UserEvent } from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { timeToMinutes } from "@/lib/calendar";
import { newId } from "@/lib/store/workspace";

type FieldName = "title" | "description" | "date" | "start" | "end" | "location" | "kind";
type FormValues = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;

type NewEventDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Data que já vem preenchida (AAAA-MM-DD). */
  defaultDate: string;
  onSave: (event: UserEvent) => void;
};

/** Janela "Novo evento". O formulário é um componente separado para começar limpo a cada abertura. */
export function NewEventDialog({ open, onOpenChange, defaultDate, onSave }: NewEventDialogProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Calendário"
      title="Novo evento"
      description="O evento fica salvo neste navegador e aparece nas visões Semana, Mês e Agenda."
    >
      <NewEventForm
        defaultDate={defaultDate}
        onCancel={() => onOpenChange(false)}
        onSave={(event) => {
          onSave(event);
          onOpenChange(false);
        }}
      />
    </Modal>
  );
}

type NewEventFormProps = {
  defaultDate: string;
  onCancel: () => void;
  onSave: (event: UserEvent) => void;
};

function NewEventForm({ defaultDate, onCancel, onSave }: NewEventFormProps) {
  const [values, setValues] = useState<FormValues>({
    title: "",
    description: "",
    date: defaultDate,
    start: "09:00",
    end: "10:00",
    location: "",
    kind: "Compromisso",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function update(field: FieldName, value: string) {
    setValues({ ...values, [field]: value });
    // Ao corrigir um campo, o erro dele some.
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // O id só é gerado aqui, dentro do clique (nunca ao desenhar a tela).
    const result = userEventSchema.safeParse({
      id: newId("ev"),
      title: values.title.trim(),
      description: values.description.trim(),
      date: values.date,
      start: values.start,
      end: values.end,
      location: values.location.trim(),
      kind: values.kind.trim(),
    });

    const nextErrors: FieldErrors = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !(field in nextErrors)) {
          nextErrors[field as FieldName] = issue.message;
        }
      }
    } else if (timeToMinutes(result.data.end) <= timeToMinutes(result.data.start)) {
      nextErrors.end = "O fim precisa ser depois do início.";
    }

    const firstError = (Object.keys(nextErrors) as FieldName[])[0];
    if (!result.success || firstError) {
      setErrors(nextErrors);
      // O foco vai para o primeiro campo com erro.
      if (firstError) formRef.current?.querySelector<HTMLElement>(`#evento-${firstError}`)?.focus();
      return;
    }

    onSave(result.data);
  }

  return (
    // noValidate: quem valida é o Zod, com mensagens em português embaixo de cada campo.
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="evento-title" label="Título" error={errors.title}>
        <input
          id="evento-title"
          type="text"
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={describedBy("evento-title", errors.title)}
          className={FIELD_CLASSES}
        />
      </FormField>

      <FormField htmlFor="evento-description" label="Descrição (opcional)">
        <textarea
          id="evento-description"
          rows={2}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className={`${FIELD_CLASSES} py-2.5`}
        />
      </FormField>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))] gap-3">
        <FormField htmlFor="evento-date" label="Data" error={errors.date}>
          <input
            id="evento-date"
            type="date"
            value={values.date}
            onChange={(event) => update("date", event.target.value)}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={describedBy("evento-date", errors.date)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField htmlFor="evento-start" label="Início" error={errors.start}>
          <input
            id="evento-start"
            type="time"
            value={values.start}
            onChange={(event) => update("start", event.target.value)}
            aria-invalid={errors.start ? true : undefined}
            aria-describedby={describedBy("evento-start", errors.start)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField htmlFor="evento-end" label="Fim" error={errors.end}>
          <input
            id="evento-end"
            type="time"
            value={values.end}
            onChange={(event) => update("end", event.target.value)}
            aria-invalid={errors.end ? true : undefined}
            aria-describedby={describedBy("evento-end", errors.end)}
            className={FIELD_CLASSES}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3">
        <FormField htmlFor="evento-location" label="Local (opcional)">
          <input
            id="evento-location"
            type="text"
            value={values.location}
            onChange={(event) => update("location", event.target.value)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField htmlFor="evento-kind" label="Tipo" hint="Ex.: Reunião, Aula, Consulta.">
          <input
            id="evento-kind"
            type="text"
            value={values.kind}
            onChange={(event) => update("kind", event.target.value)}
            aria-describedby={describedBy("evento-kind", undefined, "dica")}
            className={FIELD_CLASSES}
          />
        </FormField>
      </div>

      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Salvar evento</Button>
      </div>
    </form>
  );
}
