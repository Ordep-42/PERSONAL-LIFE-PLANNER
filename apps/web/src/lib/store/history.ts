"use client";

import { create } from "zustand";
import type { Activity } from "@planner/shared/schemas/activity";
import { historyActivities } from "@planner/shared/mocks/history";
import type { HistoryFilter } from "@/lib/history";

type HistoryStore = {
  activities: Activity[];
  filter: HistoryFilter;
  setFilter: (filter: HistoryFilter) => void;
};

/** Store do Histórico (em memória). Na Fase 2 as atividades vêm do banco. */
export const useHistoryStore = create<HistoryStore>()((set) => ({
  activities: historyActivities,
  filter: "tudo",
  setFilter: (filter) => set({ filter }),
}));
