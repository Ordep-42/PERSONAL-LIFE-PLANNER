"use client";

import type { LibraryCollection, LibraryDocument } from "@planner/shared/schemas/document";
import { Card, Label } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  STATUS_OPTIONS,
  countByProject,
  countByStatus,
  sameCollection,
  type CollectionFilter,
} from "@/lib/library";

type CollectionsPanelProps = {
  documents: readonly LibraryDocument[];
  collections: readonly LibraryCollection[];
  value: CollectionFilter;
  onToggle: (collection: CollectionFilter) => void;
};

type RowProps = {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
};

/** Uma linha da coluna de coleções: é um botão liga/desliga (aria-pressed). */
function CollectionRow({ label, count, active, onClick }: RowProps) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          "text-ink -mx-2 flex min-h-11 w-[calc(100%+16px)] items-center justify-between gap-3 rounded-xl px-2 text-left text-[14px]",
          active ? "bg-chip font-semibold" : "bg-transparent",
        )}
      >
        <span>{label}</span>
        <span className="text-muted font-mono text-[12px]">
          {count}
          <span className="visually-hidden"> materiais</span>
        </span>
      </button>
    </li>
  );
}

/**
 * Coluna "Coleções": por projeto e por status de leitura.
 * Clicar numa linha filtra a grade; clicar de novo tira o filtro.
 */
export function CollectionsPanel({
  documents,
  collections,
  value,
  onToggle,
}: CollectionsPanelProps) {
  return (
    <Card
      as="aside"
      aria-label="Coleções"
      padding="none"
      className="flex w-full flex-[1_1_220px] flex-col gap-1.5 px-[22px] py-5 sm:max-w-[260px]"
    >
      <Label as="h2">Por projeto</Label>
      <ul className="m-0 flex list-none flex-col p-0">
        {collections.map((collection) => {
          const filter: CollectionFilter = { type: "projeto", id: collection.id };
          return (
            <CollectionRow
              key={collection.id}
              label={collection.name}
              count={countByProject(documents, collection.id)}
              active={sameCollection(value, filter)}
              onClick={() => onToggle(filter)}
            />
          );
        })}
      </ul>
      <Label as="h2" className="mt-3">
        Status
      </Label>
      <ul className="m-0 flex list-none flex-col p-0">
        {STATUS_OPTIONS.map((status) => {
          const filter: CollectionFilter = { type: "status", status: status.id };
          return (
            <CollectionRow
              key={status.id}
              label={status.label}
              count={countByStatus(documents, status.id)}
              active={sameCollection(value, filter)}
              onClick={() => onToggle(filter)}
            />
          );
        })}
      </ul>
    </Card>
  );
}
