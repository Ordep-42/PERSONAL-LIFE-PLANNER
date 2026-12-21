"use client";

import type { UserNote } from "@planner/shared/schemas/workspace";
import { useRef, useState, type FormEvent } from "react";
import { Button, FIELD_CLASSES, FormField, Modal, describedBy } from "@/components/ui";
import { DEFAULT_NOTEBOOK } from "@/lib/notebooks";

export type NoteFormValues = { title: string; body: string; notebook: string; tag: string };

type NoteDialogProps = {
  /** Nota que está sendo editada. `null` = nota nova. */
  note: UserNote | null;
  /** Cadernos que já existem, para sugerir no campo Caderno. */
  notebooks: readonly string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: NoteFormValues) => void;
};

/**
 * Janela "Nova nota" / "Editar nota": título, conteúdo, caderno e etiqueta.
 * Só é desenhada enquanto está aberta, então os campos sempre começam com os dados certos.
 */
export function NoteDialog({ note, notebooks, onOpenChange, onSave }: NoteDialogProps) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [body, setBody] = useState(note?.body ?? "");
  const [notebook, setNotebook] = useState(note?.notebook ?? DEFAULT_NOTEBOOK);
  const [tag, setTag] = useState(note?.tag ?? "");
  const [error, setError] = useState<string | undefined>(undefined);
  const titleRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Escreva o título.");
      titleRef.current?.focus();
      return;
    }
    onSave({
      title: title.trim(),
      body,
      notebook: notebook.trim() || DEFAULT_NOTEBOOK,
      tag: tag.trim(),
    });
    onOpenChange(false);
  }

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      eyebrow="Cadernos"
      title={note ? "Editar nota" : "Nova nota"}
      description="Nota de texto simples. Fica guardada neste navegador."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField htmlFor="nota-titulo" label="Título" error={error}>
          <input
            id="nota-titulo"
            ref={titleRef}
            type="text"
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy("nota-titulo", error)}
            className={FIELD_CLASSES}
          />
        </FormField>
        <FormField htmlFor="nota-conteudo" label="Conteúdo">
          <textarea
            id="nota-conteudo"
            rows={8}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className={`${FIELD_CLASSES} py-2.5 leading-normal`}
          />
        </FormField>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
          <FormField htmlFor="nota-caderno" label="Caderno" hint="Vazio vai para o caderno Geral.">
            <input
              id="nota-caderno"
              type="text"
              list="nota-cadernos"
              value={notebook}
              onChange={(event) => setNotebook(event.target.value)}
              aria-describedby={describedBy("nota-caderno", undefined, "dica")}
              className={FIELD_CLASSES}
            />
            <datalist id="nota-cadernos">
              {notebooks.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </FormField>
          <FormField htmlFor="nota-etiqueta" label="Etiqueta (opcional)">
            <input
              id="nota-etiqueta"
              type="text"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              className={FIELD_CLASSES}
            />
          </FormField>
        </div>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit">{note ? "Salvar alterações" : "Salvar nota"}</Button>
        </div>
      </form>
    </Modal>
  );
}
