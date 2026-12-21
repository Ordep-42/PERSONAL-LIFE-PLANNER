"use client";

import { useRef, useState, type FormEvent } from "react";
import { PRIORITY_LABEL, prioritySchema } from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { buildTask, type TaskFormField, type TaskFormValues } from "@/lib/personal-tasks";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

type TaskFormProps = {
  /** `true` = captura rápida: só título e descrição, e a tarefa vai para a Caixa de entrada. */
  quick: boolean;
  /** Data que já vem preenchida (hoje), AAAA-MM-DD. */
  initialDate: string;
  onSaved: (title: string) => void;
  onCancel: () => void;
};

type Errors = Partial<Record<TaskFormField, string>>;

const TAGS_HINT = "Separe com vírgula. Ex.: escrita, revisão";

/**
 * Formulário de "Nova tarefa" e de "Captura rápida".
 * Ao salvar, os valores passam pelo schema Zod. Se algo estiver errado,
 * a mensagem aparece embaixo do campo e o foco vai para o primeiro campo com erro.
 */
export function TaskForm({ quick, initialDate, onSaved, onCancel }: TaskFormProps) {
  const add = useWorkspaceStore((s) => s.add);
  const [values, setValues] = useState<TaskFormValues>({
    title: "",
    description: "",
    date: initialDate,
    category: "",
    priority: "media",
    project: "",
    estimate: "",
    tags: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function update<K extends TaskFormField>(field: K, value: TaskFormValues[K]) {
    setValues({ ...values, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // O id é gerado aqui, dentro do clique (nunca ao desenhar a tela).
    const result = buildTask(values, newId("pt"), quick);
    if (!result.ok) {
      setErrors(result.errors);
      const first = (["title", "date", "estimate"] as const).find((field) => result.errors[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#tarefa-${first}`)?.focus();
      return;
    }
    add("tasks", result.task);
    onSaved(result.task.title);
  }

  return (
    // noValidate: quem valida é o Zod, com mensagens em português embaixo de cada campo.
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="tarefa-title" label="Título" error={errors.title}>
        <input
          id="tarefa-title"
          type="text"
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={describedBy("tarefa-title", errors.title)}
          className={FIELD_CLASSES}
        />
      </FormField>

      <FormField htmlFor="tarefa-description" label="Descrição (opcional)">
        <textarea
          id="tarefa-description"
          rows={3}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className={`${FIELD_CLASSES} py-2.5 leading-normal`}
        />
      </FormField>

      {quick ? null : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3.5">
            <FormField htmlFor="tarefa-date" label="Data" error={errors.date}>
              <input
                id="tarefa-date"
                type="date"
                value={values.date}
                onChange={(event) => update("date", event.target.value)}
                aria-invalid={errors.date ? true : undefined}
                aria-describedby={describedBy("tarefa-date", errors.date)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField htmlFor="tarefa-category" label="Categoria (opcional)">
              <input
                id="tarefa-category"
                type="text"
                value={values.category}
                onChange={(event) => update("category", event.target.value)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField htmlFor="tarefa-priority" label="Prioridade">
              <select
                id="tarefa-priority"
                value={values.priority}
                onChange={(event) => update("priority", prioritySchema.parse(event.target.value))}
                className={FIELD_CLASSES}
              >
                {prioritySchema.options.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_LABEL[priority]}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField htmlFor="tarefa-project" label="Projeto relacionado (opcional)">
              <input
                id="tarefa-project"
                type="text"
                value={values.project}
                onChange={(event) => update("project", event.target.value)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField
              htmlFor="tarefa-estimate"
              label="Estimativa em minutos (opcional)"
              error={errors.estimate}
            >
              <input
                id="tarefa-estimate"
                type="text"
                inputMode="numeric"
                value={values.estimate}
                onChange={(event) => update("estimate", event.target.value)}
                aria-invalid={errors.estimate ? true : undefined}
                aria-describedby={describedBy("tarefa-estimate", errors.estimate)}
                className={FIELD_CLASSES}
              />
            </FormField>
            <FormField htmlFor="tarefa-tags" label="Etiquetas (opcional)" hint={TAGS_HINT}>
              <input
                id="tarefa-tags"
                type="text"
                value={values.tags}
                onChange={(event) => update("tags", event.target.value)}
                aria-describedby={describedBy("tarefa-tags", undefined, TAGS_HINT)}
                className={FIELD_CLASSES}
              />
            </FormField>
          </div>
        </>
      )}

      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{quick ? "Salvar captura" : "Salvar tarefa"}</Button>
      </div>
    </form>
  );
}
