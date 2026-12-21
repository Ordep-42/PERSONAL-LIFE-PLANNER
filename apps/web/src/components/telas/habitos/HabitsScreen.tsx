"use client";

import { useMemo, useState } from "react";
import { goals as exampleGoals, habitsWeek } from "@planner/shared/mocks/habits";
import type { Habit } from "@planner/shared/schemas/habit";
import type { PersonalGoal } from "@planner/shared/schemas/workspace";
import { PageShell } from "@/components/layout/PageShell";
import { Button, ConfirmDialog, Modal, PageHeader, StatusNotice } from "@/components/ui";
import {
  toggleHabitDay,
  totalHabitsDone,
  totalHabitsPossible,
  userHabitToHabit,
  weekComparisonText,
} from "@/lib/habits";
import { useHabitsStore } from "@/lib/store/habits";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";
import { GoalCard } from "./GoalCard";
import { GoalForm } from "./GoalForm";
import { HabitForm } from "./HabitForm";
import { HabitList } from "./HabitList";
import { PersonalGoalCard } from "./PersonalGoalCard";
import { WeekSummary } from "./WeekSummary";

/** O que a pessoa pediu para apagar e está esperando confirmação. */
type PendingDelete =
  { kind: "habito"; id: string; name: string } | { kind: "meta"; id: string; name: string } | null;

/**
 * Tela Hábitos e objetivos (DESIGN.md 5.4; referência: docs/prototipo/codigo/Habitos.dc.html).
 * Na Fase 1 a semana é a do exemplo (semana 51, hoje é domingo), como no protótipo.
 *
 * Além dos hábitos e objetivos de exemplo, a tela mostra os hábitos e as metas que a pessoa
 * criou (veio do app do grupo, V3). Eles ficam salvos no navegador (`useWorkspaceStore`).
 * Regra do produto: sem sequência (streak). Só o total da semana.
 */
export function HabitsScreen() {
  // Garante que os dados salvos no navegador foram carregados, mesmo se o código desta tela
  // chegar depois do layout raiz (ver lib/store/persist.ts).
  useRehydrateStore(useWorkspaceStore);
  const exampleHabits = useHabitsStore((s) => s.habits);
  const toggleExampleToday = useHabitsStore((s) => s.toggleToday);
  const userHabits = useWorkspaceStore((s) => s.habits);
  const userGoals = useWorkspaceStore((s) => s.goals);
  const update = useWorkspaceStore((s) => s.update);
  const remove = useWorkspaceStore((s) => s.remove);

  const [form, setForm] = useState<"habito" | "meta" | null>(null);
  /** Muda a cada abertura: faz o formulário começar vazio. */
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [notice, setNotice] = useState("");

  // Os hábitos de exemplo vêm primeiro; os criados pela pessoa entram no fim da lista.
  const habits = useMemo(
    () => [...exampleHabits, ...userHabits.map(userHabitToHabit)],
    [exampleHabits, userHabits],
  );
  const userHabitIds = useMemo(() => new Set(userHabits.map((habit) => habit.id)), [userHabits]);

  const done = totalHabitsDone(habits);
  const total = totalHabitsPossible(habits);

  function openForm(kind: "habito" | "meta") {
    setFormKey((key) => key + 1);
    setForm(kind);
  }

  function toggleToday(habitId: string) {
    const userHabit = userHabits.find((habit) => habit.id === habitId);
    if (!userHabit) {
      toggleExampleToday(habitId);
      return;
    }
    update("habits", habitId, {
      checks: toggleHabitDay(userHabit.checks, habitsWeek.todayIndex),
    });
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "habito") {
      remove("habits", pendingDelete.id);
      setNotice(`Hábito apagado: ${pendingDelete.name}.`);
    } else {
      remove("goals", pendingDelete.id);
      setNotice(`Meta apagada: ${pendingDelete.name}.`);
    }
    setPendingDelete(null);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow={habitsWeek.label}
        title="Hábitos e objetivos"
        actions={
          <>
            <Button variant="secondary" className="text-[14px]" onClick={() => openForm("meta")}>
              Nova meta
            </Button>
            <Button className="text-[14px] font-medium" onClick={() => openForm("habito")}>
              Novo hábito
            </Button>
          </>
        }
      />
      <StatusNotice message={notice} className={notice ? "-mt-3" : undefined} />

      <WeekSummary
        done={done}
        total={total}
        comparison={weekComparisonText(done, habitsWeek.lastWeekTotal)}
      />

      <div className="flex flex-wrap items-start gap-6">
        <HabitList
          habits={habits}
          todayIndex={habitsWeek.todayIndex}
          onToggleToday={toggleToday}
          deletableIds={userHabitIds}
          onDelete={(habit: Habit) =>
            setPendingDelete({ kind: "habito", id: habit.id, name: habit.name })
          }
        />
        <section aria-label="Objetivos" className="flex min-w-0 flex-[2_1_380px] flex-col gap-4">
          <h2 className="visually-hidden">Objetivos</h2>
          {exampleGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
          {userGoals.map((goal: PersonalGoal) => (
            <PersonalGoalCard
              key={goal.id}
              goal={goal}
              onProgress={(progress) => update("goals", goal.id, { progress })}
              onDelete={() => setPendingDelete({ kind: "meta", id: goal.id, name: goal.title })}
            />
          ))}
        </section>
      </div>

      <Modal
        open={form === "habito"}
        onOpenChange={(open) => {
          if (!open) setForm(null);
        }}
        eyebrow="Novo registro"
        title="Novo hábito"
        description="O hábito entra no fim da lista. A tela conta só o total da semana, sem sequência."
      >
        <HabitForm
          key={formKey}
          onCancel={() => setForm(null)}
          onSaved={(name) => {
            setForm(null);
            setNotice(`Hábito salvo: ${name}. Ele está no fim da lista de hábitos.`);
          }}
        />
      </Modal>

      <Modal
        open={form === "meta"}
        onOpenChange={(open) => {
          if (!open) setForm(null);
        }}
        eyebrow="Novo registro"
        title="Nova meta"
        description="A meta começa em 0%. Depois você ajusta o progresso no cartão dela."
      >
        <GoalForm
          key={formKey}
          onCancel={() => setForm(null)}
          onSaved={(title) => {
            setForm(null);
            setNotice(`Meta salva: ${title}. Ela está no fim da lista de objetivos.`);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDelete?.kind === "meta" ? "Apagar esta meta?" : "Apagar este hábito?"}
        description={
          pendingDelete?.kind === "meta"
            ? `A meta "${pendingDelete.name}" será apagada. Não dá para desfazer.`
            : `O hábito "${pendingDelete?.name ?? ""}" e as marcações dele serão apagados. Não dá para desfazer.`
        }
        confirmLabel="Apagar"
        onConfirm={confirmDelete}
      />
    </PageShell>
  );
}
