"use client";

import { X } from "lucide-react";

import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
  textareaClass,
} from "@/components/app/primitives";
import { usePlanner } from "@/modules/core/planner-context";
import type { ModalKind } from "@/modules/core/types";

const modalTitles: Record<Exclude<ModalKind, "">, string> = {
  task: "Nova tarefa",
  inbox: "Captura rápida",
  event: "Novo evento",
  project: "Novo projeto",
  note: "Nova nota",
  goal: "Nova meta",
  habit: "Novo hábito",
  study: "Nova sessão de estudo",
  reminder: "Novo lembrete",
  link: "Adicionar link",
};

const descriptionKinds: ModalKind[] = [
  "project",
  "note",
  "goal",
  "task",
  "inbox",
  "event",
];

const dateKinds: ModalKind[] = [
  "task",
  "inbox",
  "study",
  "event",
  "reminder",
  "project",
];

export function CreateModal() {
  const { modal, closeModal, form, setForm, saveModalRecord } = usePlanner();

  if (!modal) {
    return null;
  }

  const title = modalTitles[modal];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          closeModal();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.16em] text-[var(--app-muted)] uppercase">
              NOVO REGISTRO
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--app-text)]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)]"
            onClick={closeModal}
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <label className={labelClass}>
            Título
            <input
              autoFocus
              className={inputClass}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Dê um nome claro ao registro"
            />
          </label>

          {descriptionKinds.includes(modal) ? (
            <label className={labelClass}>
              {modal === "note"
                ? "Conteúdo"
                : modal === "goal"
                  ? "Motivação"
                  : "Descrição"}
              <textarea
                className={textareaClass}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Adicione contexto e detalhes..."
              />
            </label>
          ) : null}

          {modal === "note" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Caderno
                <input
                  className={inputClass}
                  value={form.notebook}
                  onChange={(e) =>
                    setForm({ ...form, notebook: e.target.value })
                  }
                />
              </label>
              <label className={labelClass}>
                Etiqueta
                <input
                  className={inputClass}
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                />
              </label>
            </div>
          ) : null}

          {modal === "goal" ? (
            <label className={labelClass}>
              Indicador de sucesso
              <input
                className={inputClass}
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })}
              />
            </label>
          ) : null}

          {modal === "habit" ? (
            <label className={labelClass}>
              Frequência
              <select
                className={selectClass}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Diário</option>
                <option>Dias úteis</option>
                <option>Semanal</option>
                <option>Personalizada</option>
              </select>
            </label>
          ) : null}

          {modal === "study" ? (
            <label className={labelClass}>
              Disciplina
              <input
                className={inputClass}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </label>
          ) : null}

          {dateKinds.includes(modal) ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Data
                <input
                  type="date"
                  className={inputClass}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </label>
              {modal === "event" || modal === "reminder" ? (
                <label className={labelClass}>
                  Horário
                  <input
                    type="time"
                    className={inputClass}
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  />
                </label>
              ) : modal === "study" ? (
                <label className={labelClass}>
                  Duração (minutos)
                  <input
                    type="number"
                    className={inputClass}
                    value={form.minutes}
                    onChange={(e) =>
                      setForm({ ...form, minutes: e.target.value })
                    }
                  />
                </label>
              ) : (
                <label className={labelClass}>
                  Categoria
                  <input
                    className={inputClass}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  />
                </label>
              )}
            </div>
          ) : null}

          {modal === "event" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Fim
                <input
                  type="time"
                  className={inputClass}
                  value={form.endTime}
                  onChange={(e) =>
                    setForm({ ...form, endTime: e.target.value })
                  }
                />
              </label>
              <label className={labelClass}>
                Local
                <input
                  className={inputClass}
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </label>
            </div>
          ) : null}

          {modal === "task" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Prioridade
                <select
                  className={selectClass}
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
              <label className={labelClass}>
                Projeto relacionado
                <input
                  className={inputClass}
                  value={form.project}
                  onChange={(e) =>
                    setForm({ ...form, project: e.target.value })
                  }
                />
              </label>
              <label className={labelClass}>
                Estimativa (min)
                <input
                  type="number"
                  className={inputClass}
                  value={form.minutes}
                  onChange={(e) =>
                    setForm({ ...form, minutes: e.target.value })
                  }
                />
              </label>
              <label className={labelClass}>
                Etiquetas (separadas por vírgula)
                <input
                  className={inputClass}
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </label>
            </div>
          ) : null}

          {modal === "link" ? (
            <label className={labelClass}>
              URL
              <input
                className={inputClass}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="https://..."
              />
            </label>
          ) : null}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={closeModal}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={saveModalRecord}
          >
            Salvar registro
          </button>
        </div>
      </div>
    </div>
  );
}
