import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink, Card, PageHeader, PageTabs } from "@/components/ui";
import { AiProviderPanel } from "./AiProviderPanel";
import { SyncPanel } from "./SyncPanel";
import { SETTINGS_TABS } from "./tabs";

/**
 * Tela Conta e sincronização. Veio do app do grupo (V3, página "Conta e sincronização").
 *
 * O que NÃO veio de propósito: a troca de perfil Larissa/Pedro e o formulário de senha.
 * O próprio grupo escreveu que aquilo não é autenticação. Aqui o login de verdade
 * (Auth.js, só por convite) entra na Fase 2 e já tem a tela /entrar.
 */
export function AccountScreen() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Ajustes"
        title="Conta e sincronização"
        description="Como o Planner guarda os seus dados hoje e o que muda quando o servidor existir."
      />
      <PageTabs label="Partes de Configurações" tabs={SETTINGS_TABS} />

      <Card as="section" aria-labelledby="conta-titulo" className="flex flex-col gap-3.5">
        <h2 id="conta-titulo" className="text-[22px] font-semibold">
          Conta
        </h2>
        <p className="text-ink-2 max-w-[720px] text-[15px] leading-normal">
          Hoje o Planner funciona sem conta. Os dados ficam só neste navegador, e qualquer pessoa
          que usar este navegador vê os mesmos dados.
        </p>
        <p className="text-ink-2 max-w-[720px] text-[15px] leading-normal">
          O login com e-mail e senha entra na Fase 2, com o Auth.js. O cadastro será só por convite,
          para o grupo de 5 pessoas. A partir daí cada pessoa vê apenas os próprios dados.
        </p>
        <div>
          <ButtonLink href="/entrar" variant="secondary">
            Ver a tela Entrar
          </ButtonLink>
        </div>
      </Card>

      <SyncPanel />
      <AiProviderPanel />
    </PageShell>
  );
}
