"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { userCourseSchema, type UserCourse } from "@planner/shared/schemas/workspace";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FIELD_CLASSES,
  FormField,
  StatusNotice,
  describedBy,
} from "@/components/ui";
import { courseDetail } from "@/lib/academic";
import { newId, useWorkspaceStore } from "@/lib/store/workspace";

/** Id do campo "Nome da disciplina". O botão "+ Disciplina" do topo leva o foco para ele. */
export const COURSE_NAME_FIELD_ID = "disciplina-nome";

const EMPTY_FORM = { name: "", code: "", teacher: "", period: "" };

type UserCoursesPanelProps = { courses: readonly UserCourse[] };

/**
 * "Suas disciplinas": cadastrar (nome, código, professor, período), listar e apagar.
 * As disciplinas ficam salvas no navegador (store do espaço pessoal).
 */
export function UserCoursesPanel({ courses }: UserCoursesPanelProps) {
  const add = useWorkspaceStore((s) => s.add);
  const remove = useWorkspaceStore((s) => s.remove);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | undefined>(undefined);
  const [notice, setNotice] = useState("");
  const [toDelete, setToDelete] = useState<UserCourse | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  function update(field: keyof typeof EMPTY_FORM, value: string) {
    setForm({ ...form, [field]: value });
    if (field === "name" && error) setError(undefined);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = userCourseSchema.safeParse({
      id: newId("disc"),
      name: form.name.trim(),
      code: form.code.trim(),
      teacher: form.teacher.trim(),
      period: form.period.trim(),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Escreva o nome da disciplina.");
      setNotice("");
      nameRef.current?.focus();
      return;
    }
    add("courses", result.data);
    setForm(EMPTY_FORM);
    setError(undefined);
    setNotice(`Disciplina adicionada: ${result.data.name}.`);
  }

  return (
    <Card
      as="section"
      aria-labelledby="suas-disciplinas-titulo"
      padding="none"
      className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 px-6 py-[22px]"
    >
      <div>
        <h3 id="suas-disciplinas-titulo" className="text-[18px] font-semibold">
          Suas disciplinas
        </h3>
        <p className="text-muted mt-1 text-[14px] leading-normal">
          Cadastre as disciplinas para lançar avaliações e notas nelas.
        </p>
      </div>

      {/* noValidate: quem valida é o Zod, com a mensagem em português embaixo do campo. */}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        <FormField htmlFor={COURSE_NAME_FIELD_ID} label="Nome da disciplina" error={error}>
          <input
            id={COURSE_NAME_FIELD_ID}
            ref={nameRef}
            type="text"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(COURSE_NAME_FIELD_ID, error)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))] gap-3">
          <FormField htmlFor="disciplina-codigo" label="Código (opcional)">
            <input
              id="disciplina-codigo"
              type="text"
              value={form.code}
              onChange={(event) => update("code", event.target.value)}
              className={FIELD_CLASSES}
            />
          </FormField>
          <FormField htmlFor="disciplina-professor" label="Professor (opcional)">
            <input
              id="disciplina-professor"
              type="text"
              value={form.teacher}
              onChange={(event) => update("teacher", event.target.value)}
              className={FIELD_CLASSES}
            />
          </FormField>
          <FormField htmlFor="disciplina-periodo" label="Período (opcional)">
            <input
              id="disciplina-periodo"
              type="text"
              value={form.period}
              onChange={(event) => update("period", event.target.value)}
              className={FIELD_CLASSES}
            />
          </FormField>
        </div>
        <Button type="submit" className="self-start">
          Adicionar disciplina
        </Button>
      </form>
      <StatusNotice message={notice} />

      {courses.length === 0 ? (
        <EmptyState text="Nenhuma disciplina cadastrada." />
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {courses.map((course) => (
            <li key={course.id} className="border-line flex items-center gap-3 border-t py-2">
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold break-words">{course.name}</div>
                <div className="text-muted text-[13px] break-words">{courseDetail(course)}</div>
              </div>
              <button
                type="button"
                onClick={() => setToDelete(course)}
                aria-label={`Apagar a disciplina ${course.name}`}
                className="text-ink-2 hover:bg-surface-2 grid size-11 shrink-0 place-items-center rounded-full"
              >
                <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title="Apagar a disciplina?"
        description={
          toDelete
            ? `A disciplina ${toDelete.name} será apagada. As avaliações dela continuam na lista, com o texto "Disciplina apagada". Não dá para desfazer.`
            : ""
        }
        confirmLabel="Apagar"
        onConfirm={() => {
          if (!toDelete) return;
          remove("courses", toDelete.id);
          setNotice(`Disciplina apagada: ${toDelete.name}.`);
          setToDelete(null);
        }}
      />
    </Card>
  );
}
