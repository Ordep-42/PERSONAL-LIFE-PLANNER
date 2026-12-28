"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FormField } from "@/components/app/form-field";
import { SelectControl } from "@/components/app/select-control";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import type { IntegrationSettings } from "@/modules/core/types";
import { updateIntegrationSettingsAction } from "@/modules/planner/actions";

const settingsSchema = z.object({
  apiBaseUrl: z.string(),
  aiProvider: z.string().min(1),
  model: z.string(),
  syncEnabled: z.boolean(),
});
type SettingsValues = z.infer<typeof settingsSchema>;

export function IntegrationForm({
  integration,
}: {
  integration: IntegrationSettings;
}) {
  const { run, pending } = useAction();
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      apiBaseUrl: integration.apiBaseUrl,
      aiProvider: integration.aiProvider,
      model: integration.model,
      syncEnabled: integration.syncEnabled,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    await run(
      () =>
        updateIntegrationSettingsAction({
          apiBaseUrl: values.apiBaseUrl,
          aiProvider: values.aiProvider,
          model: values.model,
          authMode: integration.authMode,
          syncEnabled: values.syncEnabled,
        }),
      { success: "Configurações salvas." },
    );
  });

  return (
    <form
      className="mt-4 space-y-4"
      noValidate
      onSubmit={(event) => {
        void onSubmit(event);
      }}
    >
      <FormField label="URL base da API" htmlFor="api-base-url">
        <Input
          id="api-base-url"
          placeholder="https://api.seudominio.com/v1"
          {...form.register("apiBaseUrl")}
        />
      </FormField>
      <FormField label="Provedor de IA" htmlFor="ai-provider">
        <Controller
          control={form.control}
          name="aiProvider"
          render={({ field }) => (
            <SelectControl
              id="ai-provider"
              value={field.value}
              onValueChange={field.onChange}
              options={[
                {
                  value: "openai-compatible",
                  label: "API compatível com OpenAI",
                },
                { value: "custom", label: "Endpoint personalizado" },
              ]}
            />
          )}
        />
      </FormField>
      <FormField label="Modelo" htmlFor="ai-model">
        <Input
          id="ai-model"
          placeholder="Identificador do modelo"
          {...form.register("model")}
        />
      </FormField>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
        <span className="text-sm text-foreground">
          Preferência de sincronização entre dispositivos
        </span>
        <Controller
          control={form.control}
          name="syncEnabled"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-label="Preferência de sincronização"
            />
          )}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : "Salvar configurações"}
      </Button>
    </form>
  );
}
