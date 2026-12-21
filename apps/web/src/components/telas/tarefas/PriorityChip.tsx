import { PRIORITY_LABEL, type Priority } from "@planner/shared/schemas/workspace";
import { Chip, type ChipVariant } from "@/components/ui";

/** Alta = escuro, média = cinza, baixa = só borda. Diferem no texto e na claridade, não só na cor. */
const VARIANT: Record<Priority, ChipVariant> = {
  alta: "dark",
  media: "neutral",
  baixa: "outline",
};

/** Etiqueta com a prioridade escrita. Ex.: "Prioridade alta". */
export function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <Chip variant={VARIANT[priority]} className="text-[12px]">
      Prioridade {PRIORITY_LABEL[priority].toLowerCase()}
    </Chip>
  );
}
