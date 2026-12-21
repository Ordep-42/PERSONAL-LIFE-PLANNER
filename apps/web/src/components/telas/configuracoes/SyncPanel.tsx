"use client";

import { CloudOff, HardDrive, Wifi, WifiOff } from "lucide-react";
import { Card } from "@/components/ui";
import { useOnlineStatus } from "@/lib/hooks/useOnlineStatus";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { Switch } from "./Switch";

/** Seção "Sincronização": estado da rede e a preferência para quando o servidor existir. */
export function SyncPanel() {
  // Garante que os dados salvos no navegador foram carregados antes de ler ou gravar.
  useRehydrateStore(useWorkspaceStore);
  const online = useOnlineStatus();
  const syncEnabled = useWorkspaceStore((s) => s.integration.syncEnabled);
  const setIntegration = useWorkspaceStore((s) => s.setIntegration);
  const NetworkIcon = online ? Wifi : WifiOff;

  return (
    <Card as="section" aria-labelledby="sincronizacao-titulo" className="flex flex-col gap-4">
      <div>
        <h2 id="sincronizacao-titulo" className="text-[22px] font-semibold">
          Sincronização
        </h2>
        <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
          Sincronizar é manter os mesmos dados em mais de um aparelho. Isso depende do servidor, que
          entra na Fase 2.
        </p>
      </div>

      <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[15px]">
        <li className="flex items-center gap-2.5">
          <NetworkIcon size={18} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
          <span role="status">Rede: {online ? "Online" : "Offline"}</span>
        </li>
        <li className="flex items-center gap-2.5">
          <HardDrive size={18} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
          <span>Dados locais: disponíveis neste navegador</span>
        </li>
        <li className="flex items-center gap-2.5">
          <CloudOff size={18} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
          <span>Sincronização com o servidor: não conectada</span>
        </li>
      </ul>

      <div className="border-line flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-4">
        <div className="min-w-0 flex-[1_1_320px]">
          <p id="sincronizar-rotulo" className="text-ink text-[15px] font-semibold">
            Sincronizar quando o servidor estiver pronto
          </p>
          <p id="sincronizar-ajuda" className="text-muted mt-1 text-[14px] leading-normal">
            Esta opção só registra a sua preferência. Ela não inicia nenhuma sincronização agora.
          </p>
        </div>
        <Switch
          labelledBy="sincronizar-rotulo"
          describedBy="sincronizar-ajuda"
          checked={syncEnabled}
          onChange={(checked) => setIntegration({ syncEnabled: checked })}
        />
      </div>
    </Card>
  );
}
