import { EmptyState } from "@/components/app/empty-state";
import { GoalItem } from "@/components/app/goal-item";
import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getGoalsForUser } from "@/modules/planner/queries";

import { GoalDialog } from "./goal-dialog";

export default async function GoalsPage() {
  const userId = await requireUserId();
  const goals = await getGoalsForUser(userId);
  const item = findNavItem("/metas");

  return (
    <div>
      <PageHeading
        title={item.label}
        description={item.description}
        action={<GoalDialog />}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Objetivos em acompanhamento
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Atualize o progresso conforme avançar.
            </p>
          </div>
          <div className="space-y-4">
            {goals.map((goal) => (
              <GoalItem key={goal.id} goal={goal} />
            ))}
          </div>
          {goals.length === 0 ? (
            <EmptyState text="Nenhuma meta cadastrada." />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
