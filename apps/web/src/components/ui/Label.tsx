import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/cn";

type LabelProps = ComponentProps<"span"> & {
  as?: ElementType;
  /** `strong` usa a cor do texto principal em vez do cinza. */
  strong?: boolean;
};

/** Rótulo em Geist Mono, maiúsculas, 12px (DESIGN.md, seção 1). */
export function Label({ as, strong = false, className, ...props }: LabelProps) {
  const Tag: ElementType = as ?? "span";
  return (
    <Tag className={cn("label-mono", strong && "text-ink font-semibold", className)} {...props} />
  );
}
