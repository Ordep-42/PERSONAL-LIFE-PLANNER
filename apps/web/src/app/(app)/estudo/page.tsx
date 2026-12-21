import type { Metadata } from "next";
import { StudyScreen } from "@/components/telas/estudo/StudyScreen";

export const metadata: Metadata = { title: "Estudo e notas" };

export default function StudyPage() {
  return <StudyScreen />;
}
