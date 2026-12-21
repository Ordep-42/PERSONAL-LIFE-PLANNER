import { integrations } from "@planner/shared/mocks/integrations";
import { PageShell } from "@/components/layout/PageShell";
import { PageHeader } from "@/components/ui";
import { IntegrationCard } from "./IntegrationCard";

/** Tela "Importar e conectar" (DESIGN.md 5.14). Estática na Fase 1. */
export function ImportScreen() {
  return (
    <PageShell>
      <PageHeader
        title="Importar e conectar"
        description={
          <span className="text-ink-2">
            O quadro, as notas, os projetos e a IA de estudo são do próprio Planner. Aqui você traz
            o que já tem nos apps antigos, uma vez ou mantendo conectado durante a mudança.
          </span>
        }
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] gap-[18px]">
        {integrations.map((app) => (
          <IntegrationCard key={app.id} app={app} />
        ))}
      </div>
    </PageShell>
  );
}
