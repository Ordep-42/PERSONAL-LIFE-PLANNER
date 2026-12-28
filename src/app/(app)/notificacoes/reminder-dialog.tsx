"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BellRing, Check, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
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
import {
  createReminderAction,
  toggleReminderAction,
} from "@/modules/planner/actions";

const reminderFormSchema = z.object({
  title: z.string().trim().min(1, "Informe um título."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
});
type ReminderFormValues = z.infer<typeof reminderFormSchema>;

export function ReminderDialog() {
  const [open, setOpen] = useState(false);
  const { run, pending } = useAction();
  const form = useForm<ReminderFormValues>({
    resolver: zodResolver(reminderFormSchema),
    defaultValues: { title: "", date: today(), time: "09:00" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const due = new Date(`${values.date}T${values.time}`);
    const ok = await run(
      () =>
        createReminderAction({
          title: values.title,
          due: due.toISOString(),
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
          <Plus className="size-4" /> Novo lembrete
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo lembrete</DialogTitle>
          <DialogDescription>
            Escolha quando o lembrete deve aparecer.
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
            htmlFor="reminder-title"
            error={form.formState.errors.title?.message}
          >
            <Input
              id="reminder-title"
              placeholder="Dê um nome claro ao registro"
              {...form.register("title")}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Data" htmlFor="reminder-date">
              <Input
                id="reminder-date"
                type="date"
                {...form.register("date")}
              />
            </FormField>
            <FormField label="Horário" htmlFor="reminder-time">
              <Input
                id="reminder-time"
                type="time"
                {...form.register("time")}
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

export function ReminderPermissionButton() {
  async function requestPermission() {
    if (!("Notification" in window)) {
      toast.error("Este navegador não oferece notificações.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      toast.success("Permissão concedida.");
    } else {
      toast.error("Permissão não concedida.");
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        void requestPermission();
      }}
    >
      <BellRing className="size-4" /> Permitir notificações do navegador
    </Button>
  );
}

export function ReminderToggleButton({
  reminderId,
  done,
}: {
  reminderId: string;
  done: boolean;
}) {
  const { run, pending } = useAction();
  return (
    <Button
      variant="outline"
      size="icon"
      disabled={pending}
      aria-label={done ? "Marcar lembrete como pendente" : "Concluir lembrete"}
      className={
        done
          ? "size-6 shrink-0 rounded-full border-primary bg-primary p-0 text-primary-foreground"
          : "size-6 shrink-0 rounded-full p-0"
      }
      onClick={() => {
        void run(() => toggleReminderAction(reminderId));
      }}
    >
      {done ? <Check className="size-3.5" /> : null}
    </Button>
  );
}
