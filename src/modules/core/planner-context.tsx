"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

import {
  addTagToDocAction,
  createAnnotationAction,
  createAssessmentAction,
  createAutomationAction,
  createCourseAction,
  createEventAction,
  createFolderAction,
  createGoalAction,
  createHabitAction,
  createLinkDocAction,
  createNoteAction,
  createProjectAction,
  createReminderAction,
  createStudyAction,
  createTaskAction,
  deleteAcademicAction,
  deleteRecordAction,
  incrementProjectAction,
  moveDocAction,
  runAutomationsAction,
  setAutomationEnabledAction,
  setReadingPositionAction,
  setTaskDoneAction,
  toggleHabitAction,
  toggleReminderAction,
  toggleStudyAction,
  updateGoalProgressAction,
  updateIntegrationSettingsAction,
  updateNoteAction,
  updatePreferencesAction,
} from "@/modules/planner/actions";
import { resetUserDataAction } from "@/modules/planner/backup-actions";
import type { ActionResult, PreferencePatch } from "@/modules/planner/schema";

import { focusMinutes, focusModes } from "./navigation";
import type {
  AcademicState,
  ChatCompletionResponse,
  ChatMessage,
  Doc,
  EntityKey,
  FocusMode,
  IntegrationSettings,
  ModalKind,
  Note,
  PlannerForm,
  Preference,
  State,
} from "./types";
import { downloadBlob, fmtDate, makeId, today } from "./utils";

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
  sage: ["#617b68", "#edf2ec"],
  ocean: ["#41677a", "#e8f0f4"],
  clay: ["#956b55", "#f3ebe5"],
};

function parsePreferencePatch(
  key: keyof Preference,
  value: string | number,
): PreferencePatch | null {
  switch (key) {
    case "theme":
      return value === "light" || value === "dark" || value === "system"
        ? { theme: value }
        : null;
    case "density":
      return value === "comfortable" || value === "compact"
        ? { density: value }
        : null;
    case "font":
      return typeof value === "string" ? { font: value } : null;
    case "weekStart":
      return value === "monday" || value === "sunday"
        ? { weekStart: value }
        : null;
    case "fontSize":
      return typeof value === "number" ? { fontSize: value } : null;
    case "palette":
      return value === "forest" ||
        value === "sage" ||
        value === "ocean" ||
        value === "clay" ||
        value === "custom"
        ? { palette: value }
        : null;
    case "customPrimary":
      return typeof value === "string" ? { customPrimary: value } : null;
    case "customAccent":
      return typeof value === "string" ? { customAccent: value } : null;
    default:
      return null;
  }
}

type PlannerStateProps = {
  initialData: State;
  initialAcademic: AcademicState;
  initialIntegration: IntegrationSettings;
  accountName: string;
};

