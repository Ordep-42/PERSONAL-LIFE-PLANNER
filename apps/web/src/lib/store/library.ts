"use client";

import { create } from "zustand";
import { sameCollection, type CollectionFilter, type KindFilter } from "@/lib/library";

type LibraryState = {
  /** Texto digitado na busca. */
  query: string;
  /** Filtro em pílula (Tudo, Livros...). */
  kind: KindFilter;
  /** Coleção escolhida na coluna da esquerda, ou `null`. */
  collection: CollectionFilter;
  setQuery: (query: string) => void;
  setKind: (kind: KindFilter) => void;
  /** Clicar na coleção já escolhida tira o filtro. */
  toggleCollection: (collection: CollectionFilter) => void;
};

/** Store dos filtros da Biblioteca (em memória). */
export const useLibraryStore = create<LibraryState>()((set) => ({
  query: "",
  kind: "tudo",
  collection: null,
  setQuery: (query) => set({ query }),
  setKind: (kind) => set({ kind }),
  toggleCollection: (collection) =>
    set((state) => ({
      collection: sameCollection(state.collection, collection) ? null : collection,
    })),
}));
