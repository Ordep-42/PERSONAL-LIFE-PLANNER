import { clsx, type ClassValue } from "clsx";

/** Junta nomes de classes CSS, ignorando valores vazios. Ex.: cn("a", cond && "b"). */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
