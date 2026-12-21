"use client";

import Link from "next/link";
import { Card, FIELD_CLASSES, FormField, describedBy } from "@/components/ui";
import { isHttpUrl } from "@/lib/ai-client";
import { useRehydrateStore } from "@/lib/store/persist";
import { useWorkspaceStore } from "@/lib/store/workspace";

const URL_HINT =
  "Endereço de uma API no formato chat completions. O Ollama do grupo usa http://localhost:11434/v1.";
const MODEL_HINT = "Nome do modelo do jeito que a API espera. Ex.: llama3.";

/**
 * Seção "Provedor de IA": endereço e modelo usados pela Central de IA.
 * Os dois campos gravam no navegador a cada letra digitada. A chave da API não fica aqui.
 */
export function AiProviderPanel() {
  // Garante que os dados salvos no navegador foram carregados antes de ler ou gravar.
  useRehydrateStore(useWorkspaceStore);
  const baseUrl = useWorkspaceStore((s) => s.integration.aiBaseUrl);
  const model = useWorkspaceStore((s) => s.integration.aiModel);
  const setIntegration = useWorkspaceStore((s) => s.setIntegration);

  const urlError =
    baseUrl.trim() !== "" && !isHttpUrl(baseUrl)
      ? "O endereço precisa começar com http:// ou https://."
      : undefined;

  return (
    <Card as="section" aria-labelledby="provedor-titulo" className="flex flex-col gap-4">
      <div>
        <h2 id="provedor-titulo" className="text-[22px] font-semibold">
          Provedor de IA
        </h2>
        <p className="text-muted mt-1.5 max-w-[720px] text-[15px] leading-normal">
          Diz para qual endereço a Central de IA envia as perguntas. O que você digitar aqui é salvo
          neste navegador na hora.
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4">
        <FormField
          htmlFor="ia-endereco"
          label="Endereço base da API"
          hint={URL_HINT}
          error={urlError}
        >
          <input
            id="ia-endereco"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={baseUrl}
            onChange={(event) => setIntegration({ aiBaseUrl: event.target.value })}
            placeholder="http://localhost:11434/v1"
            aria-invalid={urlError ? true : undefined}
            aria-describedby={describedBy("ia-endereco", urlError, URL_HINT)}
            className={FIELD_CLASSES}
          />
        </FormField>

        <FormField htmlFor="ia-modelo" label="Modelo" hint={MODEL_HINT}>
          <input
            id="ia-modelo"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={model}
            onChange={(event) => setIntegration({ aiModel: event.target.value })}
            aria-describedby={describedBy("ia-modelo", undefined, MODEL_HINT)}
            className={FIELD_CLASSES}
          />
        </FormField>
      </div>

      <p className="text-ink-2 max-w-[720px] text-[14px] leading-normal">
        A chave da API não é salva. Se a sua API exigir chave, você digita na{" "}
        <Link href="/central-de-ia" className="text-ink font-semibold underline">
          Central de IA
        </Link>{" "}
        e ela vale só enquanto aquela tela estiver aberta. Na Fase 2 a chave passa a ficar no
        servidor, fora do navegador.
      </p>
    </Card>
  );
}
