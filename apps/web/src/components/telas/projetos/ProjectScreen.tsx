"use client";

import { useState } from "react";
import { dissertationProject, dissertationTasks } from "@planner/shared/mocks/kanban";
import { PageShell } from "@/components/layout/PageShell";
import { Card, PageHeader, SegmentedControl } from "@/components/ui";
import { cycleProgress } from "@/lib/kanban";
import { useKanbanStore } from "@/lib/store/kanban";
import { BoardView } from "./BoardView";
import { CycleBar } from "./CycleBar";
import { OtherProjects } from "./OtherProjects";
import { TaskListView } from "./TaskListView";

type ProjectViewId = "quadro" | "lista" | "calendario";

const VIEW_OPTIONS = [
  { value: "quadro", label: "Quadro" },
  { value: "lista", label: "Lista" },
  { value: "calendario", label: "Calendário" },
] as const;

/** Tela Projetos (DESIGN.md 5.3; referência: docs/prototipo/codigo/Kanban.dc.html). */
export function ProjectScreen() {
  const [view, setView] = useState<ProjectViewId>("quadro");
  const board = useKanbanStore((s) => s.board);
  const project = dissertationProject;
  const progress = cycleProgress(board, project.columns);

  return (
    <PageShell>
      <PageHeader
        eyebrowStyle="text"
        eyebrow={`Projeto · ${project.program}`}
        title={project.name}
        actions={
          <SegmentedControl
            label="Visualização do projeto"
            options={VIEW_OPTIONS}
            value={view}
            onChange={setView}
          />
        }
      />

      <CycleBar
        cycle={project.cycle}
        done={progress.done}
        total={progress.total}
        percent={progress.percent}
      />

      {view === "quadro" ? <BoardView columns={project.columns} tasks={dissertationTasks} /> : null}

      {view === "lista" ? (
        <TaskListView columns={project.columns} tasks={dissertationTasks} board={board} />
      ) : null}

      {view === "calendario" ? (
        <Card as="section" aria-label="Calendário do projeto">
          <h2 className="text-[20px] font-semibold">Em breve</h2>
          <p className="text-ink-2 mt-2 text-base leading-normal">
            A visualização em calendário deste projeto ainda não está pronta. Use o Quadro ou a
            Lista. As tarefas são as mesmas nas três visualizações.
          </p>
        </Card>
      ) : null}

      <OtherProjects />
    </PageShell>
  );
}
