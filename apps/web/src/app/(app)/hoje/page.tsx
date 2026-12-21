import type { Metadata } from "next";
import { TodayScreen } from "@/components/telas/hoje/TodayScreen";

export const metadata: Metadata = { title: "Hoje" };

export default function TodayPage() {
  return <TodayScreen />;
}
