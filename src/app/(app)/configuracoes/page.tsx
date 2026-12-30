import { HardDrive, ShieldCheck } from "lucide-react";

import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getPreferencesForUser } from "@/modules/planner/queries";

import {
  OnlineStatus,
  PreferencesForm,
  SettingsDataActions,
} from "./settings-client";

export default async function SettingsPage() {
  const user = await requireUser();
  const preferences = await getPreferencesForUser(user.id);
  const item = findNavItem("/configuracoes");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Aparência
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Preferências salvas na sua conta.
            </p>
            <PreferencesForm preferences={preferences} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Dados e portabilidade
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Faça cópias de segurança e restaure os dados da sua conta.
              </p>
              <SettingsDataActions />
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                O backup inclui os dados da sua conta e os arquivos armazenados
                no servidor. Guarde o JSON em local seguro.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 sm:p-6">
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Estado do ambiente
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Informações da conta e da conexão.
              </p>
              <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                <OnlineStatus />
                <span className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                  <HardDrive className="size-4" /> Persistência: PostgreSQL
                </span>
                <span className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                  <ShieldCheck className="size-4" /> Conta atual: {user.name}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Os dados ficam salvos no PostgreSQL e vinculados à sua conta
                autenticada. Outras contas não acessam seus registros.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
