"use client";

import { HardDrive, Wifi, WifiOff } from "lucide-react";
import { Card } from "@/components/ui";
import { useOnlineStatus } from "@/lib/hooks/useOnlineStatus";

/** Seção "Estado do dispositivo": rede e onde os dados ficam guardados. */
export function DevicePanel() {
  const online = useOnlineStatus();
  const NetworkIcon = online ? Wifi : WifiOff;

  return (
    <Card as="section" aria-labelledby="dispositivo-titulo" className="flex flex-col gap-3.5">
      <div>
        <h2 id="dispositivo-titulo" className="text-[22px] font-semibold">
          Estado do dispositivo
        </h2>
        <p className="text-muted mt-1.5 text-[15px] leading-normal">
          Informações deste navegador, neste aparelho.
        </p>
      </div>
      <dl className="m-0 flex flex-col gap-2.5 text-[15px]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <NetworkIcon size={18} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
          <dt className="text-muted">Conexão:</dt>
          {/* role="status": o leitor de tela avisa quando a rede cai ou volta. */}
          <dd role="status" className="text-ink m-0 font-semibold">
            {online ? "Online" : "Offline"}
          </dd>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <HardDrive size={18} strokeWidth={2} aria-hidden="true" className="text-ink-2" />
          <dt className="text-muted">Onde os dados ficam:</dt>
          <dd className="text-ink m-0">
            neste navegador (registros no localStorage, arquivos no IndexedDB)
          </dd>
        </div>
      </dl>
      <p className="text-ink-2 text-[14px] leading-normal">
        Os dados não passam de um aparelho para outro. Isso muda na Fase 2, quando o Planner ganha
        servidor, banco de dados e login. Até lá, use o backup para levar os dados para outro
        navegador.
      </p>
    </Card>
  );
}
