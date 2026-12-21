import type { Metadata } from "next";
import { CalendarScreen } from "@/components/telas/calendario/CalendarScreen";

export const metadata: Metadata = { title: "Calendário" };

export default function CalendarPage() {
  return <CalendarScreen />;
}
