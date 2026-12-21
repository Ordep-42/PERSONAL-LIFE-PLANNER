import type { Metadata } from "next";
import { TasksScreen } from "@/components/telas/tarefas/TasksScreen";

export const metadata: Metadata = { title: "Tarefas" };

export default function Page() {
  return <TasksScreen />;
}
