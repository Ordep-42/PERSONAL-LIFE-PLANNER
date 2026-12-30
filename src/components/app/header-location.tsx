"use client";

import { usePathname } from "next/navigation";

import { findNavItem } from "@/modules/core/navigation";

export function HeaderLocation() {
  const activeItem = findNavItem(usePathname());

  return (
    <>
      <span className="hidden text-muted-foreground sm:inline">Workspace</span>
      <b className="hidden text-muted-foreground sm:inline">/</b>
      <strong className="truncate font-semibold text-foreground">
        {activeItem.label}
      </strong>
    </>
  );
}
