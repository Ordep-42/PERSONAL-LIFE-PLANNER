"use client";

import { Plus, Trash2, Zap } from "lucide-react";

import {
  iconButtonClass,
  inputClass,
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  secondaryButtonClass,
  surfaceClass,
  Switch,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function AutomationsPage() {
  const {
    automationName,
    setAutomationName,
    addAutomation,
    automations,
    setAutomationEnabled,
    remove,
    runAutomations,
  } = usePlanner();
  const item = findNavItem("/automacoes");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <section className={`${surfaceClass} p-5 sm:p-6`}>
        <PanelTitle
          title="Regras locais"
          sub="Automações simples executadas neste navegador quando você abre ou utiliza o Planner."
        />
        <div className="flex flex-wrap gap-2">
          <input
            className={`${inputClass} min-w-56 flex-1`}
            value={automationName}
            onChange={(e) => setAutomationName(e.target.value)}
            placeholder="Nome da automação"
          />
          <button
            type="button"
            className={primaryButtonClass}
            onClick={addAutomation}
          >
            <Plus size={15} /> Criar regra
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
          Modelo disponível: quando houver tarefas com prazo hoje, criar um
          lembrete na central. Gatilhos e ações adicionais exigem o motor de
          automação no backend.
        </p>
        <div className="mt-4 space-y-2">
          {automations.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--app-border)] p-3"
            >
              <div className="min-w-0 flex-1">
                <b className="block text-sm font-semibold text-[var(--app-text)]">
                  {a.name}
                </b>
                <span className="text-xs text-[var(--app-muted)]">
                  Se houver tarefa com prazo hoje → criar lembrete
                </span>
              </div>
              <Switch
                checked={a.enabled}
                onChange={(checked) => setAutomationEnabled(a.id, checked)}
                label={`Ativar automação ${a.name}`}
              />
              <button
                type="button"
                className={iconButtonClass}
                aria-label="Excluir automação"
                onClick={() => remove("automations", a.id)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`${secondaryButtonClass} mt-4`}
          onClick={runAutomations}
        >
          <Zap size={15} /> Executar regras agora
        </button>
      </section>
    </div>
  );
}
