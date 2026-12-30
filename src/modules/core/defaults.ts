import type { IntegrationSettings, Preference, State } from "./types";

export const PALETTE_COLORS: Record<string, readonly [string, string]> = {
  forest: ["#31563c", "#e9f1e9"],
  sage: ["#678b5b", "#edf2ec"],
  ocean: ["#41677a", "#e8f0f4"],
  ametyst: ["#3e2c4e", "#e3d1ff"],
};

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
