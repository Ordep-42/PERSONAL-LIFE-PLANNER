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
import { createGoalAction } from "@/modules/planner/actions";

const goalFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  why: z.string(),
  target: z.string().trim().min(1, "Informe o indicador de sucesso."),
});
type GoalFormValues = z.infer<typeof goalFormSchema>;

export function GoalDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: { title: "", why: "", target: "A definir" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createGoalAction({
          title: values.title,
          why: values.why,
          target: values.target,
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
          <Plus className="size-4" /> Nova meta
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova meta</DialogTitle>
          <DialogDescription>
            Transforme um objetivo em progresso observável.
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
            htmlFor="goal-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="goal-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <FormField label="Motivação" htmlFor="goal-why">
            <Textarea
              id="goal-why"
              placeholder="Por que essa meta importa?"
              {...form.register("why")}
            />
          </FormField>
          <FormField
            label="Indicador de sucesso"
            htmlFor="goal-target"
            error={form.formState.errors.target?.message}
          >
            <Input id="goal-target" {...form.register("target")} />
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
