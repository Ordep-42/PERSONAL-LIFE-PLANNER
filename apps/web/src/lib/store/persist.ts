import { useEffect } from "react";

/**
 * Ajuda para os stores que ficam salvos no navegador (localStorage).
 *
 * Por que existe: o servidor monta a página sem conhecer o localStorage.
 * Se o store lesse o localStorage logo de cara, o HTML do servidor e o do navegador
 * ficariam diferentes (erro de "hidratação"). Então cada store salvo usa
 * `skipHydration: true` e só carrega o que foi salvo DEPOIS que a tela aparece.
 *
 * Duas formas de carregar:
 * 1. `registerPersistedStore` + <StoreHydration /> (layout raiz): para stores usados no app
 *    inteiro, como o modo de tela.
 * 2. `useRehydrateStore(store)`: para stores de UMA tela (ex.: cronômetro de foco). O código
 *    dessa tela pode chegar ao navegador depois do layout raiz, então a própria tela pede
 *    para carregar.
 */

type Rehydratable = {
  persist: { rehydrate: () => void | Promise<void>; hasHydrated: () => boolean };
};

const registered = new Set<Rehydratable>();

export function registerPersistedStore<T extends Rehydratable>(store: T): T {
  registered.add(store);
  return store;
}

export function rehydrateAllStores(): void {
  for (const store of registered) {
    if (!store.persist.hasHydrated()) void store.persist.rehydrate();
  }
}

/** Carrega do localStorage o que este store salvou, uma vez, depois que a tela aparece. */
export function useRehydrateStore(store: Rehydratable): void {
  useEffect(() => {
    if (!store.persist.hasHydrated()) void store.persist.rehydrate();
  }, [store]);
}
