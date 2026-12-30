"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/app/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import type { Note } from "@/modules/core/types";
import { downloadBlob } from "@/modules/core/utils";
import { createNoteAction, updateNoteAction } from "@/modules/planner/actions";

const noteFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  body: z.string(),
  tag: z.string().trim().min(1, "Informe uma etiqueta."),
  notebook: z.string().trim().min(1, "Informe um caderno."),
});
type NoteFormValues = z.infer<typeof noteFormSchema>;

export function CreateNoteDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: {
      title: "",
      body: "",
      tag: "Geral",
      notebook: "Pessoal",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(() => createNoteAction(values), {
      success: "Registro salvo.",
    });
    if (ok) {
      setOpen(false);
      form.reset();
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> Nova nota
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Nova nota</DialogTitle>
          <DialogDescription>
            Registre ideias e mantenha seus cadernos organizados.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          noValidate
          onSubmit={(event) => {
            void onSubmit(event);
          }}
        >
          <FormField
            label="Título"
            htmlFor="note-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="note-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <FormField label="Conteúdo" htmlFor="note-body">
            <Textarea
              id="note-body"
              className="min-h-32"
              placeholder="Adicione contexto e detalhes..."
              {...form.register("body")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Caderno" htmlFor="note-notebook">
              <Input id="note-notebook" {...form.register("notebook")} />
            </FormField>
            <FormField label="Etiqueta" htmlFor="note-tag">
              <Input id="note-tag" {...form.register("tag")} />
            </FormField>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar registro"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditNoteDialog({ note }: { note: Note }) {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: {
      title: note.title,
      body: note.body,
      tag: note.tag,
      notebook: note.notebook,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        updateNoteAction({
          id: note.id,
          title: values.title,
          body: values.body,
          tag: values.tag,
          notebook: values.notebook,
        }),
      { success: "Nota atualizada." },
    );
    if (ok) {
      setOpen(false);
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          form.reset({
            title: note.title,
            body: note.body,
            tag: note.tag,
            notebook: note.notebook,
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-xs font-semibold text-accent-foreground hover:opacity-75"
        >
          Editar
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Editar nota</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          noValidate
          onSubmit={(event) => {
            void onSubmit(event);
          }}
        >
          <FormField
            label="Título"
            htmlFor={`edit-note-title-${note.id}`}
            error={form.formState.errors.title?.message}
          >
            <Input
              id={`edit-note-title-${note.id}`}
              {...form.register("title")}
            />
          </FormField>
          <FormField label="Conteúdo" htmlFor={`edit-note-body-${note.id}`}>
            <Textarea
              id={`edit-note-body-${note.id}`}
              className="min-h-40"
              {...form.register("body")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Caderno"
              htmlFor={`edit-note-notebook-${note.id}`}
            >
              <Input
                id={`edit-note-notebook-${note.id}`}
                {...form.register("notebook")}
              />
            </FormField>
            <FormField label="Etiqueta" htmlFor={`edit-note-tag-${note.id}`}>
              <Input
                id={`edit-note-tag-${note.id}`}
                {...form.register("tag")}
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function NoteExportButton({ note }: { note: Note }) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 font-semibold text-accent-foreground hover:opacity-75"
      onClick={() =>
        downloadBlob(
          new Blob([note.body], { type: "text/markdown" }),
          `${note.title.replace(/[^a-z0-9]/gi, "-")}.md`,
        )
      }
    >
      <Download className="size-3.5" /> Exportar
    </button>
  );
}
