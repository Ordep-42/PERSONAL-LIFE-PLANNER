import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentProps<"div"> & {
  /** Qual elemento HTML usar. `section` quando o cartão é uma região com nome (aria-label). */
  as?: ElementType;
  /** `lg` = raio 20px (padrão), `sm` = raio 16px. */
  size?: "lg" | "sm";
  /** Espaço interno. */
  padding?: "none" | "sm" | "md" | "lg";
};

const paddings = {
  none: "",
  sm: "p-5",
  md: "px-7 py-6",
  lg: "p-7",
} as const;

/** Cartão branco com sombra suave (DESIGN.md, seção 2). */
export function Card({ as, size = "lg", padding = "md", className, ...props }: CardProps) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      className={cn(
        "border-card-border bg-surface shadow-card border",
        size === "lg" ? "rounded-card" : "rounded-card-sm",
        paddings[padding],
        className,
      )}
      // A densidade "Compacta" (Configurações → Aparência) diminui este espaço pelo tokens.css.
      data-pad={padding === "none" ? undefined : padding}
      {...props}
    />
  );
}
