import type { Routine, RoutineChannel } from "@planner/shared/schemas/routine";
import { Card } from "@/components/ui";
import { CHANNEL_OPTIONS, NOTICE_TEXT, describeRecurrence } from "@/lib/routines";
import { ChannelToggle } from "./ChannelToggle";

type RoutineCardProps = {
  routine: Routine;
  onToggleChannel: (channel: RoutineChannel) => void;
};

/** Uma demanda fixa: o que é, quando repete, o aviso, a próxima vez e os canais. */
export function RoutineCard({ routine, onToggleChannel }: RoutineCardProps) {
  return (
    <Card as="article" size="sm" padding="none" className="flex flex-col gap-3 px-[22px] py-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="flex-[1_1_240px] text-[18px] font-semibold">{routine.title}</h2>
        <span className="text-ink-2 text-[15px]">{describeRecurrence(routine)}</span>
      </div>
      <p className="text-muted text-[14px]">
        Aviso {NOTICE_TEXT[routine.notice]} · próxima vez: {routine.nextText}
      </p>
      <div
        role="group"
        aria-label={`Canais de aviso de ${routine.title}`}
        className="flex flex-wrap gap-2"
      >
        {CHANNEL_OPTIONS.map((channel) => (
          <ChannelToggle
            key={channel.id}
            label={channel.label}
            on={routine.channels.includes(channel.id)}
            onToggle={() => onToggleChannel(channel.id)}
          />
        ))}
      </div>
    </Card>
  );
}
