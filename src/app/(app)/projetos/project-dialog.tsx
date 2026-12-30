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
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { today } from "@/modules/core/utils";
import { createProjectAction } from "@/modules/planner/actions";

const projectFormSchema = z.object({
  name: z.string().trim().min(1, "Informe um título."),
  description: z.string(),
  deadline: z.string(),
});
type ProjectFormValues = z.infer<typeof projectFormSchema>;

export function ProjectDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: { name: "", description: "", deadline: today() },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createProjectAction({
          name: values.name,
          description: values.description,
          deadline: values.deadline,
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
          <Plus className="size-4" /> Novo projeto
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>
            Crie uma frente de trabalho e acompanhe o progresso.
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
            htmlFor="project-name"
            error={form.formState.errors.name?.message}
          >
            <Input
              id="project-name"
              placeholder="Dê um nome claro ao registro"
              {...form.register("name")}
            />
          </FormField>
          <FormField label="Descrição" htmlFor="project-description">
            <Textarea
              id="project-description"
              placeholder="Adicione contexto e detalhes..."
              {...form.register("description")}
            />
          </FormField>
          <FormField label="Prazo" htmlFor="project-deadline">
            <Input
              id="project-deadline"
              type="date"
              {...form.register("deadline")}
            />
          </FormField>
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
