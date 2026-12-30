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
import { createEventAction } from "@/modules/planner/actions";

const eventFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
  kind: z.string().trim().min(1, "Informe a categoria."),
  description: z.string(),
  location: z.string(),
  tags: z.string(),
});
type EventFormValues = z.infer<typeof eventFormSchema>;

export function EventDialog({ kinds }: { kinds: string[] }) {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: "",
      date: today(),
      time: "09:00",
      endTime: "10:00",
      kind: "Estudo",
      description: "",
      location: "",
      tags: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await run(
      () =>
        createEventAction({
          title: values.title,
          date: values.date,
          time: values.time,
          endTime: values.endTime,
          kind: values.kind,
          description: values.description,
          location: values.location,
          tags: values.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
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
          <Plus className="size-4" /> Novo evento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Novo evento</DialogTitle>
          <DialogDescription>
            Registre um compromisso ou bloco de tempo.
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
            htmlFor="event-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="event-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <FormField label="Descrição" htmlFor="event-description">
            <Textarea
              id="event-description"
              placeholder="Adicione contexto e detalhes..."
              {...form.register("description")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Data" htmlFor="event-date">
              <Input id="event-date" type="date" {...form.register("date")} />
            </FormField>
            <FormField
              label="Categoria (etiqueta)"
              htmlFor="event-kind"
              error={form.formState.errors.kind?.message}
            >
              <Input
                id="event-kind"
                list="event-kinds"
                {...form.register("kind")}
              />
              <datalist id="event-kinds">
                {kinds.map((kind) => (
                  <option key={kind} value={kind} />
                ))}
              </datalist>
            </FormField>
            <FormField label="Início" htmlFor="event-time">
              <Input id="event-time" type="time" {...form.register("time")} />
            </FormField>
            <FormField label="Fim" htmlFor="event-end">
              <Input id="event-end" type="time" {...form.register("endTime")} />
            </FormField>
            <FormField label="Local" htmlFor="event-location">
              <Input id="event-location" {...form.register("location")} />
            </FormField>
            <FormField label="Etiquetas" htmlFor="event-tags">
              <Input id="event-tags" {...form.register("tags")} />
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
