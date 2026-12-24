import {
  Activity,
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  HardDrive,
  Inbox,
  LayoutDashboard,
  Library,
  Link2,
  ListChecks,
  Menu,
  NotebookPen,
  Pause,
  Play,
  Plus,
  Save,
  Search,
  Settings,
  Sparkles,
  Target,
  Timer,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

import {
  allBlobs,
  deleteBlob,
  getBlob,
  saveBlob,
} from "./infrastructure/storage/fileStore";

type Person = "Larissa" | "Pedro";
type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  priority: string;
  done: boolean;
  owner: Person;
  project: string;
  tags: string[];
  status: string;
  estimate: number;
  actual: number;
};
type Project = {
  id: string;
  name: string;
  description: string;
  color: string;
  progress: number;
  status: string;
  owner: Person;
  deadline: string;
};
type Note = {
  id: string;
  title: string;
  body: string;
  tag: string;
  updated: string;
  owner: Person;
  notebook: string;
};
type Goal = {
  id: string;
  title: string;
  why: string;
  progress: number;
  target: string;
  owner: Person;
};
type Habit = {
  id: string;
  name: string;
  frequency: string;
  streak: number;
  checked: boolean;
  owner: Person;
  target: number;
  unit: string;
};
type Study = {
  id: string;
  title: string;
  subject: string;
  kind: string;
  date: string;
  minutes: number;
  done: boolean;
  owner: Person;
};
type Event = {
  id: string;
  title: string;
  date: string;
  time: string;
  endTime: string;
  kind: string;
  owner: Person;
  description: string;
  allDay: boolean;
  location: string;
  tags: string[];
};
type Doc = {
  id: string;
  name: string;
  type: string;
  size: number;
  added: string;
  owner: Person;
  tags: string[];
  folder: string;
  source: "file" | "link";
  url?: string;
};
type Reminder = {
  id: string;
  title: string;
  due: string;
  owner: Person;
  done: boolean;
  channel: "app" | "browser";
};
type Annotation = {
  id: string;
  docId: string;
  page: number;
  text: string;
  created: string;
  owner: Person;
  kind: "comment" | "highlight";
};
type Automation = {
  id: string;
  name: string;
  trigger: "task-due" | "task-complete" | "habit-check";
  action: "notify" | "create-task";
  enabled: boolean;
  owner: Person;
};
type Preference = {
  theme: string;
  density: string;
  font: string;
  weekStart: string;
  fontSize?: number;
  palette?: string;
  customPrimary?: string;
  customAccent?: string;
};
type Course = {
  id: string;
  name: string;
  code: string;
  teacher: string;
  period: string;
  owner: Person;
};
type Assessment = {
  id: string;
  title: string;
  courseId: string;
  date: string;
  kind: string;
  weight: number;
  grade: number | null;
  owner: Person;
};
type AcademicState = {
  courses: Course[];
  assessments: Assessment[];
};
type IntegrationSettings = {
  apiBaseUrl: string;
  aiProvider: string;
  model: string;
  authMode: string;
  syncEnabled: boolean;
};
type BackupFile = {
  id: string;
  data: string;
  type: string;
};
type BackupPayload = {
  format?: string;
  state?: Partial<State>;
  files?: BackupFile[];
};
type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>;
};
type State = {
  tasks: Task[];
  projects: Project[];
  notes: Note[];
  goals: Goal[];
  habits: Habit[];
  studies: Study[];
  events: Event[];
  docs: Doc[];
  reminders: Reminder[];
  annotations: Annotation[];
  automations: Automation[];
  folders: string[];
  preferences: Record<Person, Preference>;
  readingPositions: Record<string, number>;
};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const makeId = () =>
  crypto.randomUUID?.() ?? Math.random().toString(36).slice(2, 11);
const fmtDate = (s: string) =>
  s
    ? new Date(`${s}T12:00:00`).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Sem data";
