"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  routineFormSchema,
  type RoutineForm as RoutineFormValues,
} from "@planner/shared/schemas/routine";
import { Button, Card } from "@/components/ui";
import {
  NOTICE_OPTIONS,
  REPEAT_OPTIONS,
  formatOccurrence,
  localNowInSaoPaulo,
  nextOccurrence,
} from "@/lib/routines";
import { useRoutinesStore } from "@/lib/store/routines";
import { FIELD_CLASSES, FormField, describedBy } from "@/components/ui/FormField";

type FieldName = keyof RoutineFormValues;
type FieldErrors = Partial<Record<FieldName, string>>;

type RoutineFormProps = {
  values: RoutineFormValues;
  onChange: (values: RoutineFormValues) => void;
};

/**
 * Formulário "Nova demanda fixa".
 * Ao salvar, os valores passam pelo schema Zod (o mesmo que o servidor vai usar na Fase 2).
 * Se algo estiver errado, a mensagem aparece embaixo do campo e o foco vai para ele.
 */
export function RoutineForm({ values, onChange }: RoutineFormProps) {
  const addRoutine = useRoutinesStore((s) => s.addRoutine);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);

  function update<K extends FieldName>(field: K, value: RoutineFormValues[K]) {
    onChange({ ...values, [field]: value });
    // Ao corrigir um campo, o erro dele some.
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = routineFormSchema.safeParse(values);

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !(field in nextErrors)) {
          nextErrors[field as FieldName] = issue.message;
        }
      }
      setErrors(nextErrors);
      setSaved(null);
      if (nextErrors.title) titleRef.current?.focus();
      else if (nextErrors.time) timeRef.current?.focus();
      return;
    }

    const data = result.data;
    // O relógio só é lido aqui, dentro do clique (nunca no corpo do componente).
    const now = localNowInSaoPaulo(new Date());
    // "Toda semana" repete no mesmo dia da semana em que a demanda foi criada.
    const rule = {
      repeat: data.repeat,
      weekday: data.repeat === "semanal" ? now.weekday : null,
      time: data.time,
    };
    addRoutine({
      title: data.title,
      ...rule,
      notice: data.notice,
      holidayRule: data.holidayRule,
      channels: ["app"],
      nextText: formatOccurrence(nextOccurrence(rule, now)),
    });
    setErrors({});
    setSaved(
      `Demanda fixa salva: ${data.title}. Ela está no fim da lista, com o aviso "No app" ligado.`,
    );
  }

  return (
    <Card size="sm" padding="none" className="p-[22px]">
      {/* noValidate: quem valida é o Zod, com mensagens em português embaixo de cada campo. */}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
        <h2 className="text-[18px] font-semibold">Nova demanda fixa</h2>

        <FormField htmlFor="demanda-titulo" label="O que é" error={errors.title}>
          <input
            id="demanda-titulo"
            ref={titleRef}
            type="text"
            value={values.title}
            onChange={(event) => update("title", event.target.value)}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={describedBy("demanda-titulo", errors.title)}
            className={FIELD_CLASSES}
          />
        </FormField>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,130px),1fr))] gap-3">
          <FormField
            htmlFor="demanda-repete"
            label="Repete"
            hint={
              values.repeat === "semanal" ? "Repete no mesmo dia da semana de hoje." : undefined
            }
          >
            <select
              id="demanda-repete"
              value={values.repeat}
              onChange={(event) => {
                const option = REPEAT_OPTIONS.find((item) => item.value === event.target.value);
                if (option) update("repeat", option.value);
              }}
              aria-describedby={describedBy(
                "demanda-repete",
                undefined,
                values.repeat === "semanal" ? "dica" : undefined,
              )}
              className={FIELD_CLASSES}
            >
              {REPEAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField htmlFor="demanda-horario" label="Horário" error={errors.time}>
            <input
              id="demanda-horario"
              ref={timeRef}
              type="time"
              value={values.time}
              onChange={(event) => update("time", event.target.value)}
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={describedBy("demanda-horario", errors.time)}
              className={FIELD_CLASSES}
            />
          </FormField>
        </div>

        <FormField htmlFor="demanda-aviso" label="Avisar antes">
          <select
            id="demanda-aviso"
            value={values.notice}
            onChange={(event) => {
              const option = NOTICE_OPTIONS.find((item) => item.value === event.target.value);
              if (option) update("notice", option.value);
            }}
            className={FIELD_CLASSES}
          >
            {NOTICE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <label className="flex min-h-11 items-center gap-2.5 text-[15px]">
          <input
            type="checkbox"
            checked={values.holidayRule}
            onChange={(event) => update("holidayRule", event.target.checked)}
            className="size-[18px] shrink-0"
            style={{ accentColor: "var(--accent)" }}
          />
          Se cair em feriado, avisar no dia útil anterior
        </label>

        <Button type="submit" className="min-h-12 w-full text-base">
          Salvar demanda fixa
        </Button>

        {/* role="status": o leitor de tela lê a confirmação quando ela aparece. */}
        <div
          role="status"
          className={saved ? "text-ink-2 text-[14px] leading-normal" : "visually-hidden"}
        >
          {saved}
        </div>
      </form>
    </Card>
  );
}
