import type { Metadata } from "next";
import { LoginScreen } from "@/components/telas/entrar/LoginScreen";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return <LoginScreen />;
}