const initial: State = {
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
  preferences: {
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
  },
};
const STORE = "plp-v3-state";
type LegacyPreferences = Partial<Record<Person, Partial<Preference>>>;
type LegacyState = Partial<{
  tasks: Task[];
  projects: Project[];
  notes: Note[];
  habits: Habit[];
  events: Event[];
  docs: Doc[];
  reminders: Reminder[];
  annotations: Annotation[];
  automations: Automation[];
  folders: string[];
  preferences: LegacyPreferences;
  readingPositions: Record<string, number>;
}>;
const defaultAcademic: AcademicState = { courses: [], assessments: [] };
const defaultIntegration: IntegrationSettings = {
  apiBaseUrl: "",
  aiProvider: "openai-compatible",
  model: "",
  authMode: "backend",
  syncEnabled: false,
};
function readAcademic(): AcademicState {
  try {
    const raw = localStorage.getItem("plp-academic-v1");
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
      courses: Array.isArray(courses) ? (courses as Course[]) : [],
      assessments: Array.isArray(assessments)
        ? (assessments as Assessment[])
        : [],
    };
  } catch {
    return defaultAcademic;
  }
}
function readIntegration(): IntegrationSettings {
  try {
    const raw = localStorage.getItem("plp-integration-v1");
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
function readState(): State {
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
function parseFileSize(value: unknown): number {
  if (typeof value !== "string") {
    return 0;
  }
  const n = Number.parseFloat(value.replace(",", "."));
  if (!Number.isFinite(n)) {
    return 0;
  }
  return value.toUpperCase().includes("MB")
    ? n * 1024 * 1024
    : value.toUpperCase().includes("KB")
      ? n * 1024
      : n;
}
const nav = [
  { label: "Visão geral", icon: LayoutDashboard, group: "ESPAÇO" },
  { label: "Caixa de entrada", icon: Inbox, group: "ESPAÇO" },
  { label: "Tarefas", icon: CheckSquare, group: "ESPAÇO" },
  { label: "Calendário", icon: CalendarDays, group: "ESPAÇO" },
  { label: "Projetos", icon: FolderOpen, group: "ESPAÇO" },
  { label: "Notas e cadernos", icon: NotebookPen, group: "CONHECIMENTO" },
  { label: "Biblioteca", icon: Library, group: "CONHECIMENTO" },
  { label: "Leitor de PDF", icon: FileText, group: "CONHECIMENTO" },
  { label: "Estudos", icon: GraduationCap, group: "CONHECIMENTO" },
  { label: "Ambiente acadêmico", icon: BookMarked, group: "CONHECIMENTO" },
  { label: "Central de IA", icon: Sparkles, group: "CONHECIMENTO" },
  { label: "Hábitos", icon: Activity, group: "DESENVOLVIMENTO" },
  { label: "Metas", icon: Target, group: "DESENVOLVIMENTO" },
  { label: "Foco", icon: Timer, group: "DESENVOLVIMENTO" },
  { label: "Linha do tempo", icon: CalendarClock, group: "DESENVOLVIMENTO" },
  { label: "Notificações", icon: Bell, group: "SISTEMA" },
  { label: "Automações", icon: Zap, group: "SISTEMA" },
  { label: "Assistente", icon: Sparkles, group: "SISTEMA" },
  { label: "Conta e sincronização", icon: Wifi, group: "SISTEMA" },
  { label: "Configurações", icon: Settings, group: "SISTEMA" },
];
const focusModes = [
  { label: "Foco", minutes: 25 },
  { label: "Pausa curta", minutes: 5 },
  { label: "Pausa longa", minutes: 15 },
] as const;
type FocusMode = (typeof focusModes)[number]["label"];
const focusMinutes = (mode: FocusMode) =>
  focusModes.find((item) => item.label === mode)?.minutes ?? 25;
export default function App() {
  const [data, setData] = useState<State>(readState);
  const [user, setUser] = useState<Person>("Larissa");
  const [page, setPage] = useState("Visão geral");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState("");
  const [month, setMonth] = useState(new Date());
  const [calendarMode, setCalendarMode] = useState<
    "Mês" | "Semana" | "Agenda" | "Ano"
  >("Mês");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Pessoal",
    date: today(),
    priority: "Média",
    project: "",
    subject: "",
    minutes: "45",
    target: "",
    tag: "Geral",
    time: "09:00",
    endTime: "10:00",
    location: "",
    folder: "Geral",
    tags: "",
    notebook: "Pessoal",
  });
  const [fileItems, setFileItems] = useState<Record<string, Blob>>({});
  const [activeDoc, setActiveDoc] = useState<Doc | null>(null);
  const [docUrl, setDocUrl] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [docComment, setDocComment] = useState("");
  const [ttsText, setTtsText] = useState("");
  const [ttsRate, setTtsRate] = useState(1);
  const [_speaking, setSpeaking] = useState(false);
  const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");
  const [focus, setFocus] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [focusMode, setFocusMode] = useState<FocusMode>("Foco");
  const [focusIntent, setFocusIntent] = useState("");
  const [chat, setChat] = useState("");
  const [messages, setMessages] = useState<
    { id: string; role: string; text: string }[]
  >([
    {
      id: makeId(),
      role: "assistant",
      text: "Sou o assistente local do Planner. Posso resumir os dados cadastrados, listar prioridades e ajudar a estruturar um plano com regras locais. A conexão com um modelo de IA externo ainda não está configurada.",
    },
  ]);
  const [theme, setTheme] = useState("light");
  const [density, setDensity] = useState("comfortable");
  const [font, setFont] = useState("Inter");
  const [selectedFolder, setSelectedFolder] = useState("");
  const [_selectedDoc, setSelectedDoc] = useState("");
  const [automationName, setAutomationName] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [academic, setAcademic] = useState<AcademicState>(readAcademic);
  const [academicTitle, setAcademicTitle] = useState("");
  const [academicCourse, setAcademicCourse] = useState("");
  const [academicDate, setAcademicDate] = useState(today());
  const [academicKind, setAcademicKind] = useState("Prova");
  const [academicWeight, setAcademicWeight] = useState("1");
  const [academicGrade, setAcademicGrade] = useState("");
  const [integration, setIntegration] =
    useState<IntegrationSettings>(readIntegration);
  const [apiKey, setApiKey] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [taskView, setTaskView] = useState("Todas");
  const [noteDraft, setNoteDraft] = useState<Note | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const notify = (s: string) => {
    setToast(s);
    window.setTimeout(() => setToast(""), 3200);
  };
  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(data));
  }, [data]);
  useEffect(() => {
    localStorage.setItem("plp-academic-v1", JSON.stringify(academic));
  }, [academic]);
  useEffect(() => {
    localStorage.setItem("plp-integration-v1", JSON.stringify(integration));
  }, [integration]);
  useEffect(() => {
    const p = data.preferences[user];
    setTheme(p?.theme || "light");
    setDensity(p?.density || "comfortable");
    setFont(p?.font || "Inter");
  }, [data.preferences, user]);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
    };
  }, []);
  useEffect(() => {
    const load = async () => {
      try {
        const all = await allBlobs();
        const m: Record<string, Blob> = {};
        all.forEach((x) => (m[x.id] = x.blob));
        setFileItems(m);
      } catch {
        notify("Não foi possível acessar o armazenamento local de arquivos.");
      }
    };
    void load();
  }, []);
  useEffect(() => {
    if (!running) {
      return;
    }
    const t = window.setInterval(
      () => setFocus((v) => Math.max(0, v - 1)),
      1000,
    );
    return () => window.clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (focus === 0 && running) {
      setRunning(false);
      setToast("Sessão concluída. Faça uma pausa.");
      window.setTimeout(() => setToast(""), 3200);
      setData((d) => ({
        ...d,
        reminders: [
          {
            id: makeId(),
            title: "Sessão de foco concluída",
            due: new Date().toISOString(),
            owner: user,
            done: false,
            channel: "app",
          },
          ...d.reminders,
        ],
      }));
    }
  }, [focus, running, user]);
  useEffect(() => {
    if ("speechSynthesis" in window) {
      const load = () => setTtsVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }, []);
  useEffect(() => {
    const due = data.reminders.filter(
      (r) =>
        r.owner === user && !r.done && new Date(r.due).getTime() <= Date.now(),
    );
    if (due.length) {
      notify(
        `${due.length} lembrete(s) vencido(s). Confira a central de notificações.`,
      );
      if ("Notification" in window && Notification.permission === "granted") {
        due.forEach((r) => {
          const key = `plp-notified-${r.id}`;
          if (!sessionStorage.getItem(key)) {
            new Notification("Personal Life Planner", { body: r.title });
            sessionStorage.setItem(key, "1");
          }
        });
      }
    }
  }, [user, data.reminders]);
  const mine = <T extends { owner: Person }>(items: T[]) =>
    items.filter((x) => x.owner === user);
  const tasks = mine(data.tasks),
    projects = mine(data.projects),
    notes = mine(data.notes),
    goals = mine(data.goals),
    habits = mine(data.habits),
    studies = mine(data.studies),
    events = mine(data.events),
    docs = mine(data.docs),
    reminders = mine(data.reminders),
    annotations = mine(data.annotations),
    automations = mine(data.automations);
  const openTasks = tasks.filter((t) => !t.done),
    doneTasks = tasks.filter((t) => t.done),
    percent = tasks.length
      ? Math.round((doneTasks.length / tasks.length) * 100)
      : 0;
  const matches = (s: string) =>
    !query || s.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const title = page === "Visão geral" ? "Seu espaço, em equilíbrio." : page;
  const descriptions: Record<string, string> = {
    "Visão geral": "Um panorama integrado da sua organização pessoal.",
    "Caixa de entrada": "Capture agora; organize quando fizer sentido.",
    Tarefas: "Planeje, priorize e acompanhe o que precisa ser feito.",
    Calendário: "O núcleo temporal da sua organização.",
    Projetos: "Acompanhe frentes de trabalho, prazos e progresso.",
    "Notas e cadernos": "Registre ideias e mantenha seus cadernos organizados.",
    Biblioteca: "Arquivos reais, links e materiais organizados em um só lugar.",
    "Leitor de PDF":
      "Leia documentos, acompanhe a posição e registre comentários.",
    Estudos: "Acompanhe sessões e atividades acadêmicas.",
    Hábitos: "Registre práticas e acompanhe consistência.",
    Metas: "Transforme objetivos em progresso observável.",
    Foco: "Proteja sua atenção, uma sessão de cada vez.",
    "Linha do tempo": "Consulte os registros em ordem cronológica.",
    Notificações: "Lembretes e alertas do seu espaço pessoal.",
    Automações: "Regras locais para reduzir tarefas repetitivas.",
    Assistente: "Apoio local baseado nos dados que você cadastrou.",
    Configurações: "Preferências e portabilidade dos seus dados.",
  };
  const updatePref = (
    key:
      | "theme"
      | "density"
      | "font"
      | "weekStart"
      | "fontSize"
      | "palette"
      | "customPrimary"
      | "customAccent",
    value: string | number,
  ) =>
    setData((d) => ({
      ...d,
      preferences: {
        ...d.preferences,
        [user]: { ...d.preferences[user], [key]: value },
      },
    }));
  function addReminder(text: string, due: string) {
    setData((d) => ({
      ...d,
      reminders: [
        {
          id: makeId(),
          title: text,
          due,
          owner: user,
          done: false,
          channel: "app",
        },
        ...d.reminders,
      ],
    }));
  }
  const resetForm = () =>
    setForm({
      title: "",
      description: "",
      category: "Pessoal",
      date: today(),
      priority: "Média",
      project: "",
      subject: "",
      minutes: "45",
      target: "",
      tag: "Geral",
      time: "09:00",
      endTime: "10:00",
      location: "",
      folder: "Geral",
      tags: "",
      notebook: "Pessoal",
    });
  const openCreate = (kind: string) => {
    resetForm();
    setModal(kind);
  };
  const createRecord = () => {
    if (!form.title.trim()) {
      notify("Informe um título.");
      return;
    }
    const id = makeId(),
      tags = form.tags
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    setData((d) => {
      if (modal === "task" || modal === "inbox") {
        return {
          ...d,
          tasks: [
            {
              id,
              title: form.title,
              description: form.description,
              category: modal === "inbox" ? "Caixa de entrada" : form.category,
              date: form.date,
              priority: form.priority,
              done: false,
              owner: user,
              project: form.project,
              tags,
              status: "Não iniciada",
              estimate: Number(form.minutes) || 0,
              actual: 0,
            },
            ...d.tasks,
          ],
        };
      }
      if (modal === "event") {
        return {
          ...d,
          events: [
            {
              id,
              title: form.title,
              date: form.date,
              time: form.time,
              endTime: form.endTime,
              kind: form.category,
              owner: user,
              description: form.description,
              allDay: false,
              location: form.location,
              tags,
            },
            ...d.events,
          ],
        };
      }
      if (modal === "project") {
        return {
          ...d,
          projects: [
            {
              id,
              name: form.title,
              description: form.description,
              color: "#78977d",
              progress: 0,
              status: "Em andamento",
              owner: user,
              deadline: form.date,
            },
            ...d.projects,
          ],
        };
      }
      if (modal === "note") {
        return {
          ...d,
          notes: [
            {
              id,
              title: form.title,
              body: form.description,
              tag: form.tag,
              updated: "Agora",
              owner: user,
              notebook: form.notebook,
            },
            ...d.notes,
          ],
        };
      }
      if (modal === "goal") {
        return {
          ...d,
          goals: [
            {
              id,
              title: form.title,
              why: form.description,
              progress: 0,
              target: form.target || "A definir",
              owner: user,
            },
            ...d.goals,
          ],
        };
      }
      if (modal === "habit") {
        return {
          ...d,
          habits: [
            {
              id,
              name: form.title,
              frequency: form.category,
              streak: 0,
              checked: false,
              owner: user,
              target: 1,
              unit: "vez",
            },
            ...d.habits,
          ],
        };
      }
      if (modal === "study") {
        return {
          ...d,
          studies: [
            {
              id,
              title: form.title,
              subject: form.subject || form.category,
              kind: form.category,
              date: form.date,
              minutes: Number(form.minutes) || 45,
              done: false,
              owner: user,
            },
            ...d.studies,
          ],
        };
      }
      if (modal === "reminder") {
        return {
          ...d,
          reminders: [
            {
              id,
              title: form.title,
              due: form.date + "T" + form.time,
              owner: user,
              done: false,
              channel: "app",
            },
            ...d.reminders,
          ],
        };
      }
      return d;
    });
    setModal("");
    notify("Registro salvo.");
  };
  const remove = (key: keyof State, id: string) => {
    if (!confirm("Excluir este registro?")) {
      return;
    }
    setData((d) => ({
      ...d,
      [key]: (d[key] as unknown as Array<{ id: string }>).filter(
        (x) => x.id !== id,
      ),
    }));
    if (key === "docs") {
      void deleteBlob(id);
    }
    notify("Registro excluído.");
  };
  const toggleTask = (id: string) =>
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              done: !t.done,
              status: t.done ? "Não iniciada" : "Concluída",
            }
          : t,
      ),
    }));
  const toggleHabit = (id: string) =>
    setData((d) => ({
      ...d,
      habits: d.habits.map((h) =>
        h.id === id
          ? {
              ...h,
              checked: !h.checked,
              streak: h.checked ? Math.max(0, h.streak - 1) : h.streak + 1,
            }
          : h,
      ),
    }));
  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    let count = 0;
    for (const f of Array.from(files)) {
      const id = makeId();
      await saveBlob(id, f);
      setFileItems((x) => ({ ...x, [id]: f }));
      setData((d) => ({
        ...d,
        docs: [
          {
            id,
            name: f.name,
            type: f.type || f.name.split(".").pop()?.toUpperCase() || "Arquivo",
            size: f.size,
            added: new Date().toISOString(),
            owner: user,
            tags: [],
            folder: "Geral",
            source: "file",
          },
          ...d.docs,
        ],
      }));
      count++;
    }
    notify(`${count} arquivo(s) armazenado(s) neste navegador.`);
  };
  const openDocument = async (doc: Doc) => {
    setActiveDoc(doc);
    setSelectedDoc(doc.id);
    setDocPage(data.readingPositions[doc.id] || 1);
    if (doc.source === "link") {
      setDocUrl("");
      window.open(doc.url, "_blank", "noopener,noreferrer");
      return;
    }
    let blob: Blob | undefined = fileItems[doc.id];
    if (!blob) {
      blob = await getBlob(doc.id);
    }
    if (blob) {
      const url = URL.createObjectURL(blob);
      setDocUrl((old) => {
        if (old) {
          URL.revokeObjectURL(old);
        }
        return url;
      });
    } else {
      notify("O arquivo não está disponível neste navegador.");
    }
  };
  useEffect(
    () => () => {
      if (docUrl) {
        URL.revokeObjectURL(docUrl);
      }
    },
    [docUrl],
  );
  const saveComment = () => {
    if (!activeDoc || !docComment.trim()) {
      return;
    }
    setData((d) => ({
      ...d,
      annotations: [
        {
          id: makeId(),
          docId: activeDoc.id,
          page: docPage,
          text: docComment,
          created: new Date().toISOString(),
          owner: user,
          kind: "comment",
        },
        ...d.annotations,
      ],
    }));
    setDocComment("");
    notify("Comentário salvo no Planner.");
  };
  const startSpeech = (text: string) => {
    if (!("speechSynthesis" in window)) {
      notify("Leitura em voz alta não suportada neste navegador.");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = ttsRate;
    u.lang = "pt-BR";
    const voice = ttsVoices.find((v) => v.name === voiceName);
    if (voice) {
      u.voice = voice;
    }
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  };
  const stopSpeech = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };
  const exportBackup = async () => {
    const blobs = await allBlobs();
    const encoded = await Promise.all(
      blobs.map(async (x) => ({
        id: x.id,
        data: await blobToData(x.blob),
        type: x.blob.type,
      })),
    );
    const payload = {
      format: "personal-life-planner-backup",
      version: 3,
      exportedAt: new Date().toISOString(),
      state: data,
      files: encoded,
    };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
      `personal-life-planner-backup-${today()}.json`,
    );
    notify("Backup exportado.");
  };
  const importBackup = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const v = parsed as BackupPayload;
      if (v.format !== "personal-life-planner-backup" || !v.state) {
        throw new Error("Formato inválido");
      }
      setData({ ...initial, ...v.state });
      for (const f of v.files || []) {
        const blob = dataToBlob(f.data, f.type);
        await saveBlob(f.id, blob);
      }
      notify(
        "Backup importado. Atualize a página para recarregar todos os arquivos.",
      );
    } catch {
      notify("Não foi possível importar esse backup.");
    }
  };
  const sendLocalAssistant = () => {
    const q = chat.trim();
    if (!q) {
      return;
    }
    let answer =
      "Posso ajudar com consultas aos seus dados locais. Experimente perguntar pelas tarefas pendentes, compromissos próximos ou progresso dos projetos.";
    const l = q.toLowerCase();
    if (l.includes("tarefa") || l.includes("prioridade")) {
      answer = `Você tem ${openTasks.length} tarefa(s) pendente(s). ${
        openTasks
          .slice(0, 5)
          .map((t) => `${t.title} (${t.priority}, ${fmtDate(t.date)})`)
          .join("; ") || "Nenhuma pendência cadastrada."
      }`;
    } else if (l.includes("agenda") || l.includes("compromisso")) {
      answer = `Próximos compromissos: ${
        events
          .filter((e) => e.date >= today())
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
          .slice(0, 5)
          .map((e) => `${e.title}, ${fmtDate(e.date)} às ${e.time}`)
          .join("; ") || "nenhum compromisso futuro cadastrado."
      }`;
    } else if (l.includes("projeto")) {
      answer = `Projetos: ${projects.map((p) => `${p.name}: ${p.progress}%`).join("; ") || "nenhum projeto cadastrado."}`;
    } else if (l.includes("estudo")) {
      answer = `Você registrou ${studies.length} sessão(ões), totalizando ${studies.reduce((a, s) => a + s.minutes, 0)} minutos. ${studies.filter((s) => !s.done).length} ainda estão planejadas.`;
    } else if (l.includes("hábito") || l.includes("habito")) {
      answer = `Hábitos de hoje: ${habits.map((h) => `${h.name}: ${h.checked ? "concluído" : "pendente"}`).join("; ") || "nenhum hábito cadastrado."}`;
    }
    setMessages((m) => [
      ...m,
      { id: makeId(), role: "user", text: q },
      { id: makeId(), role: "assistant", text: answer },
    ]);
    setChat("");
  };
  const addAutomation = () => {
    if (!automationName.trim()) {
      return;
    }
    setData((d) => ({
      ...d,
      automations: [
        {
          id: makeId(),
          name: automationName,
          trigger: "task-due",
          action: "notify",
          enabled: true,
          owner: user,
        },
        ...d.automations,
      ],
    }));
    setAutomationName("");
    notify("Regra criada.");
  };
  const runAutomations = () => {
    let made = 0;
    for (const a of automations.filter((x) => x.enabled)) {
      if (a.trigger === "task-due" && a.action === "notify") {
        const due = openTasks.filter((t) => t.date === today());
        if (due.length) {
          addReminder(
            `${a.name}: ${due.length} tarefa(s) vencem hoje`,
            new Date().toISOString(),
          );
          made++;
        }
      }
    }
    notify(
      made
        ? `${made} automação(ões) executada(s).`
        : "Nenhuma condição atendida.",
    );
  };
  const time =
    String(Math.floor(focus / 60)).padStart(2, "0") +
    ":" +
    String(focus % 60).padStart(2, "0");
  const addLabel =
    page === "Tarefas"
      ? "Nova tarefa"
      : page === "Projetos"
        ? "Novo projeto"
        : page === "Notas e cadernos"
          ? "Nova nota"
          : page === "Metas"
            ? "Nova meta"
            : page === "Hábitos"
              ? "Novo hábito"
              : page === "Estudos"
                ? "Nova sessão"
                : page === "Calendário"
                  ? "Novo evento"
                  : "Novo registro";
  const allSearch = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) {
      return [];
    }
    const rows = [
      ...tasks.map((x) => ({
        id: `task-${x.id}`,
        type: "Tarefa",
        title: x.title,
        detail: x.description,
        go: "Tarefas",
      })),
      ...projects.map((x) => ({
        id: `project-${x.id}`,
        type: "Projeto",
        title: x.name,
        detail: x.description,
        go: "Projetos",
      })),
      ...notes.map((x) => ({
        id: `note-${x.id}`,
        type: "Nota",
        title: x.title,
        detail: x.body,
        go: "Notas e cadernos",
      })),
      ...events.map((x) => ({
        id: `event-${x.id}`,
        type: "Evento",
        title: x.title,
        detail: x.location + " " + x.kind,
        go: "Calendário",
      })),
      ...studies.map((x) => ({
        id: `study-${x.id}`,
        type: "Estudo",
        title: x.title,
        detail: x.subject,
        go: "Estudos",
      })),
      ...docs.map((x) => ({
        id: `doc-${x.id}`,
        type: "Arquivo",
        title: x.name,
        detail: x.tags.join(" "),
        go: "Biblioteca",
      })),
      ...goals.map((x) => ({
        id: `goal-${x.id}`,
        type: "Meta",
        title: x.title,
        detail: x.why,
        go: "Metas",
      })),
    ];
    return rows
      .filter((x) => (x.title + " " + x.detail).toLowerCase().includes(q))
      .slice(0, 30);
  }, [query, tasks, projects, notes, events, studies, docs, goals]);
  const visibleTasks = tasks.filter(
    (t) =>
      (taskView === "Todas" ||
        (taskView === "Pendentes" && !t.done) ||
        (taskView === "Concluídas" && t.done)) &&
      matches(
        t.title +
          " " +
          t.description +
          " " +
          t.category +
          " " +
          t.tags.join(" "),
      ),
  );
  const userEvents = events.filter((e) =>
    e.date.startsWith(
      `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`,
    ),
  );
  const pageAction = () => {
    if (page === "Tarefas") {
      openCreate("task");
    } else if (page === "Projetos") {
      openCreate("project");
    } else if (page === "Notas e cadernos") {
      openCreate("note");
    } else if (page === "Metas") {
      openCreate("goal");
    } else if (page === "Hábitos") {
      openCreate("habit");
    } else if (page === "Estudos") {
      openCreate("study");
    } else if (page === "Calendário") {
      openCreate("event");
    }
  };

  const pref = data.preferences[user] || initial.preferences[user];
  const themeVars = {
    fontSize: `${pref.fontSize || 14}px`,
    "--green": pref.customPrimary || "#31563c",
    "--pale": pref.customAccent || "#e9f1e9",
  } as CSSProperties;
  const addCourse = () => {
    if (!academicTitle.trim()) {
      notify("Informe o nome da disciplina.");
      return;
    }
    setAcademic((a) => ({
      ...a,
      courses: [
        ...a.courses,
        {
          id: makeId(),
          name: academicTitle.trim(),
          code: "",
          teacher: "",
          period: "",
          owner: user,
        },
      ],
    }));
    setAcademicTitle("");
    notify("Disciplina adicionada.");
  };
  const addAssessment = () => {
    if (!academicTitle.trim() || !academicCourse) {
      notify("Informe o título e a disciplina.");
      return;
    }
    setAcademic((a) => ({
      ...a,
      assessments: [
        ...a.assessments,
        {
          id: makeId(),
          title: academicTitle.trim(),
          courseId: academicCourse,
          date: academicDate,
          kind: academicKind,
          weight: Number(academicWeight) || 1,
          grade: academicGrade === "" ? null : Number(academicGrade),
          owner: user,
        },
      ],
    }));
    setAcademicTitle("");
    setAcademicGrade("");
    notify("Avaliação cadastrada.");
  };
  const courseName = (id: string) =>
    academic.courses.find((c) => c.id === id)?.name || "Disciplina removida";
  const removeAcademic = (collection: "courses" | "assessments", id: string) =>
    setAcademic((a) => {
      if (collection === "courses") {
        return { ...a, courses: a.courses.filter((x) => x.id !== id) };
      }
      return {
        ...a,
        assessments: a.assessments.filter((x) => x.id !== id),
      };
    });
  const sendConfiguredAI = async () => {
    if (!aiPrompt.trim()) {
      return;
    }
    if (!integration.apiBaseUrl || !integration.model) {
      setAiReply(
        "A interface está pronta, mas falta configurar URL da API e modelo em Conta e sincronização. Nenhuma resposta foi simulada.",
      );
      return;
    }
    if (!apiKey.trim()) {
      setAiReply(
        "Informe uma chave de API válida nesta sessão. Por segurança, ela não será salva no armazenamento local.",
      );
      return;
    }
    setAiBusy(true);
    setAiReply("");
    try {
      const response = await fetch(
        integration.apiBaseUrl.replace(/\/$/, "") + "/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: integration.model,
            messages: [
              {
                role: "system",
                content:
                  "Você é o assistente do Personal Life Planner. Responda em português brasileiro. Não afirme ter alterado dados.",
              },
              { role: "user", content: aiPrompt },
            ],
          }),
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload: unknown = await response.json();
      const result = payload as ChatCompletionResponse;
      setAiReply(
        result.choices?.[0]?.message?.content ||
          "A API respondeu sem conteúdo reconhecível.",
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setAiReply(
        `Não foi possível concluir: ${message}. Verifique endpoint, CORS, modelo e disponibilidade.`,
      );
    } finally {
      setAiBusy(false);
    }
  };
  return (
    <div
      className={`app-shell theme-${theme} density-${density}`}
      style={{ fontFamily: font, ...themeVars }}
    >
      <aside className={`sidebar ${mobile ? "show" : ""}`}>
        <div className="brand">
          <div className="brand-logo">p.</div>
          <div>
            <b>personal</b>
            <span>LIFE PLANNER</span>
          </div>
          <button className="close-side" onClick={() => setMobile(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="side-caption">SEU WORKSPACE</div>
        <button
          className="account"
          onClick={() => {
            setUser(user === "Larissa" ? "Pedro" : "Larissa");
            setActiveDoc(null);
            setDocUrl("");
            setNoteDraft(null);
            stopSpeech();
            setMessages([
              {
                id: makeId(),
                role: "assistant",
                text: "Conversa local reiniciada para este perfil.",
              },
            ]);
          }}
        >
          <div className="avatar">{user[0]}</div>
          <div>
            <b>{user}</b>
            <small>Perfil local · dados separados</small>
          </div>
          <ChevronDown size={15} />
        </button>
        {["ESPAÇO", "CONHECIMENTO", "DESENVOLVIMENTO", "SISTEMA"].map((g) => (
          <div className="nav-group" key={g}>
            <div className="nav-caption">{g}</div>
            {nav
              .filter((n) => n.group === g)
              .map((n) => (
                <button
                  key={n.label}
                  className={`nav-link ${page === n.label ? "selected" : ""}`}
                  onClick={() => {
                    setPage(n.label);
                    setMobile(false);
                  }}
                >
                  <n.icon size={17} />
                  <span>{n.label}</span>
                  {n.label === "Tarefas" && openTasks.length > 0 && (
                    <em>{openTasks.length}</em>
                  )}
                </button>
              ))}
          </div>
        ))}
        <div className="side-bottom">
          <div className="side-quote">
            <Sparkles size={16} />
            <b>Clareza antes de velocidade.</b>
            <p>Organize o que importa. Respeite seu ritmo.</p>
          </div>
          <div className="side-version">
            PERSONAL LIFE PLANNER <span>V3.0</span>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="crumb">
            <button className="hamb" onClick={() => setMobile(true)}>
              <Menu size={20} />
            </button>
            <span>Workspace</span>
            <b>/</b>
            <strong>{page}</strong>
          </div>
          <div className="top-tools">
            <div className="global-search">
              <Search size={15} />
              <input
                placeholder="Buscar em tudo..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </div>
            <button className="bell" onClick={() => setPage("Notificações")}>
              <Bell size={18} />
              {reminders.filter((r) => !r.done).length > 0 && <i />}
            </button>
            <div className="top-avatar">{user[0]}</div>
          </div>
        </header>
        {query && (
          <div className="search-results">
            <div className="search-result-head">
              Resultados em todo o Planner{" "}
              <button onClick={() => setQuery("")}>
                <X size={14} />
              </button>
            </div>
            {allSearch.length ? (
              allSearch.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setPage(r.go);
                    setQuery("");
                  }}
                >
                  <span>{r.type}</span>
                  <b>{r.title}</b>
                  <small>{r.detail}</small>
                </button>
              ))
            ) : (
              <p>Nenhum resultado encontrado.</p>
            )}
          </div>
        )}
        <div className="page-content">
          <div className="page-heading">
            <div>
              <div className="date-overline">
                {new Date().toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <h1>{title}</h1>
              <p>{descriptions[page]}</p>
            </div>
            {[
              "Tarefas",
              "Projetos",
              "Notas e cadernos",
              "Metas",
              "Hábitos",
              "Estudos",
              "Calendário",
            ].includes(page) && (
              <button className="primary" onClick={pageAction}>
                <Plus size={16} />
                {addLabel}
              </button>
            )}
          </div>
          {page === "Visão geral" && (
            <>
              <section className="hero">
                <div className="hero-content">
                  <div className="hero-eyebrow">
                    <Sparkles size={14} /> SEU DIA, COM INTENÇÃO
                  </div>
                  <h2>Olá, {user}.</h2>
                  <p>
                    Você não precisa resolver tudo hoje. Precisa saber qual é o
                    próximo passo.
                  </p>
                  <button onClick={() => setPage("Tarefas")}>
                    Revisar prioridades <ChevronRight size={15} />
                  </button>
                </div>
                <div className="hero-visual">
                  <div className="hero-circle c1" />
                  <div className="hero-circle c2" />
                  <div className="hero-sun" />
                  <div className="hero-visual-text">
                    MAKE ROOM
                    <br />
                    <b>
                      FOR WHAT
                      <br />
                      MATTERS.
                    </b>
                  </div>
                </div>
                <span className="hero-number">PLANNER / 03</span>
              </section>
              <div className="section-title">
                <div>
                  <h3>Seu panorama</h3>
                  <p>Indicadores do seu espaço pessoal.</p>
                </div>
                <span className="fresh">
                  <i /> {online ? "ONLINE" : "OFFLINE · DADOS LOCAIS"}
                </span>
              </div>
              <div className="metrics">
                <Metric
                  label="Tarefas em aberto"
                  value={openTasks.length}
                  hint="Aguardando sua atenção"
                  icon={ListChecks}
                  tone="green"
                />
                <Metric
                  label="Concluídas"
                  value={doneTasks.length}
                  hint={`${percent}% das tarefas registradas`}
                  icon={CheckCheck}
                  tone="lilac"
                />
                <Metric
                  label="Projetos ativos"
                  value={projects.length}
                  hint="Frentes em andamento"
                  icon={FolderOpen}
                  tone="sand"
                />
                <Metric
                  label="Metas acompanhadas"
                  value={goals.length}
                  hint="Objetivos em construção"
                  icon={Target}
                  tone="blue"
                />
              </div>
              <div className="dashboard-columns">
                <section className="surface">
                  <PanelTitle
                    title="Prioridades"
                    sub="O que merece sua atenção primeiro."
                    action="Ver tarefas"
                    click={() => setPage("Tarefas")}
                  />
                  {openTasks.slice(0, 5).map((t) => (
                    <TaskRow
                      key={t.id}
                      task={t}
                      toggle={() => toggleTask(t.id)}
                    />
                  ))}
                  {!openTasks.length && (
                    <Empty text="Nenhuma tarefa pendente." />
                  )}
                </section>
                <section className="surface">
                  <PanelTitle
                    title="Progresso geral"
                    sub="Uma visão do que já avançou."
                  />
                  <div className="donut">
                    <svg viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="47" />
                      <circle
                        className="donut-fill"
                        cx="60"
                        cy="60"
                        r="47"
                        style={{ strokeDasharray: `${percent * 2.953} 295.3` }}
                      />
                    </svg>
                    <div>
                      <b>{percent}%</b>
                      <span>concluído</span>
                    </div>
                  </div>
                  <div className="legend">
                    <span>
                      <i className="green-dot" />
                      Concluídas <b>{doneTasks.length}</b>
                    </span>
                    <span>
                      <i className="gray-dot" />
                      Em aberto <b>{openTasks.length}</b>
                    </span>
                  </div>
                  <div className="insight">
                    <Zap size={14} /> Progresso sustentável começa com clareza.
                  </div>
                </section>
              </div>
              <div className="dashboard-columns lower">
                <section className="surface">
                  <PanelTitle
                    title="Próximos compromissos"
                    sub="O que está no seu horizonte."
                    action="Abrir calendário"
                    click={() => setPage("Calendário")}
                  />
                  {events
                    .filter((e) => e.date >= today())
                    .sort((a, b) =>
                      (a.date + a.time).localeCompare(b.date + b.time),
                    )
                    .slice(0, 4)
                    .map((e) => (
                      <div className="event-line" key={e.id}>
                        <div className="event-time">{e.time}</div>
                        <div>
                          <b>{e.title}</b>
                          <span>
                            {fmtDate(e.date)} · {e.kind}
                          </span>
                        </div>
                      </div>
                    ))}
                  {!events.length && (
                    <Empty text="Nenhum compromisso cadastrado." />
                  )}
                </section>
                <section className="surface">
                  <PanelTitle
                    title="Lembretes"
                    sub="Itens que precisam da sua atenção."
                    action="Ver central"
                    click={() => setPage("Notificações")}
                  />
                  {reminders
                    .filter((r) => !r.done)
                    .slice(0, 4)
                    .map((r) => (
                      <div className="study-line" key={r.id}>
                        <Bell size={16} />
                        <div>
                          <b>{r.title}</b>
                          <span>{new Date(r.due).toLocaleString("pt-BR")}</span>
                        </div>
                      </div>
                    ))}
                  {!reminders.filter((r) => !r.done).length && (
                    <Empty text="Nenhum lembrete pendente." />
                  )}
                </section>
              </div>
            </>
          )}
          {page === "Tarefas" && (
            <section className="surface">
              <PanelTitle
                title="Todas as tarefas"
                sub={`${openTasks.length} pendentes · ${doneTasks.length} concluídas`}
              />
              <div className="list-toolbar">
                <div className="segmented">
                  {["Todas", "Pendentes", "Concluídas"].map((x) => (
                    <button
                      key={x}
                      className={taskView === x ? "active" : ""}
                      onClick={() => setTaskView(x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <span>{visibleTasks.length} registros</span>
              </div>
              {visibleTasks.map((t) => (
                <div className="task-enhanced" key={t.id}>
                  <TaskRow
                    task={t}
                    toggle={() => toggleTask(t.id)}
                    remove={() => remove("tasks", t.id)}
                  />
                  <div className="task-meta">
                    <span>{t.status}</span>
                    <span>Estimativa: {t.estimate || "—"} min</span>
                    {t.project && <span>Projeto: {t.project}</span>}
                    {t.tags.map((tag) => (
                      <i key={tag}>#{tag}</i>
                    ))}
                  </div>
                </div>
              ))}
              {!visibleTasks.length && (
                <Empty text="Nenhuma tarefa encontrada." />
              )}
            </section>
          )}
          {page === "Caixa de entrada" && (
            <section className="surface">
              <PanelTitle
                title="Capturas rápidas"
                sub="Registre sem precisar categorizar imediatamente."
                action="Capturar"
                click={() => openCreate("inbox")}
              />
              {tasks
                .filter((t) => t.category === "Caixa de entrada")
                .map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    toggle={() => toggleTask(t.id)}
                    remove={() => remove("tasks", t.id)}
                  />
                ))}
              {!tasks.some((t) => t.category === "Caixa de entrada") && (
                <Empty text="Sua caixa de entrada está vazia." />
              )}
            </section>
          )}
          {page === "Projetos" && (
            <div className="cards">
              {projects
                .filter((p) => matches(p.name + p.description))
                .map((p) => (
                  <article className="project-card" key={p.id}>
                    <div className="card-top">
                      <div
                        className="project-badge big"
                        style={{ background: p.color + "25", color: p.color }}
                      >
                        <FolderOpen size={21} />
                      </div>
                      <button
                        className="plain-icon"
                        onClick={() => remove("projects", p.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <div className="project-meta">
                      <span>PROGRESSO</span>
                      <b>{p.progress}%</b>
                    </div>
                    <div className="track thick">
                      <i
                        style={{ width: p.progress + "%", background: p.color }}
                      />
                    </div>
                    <div className="project-foot">
                      <span>{p.status}</span>
                      <button
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            projects: d.projects.map((x) =>
                              x.id === p.id
                                ? {
                                    ...x,
                                    progress: Math.min(100, x.progress + 5),
                                  }
                                : x,
                            ),
                          }))
                        }
                      >
                        Atualizar +5%
                      </button>
                    </div>
                    <small className="deadline">
                      Prazo: {fmtDate(p.deadline)}
                    </small>
                  </article>
                ))}
              {!projects.length && <Empty text="Nenhum projeto cadastrado." />}
            </div>
          )}
          {page === "Notas e cadernos" && (
            <>
              <section className="surface notebook-toolbar">
                <div>
                  <b>Cadernos digitais</b>
                  <p>Notas independentes organizadas por caderno e etiqueta.</p>
                </div>
                <button
                  className="secondary"
                  onClick={() => openCreate("note")}
                >
                  <Plus size={15} /> Nova nota
                </button>
              </section>
              <div className="notes-grid">
                {notes
                  .filter((n) => matches(n.title + n.body + n.tag + n.notebook))
                  .map((n) => (
                    <article className="note-card" key={n.id}>
                      <div className="note-head">
                        <span>
                          <BookMarked size={16} /> {n.notebook} · {n.tag}
                        </span>
                        <button
                          className="plain-icon"
                          onClick={() => remove("notes", n.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <h3>{n.title}</h3>
                      <p>{n.body}</p>
                      <footer>
                        Atualizada {n.updated}
                        <button onClick={() => setNoteDraft(n)}>Editar</button>
                        <button
                          onClick={() =>
                            downloadBlob(
                              new Blob([n.body], { type: "text/markdown" }),
                              `${n.title.replace(/[^a-z0-9]/gi, "-")}.md`,
                            )
                          }
                        >
                          Exportar
                        </button>
                      </footer>
                    </article>
                  ))}
                {!notes.length && <Empty text="Nenhuma nota criada." />}
              </div>
              {noteDraft && (
                <div className="overlay">
                  <div className="dialog">
                    <div className="dialog-head">
                      <h2>Editar nota</h2>
                      <button
                        className="plain-icon"
                        onClick={() => setNoteDraft(null)}
                      >
                        <X />
                      </button>
                    </div>
                    <label>
                      Título
                      <input
                        value={noteDraft.title}
                        onChange={(e) =>
                          setNoteDraft({ ...noteDraft, title: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Conteúdo
                      <textarea
                        rows={12}
                        value={noteDraft.body}
                        onChange={(e) =>
                          setNoteDraft({ ...noteDraft, body: e.target.value })
                        }
                      />
                    </label>
                    <div className="dialog-actions">
                      <button
                        className="secondary"
                        onClick={() => setNoteDraft(null)}
                      >
                        Cancelar
                      </button>
                      <button
                        className="primary"
                        onClick={() => {
                          setData((d) => ({
                            ...d,
                            notes: d.notes.map((n) =>
                              n.id === noteDraft.id
                                ? { ...noteDraft, updated: "Agora" }
                                : n,
                            ),
                          }));
                          setNoteDraft(null);
                          notify("Nota atualizada.");
                        }}
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          {page === "Biblioteca" && (
            <>
              <section className="upload-zone">
                <div className="upload-symbol">
                  <Upload size={21} />
                </div>
                <h3>Adicione arquivos à sua biblioteca</h3>
                <p>
                  Os arquivos são armazenados no IndexedDB deste navegador, não
                  apenas registrados como metadados.
                </p>
                <button
                  className="upload-button"
                  onClick={() => uploadRef.current?.click()}
                >
                  Selecionar arquivos
                </button>
                <input
                  ref={uploadRef}
                  hidden
                  type="file"
                  multiple
                  onChange={(e) => {
                    void addFiles(e.target.files);
                    e.currentTarget.value = "";
                  }}
                />
                <div className="file-actions">
                  <button
                    className="secondary"
                    onClick={() => openCreate("link")}
                  >
                    <Link2 size={15} /> Adicionar link
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      const name = prompt("Nome da pasta");
                      if (name?.trim()) {
                        setData((d) => ({
                          ...d,
                          folders: [...d.folders, name.trim()],
                        }));
                      }
                    }}
                  >
                    <Folder size={15} /> Nova pasta
                  </button>
                </div>
              </section>
              <section className="surface file-list">
                <PanelTitle
                  title="Biblioteca pessoal"
                  sub={`${docs.length} itens · ${docs.filter((d) => d.source === "file").length} arquivos locais`}
                />
                <div className="library-filters">
                  <select
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    value={selectedFolder}
                  >
                    <option value="">Todas as pastas</option>
                    {data.folders.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <span>Armazenamento local do navegador</span>
                </div>
                {docs
                  .filter(
                    (d) =>
                      (!selectedFolder || d.folder === selectedFolder) &&
                      matches(d.name + " " + d.tags.join(" ")),
                  )
                  .map((d) => (
                    <div className="file-row" key={d.id}>
                      <div className="file-icon">
                        <FileText size={18} />
                      </div>
                      <div className="file-main">
                        <b>{d.name}</b>
                        <span>
                          {d.type} · {formatBytes(d.size)} · {d.folder} ·{" "}
                          {d.tags.map((t) => "#" + t).join(" ")}
                        </span>
                      </div>
                      <button
                        className="plain-icon"
                        title="Adicionar etiqueta"
                        onClick={() => {
                          const tag = prompt("Etiqueta para este arquivo");
                          if (tag?.trim()) {
                            setData((x) => ({
                              ...x,
                              docs: x.docs.map((f) =>
                                f.id === d.id
                                  ? { ...f, tags: [...f.tags, tag.trim()] }
                                  : f,
                              ),
                            }));
                          }
                        }}
                      >
                        <Plus size={15} />
                      </button>
                      <button
                        className="plain-icon"
                        title="Mover para pasta"
                        onClick={() => {
                          const folder = prompt("Pasta de destino", d.folder);
                          if (folder?.trim()) {
                            setData((x) => ({
                              ...x,
                              folders: x.folders.includes(folder.trim())
                                ? x.folders
                                : [...x.folders, folder.trim()],
                              docs: x.docs.map((f) =>
                                f.id === d.id
                                  ? { ...f, folder: folder.trim() }
                                  : f,
                              ),
                            }));
                          }
                        }}
                      >
                        <Folder size={15} />
                      </button>
                      <button
                        className="plain-icon"
                        title="Abrir"
                        onClick={() => void openDocument(d)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="plain-icon"
                        title="Excluir"
                        onClick={() => remove("docs", d.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                {!docs.length && (
                  <Empty text="Sua biblioteca está vazia. Adicione arquivos ou links." />
                )}
              </section>
            </>
          )}
          {page === "Leitor de PDF" && (
            <section className="surface pdf-workspace">
              <PanelTitle
                title="Leitor de documentos"
                sub="Abra um PDF da biblioteca para visualizar e registrar comentários."
              />
              <div className="pdf-select">
                <select
                  value={activeDoc?.id || ""}
                  onChange={(e) => {
                    const d = docs.find((x) => x.id === e.target.value);
                    if (d) {
                      void openDocument(d);
                    }
                  }}
                >
                  <option value="">Selecione um arquivo da biblioteca</option>
                  {docs
                    .filter(
                      (d) =>
                        d.type.toLowerCase().includes("pdf") ||
                        d.name.toLowerCase().endsWith(".pdf"),
                    )
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
                {activeDoc && <span>{activeDoc.name}</span>}
              </div>
              {activeDoc && docUrl ? (
                <>
                  <div className="pdf-controls">
                    <button
                      className="secondary"
                      onClick={() =>
                        setDocPage((p) => {
                          const next = Math.max(1, p - 1);
                          setData((d) => ({
                            ...d,
                            readingPositions: {
                              ...d.readingPositions,
                              [activeDoc.id]: next,
                            },
                          }));
                          return next;
                        })
                      }
                    >
                      <ChevronLeft size={15} /> Página anterior
                    </button>
                    <span>
                      Use os controles do visualizador para navegar e ampliar.
                      Página anotada: {docPage}
                    </span>
                    <button
                      className="secondary"
                      onClick={() =>
                        setDocPage((p) => {
                          const next = p + 1;
                          setData((d) => ({
                            ...d,
                            readingPositions: {
                              ...d.readingPositions,
                              [activeDoc.id]: next,
                            },
                          }));
                          return next;
                        })
                      }
                    >
                      Próxima página <ChevronRight size={15} />
                    </button>
                  </div>
                  <iframe
                    className="pdf-frame"
                    src={`${docUrl}#page=${docPage}&toolbar=1&navpanes=0`}
                    title={activeDoc.name}
                  />
                  <div className="annotation-editor">
                    <label>
                      Comentário / anotação para a página {docPage}
                      <textarea
                        value={docComment}
                        onChange={(e) => setDocComment(e.target.value)}
                        placeholder="Registre uma observação sobre esta página..."
                      />
                    </label>
                    <button className="primary" onClick={saveComment}>
                      <Save size={15} /> Salvar comentário
                    </button>
                  </div>
                  <div className="annotation-list">
                    <button
                      className="secondary"
                      onClick={() =>
                        downloadBlob(
                          new Blob(
                            [
                              annotations
                                .filter((a) => a.docId === activeDoc.id)
                                .map((a) => `Página ${a.page}: ${a.text}`)
                                .join("\n\n"),
                            ],
                            { type: "text/markdown" },
                          ),
                          `${activeDoc.name}-anotacoes.md`,
                        )
                      }
                    >
                      <Download size={14} /> Exportar comentários
                    </button>
                    {annotations
                      .filter((a) => a.docId === activeDoc.id)
                      .map((a) => (
                        <div key={a.id} className="annotation-row">
                          <span>Pág. {a.page}</span>
                          <p>{a.text}</p>
                          <button
                            className="plain-icon"
                            onClick={() => remove("annotations", a.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <Empty text="Selecione um PDF da biblioteca para abrir o leitor." />
              )}
              <div className="pdf-note">
                Limite desta implementação: o navegador oferece visualização,
                zoom e pesquisa nativos do PDF. Os comentários ficam guardados
                no Planner; ainda não são incorporados ao arquivo PDF exportado.
                OCR e destaque textual permanente exigem uma biblioteca
                específica.
              </div>
            </section>
          )}
          {page === "Estudos" && (
            <section className="surface">
              <PanelTitle
                title="Sessões de estudo"
                sub={`${studies.filter((s) => s.done).length} concluídas de ${studies.length} sessões`}
              />
              {studies
                .filter((s) => matches(s.title + s.subject))
                .map((s) => (
                  <div key={s.id} className="study-record">
                    <button
                      className={`habit-check ${s.done ? "on" : ""}`}
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          studies: d.studies.map((x) =>
                            x.id === s.id ? { ...x, done: !x.done } : x,
                          ),
                        }))
                      }
                    >
                      {s.done && <Check size={14} />}
                    </button>
                    <div>
                      <b className={s.done ? "struck" : ""}>{s.title}</b>
                      <span>
                        {s.subject} · {s.kind} · {s.minutes} minutos ·{" "}
                        {fmtDate(s.date)}
                      </span>
                    </div>
                    <button
                      className="plain-icon"
                      onClick={() => remove("studies", s.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              {!studies.length && <Empty text="Nenhuma sessão cadastrada." />}
            </section>
          )}
          {page === "Hábitos" && (
            <section className="surface">
              <PanelTitle
                title="Seus hábitos"
                sub="Marque a execução e acompanhe a sequência."
              />
              <div className="habit-grid">
                {habits.map((h) => (
                  <article key={h.id} className="habit-card">
                    <div className="habit-card-top">
                      <div className="habit-symbol">
                        <Activity size={18} />
                      </div>
                      <button
                        className="plain-icon"
                        onClick={() => remove("habits", h.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <h3>{h.name}</h3>
                    <p>
                      {h.frequency} · Meta: {h.target} {h.unit}
                    </p>
                    <div className="habit-card-foot">
                      <span>Sequência: {h.streak} dias</span>
                      <button
                        className={`habit-toggle ${h.checked ? "done-toggle" : ""}`}
                        onClick={() => toggleHabit(h.id)}
                      >
                        {h.checked ? "Feito hoje" : "Marcar feito"}
                      </button>
                    </div>
                  </article>
                ))}
                {!habits.length && <Empty text="Nenhum hábito cadastrado." />}
              </div>
            </section>
          )}
          {page === "Metas" && (
            <section className="surface">
              <PanelTitle
                title="Objetivos em acompanhamento"
                sub="Atualize o progresso conforme avançar."
              />
              <div className="goal-list">
                {goals.map((g) => (
                  <div key={g.id} className="goal-record">
                    <div className="goal-mark">
                      <Target size={18} />
                    </div>
                    <div className="goal-content">
                      <b>{g.title}</b>
                      <span>{g.why}</span>
                      <div className="track">
                        <i style={{ width: g.progress + "%" }} />
                      </div>
                      <small>{g.target}</small>
                    </div>
                    <strong>{g.progress}%</strong>
                    <input
                      aria-label="Progresso"
                      type="range"
                      min="0"
                      max="100"
                      value={g.progress}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          goals: d.goals.map((x) =>
                            x.id === g.id
                              ? { ...x, progress: Number(e.target.value) }
                              : x,
                          ),
                        }))
                      }
                    />
                    <button
                      className="plain-icon"
                      onClick={() => remove("goals", g.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          {page === "Calendário" && (
            <section className="surface calendar-surface">
              <div className="calendar-top">
                <div>
                  <h3>
                    {month.toLocaleDateString("pt-BR", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <p>Eventos e prazos registrados no seu calendário.</p>
                </div>
                <div className="calendar-tools">
                  <div className="segmented">
                    {(["Mês", "Semana", "Agenda", "Ano"] as const).map((m) => (
                      <button
                        key={m}
                        className={calendarMode === m ? "active" : ""}
                        onClick={() => setCalendarMode(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="month-nav">
                    <button
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <button onClick={() => setMonth(new Date())}>Hoje</button>
                    <button
                      onClick={() =>
                        setMonth(
                          new Date(
                            month.getFullYear(),
                            month.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </div>
              {calendarMode === "Mês" ? (
                <div className="calendar-grid">
                  {["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"].map(
                    (x) => (
                      <div key={x} className="cal-head">
                        {x}
                      </div>
                    ),
                  )}
                  {Array.from({ length: 42 }, (_, i) => {
                    const first =
                        (new Date(
                          month.getFullYear(),
                          month.getMonth(),
                          1,
                        ).getDay() +
                          6) %
                        7,
                      dt = i - first + 1,
                      max = new Date(
                        month.getFullYear(),
                        month.getMonth() + 1,
                        0,
                      ).getDate(),
                      valid = dt > 0 && dt <= max,
                      ds = valid
                        ? `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(dt).padStart(2, "0")}`
                        : "",
                      ev = events.filter((e) => e.date === ds),
                      ts = tasks.filter((t) => t.date === ds);
                    return (
                      <div
                        key={valid ? ds : `empty-${dt}`}
                        className={`cal-cell ${!valid ? "muted" : ""} ${ds === today() ? "is-today" : ""}`}
                      >
                        <span>{valid ? dt : ""}</span>
                        {ev.slice(0, 3).map((e) => (
                          <small
                            key={e.id}
                            className="event-pill"
                            title={e.title}
                          >
                            {e.time} {e.title}
                          </small>
                        ))}
                        {ts.slice(0, 2).map((t) => (
                          <small key={t.id} className="task-pill">
                            {t.title}
                          </small>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : calendarMode === "Ano" ? (
                <div className="year-grid">
                  {Array.from({ length: 12 }, (_, i) => {
                    const monthDate = new Date(month.getFullYear(), i, 1);
                    return (
                      <button
                        key={monthDate.toISOString()}
                        onClick={() => {
                          setMonth(monthDate);
                          setCalendarMode("Mês");
                        }}
                      >
                        <b>
                          {monthDate.toLocaleDateString("pt-BR", {
                            month: "long",
                          })}
                        </b>
                        <span>
                          {
                            events.filter(
                              (e) =>
                                Number(e.date.slice(5, 7)) ===
                                monthDate.getMonth() + 1,
                            ).length
                          }{" "}
                          eventos
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="agenda-list">
                  {(calendarMode === "Semana"
                    ? Array.from({ length: 7 }, (_, i) => {
                        const d = new Date(
                          month.getFullYear(),
                          month.getMonth(),
                          month.getDate() - ((month.getDay() + 6) % 7) + i,
                        );
                        return d.toLocaleDateString("en-CA");
                      })
                    : Array.from({ length: 30 }, (_, i) => {
                        const d = new Date(
                          month.getFullYear(),
                          month.getMonth(),
                          i + 1,
                        );
                        return d.toLocaleDateString("en-CA");
                      })
                  ).map((ds) => (
                    <div key={ds} className="agenda-day">
                      <b>{fmtDate(ds)}</b>
                      {events
                        .filter((e) => e.date === ds)
                        .map((e) => (
                          <span key={e.id}>
                            {e.time} · {e.title}
                          </span>
                        ))}
                      {tasks
                        .filter((t) => t.date === ds && !t.done)
                        .map((t) => (
                          <span key={t.id}>• {t.title}</span>
                        ))}
                    </div>
                  ))}
                </div>
              )}
              <div className="agenda-list">
                <h4>Eventos e tarefas do período</h4>
                {userEvents.map((e) => (
                  <div key={e.id} className="agenda-row">
                    <b>
                      {fmtDate(e.date)} · {e.time}
                    </b>
                    <span>{e.title}</span>
                    <small>{e.kind}</small>
                    <button
                      className="plain-icon"
                      onClick={() => remove("events", e.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
          {page === "Foco" && (
            <section className="focus-layout">
              <div className="surface focus-main">
                <div className="focus-kicker">
                  <Timer size={16} /> SESSÃO DE CONCENTRAÇÃO
                </div>
                <h2>Um espaço para uma coisa de cada vez.</h2>
                <p>
                  Escolha uma intenção, reduza as distrações e comece no seu
                  ritmo.
                </p>
                <input
                  className="focus-intent"
                  value={focusIntent}
                  onChange={(e) => setFocusIntent(e.target.value)}
                  placeholder="Intenção desta sessão"
                />
                <div className="focus-tabs">
                  {focusModes.map((mode) => (
                    <button
                      key={mode.label}
                      className={focusMode === mode.label ? "active" : ""}
                      onClick={() => {
                        setFocusMode(mode.label);
                        setRunning(false);
                        setFocus(mode.minutes * 60);
                      }}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                <div className="timer-face">
                  <svg viewBox="0 0 220 220">
                    <circle cx="110" cy="110" r="96" />
                    <circle
                      className="timer-progress"
                      cx="110"
                      cy="110"
                      r="96"
                      style={{
                        strokeDasharray: `${(focus / (focusMinutes(focusMode) * 60)) * 603} 603`,
                      }}
                    />
                  </svg>
                  <div>
                    <strong>{time}</strong>
                    <span>
                      {running ? "EM ANDAMENTO" : "PRONTO PARA COMEÇAR"}
                    </span>
                  </div>
                </div>
                <div className="timer-actions">
                  <button
                    className="primary"
                    onClick={() => setRunning(!running)}
                  >
                    {running ? "Pausar" : "Iniciar sessão"}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      setRunning(false);
                      setFocus(focusMinutes(focusMode) * 60);
                    }}
                  >
                    Reiniciar
                  </button>
                </div>
              </div>
              <div className="surface focus-side">
                <h3>Leitura em voz alta</h3>
                <p>
                  Leia textos e anotações com as vozes disponíveis no navegador.
                </p>
                <textarea
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  placeholder="Cole aqui um texto para ouvir..."
                />
                <label>
                  Velocidade <strong>{ttsRate.toFixed(2)}x</strong>
                  <input
                    type="range"
                    min="0.75"
                    max="2"
                    step="0.25"
                    value={ttsRate}
                    onChange={(e) => setTtsRate(Number(e.target.value))}
                  />
                </label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                >
                  <option value="">Voz padrão do sistema</option>
                  {ttsVoices.map((v) => (
                    <option key={v.voiceURI} value={v.name}>
                      {v.name} · {v.lang}
                    </option>
                  ))}
                </select>
                <div className="timer-actions">
                  <button
                    className="primary"
                    onClick={() => startSpeech(ttsText)}
                  >
                    {" "}
                    <Volume2 size={15} /> Ler
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      window.speechSynthesis.pause();
                      setSpeaking(false);
                    }}
                  >
                    <Pause size={15} /> Pausar
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      window.speechSynthesis.resume();
                      setSpeaking(true);
                    }}
                  >
                    <Play size={15} /> Retomar
                  </button>
                  <button className="secondary" onClick={stopSpeech}>
                    <VolumeX size={15} /> Parar
                  </button>
                </div>
              </div>
            </section>
          )}
          {page === "Linha do tempo" && (
            <section className="surface">
              <PanelTitle
                title="Histórico pessoal"
                sub="Eventos, tarefas concluídas, sessões e notas em ordem cronológica."
              />
              <div className="timeline">
                {[
                  ...events.map((e) => ({
                    key: `event-${e.id}`,
                    date: e.date,
                    title: e.title,
                    detail: `Evento · ${e.kind}`,
                    type: "event",
                  })),
                  ...tasks
                    .filter((t) => t.done)
                    .map((t) => ({
                      key: `task-${t.id}`,
                      date: t.date,
                      title: t.title,
                      detail: "Tarefa concluída",
                      type: "task",
                    })),
                  ...studies.map((s) => ({
                    key: `study-${s.id}`,
                    date: s.date,
                    title: s.title,
                    detail: `Estudo · ${s.subject} · ${s.minutes} min`,
                    type: "study",
                  })),
                  ...notes.map((n) => ({
                    key: `note-${n.id}`,
                    date: today(),
                    title: n.title,
                    detail: `Nota · ${n.notebook}`,
                    type: "note",
                  })),
                ]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((x) => (
                    <div key={x.key} className="timeline-item">
                      <i />
                      <div>
                        <small>
                          {fmtDate(x.date)} · {x.detail}
                        </small>
                        <b>{x.title}</b>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}
          {page === "Notificações" && (
            <section className="surface">
              <div className="panel-title">
                <div>
                  <h3>Central de notificações</h3>
                  <p>Alertas e lembretes deste perfil.</p>
                </div>
                <button onClick={() => openCreate("reminder")}>
                  <Plus size={14} /> Novo lembrete
                </button>
              </div>
              <div className="notification-actions">
                <button
                  className="secondary"
                  onClick={async () => {
                    if (!("Notification" in window)) {
                      notify("Este navegador não oferece notificações.");
                      return;
                    }
                    const p = await Notification.requestPermission();
                    notify(
                      p === "granted"
                        ? "Permissão concedida."
                        : "Permissão não concedida.",
                    );
                  }}
                >
                  Permitir notificações do navegador
                </button>
                <span>
                  Notificações futuras dependem de o aplicativo estar aberto;
                  push em segundo plano requer servidor.
                </span>
              </div>
              {reminders.map((r) => (
                <div key={r.id} className="notification-row">
                  <button
                    className={`habit-check ${r.done ? "on" : ""}`}
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        reminders: d.reminders.map((x) =>
                          x.id === r.id ? { ...x, done: !x.done } : x,
                        ),
                      }))
                    }
                  >
                    {r.done && <Check size={14} />}
                  </button>
                  <div>
                    <b className={r.done ? "struck" : ""}>{r.title}</b>
                    <span>{new Date(r.due).toLocaleString("pt-BR")}</span>
                  </div>
                  <button
                    className="plain-icon"
                    onClick={() => remove("reminders", r.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {!reminders.length && (
                <Empty text="Nenhum lembrete cadastrado." />
              )}
            </section>
          )}
          {page === "Automações" && (
            <section className="surface">
              <PanelTitle
                title="Regras locais"
                sub="Automações simples executadas neste navegador quando você abre ou utiliza o Planner."
              />
              <div className="automation-create">
                <input
                  value={automationName}
                  onChange={(e) => setAutomationName(e.target.value)}
                  placeholder="Nome da automação"
                />
                <button className="primary" onClick={addAutomation}>
                  <Plus size={15} /> Criar regra
                </button>
              </div>
              <p className="helper">
                Modelo disponível: quando houver tarefas com prazo hoje, criar
                um lembrete na central. Gatilhos e ações adicionais exigem o
                motor de automação no backend.
              </p>
              {automations.map((a) => (
                <div key={a.id} className="automation-row">
                  <div>
                    <b>{a.name}</b>
                    <span>
                      Se houver tarefa com prazo hoje → criar lembrete
                    </span>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={a.enabled}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          automations: d.automations.map((x) =>
                            x.id === a.id
                              ? { ...x, enabled: e.target.checked }
                              : x,
                          ),
                        }))
                      }
                    />
                    <i />
                  </label>
                  <button
                    className="plain-icon"
                    onClick={() => remove("automations", a.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button className="secondary" onClick={runAutomations}>
                <Zap size={15} /> Executar regras agora
              </button>
            </section>
          )}

          {page === "Ambiente acadêmico" && (
            <div className="page-stack">
              <section className="surface">
                <PanelTitle
                  title="Ambiente acadêmico"
                  sub="Disciplinas, avaliações, notas e acompanhamento por período."
                />
                <div className="academic-summary">
                  <div>
                    <strong>
                      {academic.courses.filter((c) => c.owner === user).length}
                    </strong>
                    <span>Disciplinas</span>
                  </div>
                  <div>
                    <strong>
                      {
                        academic.assessments.filter((a) => a.owner === user)
                          .length
                      }
                    </strong>
                    <span>Avaliações</span>
                  </div>
                  <div>
                    <strong>
                      {
                        academic.assessments.filter(
                          (a) => a.owner === user && a.grade !== null,
                        ).length
                      }
                    </strong>
                    <span>Notas lançadas</span>
                  </div>
                </div>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Disciplinas"
                  sub="Cadastre e mantenha suas disciplinas organizadas."
                />
                <div className="inline-create">
                  <input
                    value={academicTitle}
                    onChange={(e) => setAcademicTitle(e.target.value)}
                    placeholder="Nome da disciplina"
                  />
                  <button className="primary" onClick={addCourse}>
                    <Plus size={15} /> Adicionar
                  </button>
                </div>
                {academic.courses
                  .filter((c) => c.owner === user)
                  .map((c) => (
                    <div className="academic-row" key={c.id}>
                      <div>
                        <b>{c.name}</b>
                        <span>
                          {c.code || "Sem código"} ·{" "}
                          {c.teacher || "Professor não informado"} ·{" "}
                          {c.period || "Período não informado"}
                        </span>
                      </div>
                      <button
                        className="plain-icon"
                        onClick={() => removeAcademic("courses", c.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                {!academic.courses.some((c) => c.owner === user) && (
                  <Empty text="Nenhuma disciplina cadastrada ainda." />
                )}
              </section>
              <section className="surface">
                <PanelTitle
                  title="Avaliações e notas"
                  sub="Provas, trabalhos, seminários e outras atividades avaliativas."
                />
                <div className="academic-form">
                  <input
                    value={academicTitle}
                    onChange={(e) => setAcademicTitle(e.target.value)}
                    placeholder="Nome da avaliação"
                  />
                  <select
                    value={academicCourse}
                    onChange={(e) => setAcademicCourse(e.target.value)}
                  >
                    <option value="">Selecione a disciplina</option>
                    {academic.courses
                      .filter((c) => c.owner === user)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                  <select
                    value={academicKind}
                    onChange={(e) => setAcademicKind(e.target.value)}
                  >
                    <option>Prova</option>
                    <option>Trabalho</option>
                    <option>Seminário</option>
                    <option>Lista</option>
                    <option>Projeto</option>
                    <option>Recuperação</option>
                  </select>
                  <input
                    type="date"
                    value={academicDate}
                    onChange={(e) => setAcademicDate(e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={academicWeight}
                    onChange={(e) => setAcademicWeight(e.target.value)}
                    placeholder="Peso"
                  />
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={academicGrade}
                    onChange={(e) => setAcademicGrade(e.target.value)}
                    placeholder="Nota opcional"
                  />
                  <button className="primary" onClick={addAssessment}>
                    <Plus size={15} /> Cadastrar avaliação
                  </button>
                </div>
                {academic.assessments
                  .filter((a) => a.owner === user)
                  .map((a) => (
                    <div className="academic-row" key={a.id}>
                      <div>
                        <b>{a.title}</b>
                        <span>
                          {courseName(a.courseId)} · {a.kind} ·{" "}
                          {fmtDate(a.date)} · Peso {a.weight}
                        </span>
                      </div>
                      <div className="academic-grade">
                        {a.grade === null
                          ? "Pendente"
                          : `${a.grade.toLocaleString("pt-BR")} / 10`}
                      </div>
                      <button
                        className="plain-icon"
                        onClick={() => removeAcademic("assessments", a.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                {!academic.assessments.some((a) => a.owner === user) && (
                  <Empty text="Nenhuma avaliação cadastrada." />
                )}
              </section>
            </div>
          )}
          {page === "Central de IA" && (
            <div className="page-stack">
              <section className="surface">
                <PanelTitle
                  title="Central de inteligência artificial"
                  sub="Ponto central para assistentes pessoais, acadêmicos e tutores."
                />
                <div className="integration-notice">
                  <Sparkles size={20} />
                  <div>
                    <b>Integração preparada</b>
                    <p>
                      Configure um endpoint compatível com chat completions para
                      habilitar respostas generativas. A chave fica somente
                      nesta sessão.
                    </p>
                  </div>
                </div>
                <div className="assistant-cards">
                  <div>
                    <BookOpen size={19} />
                    <b>Tutor de disciplinas</b>
                    <span>
                      Contexto de disciplinas e materiais selecionados —
                      integração contextual pendente.
                    </span>
                  </div>
                  <div>
                    <CalendarDays size={19} />
                    <b>Planejador pessoal</b>
                    <span>
                      Análise de agenda, conflitos e distribuição de tarefas —
                      ações sempre sujeitas à confirmação.
                    </span>
                  </div>
                  <div>
                    <FileText size={19} />
                    <b>Leitor inteligente</b>
                    <span>
                      Resumos, explicações e perguntas sobre documentos — requer
                      extração e indexação.
                    </span>
                  </div>
                  <div>
                    <GraduationCap size={19} />
                    <b>Treinador acadêmico</b>
                    <span>
                      Simulados, flashcards, correção e revisão espaçada —
                      estrutura preparada.
                    </span>
                  </div>
                </div>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Conversa com IA"
                  sub="A conversa só será enviada com endpoint, modelo e chave configurados."
                />
                <textarea
                  className="ai-prompt"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Escreva sua pergunta ou solicitação..."
                />
                <div className="ai-actions">
                  <button
                    className="primary"
                    disabled={aiBusy}
                    onClick={() => void sendConfiguredAI()}
                  >
                    {aiBusy ? "Consultando..." : "Enviar para IA"}{" "}
                    <ChevronRight size={15} />
                  </button>
                  <span className="helper">
                    Esta tela não executa alterações nos seus dados.
                  </span>
                </div>
                {aiReply && (
                  <div className="ai-response">
                    <b>Resposta / estado da integração</b>
                    <p>{aiReply}</p>
                  </div>
                )}
              </section>
            </div>
          )}
          {page === "Conta e sincronização" && (
            <div className="settings-grid">
              <section className="surface">
                <PanelTitle
                  title="Autenticação e contas"
                  sub="Estrutura preparada para autenticação real no backend."
                />
                <div className="integration-notice">
                  <ShieldIcon />
                  <div>
                    <b>Modo local ativo</b>
                    <p>
                      A alternância Larissa/Pedro da V3 não é autenticação e não
                      oferece isolamento seguro. Login real exige API, banco de
                      dados e autorização no servidor.
                    </p>
                  </div>
                </div>
                <div className="auth-preview">
                  <b>Entrar na sua conta</b>
                  <p>
                    Formulário preparado. A autenticação será habilitada quando
                    o serviço de identidade estiver conectado.
                  </p>
                  <input
                    type="email"
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="E-mail"
                  />
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Senha"
                  />
                  <button
                    className="primary"
                    disabled={
                      !integration.apiBaseUrl || !loginEmail || !loginPassword
                    }
                    onClick={() =>
                      notify(
                        "O endpoint de autenticação ainda precisa ser implementado no backend.",
                      )
                    }
                  >
                    Entrar
                  </button>
                  <span className="helper">
                    Cadastro, recuperação de senha, verificação de e-mail e
                    gestão de sessões dependem do backend.
                  </span>
                </div>
                <label className="setting-row">
                  Modo de autenticação
                  <select
                    value={integration.authMode}
                    onChange={(e) =>
                      setIntegration((x) => ({
                        ...x,
                        authMode: e.target.value,
                      }))
                    }
                  >
                    <option value="backend">
                      Backend próprio (recomendado)
                    </option>
                    <option value="oidc">OIDC / OAuth 2.0</option>
                  </select>
                </label>
                <label className="setting-row">
                  URL base da API
                  <input
                    value={integration.apiBaseUrl}
                    onChange={(e) =>
                      setIntegration((x) => ({
                        ...x,
                        apiBaseUrl: e.target.value,
                      }))
                    }
                    placeholder="https://api.seudominio.com/v1"
                  />
                </label>
                <p className="helper">
                  Contratos e rotas propostas estão documentados em
                  docs/API_E_BACKEND.md. Configure CORS e autenticação no
                  servidor antes de publicar.
                </p>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Sincronização"
                  sub="Estado e preparação para sincronização entre dispositivos."
                />
                <div className="device-info">
                  <span>
                    {online ? <Wifi size={17} /> : <WifiOff size={17} />} Rede:{" "}
                    {online ? "Online" : "Offline"}
                  </span>
                  <span>
                    <HardDrive size={17} /> Dados locais: disponíveis neste
                    navegador
                  </span>
                  <span>
                    <AlertTriangle size={17} /> Sincronização remota: não
                    conectada
                  </span>
                </div>
                <label className="setting-row">
                  Habilitar sincronização quando backend estiver pronto
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={!!integration.syncEnabled}
                      onChange={(e) =>
                        setIntegration((x) => ({
                          ...x,
                          syncEnabled: e.target.checked,
                        }))
                      }
                    />
                    <i />
                  </label>
                </label>
                <p className="helper">
                  A opção registra sua preferência; não inicia sincronização sem
                  serviço remoto.
                </p>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Provedor de IA"
                  sub="Endpoint compatível com chat completions."
                />
                <label className="setting-row">
                  Provedor
                  <select
                    value={integration.aiProvider}
                    onChange={(e) =>
                      setIntegration((x) => ({
                        ...x,
                        aiProvider: e.target.value,
                      }))
                    }
                  >
                    <option value="openai-compatible">
                      API compatível com OpenAI
                    </option>
                    <option value="custom">Endpoint personalizado</option>
                  </select>
                </label>
                <label className="setting-row">
                  Modelo
                  <input
                    value={integration.model}
                    onChange={(e) =>
                      setIntegration((x) => ({
                        ...x,
                        model: e.target.value,
                      }))
                    }
                    placeholder="Identificador do modelo"
                  />
                </label>
                <label className="setting-row">
                  Chave de API (somente nesta sessão)
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Não será salva no navegador"
                  />
                </label>
                <p className="helper">
                  Em produção, prefira manter a chave no backend. Chamadas
                  diretas podem exigir CORS e expõem a chave durante a sessão.
                </p>
              </section>
            </div>
          )}
          {page === "Assistente" && (
            <section className="assistant-layout">
              <div className="assistant-head">
                <div className="assistant-emblem">
                  <Sparkles size={21} />
                </div>
                <div>
                  <h3>Assistente local do Planner</h3>
                  <p>Consultas determinísticas sobre os dados deste perfil.</p>
                </div>
                <span className="demo-tag">SEM API EXTERNA</span>
              </div>
              <div className="chat-window">
                {messages.map((m) => (
                  <div key={m.id} className={`message ${m.role}`}>
                    <div className="message-avatar">
                      {m.role === "assistant" ? (
                        <Sparkles size={15} />
                      ) : (
                        user[0]
                      )}
                    </div>
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>
              <div className="chat-compose">
                <input
                  value={chat}
                  onChange={(e) => setChat(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendLocalAssistant()}
                  placeholder="Ex.: quais tarefas estão pendentes?"
                />
                <button className="primary" onClick={sendLocalAssistant}>
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="assistant-disclaimer">
                Este assistente não usa modelo generativo, não lê arquivos e não
                executa alterações. As respostas são montadas a partir dos
                registros locais.
              </div>
            </section>
          )}
          {page === "Configurações" && (
            <div className="settings-grid">
              <section className="surface">
                <PanelTitle
                  title="Aparência"
                  sub="Preferências salvas separadamente para cada perfil."
                />
                <label className="setting-row">
                  Tema
                  <select
                    value={theme}
                    onChange={(e) => updatePref("theme", e.target.value)}
                  >
                    <option value="light">Claro</option>
                    <option value="dark">Escuro</option>
                    <option value="system">Automático</option>
                  </select>
                </label>
                <label className="setting-row">
                  Densidade
                  <select
                    value={density}
                    onChange={(e) => updatePref("density", e.target.value)}
                  >
                    <option value="comfortable">Confortável</option>
                    <option value="compact">Compacta</option>
                  </select>
                </label>
                <label className="setting-row">
                  Fonte
                  <select
                    value={font}
                    onChange={(e) => updatePref("font", e.target.value)}
                  >
                    <option>Inter</option>
                    <option>Arial</option>
                    <option>Georgia</option>
                    <option>system-ui</option>
                  </select>
                </label>
                <label className="setting-row">
                  Tamanho da fonte <strong>{pref.fontSize || 14}px</strong>
                  <input
                    type="range"
                    min="12"
                    max="20"
                    step="1"
                    value={pref.fontSize || 14}
                    onChange={(e) =>
                      updatePref("fontSize", Number(e.target.value))
                    }
                  />
                </label>
                <label className="setting-row">
                  Paleta
                  <select
                    value={pref.palette || "forest"}
                    onChange={(e) => {
                      const v = e.target.value;
                      updatePref("palette", v);
                      const colors: Record<string, readonly [string, string]> =
                        {
                          forest: ["#31563c", "#e9f1e9"],
                          sage: ["#617b68", "#edf2ec"],
                          ocean: ["#41677a", "#e8f0f4"],
                          clay: ["#956b55", "#f3ebe5"],
                        };
                      const selected = colors[v];
                      if (selected) {
                        updatePref("customPrimary", selected[0]);
                        updatePref("customAccent", selected[1]);
                      }
                    }}
                  >
                    <option value="forest">Verde-floresta (original)</option>
                    <option value="sage">Sálvia</option>
                    <option value="ocean">Azul sereno</option>
                    <option value="clay">Terracota suave</option>
                    <option value="custom">Personalizada</option>
                  </select>
                </label>
                <label className="setting-row">
                  Cor principal
                  <input
                    type="color"
                    value={pref.customPrimary || "#31563c"}
                    onChange={(e) => {
                      updatePref("palette", "custom");
                      updatePref("customPrimary", e.target.value);
                    }}
                  />
                </label>
                <label className="setting-row">
                  Cor de destaque
                  <input
                    type="color"
                    value={pref.customAccent || "#e9f1e9"}
                    onChange={(e) => {
                      updatePref("palette", "custom");
                      updatePref("customAccent", e.target.value);
                    }}
                  />
                </label>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Dados e portabilidade"
                  sub="Faça cópias de segurança e restaure seus dados locais."
                />
                <div className="backup-actions">
                  <button
                    className="primary"
                    onClick={() => void exportBackup()}
                  >
                    <Download size={16} /> Exportar backup completo
                  </button>
                  <label className="secondary file-import">
                    <Upload size={16} /> Importar backup
                    <input
                      type="file"
                      accept="application/json"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          void importBackup(e.target.files[0]);
                        }
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
                <p className="helper">
                  O backup inclui registros dos dois perfis e arquivos
                  armazenados neste navegador. Guarde o JSON em local seguro.
                </p>
                <button
                  className="danger-outline"
                  onClick={() => {
                    if (
                      confirm(
                        "Apagar todos os dados locais deste navegador? Esta ação não pode ser desfeita sem backup.",
                      )
                    ) {
                      localStorage.removeItem(STORE);
                      setData(initial);
                      notify("Dados locais reiniciados.");
                    }
                  }}
                >
                  <Trash2 size={15} /> Apagar dados locais
                </button>
              </section>
              <section className="surface">
                <PanelTitle
                  title="Estado do dispositivo"
                  sub="Informações desta sessão de navegador."
                />
                <div className="device-info">
                  <span>
                    {online ? <Wifi size={17} /> : <WifiOff size={17} />}{" "}
                    Conexão: {online ? "Online" : "Offline"}
                  </span>
                  <span>
                    <HardDrive size={17} /> Persistência: localStorage +
                    IndexedDB
                  </span>
                  <span>
                    <ShieldIcon /> Perfil atual: {user}
                  </span>
                </div>
                <p className="helper">
                  Os dados não sincronizam entre dispositivos e a alternância de
                  perfil não é autenticação. Para privacidade real entre contas,
                  é necessário backend com login e autorização no servidor.
                </p>
              </section>
            </div>
          )}
        </div>
        <footer className="footer">
          <span>PERSONAL LIFE PLANNER · V3.0</span>
          <span>
            Dados locais neste dispositivo · {online ? "Conectado" : "Offline"}
          </span>
        </footer>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => e.target === e.currentTarget && setModal("")}
        >
          <div className="dialog">
            <div className="dialog-head">
              <div>
                <span className="date-overline">NOVO REGISTRO</span>
                <h2>
                  {modal === "task"
                    ? "Nova tarefa"
                    : modal === "inbox"
                      ? "Captura rápida"
                      : modal === "event"
                        ? "Novo evento"
                        : modal === "project"
                          ? "Novo projeto"
                          : modal === "note"
                            ? "Nova nota"
                            : modal === "goal"
                              ? "Nova meta"
                              : modal === "habit"
                                ? "Novo hábito"
                                : modal === "study"
                                  ? "Nova sessão de estudo"
                                  : modal === "reminder"
                                    ? "Novo lembrete"
                                    : "Novo registro"}
                </h2>
              </div>
              <button className="plain-icon" onClick={() => setModal("")}>
                <X size={19} />
              </button>
            </div>
            <label>
              Título
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Dê um nome claro ao registro"
              />
            </label>
            {["project", "note", "goal", "task", "inbox", "event"].includes(
              modal,
            ) && (
              <label>
                {modal === "note"
                  ? "Conteúdo"
                  : modal === "goal"
                    ? "Motivação"
                    : "Descrição"}
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Adicione contexto e detalhes..."
                />
              </label>
            )}
            {modal === "note" && (
              <div className="form-two">
                <label>
                  Caderno
                  <input
                    value={form.notebook}
                    onChange={(e) =>
                      setForm({ ...form, notebook: e.target.value })
                    }
                  />
                </label>
                <label>
                  Etiqueta
                  <input
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  />
                </label>
              </div>
            )}
            {modal === "goal" && (
              <label>
                Indicador de sucesso
                <input
                  value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })}
                />
              </label>
            )}
            {modal === "habit" && (
              <label>
                Frequência
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>Diário</option>
                  <option>Dias úteis</option>
                  <option>Semanal</option>
                  <option>Personalizada</option>
                </select>
              </label>
            )}
            {modal === "study" && (
              <label>
                Disciplina
                <input
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                />
              </label>
            )}
            {[
              "task",
              "inbox",
              "study",
              "event",
              "reminder",
              "project",
            ].includes(modal) && (
              <div className="form-two">
                <label>
                  Data
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </label>
                {["event", "reminder"].includes(modal) ? (
                  <label>
                    Horário
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm({ ...form, time: e.target.value })
                      }
                    />
                  </label>
                ) : modal === "study" ? (
                  <label>
                    Duração (minutos)
                    <input
                      type="number"
                      value={form.minutes}
                      onChange={(e) =>
                        setForm({ ...form, minutes: e.target.value })
                      }
                    />
                  </label>
                ) : (
                  <label>
                    Categoria
                    <input
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                    />
                  </label>
                )}
              </div>
            )}
            {modal === "event" && (
              <div className="form-two">
                <label>
                  Fim
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                  />
                </label>
                <label>
                  Local
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </label>
              </div>
            )}
            {modal === "task" && (
              <div className="form-two">
                <label>
                  Prioridade
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                  >
                    <option>Alta</option>
                    <option>Média</option>
                    <option>Baixa</option>
                  </select>
                </label>
                <label>
                  Projeto relacionado
                  <input
                    value={form.project}
                    onChange={(e) =>
                      setForm({ ...form, project: e.target.value })
                    }
                  />
                </label>
                <label>
                  Estimativa (min)
                  <input
                    type="number"
                    value={form.minutes}
                    onChange={(e) =>
                      setForm({ ...form, minutes: e.target.value })
                    }
                  />
                </label>
                <label>
                  Etiquetas (separadas por vírgula)
                  <input
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </label>
              </div>
            )}
            {modal === "link" && (
              <label>
                URL
                <input
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="https://..."
                />
              </label>
            )}
            <div className="dialog-actions">
              <button className="secondary" onClick={() => setModal("")}>
                Cancelar
              </button>
              <button
                className="primary"
                onClick={() => {
                  if (modal === "link") {
                    if (!form.description.startsWith("http")) {
                      notify("Informe uma URL válida começando com http.");
                      return;
                    }
                    setData((d) => ({
                      ...d,
                      docs: [
                        {
                          id: makeId(),
                          name: form.title,
                          type: "LINK",
                          size: 0,
                          added: new Date().toISOString(),
                          owner: user,
                          tags: [],
                          folder: "Geral",
                          source: "link",
                          url: form.description,
                        },
                        ...d.docs,
                      ],
                    }));
                    setModal("");
                    notify("Link adicionado.");
                  } else {
                    createRecord();
                  }
                }}
              >
                Salvar registro
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast">
          <span className="toast-check">
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}
function Metric({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="metric">
      <div className="metric-head">
        <span>{label}</span>
        <div className={`metric-icon ${tone}`}>
          <Icon size={17} />
        </div>
      </div>
      <strong>{String(value).padStart(2, "0")}</strong>
      <small>{hint}</small>
    </div>
  );
}
function PanelTitle({
  title,
  sub,
  action,
  click,
}: {
  title: string;
  sub: string;
  action?: string;
  click?: () => void;
}) {
  return (
    <div className="panel-title">
      <div>
        <h3>{title}</h3>
        <p>{sub}</p>
      </div>
      {action && (
        <button onClick={click}>
          {action}
          <ChevronRight size={14} />
        </button>
      )}
    </div>
  );
}
function TaskRow({
  task,
  toggle,
  remove,
}: {
  task: Task;
  toggle: () => void;
  remove?: () => void;
}) {
  return (
    <div className="task-row">
      <button
        className={`task-check ${task.done ? "checked" : ""}`}
        onClick={toggle}
      >
        {task.done && <Check size={13} />}
      </button>
      <div className="task-copy">
        <b className={task.done ? "struck" : ""}>{task.title}</b>
        <span>
          {task.category} · {fmtDate(task.date)}
        </span>
      </div>
      <span className={`priority ${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>
      {remove && (
        <button className="plain-icon" onClick={remove}>
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <div>
        <Inbox size={20} />
      </div>
      {text}
    </div>
  );
}
function formatBytes(n: number) {
  if (!n) {
    return "Link externo";
  }
  if (n < 1024) {
    return `${n} B`;
  }
  if (n < 1024 * 1024) {
    return `${(n / 1024).toFixed(1)} KB`;
  }
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}
function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
function blobToData(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const [, data = ""] = String(r.result).split(",");
      resolve(data);
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
function dataToBlob(data: string, type: string) {
  const raw = atob(data);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    arr[i] = raw.charCodeAt(i);
  }
  return new Blob([arr], { type });
}
function ShieldIcon() {
  return <CheckCircle2 size={17} />;
}
