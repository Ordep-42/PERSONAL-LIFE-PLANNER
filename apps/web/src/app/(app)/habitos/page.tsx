import type { Metadata } from "next";
import { HabitsScreen } from "@/components/telas/habitos/HabitsScreen";

export const metadata: Metadata = { title: "Hábitos e objetivos" };

export default function HabitsPage() {
  return <HabitsScreen />;
}
