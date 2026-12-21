import type { Metadata } from "next";
import { NotificationsScreen } from "@/components/telas/notificacoes/NotificationsScreen";

export const metadata: Metadata = { title: "Notificações" };

export default function Page() {
  return <NotificationsScreen />;
}
