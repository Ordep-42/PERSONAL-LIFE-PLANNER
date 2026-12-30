import { LogOut, ShieldCheck } from "lucide-react";

import { PageHeading } from "@/components/app/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { logoutAction } from "@/modules/auth/actions";
import { requireUser } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getIntegrationForUser } from "@/modules/planner/queries";

import { IntegrationForm } from "./account-client";

export default async function AccountPage() {
  const user = await requireUser();
  const integration = await getIntegrationForUser(user.id);
  const item = findNavItem("/conta");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Conta e autenticação
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Sessão gerenciada pelo Auth.js com validação no servidor.
            </p>
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-accent p-4 text-accent-foreground">
              <ShieldCheck className="mt-0.5 size-5 shrink-0" />
              <div>
                <b className="text-sm font-semibold">Autenticação ativa</b>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Você está autenticado com uma sessão JWT em cookie HttpOnly.
                  Todas as páginas do Planner exigem login.
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-3 rounded-xl border border-border p-4">
              <div>
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground">
                  Nome
                </span>
                <b className="text-sm font-semibold text-foreground">
                  {user.name}
                </b>
              </div>
              <div>
                <span className="block text-xs font-semibold tracking-wide text-muted-foreground">
                  E-mail
                </span>
                <b className="text-sm font-semibold text-foreground">
                  {user.email}
                </b>
              </div>
              <form action={logoutAction}>
                <Button type="submit" variant="outline">
                  <LogOut className="size-4" /> Sair da conta
                </Button>
              </form>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Os dados do Planner são persistidos no PostgreSQL e isolados por
              conta autenticada.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Integração e API
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Configuração usada pela Central de IA e pela URL base da API.
            </p>
            <IntegrationForm integration={integration} />
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              A chave de API não é salva no banco: informe-a apenas na Central
              de IA durante a sessão. A sincronização entre dispositivos ainda
              não é executada.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
