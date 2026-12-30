"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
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
import { useAction } from "@/hooks/use-action";
import { today } from "@/modules/core/utils";
import { createStudyAction } from "@/modules/planner/actions";

const studyFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  subject: z.string().trim().min(1, "Informe a disciplina."),
  kind: z.string().trim().min(1, "Informe o tipo."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  minutes: z.string(),
});
type StudyFormValues = z.infer<typeof studyFormSchema>;

export function StudyDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<StudyFormValues>({
    resolver: zodResolver(studyFormSchema),
    defaultValues: {
      title: "",
      subject: "",
      kind: "Estudo",
      date: today(),
      minutes: "45",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createStudyAction({
          title: values.title,
          subject: values.subject,
          kind: values.kind,
          date: values.date,
          minutes: Number(values.minutes) || 45,
        }),
      { success: "Registro salvo." },
    );
    if (ok) {
      setOpen(false);
      form.reset();
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> Nova sessão
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova sessão de estudo</DialogTitle>
          <DialogDescription>
            Planeje uma sessão e acompanhe o tempo dedicado.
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
            htmlFor="study-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="study-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Disciplina"
              htmlFor="study-subject"
              error={form.formState.errors.subject?.message}
            >
              <Input id="study-subject" {...form.register("subject")} />
            </FormField>
            <FormField label="Tipo" htmlFor="study-kind">
              <Input id="study-kind" {...form.register("kind")} />
            </FormField>
            <FormField label="Data" htmlFor="study-date">
              <Input id="study-date" type="date" {...form.register("date")} />
            </FormField>
            <FormField label="Duração (minutos)" htmlFor="study-minutes">
              <Input
                id="study-minutes"
                type="number"
                {...form.register("minutes")}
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
              {pending ? "Salvando..." : "Salvar registro"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
