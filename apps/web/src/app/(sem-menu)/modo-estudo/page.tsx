import type { Metadata } from "next";
import { StudyModeScreen } from "@/components/telas/modo-estudo/StudyModeScreen";

export const metadata: Metadata = { title: "Modo estudo" };

export default function StudyModePage() {
  return <StudyModeScreen />;
}
