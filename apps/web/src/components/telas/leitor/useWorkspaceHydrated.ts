"use client";

import { useSyncExternalStore } from "react";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";

/**
 * Carrega (se ainda não carregou) o que o espaço pessoal salvou no navegador e diz se já terminou.
 *
 * Por que a tela pede para carregar: o código de uma tela pode chegar ao navegador DEPOIS
 * do layout raiz, que é quem carrega os stores salvos. Sem este pedido, o store ficaria com
 * os dados de exemplo e o primeiro registro criado apagaria o que estava salvo.
 *
 * Antes de terminar, as listas ainda estão com os dados de exemplo; uma tela que procura um
 * registro pelo id precisa esperar o `true`. No servidor o valor é sempre `false`.
 */
export function useWorkspaceHydrated(): boolean {
  useRehydrateStore(useWorkspaceStore);
  return useSyncExternalStore(
    (onChange) => useWorkspaceStore.persist.onFinishHydration(onChange),
    () => useWorkspaceStore.persist.hasHydrated(),
    () => false,
  );
}
