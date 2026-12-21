"use client";

import { useRef, useState, type FormEvent } from "react";
import { studySessionSchema, type StudySession } from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { newId } from "@/lib/store/workspace";

/** Tipos de sessão que o formulário oferece. */
const SESSION_KINDS = ["Leitura", "Exercícios", "Revisão", "Escrita"] as const;

type FieldName = "title" | "date" | "minutes";
type FieldErrors = Partial<Record<FieldName, string>>;

const MINUTES_ERROR = "A duração precisa ser um número inteiro de minutos. Exemplo: 45.";

type StudySessionFormProps = {
  /** Dia de hoje (AAAA-MM-DD), para o campo Data já vir preenchido. */
  today: string;
  onClose: () => void;
  onSave: (session: StudySession) => void;
};

/** Janela "Nova sessão de estudo": título, disciplina, tipo, data e duração em minutos. */
export function StudySessionForm({ today, onClose, onSave }: StudySessionFormProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [kind, setKind] = useState<string>(SESSION_KINDS[0]);
  const [date, setDate] = useState(today);
  const [minutes, setMinutes] = useState("45");
  const [errors, setErrors] = useState<FieldErrors>({});
  const titleRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const minutesRef = useRef<HTMLInputElement>(null);

  function clear(field: FieldName) {
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const minutesNumber = /^\d+$/.test(minutes.trim()) ? Number(minutes.trim()) : 0;
    if (minutesNumber <= 0) nextErrors.minutes = MINUTES_ERROR;

    const result = studySessionSchema.safeParse({
      id: newId("sessao"),
      title: title.trim(),
      subject: subject.trim(),
      kind,
      date,
      minutes: minutesNumber > 0 ? minutesNumber : 1,
      done: false,
    });
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if ((field === "title" || field === "date") && !(field in nextErrors)) {
          nextErrors[field] = issue.message;
        }
      }
    }

    if (nextErrors.title || nextErrors.date || nextErrors.minutes || !result.success) {
      setErrors(nextErrors);
      if (nextErrors.title) titleRef.current?.focus();
      else if (nextErrors.date) dateRef.current?.focus();
      else minutesRef.current?.focus();
      return;
    }
    onSave(result.data);
  }

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      eyebrow="Novo registro"
      title="Nova sessão de estudo"
      description="A sessão entra na lista como planejada. Marque como feita depois de estudar."
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
        <FormField htmlFor="sessao-titulo" label="O que você vai estudar" error={errors.title}>
          <input
            id="sessao-titulo"
            ref={titleRef}
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              clear("title");
            }}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={describedBy("sessao-titulo", errors.title)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3">
          <FormField htmlFor="sessao-disciplina" label="Disciplina (opcional)">
            <input
              id="sessao-disciplina"
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className={FIELD_CLASSES}
            />
          </FormField>
          <FormField htmlFor="sessao-tipo" label="Tipo">
            <select
              id="sessao-tipo"
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              className={FIELD_CLASSES}
            >
              {SESSION_KINDS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FormField>
          <FormField htmlFor="sessao-data" label="Data" error={errors.date}>
            <input
              id="sessao-data"
              ref={dateRef}
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                clear("date");
              }}
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={describedBy("sessao-data", errors.date)}
              className={FIELD_CLASSES}
            />
          </FormField>
          <FormField htmlFor="sessao-minutos" label="Duração em minutos" error={errors.minutes}>
            <input
              id="sessao-minutos"
              ref={minutesRef}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={minutes}
              onChange={(event) => {
                setMinutes(event.target.value);
                clear("minutes");
              }}
              aria-invalid={errors.minutes ? true : undefined}
              aria-describedby={describedBy("sessao-minutos", errors.minutes)}
              className={FIELD_CLASSES}
            />
          </FormField>
        </div>
        <div className="mt-1 flex flex-wrap justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">Salvar sessão</Button>
        </div>
      </form>
    </Modal>
  );
}
