"use client";

import { useState } from "react";
import { historyStats } from "@planner/shared/mocks/history";
import { PageShell } from "@/components/layout/PageShell";
import { Button, Card, PageHeader, StatBlock } from "@/components/ui";
import { filterActivities, groupActivitiesByDay } from "@/lib/history";
import { useHistoryStore } from "@/lib/store/history";
import { HistoryFilters } from "./HistoryFilters";
import { HistoryTimeline } from "./HistoryTimeline";

/** Tela Histórico (DESIGN.md 5.12; protótipo Historico.dc.html). */
export function HistoryScreen() {
  const activities = useHistoryStore((s) => s.activities);
  const filter = useHistoryStore((s) => s.filter);
  const setFilter = useHistoryStore((s) => s.setFilter);
  const [exportNotice, setExportNotice] = useState(false);

  const groups = groupActivitiesByDay(filterActivities(activities, filter));
  const count = groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Só você vê isto · o grupo vê apenas seu status"
        title="Histórico"
        actions={
          <Button variant="secondary" size="sm" onClick={() => setExportNotice(true)}>
            Exportar semana
          </Button>
        }
      />
      {exportNotice ? (
        <p role="status" className="text-muted -mt-3 text-[14px]">
          A exportação ainda não está disponível. Ela entra em uma fase futura.
        </p>
      ) : null}

      <section
        aria-label="Resumo da semana"
        className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[18px]"
      >
        {historyStats.map((stat) => (
          <Card key={stat.label} padding="none" className="px-[22px] py-5">
            <StatBlock size="md" label={stat.label} value={stat.value} deltaNote={stat.note} />
          </Card>
        ))}
      </section>

      <HistoryFilters value={filter} onChange={setFilter} />
      {/* Diz ao leitor de tela quantas linhas sobraram depois de filtrar. */}
      <p role="status" className="visually-hidden">
        {count === 0 ? "Nada deste tipo nestes dias." : `${count} atividades na lista.`}
      </p>

      <HistoryTimeline groups={groups} />
    </PageShell>
  );
}
