"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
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
import { today } from "@/modules/core/utils";
import { createTaskAction } from "@/modules/planner/actions";

const taskFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  description: z.string(),
  category: z.string().trim().min(1, "Informe uma categoria."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  priority: z.enum(["Alta", "Média", "Baixa"]),
  project: z.string(),
  minutes: z.string(),
  tags: z.string(),
});
type TaskFormValues = z.infer<typeof taskFormSchema>;

export function TaskDialog({
  projects,
  inbox = false,
}: {
  projects: Array<{ id: string; name: string }>;
  inbox?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      category: inbox ? "Caixa de entrada" : "Pessoal",
      date: today(),
      priority: "Média",
      project: "",
      minutes: "45",
      tags: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createTaskAction({
          title: values.title,
          description: values.description,
          category: inbox ? "Caixa de entrada" : values.category,
          date: values.date,
          priority: values.priority,
          project: values.project,
          tags: values.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          estimate: Number(values.minutes) || 0,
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
          <Plus className="size-4" /> {inbox ? "Capturar" : "Nova tarefa"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{inbox ? "Captura rápida" : "Nova tarefa"}</DialogTitle>
          <DialogDescription>
            {inbox
              ? "Registre agora; organize depois na caixa de entrada."
              : "Registre o que precisa ser feito e quando."}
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
            htmlFor="task-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="task-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <FormField label="Descrição" htmlFor="task-description">
            <Textarea
              id="task-description"
              placeholder="Adicione contexto e detalhes..."
              {...form.register("description")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Data"
              htmlFor="task-date"
              error={form.formState.errors.date?.message}
            >
              <Input id="task-date" type="date" {...form.register("date")} />
            </FormField>
            <FormField label="Prioridade" htmlFor="task-priority">
              <Controller
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <SelectControl
                    id="task-priority"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={[
                      { value: "Alta", label: "Alta" },
                      { value: "Média", label: "Média" },
                      { value: "Baixa", label: "Baixa" },
                    ]}
                  />
                )}
              />
            </FormField>
            {!inbox ? (
              <FormField
                label="Categoria"
                htmlFor="task-category"
                error={form.formState.errors.category?.message}
              >
                <Input id="task-category" {...form.register("category")} />
              </FormField>
            ) : null}
            <FormField label="Projeto relacionado" htmlFor="task-project">
              <Input
                id="task-project"
                list="task-projects"
                {...form.register("project")}
              />
              <datalist id="task-projects">
                {projects.map((project) => (
                  <option key={project.id} value={project.name} />
                ))}
              </datalist>
            </FormField>
            <FormField label="Estimativa (min)" htmlFor="task-minutes">
              <Input
                id="task-minutes"
                type="number"
                {...form.register("minutes")}
              />
            </FormField>
            <FormField
              label="Etiquetas (separadas por vírgula)"
              htmlFor="task-tags"
            >
              <Input id="task-tags" {...form.register("tags")} />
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
