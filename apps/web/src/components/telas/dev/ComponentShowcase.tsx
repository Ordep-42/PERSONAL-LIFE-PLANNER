"use client";

import { useState, type ReactNode } from "react";
import { DisplayPicker } from "@/components/layout/DisplayPicker";
import {
  Button,
  ButtonLink,
  Card,
  Chip,
  DotChart,
  DotRow,
  Label,
  PageHeader,
  ProgressBar,
  SegmentedControl,
  StatBlock,
  Timer,
  Tooltip,
} from "@/components/ui";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card as="section" aria-label={title} className="flex flex-col gap-4">
      <h2 className="text-[20px] font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

const DONE = [0, 0, 0, 0, 0, 0, 1, 2, 3, 8, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const PLAN = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 0, 0, 4, 3, 5, 2, 0, 6, 6, 2, 0, 0];

/** Vitrine interna: mostra cada componente base e cada variação, em qualquer modo de tela. */
export function ComponentShowcase() {
  const [view, setView] = useState<"semana" | "mes">("semana");
  const [board, setBoard] = useState<"quadro" | "lista" | "calendario">("quadro");
  const reduced = useReducedMotion();

  return (
    <main id="conteudo" className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-8 md:px-12">
      <PageHeader
        eyebrow="Página interna · só para desenvolvimento"
        title="Vitrine de componentes"
        description="Aqui você confere cada componente base em cada modo de tela e em cada paleta."
        actions={
          <ButtonLink href="/hoje" variant="secondary">
            Ir para Hoje
          </ButtonLink>
        }
      />

      <Card as="section" aria-label="Modo de tela e paleta" className="flex flex-col gap-3">
        <DisplayPicker />
        <p className="text-[14px]">
          Animações agora: <strong>{reduced ? "desligadas" : "ligadas"}</strong> (regra do hook{" "}
          <code className="font-mono text-[13px]">useReducedMotion</code>).
        </p>
      </Card>

      <Section title="Button">
        <div className="flex flex-wrap gap-2.5">
          <Button>+ Capturar ideia</Button>
          <Button variant="secondary">Como está sua energia?</Button>
          <Button disabled>Desativado</Button>
          <ButtonLink href="/foco">Abrir modo foco</ButtonLink>
          <ButtonLink href="/estudo" variant="secondary">
            Abrir o documento
          </ButtonLink>
        </div>
      </Section>

      <Section title="Chip">
        <div className="flex flex-wrap items-center gap-2.5">
          <Chip>Feito</Chip>
          <Chip variant="accent">Agora</Chip>
          <Chip variant="dark" mono>
            AGORA 10:41
          </Chip>
          <Chip variant="accent" mono>
            ↑ 20%
          </Chip>
          <Chip variant="outline">Reunião</Chip>
        </div>
      </Section>

      <Section title="Label e tipografia">
        <Label>Agora · 10h00–11h30</Label>
        <Label strong>Rótulo forte</Label>
        <p className="text-[34px] font-semibold tracking-[-0.02em]">Título da página (34px)</p>
        <p className="text-[20px] font-semibold">Título de cartão (20px)</p>
        <p className="text-base">Texto comum. Linguagem literal, frases curtas e diretas.</p>
        <p className="font-mono text-[13px]">08h00 · 14:00 · 29/12 (Geist Mono)</p>
        <p className="font-hand text-[28px] font-medium">Escrita à mão no caderno (Caveat)</p>
      </Section>

      <Section title="SegmentedControl">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl
            label="Visualização do calendário"
            value={view}
            onChange={setView}
            options={[
              { value: "semana", label: "Semana" },
              { value: "mes", label: "Mês" },
            ]}
          />
          <SegmentedControl
            label="Visualização do projeto"
            value={board}
            onChange={setBoard}
            options={[
              { value: "quadro", label: "Quadro" },
              { value: "lista", label: "Lista" },
              { value: "calendario", label: "Calendário" },
            ]}
          />
        </div>
        <p className="text-muted text-[14px]">
          Escolhido: {view} · {board}. Use Tab para entrar e as setas para trocar.
        </p>
      </Section>

      <Section title="StatBlock e DotChart">
        <div className="flex flex-wrap items-stretch gap-8">
          <div className="flex min-w-0 flex-[3_1_420px] flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Label>Minutos em foco por hora · hoje</Label>
              <Chip variant="dark" mono>
                AGORA 10:41
              </Chip>
              <span className="text-muted ml-auto font-mono text-[11px]">
                ● feito&nbsp;&nbsp;○ planejado
              </span>
            </div>
            <DotChart
              done={DONE}
              planned={PLAN}
              ariaLabel="Gráfico de pontos: foco concentrado entre 9h e 10h; blocos planejados à tarde e à noite"
            />
          </div>
          <StatBlock
            className="flex-[1_1_240px]"
            value="340"
            delta="↑ 20%"
            deltaNote="vs. semana passada"
            description="minutos em foco nesta semana. Faltam 3 blocos planejados para hoje."
            rows={[
              { label: "Pomodoros feitos", value: "7" },
              { label: "Maior bloco", value: "50 min" },
              { label: "Pausas feitas", value: "6 de 7" },
            ]}
          />
        </div>
        <StatBlock
          size="md"
          label="Tarefas feitas"
          value="23"
          delta="↑ 3"
          deltaNote="vs. semana passada"
        />
      </Section>

      <Section title="DotRow">
        <DotRow
          dots={["done", "done", "empty", "done", "done", "empty", "today"]}
          ariaLabel="Semana: 4 de 7 dias feitos. Hoje ainda não foi marcado."
        />
        <DotRow
          dots={["done", "done", "done", "done", "empty", "empty", "today-done"]}
          ariaLabel="Semana: 5 de 7 dias feitos. Hoje já foi marcado."
        />
        <DotRow
          size={10}
          gap={5}
          dots={[
            "done",
            "done",
            "done",
            "done",
            "done",
            "empty",
            "empty",
            "empty",
            "empty",
            "empty",
          ]}
          ariaLabel="5 de 10 conteúdos estudados"
        />
      </Section>

      <Section title="ProgressBar">
        <ProgressBar value={25} label="Progresso do pomodoro" />
        <ProgressBar value={55} label="Ciclo atual" height={6} />
        <ProgressBar value={70} label="Bloco de agora" height={12} tone="hi" />
      </Section>

      <Section title="Tooltip">
        <div className="flex flex-wrap gap-2.5">
          <Tooltip content="Demandas fixas" badge="2" side="right">
            <Button variant="secondary">Passe o ponteiro ou dê foco aqui</Button>
          </Tooltip>
          <Tooltip content="Biblioteca">
            <Button variant="secondary">Balão sem selo</Button>
          </Tooltip>
        </div>
      </Section>

      <Section title="Timer">
        <div className="flex flex-wrap items-center gap-6">
          <div className="rounded-card bg-[#141414] p-6">
            <Timer secondsLeft={18 * 60 + 42} totalSeconds={25 * 60} />
          </div>
          <Timer
            secondsLeft={6 * 60}
            totalSeconds={15 * 60}
            size={180}
            tone="light"
            caption="tom claro"
          />
        </div>
      </Section>
    </main>
  );
}
