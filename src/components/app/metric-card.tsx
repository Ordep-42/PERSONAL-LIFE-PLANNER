import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MetricTone = "green" | "lilac" | "sand" | "blue";

const metricTone: Record<MetricTone, string> = {
  green: "bg-[var(--badge-green-bg)] text-[var(--badge-green-fg)]",
  lilac: "bg-[var(--badge-lilac-bg)] text-[var(--badge-lilac-fg)]",
  sand: "bg-[var(--badge-sand-bg)] text-[var(--badge-sand-fg)]",
  blue: "bg-[var(--badge-blue-bg)] text-[var(--badge-blue-fg)]",
};

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "green",
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tone?: MetricTone;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            {label}
          </span>
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-xl",
              metricTone[tone],
            )}
          >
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
