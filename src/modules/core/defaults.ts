import type { IntegrationSettings, Preference, State } from "./types";

export const DEFAULT_FOLDERS = [
  "Geral",
  "Acadêmico",
  "Pesquisa",
  "Pessoal",
] as const;

export const defaultPreference: Preference = {
  theme: "light",
  density: "comfortable",
  font: "Inter",
  weekStart: "monday",
  fontSize: 14,
  palette: "forest",
  customPrimary: "#31563c",
  customAccent: "#e9f1e9",
};

export const defaultIntegration: IntegrationSettings = {
  apiBaseUrl: "",
  aiProvider: "openai-compatible",
  model: "",
  authMode: "backend",
  syncEnabled: false,
};

export function emptyState(): State {
  return {
    tasks: [],
    projects: [],
    notes: [],
    goals: [],
    habits: [],
    studies: [],
    events: [],
    docs: [],
    reminders: [],
    annotations: [],
    automations: [],
    folders: [...DEFAULT_FOLDERS],
    preferences: { ...defaultPreference },
    readingPositions: {},
  };
}
