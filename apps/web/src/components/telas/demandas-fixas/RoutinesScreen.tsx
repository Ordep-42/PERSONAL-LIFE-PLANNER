"use client";

import { useState } from "react";
import { routineFormDefaults } from "@planner/shared/mocks/routines";
import type { RoutineForm as RoutineFormValues } from "@planner/shared/schemas/routine";
import { PageShell } from "@/components/layout/PageShell";
import { PageHeader } from "@/components/ui";
import { useRoutinesStore } from "@/lib/store/routines";
import { RoutineCard } from "./RoutineCard";
import { RoutineForm } from "./RoutineForm";
import { WhatsAppPreview } from "./WhatsAppPreview";

/** Tela Demandas fixas (DESIGN.md 5.5; referência: docs/prototipo/codigo/Rotinas.dc.html). */
export function RoutinesScreen() {
  const routines = useRoutinesStore((s) => s.routines);
  const toggleChannel = useRoutinesStore((s) => s.toggleChannel);
  // O formulário fica aqui para a prévia do WhatsApp mostrar o que está sendo digitado.
  const [form, setForm] = useState<RoutineFormValues>(routineFormDefaults);

  return (
    <PageShell>
      <PageHeader
        title="Demandas fixas"
        description="Coisas que se repetem sempre no mesmo dia e hora. Você escolhe por onde quer ser avisado e com quanto tempo de antecedência."
      />

      <div className="flex flex-wrap items-start gap-6">
        <section
          aria-label="Lista de demandas fixas"
          className="flex min-w-0 flex-[3_1_520px] flex-col gap-3.5"
        >
          {routines.map((routine) => (
            <RoutineCard
              key={routine.id}
              routine={routine}
              onToggleChannel={(channel) => toggleChannel(routine.id, channel)}
            />
          ))}
        </section>

        <section
          aria-label="Nova demanda fixa"
          className="flex min-w-0 flex-[2_1_340px] flex-col gap-[18px]"
        >
          <RoutineForm values={form} onChange={setForm} />
          <WhatsAppPreview title={form.title} time={form.time} />
        </section>
      </div>
    </PageShell>
  );
}