function usePlannerState({
  initialData,
  initialAcademic,
  initialIntegration,
  accountName,
}: PlannerStateProps) {
  const router = useRouter();
  const loaded = true;
  const [data, setData] = useState<State>(initialData);
  const [academic, setAcademic] = useState<AcademicState>(initialAcademic);
  const [integration, setIntegrationState] =
    useState<IntegrationSettings>(initialIntegration);
  const user = accountName;
  const [online, setOnline] = useState(true);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  const [modal, setModal] = useState<ModalKind>("");
  const [form, setForm] = useState<PlannerForm>(defaultForm);
  const [query, setQuery] = useState("");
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
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    setAcademic(initialAcademic);
  }, [initialAcademic]);

  useEffect(() => {
    setIntegrationState(initialIntegration);
  }, [initialIntegration]);

  const run = <T,>(
    promise: Promise<ActionResult<T>>,
    options?: { success?: string; onSuccess?: (data: T) => void },
  ) => {
    void promise
      .then((result) => {
        if (!result.ok) {
          notify(result.error);
          router.refresh();
          return;
        }
        if (options?.success) {
          notify(options.success);
        }
        options?.onSuccess?.(result.data);
      })
      .catch(() => {
        notify("Não foi possível salvar a alteração.");
        router.refresh();
      });
  };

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
      notify("Sessão concluída. Faça uma pausa.");
      void createReminderAction({
        title: "Sessão de foco concluída",
        due: new Date().toISOString(),
      }).then((result) => {
        if (!result.ok) {
          notify(result.error);
        }
      });
    }
  }, [focus, running, notify]);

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
      (r) => !r.done && new Date(r.due).getTime() <= Date.now(),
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
  }, [data.reminders, notify]);

  useEffect(
    () => () => {
      if (docUrl) {
        URL.revokeObjectURL(docUrl);
      }
    },
    [docUrl],
  );

  const tasks = data.tasks;
  const projects = data.projects;
  const notes = data.notes;
  const goals = data.goals;
  const habits = data.habits;
  const studies = data.studies;
  const events = data.events;
  const docs = data.docs;
  const reminders = data.reminders;
  const annotations = data.annotations;
  const automations = data.automations;

  const openTasks = tasks.filter((t) => !t.done);
  const doneTasks = tasks.filter((t) => t.done);
  const percent = tasks.length
    ? Math.round((doneTasks.length / tasks.length) * 100)
    : 0;

  const pref = data.preferences;
  const theme = pref.theme || "light";
  const density = pref.density || "comfortable";
  const font = pref.font || "Inter";

  const updatePref = (key: keyof Preference, value: string | number) => {
    setData((d) => ({
      ...d,
      preferences: { ...d.preferences, [key]: value },
    }));
    const parsed = parsePreferencePatch(key, value);
    if (!parsed) {
      return;
    }
    run(updatePreferencesAction(parsed));
  };

  const setIntegration: Dispatch<SetStateAction<IntegrationSettings>> = (
    updater,
  ) => {
    const next = typeof updater === "function" ? updater(integration) : updater;
    setIntegrationState(next);
    run(updateIntegrationSettingsAction(next));
  };

  const notifyCopy = notify;

  function addReminder(text: string, due: string) {
    run(createReminderAction({ title: text, due }));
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
    const tags = form.tags
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    setModal("");

    if (modal === "task" || modal === "inbox") {
      const priority = (["Alta", "Média", "Baixa"] as const).find(
        (value) => value === form.priority,
      );
      if (!priority) {
        notifyCopy("Prioridade inválida.");
        return;
      }
      run(
        createTaskAction({
          title: form.title,
          description: form.description,
          category: modal === "inbox" ? "Caixa de entrada" : form.category,
          date: form.date,
          priority,
          project: form.project,
          tags,
          estimate: Number(form.minutes) || 0,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "event") {
      run(
        createEventAction({
          title: form.title,
          date: form.date,
          time: form.time,
          endTime: form.endTime,
          kind: form.category,
          description: form.description,
          location: form.location,
          tags,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "project") {
      run(
        createProjectAction({
          name: form.title,
          description: form.description,
          deadline: form.date,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "note") {
      run(
        createNoteAction({
          title: form.title,
          body: form.description,
          tag: form.tag,
          notebook: form.notebook,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "goal") {
      run(
        createGoalAction({
          title: form.title,
          why: form.description,
          target: form.target || "A definir",
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "habit") {
      const frequency = (
        ["Diário", "Dias úteis", "Semanal", "Personalizada"] as const
      ).find((value) => value === form.category);
      if (!frequency) {
        notifyCopy("Frequência inválida.");
        return;
      }
      run(
        createHabitAction({
          name: form.title,
          frequency,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "study") {
      run(
        createStudyAction({
          title: form.title,
          subject: form.subject || form.category,
          kind: form.category,
          date: form.date,
          minutes: Number(form.minutes) || 45,
        }),
        { success: "Registro salvo." },
      );
      return;
    }

    if (modal === "reminder") {
      const due = new Date(`${form.date}T${form.time}`);
      run(
        createReminderAction({
          title: form.title,
          due: Number.isNaN(due.getTime())
            ? new Date().toISOString()
            : due.toISOString(),
        }),
        { success: "Registro salvo." },
      );
    }
  };

  const saveModalRecord = () => {
    if (modal === "link") {
      if (!form.description.startsWith("http")) {
        notifyCopy("Informe uma URL válida começando com http.");
        return;
      }
      setModal("");
      run(createLinkDocAction({ title: form.title, url: form.description }), {
        success: "Link adicionado.",
      });
      return;
    }
    createRecord();
  };

  const remove = (key: EntityKey, id: string) => {
    if (!window.confirm("Excluir este registro?")) {
      return;
    }
    run(deleteRecordAction(key, id), { success: "Registro excluído." });
  };

  const toggleTask = (id: string) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) {
      return;
    }
    run(setTaskDoneAction(id, !task.done));
  };

  const toggleHabit = (id: string) => {
    run(toggleHabitAction(id));
  };

  const incrementProject = (id: string) => {
    run(incrementProjectAction(id));
  };

  const updateGoalProgress = (id: string, progress: number) => {
    run(updateGoalProgressAction(id, progress));
  };

  const toggleStudy = (id: string) => {
    run(toggleStudyAction(id));
  };

  const toggleReminder = (id: string) => {
    run(toggleReminderAction(id));
  };

  const setAutomationEnabled = (id: string, enabled: boolean) => {
    run(setAutomationEnabledAction(id, enabled));
  };

  const addAutomation = () => {
    if (!automationName.trim()) {
      return;
    }
    run(createAutomationAction({ name: automationName }), {
      success: "Regra criada.",
      onSuccess: () => setAutomationName(""),
    });
  };

  const runAutomations = () => {
    run(runAutomationsAction(), {
      onSuccess: (made) => {
        notifyCopy(
          made
            ? `${made} automação(ões) executada(s).`
            : "Nenhuma condição atendida.",
        );
      },
    });
  };

  const updateNote = (note: Note) => {
    run(
      updateNoteAction({
        id: note.id,
        title: note.title,
        body: note.body,
        tag: note.tag,
        notebook: note.notebook,
      }),
      { success: "Nota atualizada." },
    );
  };

  const addFolder = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    run(createFolderAction(trimmed));
  };

  const addTagToDoc = (docId: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) {
      return;
    }
    run(addTagToDocAction(docId, trimmed));
  };

  const moveDoc = (docId: string, folder: string) => {
    const trimmed = folder.trim();
    if (!trimmed) {
      return;
    }
    run(moveDocAction(docId, trimmed));
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append("files", file);
    }
    try {
      const response = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        count?: number;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        notifyCopy(result.error ?? "Não foi possível enviar os arquivos.");
        return;
      }
      notifyCopy(`${result.count ?? 0} arquivo(s) armazenado(s) no servidor.`);
      router.refresh();
    } catch {
      notifyCopy("Não foi possível enviar os arquivos.");
      router.refresh();
    }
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
    try {
      const response = await fetch(`/api/files/${doc.id}`);
      if (!response.ok) {
        throw new Error("Arquivo não disponível.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setDocUrl((old) => {
        if (old) {
          URL.revokeObjectURL(old);
        }
        return url;
      });
    } catch {
      notifyCopy("Não foi possível abrir o arquivo.");
    }
  };

  const setReadingPosition = (docId: string, page: number) => {
    run(setReadingPositionAction(docId, page));
  };

  const saveComment = () => {
    if (!activeDoc || !docComment.trim()) {
      return;
    }
    run(createAnnotationAction(activeDoc.id, docPage, docComment), {
      success: "Comentário salvo no Planner.",
      onSuccess: () => setDocComment(""),
    });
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
    try {
      const response = await fetch("/api/backup");
      if (!response.ok) {
        throw new Error("Falha ao exportar backup.");
      }
      const blob = await response.blob();
      downloadBlob(blob, `personal-life-planner-backup-${today()}.json`);
      notifyCopy("Backup exportado.");
    } catch {
      notifyCopy("Não foi possível exportar o backup.");
    }
  };

  const importBackup = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const response = await fetch("/api/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !result.ok) {
        notifyCopy(result.error ?? "Não foi possível importar esse backup.");
        return;
      }
      notifyCopy("Backup importado.");
      router.refresh();
    } catch {
      notifyCopy("Não foi possível importar esse backup.");
    }
  };

  const resetData = () => {
    run(resetUserDataAction(), { success: "Dados da conta apagados." });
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
    run(createCourseAction(name), { success: "Disciplina adicionada." });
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
    const kind = (
      [
        "Prova",
        "Trabalho",
        "Seminário",
        "Lista",
        "Projeto",
        "Recuperação",
      ] as const
    ).find((value) => value === input.kind);
    if (!kind) {
      notifyCopy("Tipo de avaliação inválido.");
      return false;
    }
    run(createAssessmentAction({ ...input, kind }), {
      success: "Avaliação cadastrada.",
    });
    return true;
  };

  const removeAcademic = (
    collection: "courses" | "assessments",
    id: string,
  ) => {
    run(deleteAcademicAction(collection, id));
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

  const time =
    String(Math.floor(focus / 60)).padStart(2, "0") +
    ":" +
    String(focus % 60).padStart(2, "0");

  const value = {
    loaded,
    data,
    academic,
    integration,
    setIntegration,
    user,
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

export function PlannerProvider({
  children,
  initialData,
  initialAcademic,
  initialIntegration,
  accountName,
}: PlannerStateProps & { children: ReactNode }) {
  const value = usePlannerState({
    initialData,
    initialAcademic,
    initialIntegration,
    accountName,
  });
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
