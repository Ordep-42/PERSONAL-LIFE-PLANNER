type NavIconProps = {
  /** Caminho SVG (atributo `d`). */
  d: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
};

/** Ícone de traço do menu. Sempre decorativo: o texto do link já diz o nome. */
export function NavIcon({ d, size = 20, strokeWidth = 2, className }: NavIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
