import type { Metadata } from "next";
import { AcademicScreen } from "@/components/telas/academico/AcademicScreen";

export const metadata: Metadata = { title: "Acadêmico" };

export default function AcademicPage() {
  return <AcademicScreen />;
}
