"use client";

import {
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  LogOut,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";

import {
  inputClass,
  labelClass,
  PageHeading,
  PanelTitle,
  primaryButtonClass,
  selectClass,
  surfaceClass,
  Switch,
} from "@/components/app/primitives";
import { findNavItem } from "@/modules/core/navigation";
import { usePlanner } from "@/modules/core/planner-context";

export default function AccountPage() {
  const { integration, setIntegration, apiKey, setApiKey, online } =
    usePlanner();
  const { data: session } = useSession();
  const item = findNavItem("/conta");

  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`${surfaceClass} p-5 sm:p-6`}>
          <PanelTitle
            title="Conta e autenticação"
            sub="Sessão gerenciada pelo Auth.js com validação no servidor."
          />
          <div className="flex items-start gap-3 rounded-2xl bg-[var(--app-accent)] p-4 text-[var(--app-primary)]">
            <ShieldCheck size={19} className="mt-0.5 shrink-0" />
            <div>
              <b className="text-sm font-semibold">Autenticação ativa</b>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--app-muted)]">
                Você está autenticado com uma sessão JWT em cookie HttpOnly.
                Todas as páginas do Planner exigem login.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3 rounded-2xl border border-[var(--app-border)] p-4">
            <div>
              <span className="block text-xs font-semibold tracking-wide text-[var(--app-muted)]">
                Nome
              </span>
              <b className="text-sm font-semibold text-[var(--app-text)]">
                {session?.user?.name ?? "—"}
              </b>
            </div>
            <div>
              <span className="block text-xs font-semibold tracking-wide text-[var(--app-muted)]">
                E-mail
              </span>
              <b className="text-sm font-semibold text-[var(--app-text)]">
                {session?.user?.email ?? "—"}
              </b>
            </div>
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => {
                void signOut({ callbackUrl: "/login" });
              }}
            >
              <LogOut size={15} />
              Sair da conta
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <label className={labelClass}>
              URL base da API
              <input
                className={inputClass}
                value={integration.apiBaseUrl}
                onChange={(e) =>
                  setIntegration((x) => ({
                    ...x,
                    apiBaseUrl: e.target.value,
                  }))
                }
                placeholder="https://api.seudominio.com/v1"
              />
            </label>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
            A sincronização dos dados do Planner com o Postgres e os ajustes de
            conta entram nas próximas etapas da migração.
          </p>
        </section>

        <div className="space-y-6">
          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <PanelTitle
              title="Sincronização"
              sub="Estado e preparação para sincronização entre dispositivos."
            />
            <div className="grid gap-2 text-xs text-[var(--app-muted)] sm:grid-cols-1">
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                {online ? <Wifi size={17} /> : <WifiOff size={17} />} Rede:{" "}
                {online ? "Online" : "Offline"}
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                <HardDrive size={17} /> Dados locais: disponíveis neste
                navegador
              </span>
              <span className="flex items-center gap-2 rounded-xl bg-[var(--app-surface-muted)] px-3 py-2">
                <AlertTriangle size={17} /> Sincronização remota: não conectada
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--app-border)] p-3">
              <span className="text-sm text-[var(--app-text)]">
                Habilitar sincronização quando backend estiver pronto
              </span>
              <Switch
                checked={integration.syncEnabled}
                onChange={(checked) =>
                  setIntegration((x) => ({ ...x, syncEnabled: checked }))
                }
                label="Habilitar sincronização"
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
              A opção registra sua preferência; não inicia sincronização sem
              serviço remoto.
            </p>
          </section>

          <section className={`${surfaceClass} p-5 sm:p-6`}>
            <PanelTitle
              title="Provedor de IA"
              sub="Endpoint compatível com chat completions."
            />
            <div className="space-y-4">
              <label className={labelClass}>
                Provedor
                <select
                  className={selectClass}
                  value={integration.aiProvider}
                  onChange={(e) =>
                    setIntegration((x) => ({
                      ...x,
                      aiProvider: e.target.value,
                    }))
                  }
                >
                  <option value="openai-compatible">
                    API compatível com OpenAI
                  </option>
                  <option value="custom">Endpoint personalizado</option>
                </select>
              </label>
              <label className={labelClass}>
                Modelo
                <input
                  className={inputClass}
                  value={integration.model}
                  onChange={(e) =>
                    setIntegration((x) => ({
                      ...x,
                      model: e.target.value,
                    }))
                  }
                  placeholder="Identificador do modelo"
                />
              </label>
              <label className={labelClass}>
                Chave de API (somente nesta sessão)
                <input
                  type="password"
                  className={inputClass}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Não será salva no navegador"
                />
              </label>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--app-muted)]">
              <CheckCircle2 size={14} className="mr-1 inline" />
              Em produção, prefira manter a chave no backend. Chamadas diretas
              podem exigir CORS e expõem a chave durante a sessão.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
