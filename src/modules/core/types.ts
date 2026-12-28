export type Person = "Larissa" | "Pedro";

export type Task = {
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

export type Project = {
  id: string;
  name: string;
  description: string;
  color: string;
  progress: number;
  status: string;
  owner: Person;
  deadline: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  tag: string;
  updated: string;
  owner: Person;
  notebook: string;
};

export type Goal = {
  id: string;
  title: string;
  why: string;
  progress: number;
  target: string;
  owner: Person;
};

export type Habit = {
  id: string;
  name: string;
  frequency: string;
  streak: number;
  checked: boolean;
  owner: Person;
  target: number;
  unit: string;
};

export type Study = {
  id: string;
  title: string;
  subject: string;
  kind: string;
  date: string;
  minutes: number;
  done: boolean;
  owner: Person;
};

export type Event = {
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

export type Doc = {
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

export type Reminder = {
  id: string;
  title: string;
  due: string;
  owner: Person;
  done: boolean;
  channel: "app" | "browser";
};

export type Annotation = {
  id: string;
  docId: string;
  page: number;
  text: string;
  created: string;
  owner: Person;
  kind: "comment" | "highlight";
};

export type Automation = {
  id: string;
  name: string;
  trigger: "task-due" | "task-complete" | "habit-check";
  action: "notify" | "create-task";
  enabled: boolean;
  owner: Person;
};

export type Preference = {
  theme: string;
  density: string;
  font: string;
  weekStart: string;
  fontSize?: number;
  palette?: string;
  customPrimary?: string;
  customAccent?: string;
};

export type Course = {
  id: string;
  name: string;
  code: string;
  teacher: string;
  period: string;
  owner: Person;
};

export type Assessment = {
  id: string;
  title: string;
  courseId: string;
  date: string;
  kind: string;
  weight: number;
  grade: number | null;
  owner: Person;
};

export type AcademicState = {
  courses: Course[];
  assessments: Assessment[];
};

export type IntegrationSettings = {
  apiBaseUrl: string;
  aiProvider: string;
  model: string;
  authMode: string;
  syncEnabled: boolean;
};

export type State = {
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

export type OwnedStateKey =
  | "tasks"
  | "projects"
  | "notes"
  | "goals"
  | "habits"
  | "studies"
  | "events"
  | "docs"
  | "reminders"
  | "annotations"
  | "automations";

export type EntityKey = OwnedStateKey;

export type BackupFile = {
  id: string;
  data: string;
  type: string;
};

export type BackupPayload = {
  format?: string;
  state?: Partial<State>;
  files?: BackupFile[];
};

export type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>;
};

export type ModalKind =
  | ""
  | "task"
  | "inbox"
  | "event"
  | "project"
  | "note"
  | "goal"
  | "habit"
  | "study"
  | "reminder"
  | "link";

export type PlannerForm = {
  title: string;
  description: string;
  category: string;
  date: string;
  priority: string;
  project: string;
  subject: string;
  minutes: string;
  target: string;
  tag: string;
  time: string;
  endTime: string;
  location: string;
  folder: string;
  tags: string;
  notebook: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

export type FocusMode = "Foco" | "Pausa curta" | "Pausa longa";
