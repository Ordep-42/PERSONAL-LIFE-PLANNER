import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            {label}
          </span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Icon className="size-4" />
          </span>
        </div>
        <strong className="mt-4 block text-3xl font-bold tracking-tight text-foreground">
          {String(value).padStart(2, "0")}
        </strong>
        <small className="mt-1 block text-xs text-muted-foreground">
          {hint}
        </small>
      </CardContent>
    </Card>
  );
}
