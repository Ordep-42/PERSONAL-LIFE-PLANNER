"use client";

import { DeleteButton } from "@/components/app/delete-button";
import type { EntityKey } from "@/modules/core/types";
import { deleteRecordAction } from "@/modules/planner/actions";

export function DeleteRecordButton({
  entityKey,
  id,
  ariaLabel,
  title,
  description,
  successMessage,
}: {
  entityKey: EntityKey;
  id: string;
  ariaLabel?: string;
  title?: string;
  description?: string;
  successMessage?: string;
}) {
  return (
    <DeleteButton
      ariaLabel={ariaLabel}
      title={title}
      description={description}
      successMessage={successMessage}
      onConfirm={() => deleteRecordAction(entityKey, id)}
    />
  );
}
