"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { allBlobs, deleteBlob, getBlob, saveBlob } from "./fileStore";
import { focusMinutes, focusModes } from "./navigation";
import {
  ACADEMIC_STORE,
  initial,
  INTEGRATION_STORE,
  readAcademic,
  readIntegration,
  readState,
  STORE,
} from "./storage";
import type {
  AcademicState,
  BackupPayload,
  ChatCompletionResponse,
  ChatMessage,
  Doc,
  EntityKey,
  FocusMode,
  IntegrationSettings,
  ModalKind,
  Note,
  Person,
  PlannerForm,
  Preference,
  State,
} from "./types";
import {
  blobToData,
  dataToBlob,
  downloadBlob,
  fmtDate,
  makeId,
  today,
} from "./utils";

const defaultForm = (): PlannerForm => ({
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

const welcomeMessage = (text: string): ChatMessage => ({
  id: makeId(),
  role: "assistant",
  text,
});

const paletteColors: Record<string, readonly [string, string]> = {
  forest: ["#31563c", "#e9f1e9"],
  sage: ["#678b5b", "#edf2ec"],
  ocean: ["#41677a", "#e8f0f4"],
  ametyst: ["#3e2c4e", "#e3d1ff"],
};

function usePlannerState() {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<State>(initial);
  const [academic, setAcademic] = useState<AcademicState>({
    courses: [],
    assessments: [],
  });
  const [integration, setIntegration] = useState<IntegrationSettings>({
    apiBaseUrl: "",
    aiProvider: "openai-compatible",
    model: "",
    authMode: "backend",
    syncEnabled: false,
  });
  const [user, setUser] = useState<Person>("Larissa");
  const [online, setOnline] = useState(true);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  const [modal, setModal] = useState<ModalKind>("");
  const [form, setForm] = useState<PlannerForm>(defaultForm);
  const [query, setQuery] = useState("");
  const [fileItems, setFileItems] = useState<Record<string, Blob>>({});
  const [activeDoc, setActiveDoc] = useState<Doc | null>(null);
  const [docUrl, setDocUrl] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [docComment, setDocComment] = useState("");

  const [focus, setFocus] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [focusMode, setFocusMode] = useState<FocusMode>("Foco");
  const [focusIntent, setFocusIntent] = useState("");

  const [ttsText, setTtsText] = useState("");
  const [ttsRate, setTtsRate] = useState(1);
  const [, setSpeaking] = useState(false);
  const [ttsVoices, setTtsVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    welcomeMessage(
      "Sou o assistente local do Planner. Posso resumir os dados cadastrados, listar prioridades e ajudar a estruturar um plano com regras locais. A conexão com um modelo de IA externo ainda não está configurada.",
    ),
  ]);
  const [chat, setChat] = useState("");

  const [apiKey, setApiKey] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [automationName, setAutomationName] = useState("");

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToast("");
      toastTimer.current = null;
    }, 3200);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    setData(readState());
    setAcademic(readAcademic());
    setIntegration(readIntegration());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    localStorage.setItem(STORE, JSON.stringify(data));
  }, [data, loaded]);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    localStorage.setItem(ACADEMIC_STORE, JSON.stringify(academic));
  }, [academic, loaded]);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    localStorage.setItem(INTEGRATION_STORE, JSON.stringify(integration));
  }, [integration, loaded]);

  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    on();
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
        all.forEach((x) => {
          m[x.id] = x.blob;
        });
        setFileItems(m);
      } catch {
        notify("Não foi possível acessar o armazenamento local de arquivos.");
      }
    };
    void load();
  }, [notify]);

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
    if (!("speechSynthesis" in window)) {
      return;
    }
    const load = () => setTtsVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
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
  }, [user, data.reminders, notify]);

  useEffect(
    () => () => {
      if (docUrl) {
        URL.revokeObjectURL(docUrl);
      }
    },
    [docUrl],
  );

  const mine = <T extends { owner: Person }>(items: T[]) =>
    items.filter((x) => x.owner === user);

  const tasks = mine(data.tasks);
  const projects = mine(data.projects);
  const notes = mine(data.notes);
  const goals = mine(data.goals);
  const habits = mine(data.habits);
  const studies = mine(data.studies);
  const events = mine(data.events);
  const docs = mine(data.docs);
  const reminders = mine(data.reminders);
  const annotations = mine(data.annotations);
  const automations = mine(data.automations);

  const openTasks = tasks.filter((t) => !t.done);
  const doneTasks = tasks.filter((t) => t.done);
  const percent = tasks.length
    ? Math.round((doneTasks.length / tasks.length) * 100)
    : 0;

  const pref = data.preferences[user] ?? initial.preferences[user];
  const theme = pref.theme || "light";
  const density = pref.density || "comfortable";
  const font = pref.font || "Inter";

  const updatePref = (key: keyof Preference, value: string | number) => {
    setData((d) => ({
      ...d,
      preferences: {
        ...d.preferences,
        [user]: { ...d.preferences[user], [key]: value },
      },
    }));
  };

  const notifyCopy = notify;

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

  const resetForm = () => {
    setForm(defaultForm());
  };

  const openCreate = (kind: ModalKind) => {
    resetForm();
    setModal(kind);
  };

  const closeModal = () => {
    setModal("");
  };

  const createRecord = () => {
    if (!form.title.trim()) {
      notifyCopy("Informe um título.");
      return;
    }
    const id = makeId();
    const tags = form.tags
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
              due: `${form.date}T${form.time}`,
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
    notifyCopy("Registro salvo.");
  };

  const saveModalRecord = () => {
    if (modal === "link") {
      if (!form.description.startsWith("http")) {
        notifyCopy("Informe uma URL válida começando com http.");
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
      notifyCopy("Link adicionado.");
      return;
    }
    createRecord();
  };

  const remove = (key: EntityKey, id: string) => {
    if (!window.confirm("Excluir este registro?")) {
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
    notifyCopy("Registro excluído.");
  };

  const toggleTask = (id: string) => {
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
  };

  const toggleHabit = (id: string) => {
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
  };

  const incrementProject = (id: string) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((x) =>
        x.id === id ? { ...x, progress: Math.min(100, x.progress + 5) } : x,
      ),
    }));
  };

  const updateGoalProgress = (id: string, progress: number) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((x) => (x.id === id ? { ...x, progress } : x)),
    }));
  };

  const toggleStudy = (id: string) => {
    setData((d) => ({
      ...d,
      studies: d.studies.map((x) =>
        x.id === id ? { ...x, done: !x.done } : x,
      ),
    }));
  };

  const toggleReminder = (id: string) => {
    setData((d) => ({
      ...d,
      reminders: d.reminders.map((x) =>
        x.id === id ? { ...x, done: !x.done } : x,
      ),
    }));
  };

  const setAutomationEnabled = (id: string, enabled: boolean) => {
    setData((d) => ({
      ...d,
      automations: d.automations.map((x) =>
        x.id === id ? { ...x, enabled } : x,
      ),
    }));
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
    notifyCopy("Regra criada.");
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
    notifyCopy(
      made
        ? `${made} automação(ões) executada(s).`
        : "Nenhuma condição atendida.",
    );
  };

  const updateNote = (note: Note) => {
    setData((d) => ({
      ...d,
      notes: d.notes.map((n) =>
        n.id === note.id ? { ...note, updated: "Agora" } : n,
      ),
    }));
    notifyCopy("Nota atualizada.");
  };

  const addFolder = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    setData((d) => ({
      ...d,
      folders: d.folders.includes(trimmed)
        ? d.folders
        : [...d.folders, trimmed],
    }));
  };

  const addTagToDoc = (docId: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) {
      return;
    }
    setData((d) => ({
      ...d,
      docs: d.docs.map((f) =>
        f.id === docId ? { ...f, tags: [...f.tags, trimmed] } : f,
      ),
    }));
  };

  const moveDoc = (docId: string, folder: string) => {
    const trimmed = folder.trim();
    if (!trimmed) {
      return;
    }
    setData((d) => ({
      ...d,
      folders: d.folders.includes(trimmed)
        ? d.folders
        : [...d.folders, trimmed],
      docs: d.docs.map((f) => (f.id === docId ? { ...f, folder: trimmed } : f)),
    }));
  };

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
    notifyCopy(`${count} arquivo(s) armazenado(s) neste navegador.`);
  };

  const openDocument = async (doc: Doc) => {
    setActiveDoc(doc);
    setDocPage(data.readingPositions[doc.id] ?? 1);
    if (doc.source === "link") {
      setDocUrl("");
      if (doc.url) {
        window.open(doc.url, "_blank", "noopener,noreferrer");
      }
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
      notifyCopy("O arquivo não está disponível neste navegador.");
    }
  };

  const setReadingPosition = (docId: string, page: number) => {
    setData((d) => ({
      ...d,
      readingPositions: { ...d.readingPositions, [docId]: page },
    }));
  };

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
    notifyCopy("Comentário salvo no Planner.");
  };

  const startSpeech = (text: string) => {
    if (!("speechSynthesis" in window)) {
      notifyCopy("Leitura em voz alta não suportada neste navegador.");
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

  const pauseSpeech = () => {
    window.speechSynthesis.pause();
    setSpeaking(false);
  };

  const resumeSpeech = () => {
    window.speechSynthesis.resume();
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
    notifyCopy("Backup exportado.");
  };

  const importBackup = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const v = parsed as BackupPayload;
      if (v.format !== "personal-life-planner-backup" || !v.state) {
        throw new Error("Formato inválido");
      }
      setData({ ...initial, ...v.state });
      const added: Record<string, Blob> = {};
      for (const f of v.files || []) {
        const blob = dataToBlob(f.data, f.type);
        await saveBlob(f.id, blob);
        added[f.id] = blob;
      }
      setFileItems((old) => ({ ...old, ...added }));
      notifyCopy("Backup importado.");
    } catch {
      notifyCopy("Não foi possível importar esse backup.");
    }
  };

  const resetData = () => {
    localStorage.removeItem(STORE);
    setData(initial);
    notifyCopy("Dados locais reiniciados.");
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

  const addCourse = (name: string): boolean => {
    if (!name.trim()) {
      notifyCopy("Informe o nome da disciplina.");
      return false;
    }
    setAcademic((a) => ({
      ...a,
      courses: [
        ...a.courses,
        {
          id: makeId(),
          name: name.trim(),
          code: "",
          teacher: "",
          period: "",
          owner: user,
        },
      ],
    }));
    notifyCopy("Disciplina adicionada.");
    return true;
  };

  const addAssessment = (input: {
    title: string;
    courseId: string;
    date: string;
    kind: string;
    weight: number;
    grade: number | null;
  }): boolean => {
    if (!input.title.trim() || !input.courseId) {
      notifyCopy("Informe o título e a disciplina.");
      return false;
    }
    setAcademic((a) => ({
      ...a,
      assessments: [
        ...a.assessments,
        {
          id: makeId(),
          title: input.title.trim(),
          courseId: input.courseId,
          date: input.date,
          kind: input.kind,
          weight: input.weight,
          grade: input.grade,
          owner: user,
        },
      ],
    }));
    notifyCopy("Avaliação cadastrada.");
    return true;
  };

  const removeAcademic = (
    collection: "courses" | "assessments",
    id: string,
  ) => {
    setAcademic((a) => {
      if (collection === "courses") {
        return { ...a, courses: a.courses.filter((x) => x.id !== id) };
      }
      return {
        ...a,
        assessments: a.assessments.filter((x) => x.id !== id),
      };
    });
  };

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
        `${integration.apiBaseUrl.replace(/\/$/, "")}/chat/completions`,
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

  const changeFocusMode = (mode: FocusMode) => {
    setFocusMode(mode);
    setRunning(false);
    setFocus(focusMinutes(mode) * 60);
  };

  const resetFocus = () => {
    setRunning(false);
    setFocus(focusMinutes(focusMode) * 60);
  };

  const toggleUser = () => {
    setUser((current) => (current === "Larissa" ? "Pedro" : "Larissa"));
    setActiveDoc(null);
    setDocUrl("");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setMessages([
      welcomeMessage("Conversa local reiniciada para este perfil."),
    ]);
  };

  const time =
    String(Math.floor(focus / 60)).padStart(2, "0") +
    ":" +
    String(focus % 60).padStart(2, "0");

  const value = {
    loaded,
    data,
    setData,
    academic,
    setAcademic,
    integration,
    setIntegration,
    user,
    toggleUser,
    online,
    toast,
    notify: notifyCopy,
    modal,
    form,
    setForm,
    openCreate,
    closeModal,
    saveModalRecord,
    query,
    setQuery,
    fileItems,
    activeDoc,
    docUrl,
    docPage,
    setDocPage,
    docComment,
    setDocComment,
    openDocument,
    setReadingPosition,
    saveComment,
    focus,
    running,
    setRunning,
    focusMode,
    changeFocusMode,
    resetFocus,
    focusIntent,
    setFocusIntent,
    time,
    ttsText,
    setTtsText,
    ttsRate,
    setTtsRate,
    ttsVoices,
    voiceName,
    setVoiceName,
    startSpeech,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    messages,
    chat,
    setChat,
    sendLocalAssistant,
    apiKey,
    setApiKey,
    aiPrompt,
    setAiPrompt,
    aiReply,
    setAiReply,
    aiBusy,
    sendConfiguredAI,
    automationName,
    setAutomationName,
    updatePref,
    tasks,
    projects,
    notes,
    goals,
    habits,
    studies,
    events,
    docs,
    reminders,
    annotations,
    automations,
    openTasks,
    doneTasks,
    percent,
    pref,
    theme,
    density,
    font,
    addReminder,
    remove,
    toggleTask,
    toggleHabit,
    incrementProject,
    updateGoalProgress,
    toggleStudy,
    toggleReminder,
    setAutomationEnabled,
    addAutomation,
    runAutomations,
    updateNote,
    addFolder,
    addTagToDoc,
    moveDoc,
    addFiles,
    exportBackup,
    importBackup,
    resetData,
    addCourse,
    addAssessment,
    removeAcademic,
    focusModes,
  } as const;

  return value;
}

