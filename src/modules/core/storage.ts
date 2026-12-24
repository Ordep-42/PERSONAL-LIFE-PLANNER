import type {
  AcademicState,
  IntegrationSettings,
  Person,
  Preference,
  State,
} from "./types";
import { parseFileSize, today } from "./utils";

export const STORE = "plp-v3-state";
export const ACADEMIC_STORE = "plp-academic-v1";
export const INTEGRATION_STORE = "plp-integration-v1";

const initialPreferences: Record<Person, Preference> = {
  Larissa: {
    theme: "light",
    density: "comfortable",
    font: "Inter",
    weekStart: "monday",
    fontSize: 14,
    palette: "forest",
    customPrimary: "#31563c",
    customAccent: "#e9f1e9",
  },
  Pedro: {
    theme: "light",
    density: "comfortable",
    font: "Inter",
    weekStart: "monday",
    fontSize: 14,
    palette: "forest",
    customPrimary: "#31563c",
    customAccent: "#e9f1e9",
  },
};

export const initial: State = {
  tasks: [
    {
      id: "t01",
      title: "Revisar Geometria Analítica",
      description: "Vetores, retas, planos e produto misto.",
      category: "Universidade",
      date: today(),
      priority: "Alta",
      done: false,
      owner: "Larissa",
      project: "Estudos",
      tags: ["estudo"],
      status: "Não iniciada",
      estimate: 60,
      actual: 0,
    },
    {
      id: "t02",
      title: "Organizar referências da pesquisa",
      description: "Conferir artigos e atualizar bibliografia.",
      category: "Pesquisa",
      date: today(),
      priority: "Média",
      done: false,
      owner: "Larissa",
      project: "Pesquisa",
      tags: ["pesquisa"],
      status: "Em andamento",
      estimate: 45,
      actual: 0,
    },
    {
      id: "t03",
      title: "Planejar a próxima semana",
      description: "Revisar compromissos e distribuir tarefas.",
      category: "Pessoal",
      date: today(),
      priority: "Baixa",
      done: true,
      owner: "Larissa",
      project: "Pessoal",
      tags: [],
      status: "Concluída",
      estimate: 20,
      actual: 15,
    },
  ],
  projects: [
    {
      id: "p01",
      name: "Personal Life Planner",
      description: "Construção da plataforma pessoal integrada.",
      color: "#78977d",
      progress: 38,
      status: "Em andamento",
      owner: "Larissa",
      deadline: "2027-02-20",
    },
  ],
  notes: [
    {
      id: "n01",
      title: "Ideias da semana",
      body: "Priorizar as entregas importantes, reservar blocos de concentração e deixar espaço para imprevistos.",
      tag: "Planejamento",
      updated: "Hoje",
      owner: "Larissa",
      notebook: "Pessoal",
    },
  ],
  goals: [
    {
      id: "g01",
      title: "Manter consistência nos estudos",
      why: "Quatro sessões de estudo por semana.",
      progress: 50,
      target: "4 sessões/semana",
      owner: "Larissa",
    },
  ],
  habits: [
    {
      id: "h01",
      name: "Planejar o dia",
      frequency: "Diário",
      streak: 4,
      checked: false,
      owner: "Larissa",
      target: 1,
      unit: "vez",
    },
  ],
  studies: [
    {
      id: "s01",
      title: "Revisão de vetores",
      subject: "Geometria Analítica",
      kind: "Revisão",
      date: today(),
      minutes: 45,
      done: true,
      owner: "Larissa",
    },
  ],
  events: [
    {
      id: "e01",
      title: "Bloco de estudo",
      date: today(),
      time: "09:00",
      endTime: "10:00",
      kind: "Estudo",
      owner: "Larissa",
      description: "",
      allDay: false,
      location: "",
      tags: [],
    },
  ],
  docs: [],
  reminders: [],
  annotations: [],
  automations: [],
  folders: ["Geral", "Acadêmico", "Pesquisa", "Pessoal"],
  readingPositions: {},
  preferences: initialPreferences,
};

export const defaultAcademic: AcademicState = {
  courses: [],
  assessments: [],
};

