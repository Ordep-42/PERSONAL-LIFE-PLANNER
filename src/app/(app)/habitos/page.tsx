import { Activity } from "lucide-react";

import { DeleteRecordButton } from "@/components/app/delete-record-button";
import { EmptyState } from "@/components/app/empty-state";
import { HabitToggleButton } from "@/components/app/habit-toggle-button";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getHabitsForUser } from "@/modules/planner/queries";

import { HabitDialog } from "./habit-dialog";

export default async function HabitsPage() {
  const userId = await requireUserId();
  const habits = await getHabitsForUser(userId);
  const item = findNavItem("/habitos");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<HabitDialog />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Seus hábitos
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Marque a execução e acompanhe a sequência.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="flex flex-col rounded-xl border border-border bg-muted/40 p-4"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Activity className="size-4" />
                  </span>
                  <DeleteRecordButton
                    entityKey="habits"
                    id={habit.id}
                    ariaLabel="Excluir hábito"
                    title="Excluir hábito?"
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-foreground">
                  {habit.name}
                </h3>
                <p className="mt-1 flex-1 text-xs text-muted-foreground">
                  {habit.frequency} · Meta: {habit.target} {habit.unit}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    Sequência: {habit.streak} dias
                  </span>
                  <HabitToggleButton
                    habitId={habit.id}
                    checked={habit.checked}
                  />
                </div>
              </div>
            ))}
          </div>
          {habits.length === 0 ? (
            <EmptyState text="Nenhum hábito cadastrado." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
