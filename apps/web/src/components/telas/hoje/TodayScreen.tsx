"use client";

import { useRef } from "react";
import { groupMembers } from "@planner/shared/mocks/group";
import {
  currentBlock,
  dayBlocks,
  focusByHour,
  focusWeek,
  todayChange,
  upcomingDeadlines,
} from "@planner/shared/mocks/today";
import { PageShell } from "@/components/layout/PageShell";
import { Button, PageHeader } from "@/components/ui";
import { formatClock, formatLongDate } from "@/lib/dates";
import { useNow } from "@/lib/hooks/useNow";
import { useTodayStore } from "@/lib/store/today";
import { ChangeNotice } from "./ChangeNotice";
import { DayRoute } from "./DayRoute";
import { DeadlinesCard } from "./DeadlinesCard";
import { FocusTodayCard } from "./FocusTodayCard";
import { GroupCard } from "./GroupCard";
import { NowCard } from "./NowCard";
import { PendingNotice, usePendingNotice } from "./PendingNotice";

/** Tela Hoje (DESIGN.md 5.1; referência: docs/prototipo/codigo/Main.dc.html). */
export function TodayScreen() {
  // `now` é null até a página carregar no navegador (ver lib/hooks/useNow.ts).
  const now = useNow();
  const acknowledged = useTodayStore((s) => s.changeAcknowledged);
  const acknowledgeChange = useTodayStore((s) => s.acknowledgeChange);
  const pending = usePendingNotice();
  const nowCardRef = useRef<HTMLDivElement>(null);

  const currentIndex = dayBlocks.findIndex((block) => block.state === "agora");

  function onAcknowledge() {
    acknowledgeChange();
    // O botão "Entendi" some junto com o aviso. Para quem usa teclado não ficar perdido,
    // o foco vai para o cartão "Agora", que é o próximo da tela.
    nowCardRef.current?.focus();
  }

  return (
    <PageShell>
      <PageHeader
        eyebrowStyle="text"
        // O espaço "\u00A0" guarda o lugar da data, para o título não pular quando ela aparece.
        eyebrow={now ? formatLongDate(now) : "\u00A0"}
        title={
          <>
            Seu dia tem {dayBlocks.length} blocos.{" "}
            {currentIndex >= 0 ? (
              <span className="bg-hi text-on-hi rounded-lg box-decoration-clone px-2.5">
                Você está no {currentIndex + 1}º.
              </span>
            ) : null}
          </>
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => pending.announce()}>
              Como está sua energia?
            </Button>
            <Button onClick={() => pending.announce()}>+ Capturar ideia</Button>
          </>
        }
      />
      <PendingNotice message={pending.message} className="-mt-3" />

      {acknowledged ? null : (
        <ChangeNotice
          lead={todayChange.lead}
          text={todayChange.text}
          onAcknowledge={onAcknowledge}
        />
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-6">
        <NowCard ref={nowCardRef} block={currentBlock} />
        <DayRoute blocks={dayBlocks} />
      </div>

      <FocusTodayCard clock={now ? formatClock(now) : null} chart={focusByHour} week={focusWeek} />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-6">
        <DeadlinesCard deadlines={upcomingDeadlines} />
        <GroupCard members={groupMembers} />
      </div>
    </PageShell>
  );
}
