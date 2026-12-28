"use client";

import {
  Download,
  HardDrive,
  ShieldCheck,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from "lucide-react";

import {
  inputClass,
  labelClass,
  PageHeading,
  PanelTitle,
  selectClass,
  surfaceClass,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { colorPalette, usePlanner } from "@/modules/core/planner-context";

export default function SettingsPage() {
  const {
    pref,
    theme,
    density,
    font,
    updatePref,
    exportBackup,
    importBackup,
    resetData,
    online,
    user,
  } = usePlanner();
  const item = findNavItem("/configuracoes");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Aparência"
            sub="Preferências salvas separadamente para cada perfil."
          />
          <div className="space-y-4">
            <label
              className={`${labelClass} flex-row items-center justify-between gap-4`}
            >
              <span>Tema</span>
              <select
                className={`${selectClass} max-w-48`}
                value={theme}
                onChange={(e) => updatePref("theme", e.target.value)}
              >
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
                <option value="system">Automático</option>
              </select>
            </label>
            <label
              className={`${labelClass} flex-row items-center justify-between gap-4`}
            >
              <span>Densidade</span>
              <select
                className={`${selectClass} max-w-48`}
                value={density}
                onChange={(e) => updatePref("density", e.target.value)}
              >
                <option value="comfortable">Confortável</option>
                <option value="compact">Compacta</option>
              </select>
            </label>
            <label
              className={`${labelClass} flex-row items-center justify-between gap-4`}
            >
              <span>Fonte</span>
              <select
                className={`${selectClass} max-w-48`}
                value={font}
                onChange={(e) => updatePref("font", e.target.value)}
              >
                <option>Inter</option>
                <option>Arial</option>
                <option>Georgia</option>
                <option>system-ui</option>
              </select>
            </label>
            <label className={labelClass}>
              <span>
                Tamanho da fonte{" "}
                <strong className="text-[var(--app-text)]">
                  {pref.fontSize ?? 14}px
                </strong>
              </span>
              <input
                type="range"
                min="12"
                max="20"
                step="1"
                value={pref.fontSize ?? 14}
                onChange={(e) => updatePref("fontSize", Number(e.target.value))}
              />
            </label>
            <label className={labelClass}>
              Paleta
              <select
                className={selectClass}
                value={pref.palette || "forest"}
                onChange={(e) => {
                  const value = e.target.value;
                  updatePref("palette", value);
                  const selected = colorPalette(value);
                  if (selected) {
                    updatePref("customPrimary", selected[0]);
                    updatePref("customAccent", selected[1]);
                  }
                }}
              >
                <option value="forest">Verde-floresta (original)</option>
                <option value="sage">Sálvia</option>
                <option value="ocean">Azul sereno</option>
                <option value="clay">Terracota suave</option>
                <option value="custom">Personalizada</option>
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Cor principal
                <input
                  type="color"
                  className={`${inputClass} h-11 p-1`}
                  value={pref.customPrimary || "#31563c"}
                  onChange={(e) => {
                    updatePref("palette", "custom");
                    updatePref("customPrimary", e.target.value);
                  }}
                />
              </label>
              <label className={labelClass}>
                Cor de destaque
                <input
                  type="color"
                  className={`${inputClass} h-11 p-1`}
                  value={pref.customAccent || "#e9f1e9"}
                  onChange={(e) => {
                    updatePref("palette", "custom");
                    updatePref("customAccent", e.target.value);
                  }}
                />
              </label>
            </div>
          </div>
        </section>

        <div className="space-y-6">
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <PanelTitle
              title="Dados e portabilidade"
              sub="Faça cópias de segurança e restaure seus dados locais."
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--app-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                onClick={() => {
                  void exportBackup();
                }}
              >
                <Download size={16} /> Exportar backup completo
              </button>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--app-text)] transition hover:bg-[var(--app-surface-muted)]">
                <Upload size={16} /> Importar backup
                <input
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void importBackup(file);
                    }
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
              O backup inclui registros dos dois perfis e arquivos armazenados
              neste navegador. Guarde o JSON em local seguro.
            </p>
            <button
              type="button"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
              onClick={() => {
                if (
                  window.confirm(
                    "Apagar todos os dados locais deste navegador? Esta ação não pode ser desfeita sem backup.",
                  )
                ) {
                  resetData();
                }
              }}
            >
              <Trash2 size={15} /> Apagar dados locais
            </button>
          </section>

          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <PanelTitle
              title="Estado do dispositivo"
              sub="Informações desta sessão de navegador."
            />
            <div className="space-y-2 text-xs text-[var(--app-muted)]">
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                {online ? <Wifi size={17} /> : <WifiOff size={17} />} Conexão:{" "}
                {online ? "Online" : "Offline"}
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                <HardDrive size={17} /> Persistência: localStorage + IndexedDB
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                <ShieldCheck size={17} /> Perfil atual: {user}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
              Os dados não sincronizam entre dispositivos e a alternância de
              perfil não é autenticação. Para privacidade real entre contas, é
              necessário backend com login e autorização no servidor.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
