"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Upload, Wifi, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { PALETTE_COLORS } from "@/modules/core/defaults";
import type { Preference } from "@/modules/core/types";
import { downloadBlob, today } from "@/modules/core/utils";
import { updatePreferencesAction } from "@/modules/planner/actions";
import { resetUserDataAction } from "@/modules/planner/backup-actions";

const settingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  density: z.enum(["comfortable", "compact"]),
  font: z.string().trim().min(1),
  fontSize: z.number().int().min(10).max(32),
  weekStart: z.enum(["monday", "sunday"]),
  palette: z.enum(["forest", "sage", "ocean", "ametyst", "custom"]),
  customPrimary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  customAccent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
type SettingsValues = z.infer<typeof settingsSchema>;

function toFormValues(preferences: Preference): SettingsValues {
  return {
    theme:
      preferences.theme === "dark" || preferences.theme === "system"
        ? preferences.theme
        : "light",
    density: preferences.density === "compact" ? "compact" : "comfortable",
    font: preferences.font || "Inter",
    fontSize: preferences.fontSize ?? 14,
    weekStart: preferences.weekStart === "sunday" ? "sunday" : "monday",
    palette:
      preferences.palette === "sage" ||
      preferences.palette === "ocean" ||
      preferences.palette === "ametyst" ||
      preferences.palette === "custom"
        ? preferences.palette
        : "forest",
    customPrimary: preferences.customPrimary || "#31563c",
    customAccent: preferences.customAccent || "#e9f1e9",
  };
}

export function PreferencesForm({ preferences }: { preferences: Preference }) {
  const { run, pending } = useAction();
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toFormValues(preferences),
  });

  useEffect(() => {
    form.reset(toFormValues(preferences));
  }, [preferences, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    await run(() => updatePreferencesAction(values), {
      success: "Preferências salvas.",
    });
  });

  return (
    <form
      className="mt-4 space-y-4"
      noValidate
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Tema" htmlFor="settings-theme">
          <Controller
            control={form.control}
            name="theme"
            render={({ field }) => (
              <SelectControl
                id="settings-theme"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "light", label: "Claro" },
                  { value: "dark", label: "Escuro" },
                  { value: "system", label: "Automático" },
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Densidade" htmlFor="settings-density">
          <Controller
            control={form.control}
            name="density"
            render={({ field }) => (
              <SelectControl
                id="settings-density"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "comfortable", label: "Confortável" },
                  { value: "compact", label: "Compacta" },
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Fonte" htmlFor="settings-font">
          <Controller
            control={form.control}
            name="font"
            render={({ field }) => (
              <SelectControl
                id="settings-font"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "Inter", label: "Inter" },
                  { value: "Arial", label: "Arial" },
                  { value: "Georgia", label: "Georgia" },
                  { value: "system-ui", label: "system-ui" },
                ]}
              />
            )}
          />
        </FormField>
        <FormField label="Início da semana" htmlFor="settings-week">
          <Controller
            control={form.control}
            name="weekStart"
            render={({ field }) => (
              <SelectControl
                id="settings-week"
                value={field.value}
                onValueChange={field.onChange}
                options={[
                  { value: "monday", label: "Segunda-feira" },
                  { value: "sunday", label: "Domingo" },
                ]}
              />
            )}
          />
        </FormField>
      </div>
      <FormField
        label={`Tamanho da fonte (${form.watch("fontSize")}px)`}
        htmlFor="settings-font-size"
      >
        <Controller
          control={form.control}
          name="fontSize"
          render={({ field }) => (
            <input
              id="settings-font-size"
              type="range"
              min="10"
              max="24"
              step="1"
              value={field.value}
              onChange={(event) => field.onChange(Number(event.target.value))}
              className="w-full accent-primary"
            />
          )}
        />
      </FormField>
      <FormField label="Paleta" htmlFor="settings-palette">
        <Controller
          control={form.control}
          name="palette"
          render={({ field }) => (
            <SelectControl
              id="settings-palette"
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
                const colors = PALETTE_COLORS[value];
                if (colors) {
                  form.setValue("customPrimary", colors[0]);
                  form.setValue("customAccent", colors[1]);
                }
              }}
              options={[
                { value: "forest", label: "Verde-floresta (original)" },
                { value: "sage", label: "Sálvia" },
                { value: "ocean", label: "Azul sereno" },
                { value: "ametyst", label: "Ametista" },
                { value: "custom", label: "Personalizada" },
              ]}
            />
          )}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Cor principal" htmlFor="settings-primary">
          <Input
            id="settings-primary"
            type="color"
            className="h-10 p-1"
            {...form.register("customPrimary", {
              onChange: () => form.setValue("palette", "custom"),
            })}
          />
        </FormField>
        <FormField label="Cor de destaque" htmlFor="settings-accent">
          <Input
            id="settings-accent"
            type="color"
            className="h-10 p-1"
            {...form.register("customAccent", {
              onChange: () => form.setValue("palette", "custom"),
            })}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : "Salvar preferências"}
      </Button>
    </form>
  );
}

export function SettingsDataActions() {
  const [resetOpen, setResetOpen] = useState(false);
  const { run, pending } = useAction();

  async function exportBackup() {
    try {
      const response = await fetch("/api/backup");
      if (!response.ok) {
        throw new Error("Falha ao exportar backup.");
      }
      const blob = await response.blob();
      downloadBlob(blob, `personal-life-planner-backup-${today()}.json`);
      toast.success("Backup exportado.");
    } catch {
      toast.error("Não foi possível exportar o backup.");
    }
  }

  async function importBackup(file: File) {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const response = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        toast.error(result.error ?? "Não foi possível importar o backup.");
        return;
      }
      toast.success("Backup importado.");
      window.location.reload();
    } catch {
      toast.error("Não foi possível importar esse backup.");
    }
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={() => {
            void exportBackup();
          }}
        >
          <Download className="size-4" /> Exportar backup completo
        </Button>
        <Button type="button" variant="outline" asChild>
          <label className="cursor-pointer">
            <Upload className="size-4" /> Importar backup
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void importBackup(file);
                }
                event.currentTarget.value = "";
              }}
            />
          </label>
        </Button>
      </div>
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="mt-4 border-destructive/30 text-destructive hover:text-destructive"
          >
            Apagar dados da conta
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar todos os dados da conta?</AlertDialogTitle>
            <AlertDialogDescription>
              Tarefas, projetos, notas, arquivos e demais registros serão
              removidos. Esta ação não pode ser desfeita sem backup.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={(event) => {
                event.preventDefault();
                void run(() => resetUserDataAction(), {
                  success: "Dados da conta apagados.",
                  onSuccess: () => setResetOpen(false),
                });
              }}
            >
              Apagar dados
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function OnlineStatus() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return (
    <span className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
      {online ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}{" "}
      Conexão: {online ? "Online" : "Offline"}
    </span>
  );
}
