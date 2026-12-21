import type { Metadata } from "next";
import { ComponentShowcase } from "@/components/telas/dev/ComponentShowcase";

export const metadata: Metadata = { title: "Vitrine de componentes" };

export default function ComponentsPage() {
  return <ComponentShowcase />;
}
