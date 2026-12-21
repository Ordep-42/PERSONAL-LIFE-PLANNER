"use client";

import { useRef, useState, type FormEvent } from "react";
import { userProjectSchema, type UserProject } from "@planner/shared/schemas/workspace";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { newId } from "@/lib/store/workspace";

type FieldName = "name" | "description" | "deadline";
type FieldErrors = Partial<Record<FieldName, string>>;

type NewProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (project: UserProject) => void;
};

/** Janela "Novo projeto". O formulário é um componente separado para começar limpo a cada abertura. */
export function NewProjectDialog({ open, onOpenChange, onSave }: NewProjectDialogProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="Projetos"
      title="Novo projeto"
      description="O projeto começa com 0% e situação “Em andamento”. Ele fica salvo neste navegador."
    >
      <NewProjectForm
        onCancel={() => onOpenChange(false)}
        onSave={(project) => {
          onSave(project);
          onOpenChange(false);
        }}
      />
    </Modal>
  );
}

type NewProjectFormProps = {
  onCancel: () => void;
  onSave: (project: UserProject) => void;
};

function NewProjectForm({ onCancel, onSave }: NewProjectFormProps) {
  const [values, setValues] = useState<Record<FieldName, string>>({
    name: "",
    description: "",
    deadline: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  function update(field: FieldName, value: string) {
    setValues({ ...values, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // O id só é gerado aqui, dentro do clique (nunca ao desenhar a tela).
    const result = userProjectSchema.safeParse({
      id: newId("pj"),
      name: values.name.trim(),
      description: values.description.trim(),
      status: "Em andamento",
      deadline: values.deadline,
      progress: 0,
    });

    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !(field in nextErrors)) {
          nextErrors[field as FieldName] =
            field === "deadline" ? "Escolha a data do prazo." : issue.message;
        }
      }
      setErrors(nextErrors);
      const firstError = (Object.keys(nextErrors) as FieldName[])[0];
      if (firstError)
        formRef.current?.querySelector<HTMLElement>(`#projeto-${firstError}`)?.focus();
      return;
    }

    onSave(result.data);
  }

  return (
    // noValidate: quem valida é o Zod, com mensagens em português embaixo de cada campo.
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
      <FormField htmlFor="projeto-name" label="Nome" error={errors.name}>
        <input
          id="projeto-name"
          type="text"
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("projeto-name", errors.name)}
          className={FIELD_CLASSES}
        />
      </FormField>

      <FormField htmlFor="projeto-description" label="Descrição (opcional)">
        <textarea
          id="projeto-description"
          rows={3}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          className={`${FIELD_CLASSES} py-2.5`}
        />
      </FormField>

      <FormField htmlFor="projeto-deadline" label="Prazo" error={errors.deadline}>
        <input
          id="projeto-deadline"
          type="date"
          value={values.deadline}
          onChange={(event) => update("deadline", event.target.value)}
          aria-invalid={errors.deadline ? true : undefined}
          aria-describedby={describedBy("projeto-deadline", errors.deadline)}
          className={FIELD_CLASSES}
        />
      </FormField>

      <div className="mt-1 flex flex-wrap justify-end gap-2.5">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Salvar projeto</Button>
      </div>
    </form>
  );
}
