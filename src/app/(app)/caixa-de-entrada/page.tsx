"use client";

import {
  Empty,
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  surfaceClass,
  TaskRow,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function InboxPage() {
  const { tasks, openCreate, toggleTask, remove } = usePlanner();
  const item = findNavItem("/caixa-de-entrada");
  const inboxTasks = tasks.filter((t) => t.category === "Caixa de entrada");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Capturas rápidas"
          sub="Registre sem precisar categorizar imediatamente."
          action="Capturar"
          click={() => openCreate("inbox")}
        />
        {inboxTasks.length ? (
          inboxTasks.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              toggle={() => toggleTask(t.id)}
              remove={() => remove("tasks", t.id)}
            />
          ))
        ) : (
          <Empty text="Sua caixa de entrada está vazia." />
        )}
        <div className="mt-5">
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => openCreate("inbox")}
          >
            Nova captura
          </button>
        </div>
      </section>
    </div>
  );
}
