/**
 * Ajuda para os stores que ficam salvos no navegador (localStorage).
 *
 * Por que existe: o servidor monta a página sem conhecer o localStorage.
 * Se o store lesse o localStorage logo de cara, o HTML do servidor e o do navegador
 * ficariam diferentes (erro de "hidratação"). Então cada store salvo usa
 * `skipHydration: true` e se registra aqui. O componente <StoreHydration /> (no layout raiz)
 * carrega todos eles depois que a página aparece.
 */

type Rehydratable = { persist: { rehydrate: () => void | Promise<void> } };

const registered = new Set<Rehydratable>();

export function registerPersistedStore<T extends Rehydratable>(store: T): T {
  registered.add(store);
  return store;
}

export function rehydrateAllStores(): void {
  for (const store of registered) {
    void store.persist.rehydrate();
  }
}
