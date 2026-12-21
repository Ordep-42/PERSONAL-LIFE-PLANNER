import { PageShell } from "@/components/layout/PageShell";
import { ButtonLink, Card, PageHeader, PageTabs } from "@/components/ui";
import { AppearancePanel } from "./AppearancePanel";
import { DataPanel } from "./DataPanel";
import { DevicePanel } from "./DevicePanel";
import { SETTINGS_TABS } from "./tabs";

/**
 * Tela Configurações. Veio do app do grupo (V3, página "Configurações"):
 * aparência, backup dos dados e estado do dispositivo.
 */
export function SettingsScreen() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Ajustes"
        title="Configurações"
        description="Aparência, cópia de segurança dos dados e informações deste aparelho."
      />
      <PageTabs label="Partes de Configurações" tabs={SETTINGS_TABS} />

      <Card as="section" aria-labelledby="aparencia-titulo" className="flex flex-col gap-4">
        <div>
          <h2 id="aparencia-titulo" className="text-[22px] font-semibold">
            Aparência
          </h2>
          <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
            As cores, a quantidade de coisas na tela e o movimento são escolhidos em Modos de tela.
          </p>
        </div>
        <AppearancePanel />
        <div>
          <ButtonLink href="/modos" variant="secondary">
            Modos de tela e paletas
          </ButtonLink>
        </div>
      </Card>

      <DataPanel />
      <DevicePanel />
    </PageShell>
  );
}
