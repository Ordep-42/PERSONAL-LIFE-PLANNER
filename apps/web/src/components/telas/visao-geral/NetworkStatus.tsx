"use client";

import { Wifi, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/hooks/useOnlineStatus";

/**
 * Diz se o navegador está com rede. O texto muda junto com o ícone (não depende de cor).
 * Sem rede o app continua funcionando, porque os dados desta fase ficam no navegador.
 */
export function NetworkStatus() {
  const online = useOnlineStatus();
  const Icon = online ? Wifi : WifiOff;
  return (
    <span
      role="status"
      className="border-border bg-surface text-ink inline-flex min-h-9 items-center gap-2 rounded-full border px-3 font-mono text-[12px] uppercase"
    >
      <Icon size={14} strokeWidth={2} aria-hidden="true" />
      {online ? "Online" : "Offline · dados locais"}
    </span>
  );
}
