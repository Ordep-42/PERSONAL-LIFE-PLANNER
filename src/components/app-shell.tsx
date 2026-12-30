import { Bell } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { HeaderLocation } from "@/components/app/header-location";
import { MobileSidebar } from "@/components/app/mobile-sidebar";
import { SearchDialog } from "@/components/app/search-dialog";
import { SidebarContent } from "@/components/app/sidebar-content";
import { Button } from "@/components/ui/button";

export function AppShell({
  children,
  accountName,
  accountEmail,
  openTasks,
  pendingReminders,
}: {
  children: ReactNode;
  accountName: string;
  accountEmail: string;
  openTasks: number;
  pendingReminders: number;
}) {
  const initial = accountName.slice(0, 1).toUpperCase();

  const sidebar = (
    <SidebarContent
      accountName={accountName}
      accountEmail={accountEmail}
      openTasks={openTasks}
    />
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden lg:flex">
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <MobileSidebar>{sidebar}</MobileSidebar>
            <HeaderLocation />
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
            <SearchDialog className="min-w-0 flex-1 sm:flex-none" />
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative shrink-0"
            >
              <Link href="/notificacoes" aria-label="Notificações">
                <Bell className="size-4" />
                {pendingReminders > 0 ? (
                  <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                    {pendingReminders}
                  </span>
                ) : null}
              </Link>
            </Button>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {initial}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-4 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground sm:px-6 lg:px-8">
          <span>PERSONAL LIFE PLANNER · V3.1</span>
          <span>Dados salvos no PostgreSQL</span>
        </footer>
      </div>
    </div>
  );
}
