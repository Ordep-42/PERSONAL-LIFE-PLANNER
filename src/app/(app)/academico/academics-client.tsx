"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { DeleteButton } from "@/components/app/delete-button";
import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import type { AcademicState } from "@/modules/core/types";
import { today } from "@/modules/core/utils";
import {
  createAssessmentAction,
  createCourseAction,
  deleteAcademicAction,
} from "@/modules/planner/actions";

export function CourseForm() {
  const [courseName, setCourseName] = useState("");
  const { run, pending } = useAction();

  async function submit() {
    if (!courseName.trim()) {
      return;
    }
    const ok = await run(() => createCourseAction(courseName), {
      success: "Disciplina adicionada.",
    });
    if (ok) {
      setCourseName("");
    }
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Input
        value={courseName}
        onChange={(event) => setCourseName(event.target.value)}
        placeholder="Nome da disciplina"
        className="min-w-56 flex-1"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            void submit();
          }
        }}
      />
      <Button
        type="button"
        disabled={pending}
        onClick={() => {
          void submit();
        }}
      >
        <Plus className="size-4" /> Adicionar
      </Button>
    </div>
  );
}

const assessmentFormSchema = z.object({
  title: z.string().trim().min(1, "Informe o título."),
  courseId: z.string().min(1, "Selecione a disciplina."),
  kind: z.enum([
    "Prova",
    "Trabalho",
    "Seminário",
    "Lista",
    "Projeto",
    "Recuperação",
  ]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  weight: z.string().refine((value) => Number(value) > 0, "Peso inválido."),
  grade: z.string(),
});
type AssessmentFormValues = z.infer<typeof assessmentFormSchema>;

export function AssessmentForm({
  courses,
}: {
  courses: AcademicState["courses"];
}) {
  const { run, pending } = useAction();
  const form = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      title: "",
      courseId: "",
      kind: "Prova",
      date: today(),
      weight: "1",
      grade: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createAssessmentAction({
          title: values.title,
          courseId: values.courseId,
          kind: values.kind,
          date: values.date,
          weight: Number(values.weight) || 1,
          grade: values.grade === "" ? null : Number(values.grade),
        }),
      { success: "Avaliação cadastrada." },
    );
    if (ok) {
      form.reset({
        title: "",
        courseId: values.courseId,
        kind: "Prova",
        date: today(),
        weight: "1",
        grade: "",
      });
    }
  });

  return (
    <form
      className="mt-4 space-y-4"
      noValidate
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <FormField
          label="Nome da avaliação"
          htmlFor="assessment-title"
          error={form.formState.errors.title?.message}
        >
          <Input
            id="assessment-title"
            placeholder="Nome da avaliação"
            {...form.register("title")}
          />
        </FormField>
        <FormField
          label="Disciplina"
          htmlFor="assessment-course"
          error={form.formState.errors.courseId?.message}
        >
          <Controller
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <SelectControl
                id="assessment-course"
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Selecione a disciplina"
                options={courses.map((course) => ({
                  value: course.id,
                  label: course.name,
                }))}
              />
            )}
          />
        </FormField>
        <FormField label="Tipo" htmlFor="assessment-kind">
          <Controller
            control={form.control}
            name="kind"
            render={({ field }) => (
              <SelectControl
                id="assessment-kind"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "Prova", label: "Prova" },
                  { value: "Trabalho", label: "Trabalho" },
                  { value: "Seminário", label: "Seminário" },
                  { value: "Lista", label: "Lista" },
                  { value: "Projeto", label: "Projeto" },
                  { value: "Recuperação", label: "Recuperação" },
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Data" htmlFor="assessment-date">
          <Input id="assessment-date" type="date" {...form.register("date")} />
        </FormField>
        <FormField label="Peso" htmlFor="assessment-weight">
          <Input
            id="assessment-weight"
            type="number"
            min="0"
            step="0.1"
            placeholder="Peso"
            {...form.register("weight")}
          />
        </FormField>
        <FormField label="Nota opcional" htmlFor="assessment-grade">
          <Input
            id="assessment-grade"
            type="number"
            min="0"
            max="10"
            step="0.1"
            placeholder="Nota opcional"
            {...form.register("grade")}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={pending}>
        <Plus className="size-4" /> Cadastrar avaliação
      </Button>
    </form>
  );
}

export function DeleteAcademicButton({
  collection,
  id,
  ariaLabel,
}: {
  collection: "courses" | "assessments";
  id: string;
  ariaLabel: string;
}) {
  return (
    <DeleteButton
      ariaLabel={ariaLabel}
      title={
        collection === "courses" ? "Excluir disciplina?" : "Excluir avaliação?"
      }
      description={
        collection === "courses"
          ? "As avaliações dessa disciplina também serão removidas."
          : "Esta ação não pode ser desfeita."
      }
      onConfirm={() => deleteAcademicAction(collection, id)}
    />
  );
}
