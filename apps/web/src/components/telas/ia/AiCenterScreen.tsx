import { PageShell } from "@/components/layout/PageShell";
import { PageHeader, PageTabs } from "@/components/ui";
import { AiChat } from "./AiChat";
import { AssistantCards } from "./AssistantCards";
import { AI_TABS } from "./tabs";

/**
 * Tela Central de IA. Veio do app do grupo (V3, página "Central de IA").
 * Descreve os assistentes planejados e permite conversar com uma IA configurada pela pessoa.
 */
export function AiCenterScreen() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Estudos"
        title="Central de IA"
        description="Aqui ficam os assistentes de estudo e de planejamento. Nesta fase só a conversa abaixo funciona, e só depois de você configurar uma IA."
      />
      <PageTabs label="Partes da Central de IA" tabs={AI_TABS} />

      <section aria-labelledby="assistentes-titulo" className="flex flex-col gap-3.5">
        <h2 id="assistentes-titulo" className="text-[22px] font-semibold">
          Assistentes planejados
        </h2>
        <AssistantCards />
      </section>

      <AiChat />
    </PageShell>
  );
}
