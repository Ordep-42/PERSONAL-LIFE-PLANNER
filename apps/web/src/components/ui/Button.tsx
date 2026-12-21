import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans whitespace-nowrap select-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Botão principal: cor da ação principal (preto no modo Calmo), em pílula.
  primary: "bg-cta text-on-cta font-semibold border border-transparent",
  // Botão secundário: fundo do cartão com borda.
  secondary: "bg-surface text-ink border border-border",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-[18px] text-[15px]",
  // Menor na aparência, mas a área de toque continua com 44px (min-h-11).
  sm: "min-h-11 px-4 text-[14px]",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

/** Botão de ação. Use `ButtonLink` quando o clique leva para outra tela. */
export function Button({
  variant = "primary",
  size = "md",
  className,
  type,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type ?? "button"}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

/** Link com aparência de botão (navegação de verdade, com <a href>). */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