export const defaultIntegration: IntegrationSettings = {
  apiBaseUrl: "",
  aiProvider: "openai-compatible",
  model: "",
  authMode: "backend",
  syncEnabled: false,
};

type LegacyPreferences = Partial<Record<Person, Partial<Preference>>>;

type LegacyState = Partial<{
  tasks: State["tasks"];
  projects: State["projects"];
  notes: State["notes"];
  goals: State["goals"];
  habits: State["habits"];
  studies: State["studies"];
  events: State["events"];
  docs: State["docs"];
  reminders: State["reminders"];
  annotations: State["annotations"];
  automations: State["automations"];
  folders: string[];
  preferences: LegacyPreferences;
  readingPositions: Record<string, number>;
}>;

export function readAcademic(): AcademicState {
  try {
    const raw = localStorage.getItem(ACADEMIC_STORE);
    if (!raw) {
      return defaultAcademic;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return defaultAcademic;
    }
    const data = parsed as Record<string, unknown>;
    const courses: unknown = data["courses"];
    const assessments: unknown = data["assessments"];
    return {
      courses: Array.isArray(courses)
        ? (courses as AcademicState["courses"])
        : [],
      assessments: Array.isArray(assessments)
        ? (assessments as AcademicState["assessments"])
        : [],
    };
  } catch {
    return defaultAcademic;
  }
}

export function readIntegration(): IntegrationSettings {
  try {
    const raw = localStorage.getItem(INTEGRATION_STORE);
    if (!raw) {
      return defaultIntegration;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return defaultIntegration;
    }
    const data = parsed as Record<string, unknown>;
    return {
      apiBaseUrl:
        typeof data["apiBaseUrl"] === "string" ? data["apiBaseUrl"] : "",
      aiProvider:
        typeof data["aiProvider"] === "string"
          ? data["aiProvider"]
          : "openai-compatible",
      model: typeof data["model"] === "string" ? data["model"] : "",
      authMode:
        typeof data["authMode"] === "string" ? data["authMode"] : "backend",
      syncEnabled: data["syncEnabled"] === true,
    };
  } catch {
    return defaultIntegration;
  }
}

export function readState(): State {
  try {
    const current = localStorage.getItem(STORE);
    const legacy = localStorage.getItem("plp-v2-state");
    const raw = current || legacy;
    if (!raw) {
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    const v = parsed as LegacyState;
    const migrated: State = {
      ...initial,
      ...v,
      tasks: (v.tasks || initial.tasks).map((t) => ({
        ...t,
        tags: t.tags || [],
        status: t.status || (t.done ? "Concluída" : "Não iniciada"),
        estimate: t.estimate || 0,
        actual: t.actual || 0,
      })),
      notes: (v.notes || initial.notes).map((n) => ({
        ...n,
        notebook: n.notebook || "Pessoal",
      })),
      habits: (v.habits || initial.habits).map((h) => ({
        ...h,
        target: h.target || 1,
        unit: h.unit || "vez",
      })),
      events: (v.events || initial.events).map((e) => ({
        ...e,
        endTime: e.endTime || e.time || "10:00",
        description: e.description || "",
        allDay: !!e.allDay,
        location: e.location || "",
        tags: e.tags || [],
      })),
      docs: (v.docs || initial.docs).map((f) => ({
        ...f,
        size: typeof f.size === "number" ? f.size : parseFileSize(f.size),
        tags: f.tags || [],
        folder: f.folder || "Geral",
        source: f.source || "file",
      })),
      reminders: v.reminders || [],
      annotations: v.annotations || [],
      automations: v.automations || [],
      folders: v.folders || initial.folders,
      preferences: {
        ...initial.preferences,
        ...v.preferences,
        Larissa: {
          ...initial.preferences.Larissa,
          ...(v.preferences?.Larissa || {}),
        },
        Pedro: {
          ...initial.preferences.Pedro,
          ...(v.preferences?.Pedro || {}),
        },
      },
      readingPositions: v.readingPositions || {},
    };
    if (!current && legacy) {
      localStorage.setItem(STORE, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return initial;
  }
}
