import type { Metadata } from "next";
import { StudySessionsScreen } from "@/components/telas/academico/StudySessionsScreen";

export const metadata: Metadata = { title: "Sessões de estudo" };

export default function Page() {
  return <StudySessionsScreen />;
}
