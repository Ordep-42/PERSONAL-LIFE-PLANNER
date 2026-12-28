import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getAutomationsForUser } from "@/modules/planner/queries";

import {
  AutomationSwitch,
  CreateAutomationForm,
  RunAutomationsButton,
} from "./automations-client";

export default async function AutomationsPage() {
  const userId = await requireUserId();
  const automations = await getAutomationsForUser(userId);
  const item = findNavItem("/automacoes");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Regras do servidor
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Automações simples executadas pela sua conta quando você aciona ou
              utiliza o Planner.
            </p>
          </div>
          <CreateAutomationForm />
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Modelo disponível: quando houver tarefas com prazo hoje, criar um
            lembrete na central. Gatilhos e ações adicionais exigem o motor de
            automação no backend.
          </p>
          <div className="mt-4 space-y-2">
            {automations.map((automation) => (
              <div
                key={automation.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
              >
                <div className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold text-foreground">
                    {automation.name}
                  </b>
                  <span className="text-xs text-muted-foreground">
                    Se houver tarefa com prazo hoje → criar lembrete
                  </span>
                </div>
                <AutomationSwitch
                  automationId={automation.id}
                  enabled={automation.enabled}
                  label={`Ativar automação ${automation.name}`}
                />
                <DeleteRecordButton
                  entityKey="automations"
                  id={automation.id}
                  ariaLabel="Excluir automação"
                  title="Excluir automação?"
                />
              </div>
            ))}
          </div>
          <RunAutomationsButton />
        </CardContent>
      </Card>
    </div>
  );
}
