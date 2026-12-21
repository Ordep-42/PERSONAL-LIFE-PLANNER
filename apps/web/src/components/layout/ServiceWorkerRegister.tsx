"use client";

import { useEffect } from "react";

/**
 * Componente sem tela: registra o service worker (public/sw.js), que deixa o app abrir sem rede.
 * Só em produção (`pnpm build` + `pnpm start`). Em desenvolvimento ele não é registrado,
 * porque guardaria cópias antigas das telas enquanto o código muda.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return null;
}
