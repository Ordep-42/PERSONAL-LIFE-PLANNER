"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialWorkspace } from "@planner/shared/mocks/workspace";
import {
  workspaceDataSchema,
  type IntegrationSettings,
  type WorkspaceData,
} from "@planner/shared/schemas/workspace";
import { registerPersistedStore } from "@/lib/store/persist";

/** Chave usada no localStorage do navegador. */
export const WORKSPACE_STORAGE_KEY = "planner:dados";

/**
 * Nomes das listas do espaço pessoal (tasks, reminders, goals...).
 * Ficam de fora os campos que não são lista de registros com `id`.
 */
export type WorkspaceCollection = {
  [K in keyof WorkspaceData]: WorkspaceData[K] extends { id: string }[] ? K : never;
}[keyof WorkspaceData];

/** Tipo de um registro de uma lista. Ex.: WorkspaceRecord<"tasks"> é PersonalTask. */
export type WorkspaceRecord<K extends WorkspaceCollection> = WorkspaceData[K][number];

type WorkspaceActions = {
  /** Coloca um registro novo no começo da lista. */
  add: <K extends WorkspaceCollection>(collection: K, record: WorkspaceRecord<K>) => void;
  /** Muda alguns campos de um registro. */
  update: <K extends WorkspaceCollection>(
    collection: K,
    id: string,
    patch: Partial<WorkspaceRecord<K>>,
  ) => void;
  /** Apaga um registro. */
  remove: (collection: WorkspaceCollection, id: string) => void;
  addFolder: (name: string) => void;
  setReadingPosition: (docId: string, page: number) => void;
  setIntegration: (patch: Partial<IntegrationSettings>) => void;
  /** Troca tudo de uma vez (usado ao importar um backup). */
  replaceAll: (data: WorkspaceData) => void;
  /** Volta para os dados de exemplo. */
  reset: () => void;
};

export type WorkspaceState = WorkspaceData & WorkspaceActions;

/** Tira as funções e devolve só os dados (para o backup e para a busca). */
export function pickWorkspaceData(state: WorkspaceState): WorkspaceData {
  return workspaceDataSchema.parse(state);
}

/**
 * Store do espaço pessoal. Fica salvo no localStorage (Fase 1), na chave "planner:dados".
 * Na Fase 2 estas listas passam a vir do banco de dados.
 *
 * Como usar numa tela:
 *   const tasks = useWorkspaceStore((s) => s.tasks);
 *   const add = useWorkspaceStore((s) => s.add);
 *   add("tasks", { id: newId(), ... });
 */
export const useWorkspaceStore = registerPersistedStore(
  create<WorkspaceState>()(
    persist(
      (set) => ({
        ...initialWorkspace,
        add: (collection, record) =>
          set(
            (state) =>
              ({ [collection]: [record, ...state[collection]] }) as Partial<WorkspaceState>,
          ),
        update: (collection, id, patch) =>
          set(
            (state) =>
              ({
                [collection]: state[collection].map((item) =>
                  item.id === id ? { ...item, ...patch } : item,
                ),
              }) as Partial<WorkspaceState>,
          ),
        remove: (collection, id) =>
          set(
            (state) =>
              ({
                [collection]: state[collection].filter((item) => item.id !== id),
              }) as Partial<WorkspaceState>,
          ),
        addFolder: (name) =>
          set((state) => {
            const clean = name.trim();
            if (!clean || state.folders.includes(clean)) return state;
            return { folders: [...state.folders, clean] };
          }),
        setReadingPosition: (docId, page) =>
          set((state) => ({ readingPositions: { ...state.readingPositions, [docId]: page } })),
        setIntegration: (patch) =>
          set((state) => ({ integration: { ...state.integration, ...patch } })),
        replaceAll: (data) => set(data),
        reset: () => set(initialWorkspace),
      }),
      {
        name: WORKSPACE_STORAGE_KEY,
        version: 1,
        skipHydration: true,
        partialize: (state) => pickWorkspaceData(state),
        // Se o que está salvo não estiver no formato certo, fica com os dados de exemplo.
        merge: (persisted, current) => {
          const parsed = workspaceDataSchema.safeParse({
            ...initialWorkspace,
            ...(persisted as object),
          });
          return parsed.success ? { ...current, ...parsed.data } : current;
        },
      },
    ),
  ),
);

/** Gera um id novo para um registro. Chame só dentro de uma ação (clique), nunca ao desenhar a tela. */
export function newId(prefix: string): string {
  return `${prefix}-${randomHex()}`;
}

/**
 * Oito caracteres aleatórios.
 * Não usa crypto.randomUUID porque o navegador só oferece essa função em https ou em localhost.
 * Quem abre o app pelo IP da rede (http://192.168...) ficaria sem conseguir criar nada.
 */
function randomHex(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
