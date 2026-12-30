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
import { useAction } from "@/hooks/use-action";
import { createHabitAction } from "@/modules/planner/actions";

const habitFormSchema = z.object({
  name: z.string().trim().min(1, "Informe um título."),
  frequency: z.enum(["Diário", "Dias úteis", "Semanal", "Personalizada"]),
});
type HabitFormValues = z.infer<typeof habitFormSchema>;

export function HabitDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: { name: "", frequency: "Diário" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(() => createHabitAction(values), {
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
          <Plus className="size-4" /> Novo hábito
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo hábito</DialogTitle>
          <DialogDescription>
            Registre uma prática e acompanhe a sequência.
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
            htmlFor="habit-name"
            error={form.formState.errors.name?.message}
          >
            <Input
              id="habit-name"
              placeholder="Dê um nome claro ao registro"
              {...form.register("name")}
            />
          </FormField>
          <FormField label="Frequência" htmlFor="habit-frequency">
            <Controller
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <SelectControl
                  id="habit-frequency"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    { value: "Diário", label: "Diário" },
                    { value: "Dias úteis", label: "Dias úteis" },
                    { value: "Semanal", label: "Semanal" },
                    { value: "Personalizada", label: "Personalizada" },
                  ]}
                />
              )}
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
