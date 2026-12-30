import { LogOut, Sparkles } from "lucide-react";

import { NavLink } from "@/components/app/nav-link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { logoutAction } from "@/modules/auth/actions";
import { NAV_GROUPS, NAV_ITEMS } from "@/modules/core/navigation";

export function SidebarContent({
  accountName,
  accountEmail,
  openTasks,
}: {
  accountName: string;
  accountEmail: string;
  openTasks: number;
}) {
  const initial = accountName.slice(0, 1).toUpperCase();

  return (
    <div className="flex h-full w-72 flex-col border-r border-border bg-card px-4 py-5">
      <div className="flex items-center gap-3 px-2">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-lg font-black text-primary-foreground">
          p.
        </div>
        <div className="leading-tight">
          <b className="block text-base font-bold tracking-tight text-foreground">
            personal
          </b>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
            LIFE PLANNER
          </span>
        </div>
      </div>

      <div className="mt-6 px-2 text-[10px] font-semibold tracking-[0.18em] text-muted-foreground">
        SEU WORKSPACE
      </div>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-border bg-muted px-3 py-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
          {initial}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-sm font-semibold text-foreground">
            {accountName}
          </b>
          <small className="block truncate text-[11px] text-muted-foreground">
            {accountEmail}
          </small>
        </span>
      </div>
      <form action={logoutAction} className="mt-2">
        <Button type="submit" variant="outline" size="sm" className="w-full">
          <LogOut className="size-4" />
          Sair da conta
        </Button>
      </form>

      <ScrollArea className="mt-5 min-h-0 flex-1">
        <nav className="space-y-5 pr-2">
          {NAV_GROUPS.map((group) => (
            <div key={group}>
              <div className="px-2 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
                {group}
              </div>
              <div className="mt-1.5 space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === group).map(
                  (item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition"
                        activeClassName="bg-accent font-semibold text-accent-foreground"
                        inactiveClassName="text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Icon className="size-4" />
                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>
                        {item.href === "/tarefas" && openTasks > 0 ? (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                            {openTasks}
                          </span>
                        ) : null}
                      </NavLink>
                    );
                  },
                )}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="mt-5 space-y-3 border-t border-border pt-4">
        <div className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 text-accent-foreground">
            <Sparkles className="size-4" />
            <b>Clareza antes de velocidade.</b>
          </div>
          <p className="mt-1 leading-relaxed">
            Organize o que importa. Respeite seu ritmo.
          </p>
        </div>
        <div className="flex items-center justify-between px-1 text-[9px] font-semibold tracking-[0.16em] text-muted-foreground">
          <span>PERSONAL LIFE PLANNER</span>
          <span>V3.1</span>
        </div>
      </div>
    </div>
  );
}
