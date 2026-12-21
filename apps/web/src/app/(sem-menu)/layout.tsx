/** Layout das telas de tela cheia, sem menu: Foco, Modo estudo e Entrar. */
export default function FullScreenLayout({ children }: LayoutProps<"/">) {
  return <div className="min-h-dvh">{children}</div>;
}