export type PlannerContextValue = ReturnType<typeof usePlannerState>;

const PlannerContext = createContext<PlannerContextValue | null>(null);

export function PlannerProvider({ children }: { children: ReactNode }) {
  const value = usePlannerState();
  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner(): PlannerContextValue {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error("usePlanner precisa estar dentro de PlannerProvider.");
  }
  return context;
}

export function usePlannerSearch(query: string) {
  const { tasks, projects, notes, events, studies, docs, goals } = usePlanner();
  return useMemo(() => {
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
        href: "/tarefas",
      })),
      ...projects.map((x) => ({
        id: `project-${x.id}`,
        type: "Projeto",
        title: x.name,
        detail: x.description,
        href: "/projetos",
      })),
      ...notes.map((x) => ({
        id: `note-${x.id}`,
        type: "Nota",
        title: x.title,
        detail: x.body,
        href: "/notas",
      })),
      ...events.map((x) => ({
        id: `event-${x.id}`,
        type: "Evento",
        title: x.title,
        detail: `${x.location} ${x.kind}`,
        href: "/calendario",
      })),
      ...studies.map((x) => ({
        id: `study-${x.id}`,
        type: "Estudo",
        title: x.title,
        detail: x.subject,
        href: "/estudos",
      })),
      ...docs.map((x) => ({
        id: `doc-${x.id}`,
        type: "Arquivo",
        title: x.name,
        detail: x.tags.join(" "),
        href: "/biblioteca",
      })),
      ...goals.map((x) => ({
        id: `goal-${x.id}`,
        type: "Meta",
        title: x.title,
        detail: x.why,
        href: "/metas",
      })),
    ];
    return rows
      .filter((x) => (x.title + " " + x.detail).toLowerCase().includes(q))
      .slice(0, 30);
  }, [query, tasks, projects, notes, events, studies, docs, goals]);
}

export function colorPalette(value: string) {
  return paletteColors[value];
}
