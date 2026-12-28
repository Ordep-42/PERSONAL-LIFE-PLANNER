"use client";

import {
  Bell,
  Check,
  ChevronDown,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { CreateModal } from "@/components/create-modal";
import { cx } from "@/components/ui";
import { findNavItem, NAV_GROUPS, NAV_ITEMS } from "@/modules/core/navigation";
import { usePlanner, usePlannerSearch } from "@/modules/core/planner-context";

export function AppShell({ children }: { children: ReactNode }) {
  const {
    pref,
    theme,
    density,
    font,
    user,
    toggleUser,
    reminders,
    openTasks,
    query,
    setQuery,
    toast,
  } = usePlanner();
  const pathname = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const activeItem = findNavItem(pathname);
  const pendingReminders = reminders.filter((r) => !r.done).length;
  const searchResults = usePlannerSearch(query);

  const palette = pref.palette || "forest";
  const isCustomPalette = palette === "custom";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-palette", palette);
    if (isCustomPalette) {
      root.style.setProperty(
        "--app-palette-primary",
        pref.customPrimary || "#31563c",
      );
      root.style.setProperty(
        "--app-palette-accent",
        pref.customAccent || "#e9f1e9",
      );
    } else {
      root.style.removeProperty("--app-palette-primary");
      root.style.removeProperty("--app-palette-accent");
    }
  }, [theme, palette, isCustomPalette, pref.customPrimary, pref.customAccent]);

  const style = useMemo(
    () =>
      ({
        fontFamily: font,
        fontSize: `${pref.fontSize ?? 14}px`,
        ...(isCustomPalette
          ? {
              "--app-palette-primary": pref.customPrimary || "#31563c",
              "--app-palette-accent": pref.customAccent || "#e9f1e9",
            }
          : {}),
      }) as CSSProperties,
    [
      font,
      pref.fontSize,
      isCustomPalette,
      pref.customPrimary,
      pref.customAccent,
    ],
  );

  const sidebar = (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-5">
      <div className="flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--app-primary)] text-lg font-black text-white">
          p.
        </div>
        <div className="leading-tight">
          <b className="block text-base font-bold tracking-tight text-[var(--app-text)]">
            personal
          </b>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[var(--app-muted)]">
            LIFE PLANNER
          </span>
        </div>
        <button
          type="button"
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)] lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setMobile(false)}
        >
          <X size={18} />
        </button>
      </div>

      <div className="mt-6 px-2 text-[10px] font-semibold tracking-[0.18em] text-[var(--app-muted)]">
        SEU WORKSPACE
      </div>
      <button
        type="button"
        onClick={toggleUser}
        className="mt-2 flex items-center gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] px-3 py-2.5 text-left transition hover:border-[var(--app-primary)]/40"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--app-primary)] text-sm font-bold text-white">
          {user[0]}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-sm font-semibold text-[var(--app-text)]">
            {user}
          </b>
          <small className="block truncate text-[11px] text-[var(--app-muted)]">
            Perfil local · dados separados
          </small>
        </span>
        <ChevronDown size={15} className="text-[var(--app-muted)]" />
      </button>

      <nav className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1">
        {NAV_GROUPS.map((group) => (
          <div key={group}>
            <div className="px-2 text-[10px] font-semibold tracking-[0.16em] text-[var(--app-muted)]">
              {group}
            </div>
            <div className="mt-1.5 space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const selected = activeItem.href === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobile(false)}
                    className={cx(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition",
                      selected
                        ? "bg-[var(--app-accent)] font-semibold text-[var(--app-primary-text)]"
                        : "text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]",
                    )}
                  >
                    <Icon size={17} />
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                    {item.href === "/tarefas" && openTasks.length > 0 ? (
                      <em className="rounded-full bg-[var(--app-primary)] px-2 py-0.5 text-[10px] font-bold text-white not-italic">
                        {openTasks.length}
                      </em>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-5 space-y-3 border-t border-[var(--app-border)] pt-4">
        <div className="rounded-2xl bg-[var(--app-surface-muted)] p-3 text-xs text-[var(--app-muted)]">
          <div className="flex items-center gap-2 text-[var(--app-primary-text)]">
            <Sparkles size={16} />
            <b>Clareza antes de velocidade.</b>
          </div>
          <p className="mt-1 leading-relaxed">
            Organize o que importa. Respeite seu ritmo.
          </p>
        </div>
        <div className="flex items-center justify-between px-1 text-[9px] font-semibold tracking-[0.16em] text-[var(--app-muted)]">
          <span>PERSONAL LIFE PLANNER</span>
          <span>V3.0</span>
        </div>
      </div>
    </aside>
  );

  return (
    <div
      data-theme={theme}
      data-palette={palette}
      data-density={density}
      style={style}
      className="flex min-h-screen bg-[var(--app-bg)] text-[var(--app-text)]"
    >
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:flex">
        {sidebar}
      </div>
      {mobile ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobile(false)}
          />
          <div className="relative z-10 flex h-full">{sidebar}</div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] bg-[var(--app-surface)]/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)] lg:hidden"
              aria-label="Abrir menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>
            <span className="hidden text-[var(--app-muted)] sm:inline">
              Workspace
            </span>
            <b className="hidden text-[var(--app-muted)] sm:inline">/</b>
            <strong className="truncate font-semibold text-[var(--app-text)]">
              {activeItem.label}
            </strong>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
            <div className="relative flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface-muted)] px-3 py-2 sm:w-64 sm:flex-none">
              <Search size={15} className="shrink-0 text-[var(--app-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar em tudo..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--app-text)] outline-none placeholder:text-[var(--app-muted)]"
              />
              <kbd className="hidden rounded border border-[var(--app-border)] px-1.5 py-0.5 text-[10px] text-[var(--app-muted)] sm:inline">
                Ctrl K
              </kbd>
            </div>
            <Link
              href="/notificacoes"
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--app-muted)] transition hover:bg-[var(--app-surface-muted)] hover:text-[var(--app-text)]"
              aria-label="Notificações"
            >
              <Bell size={18} />
              {pendingReminders > 0 ? (
                <i className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--app-primary)]" />
              ) : null}
            </Link>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--app-primary)] text-sm font-bold text-white">
              {user[0]}
            </div>
          </div>
        </header>

        {query ? (
          <div className="relative z-20 mx-4 mt-3 sm:mx-6">
            <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-lg">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[var(--app-text)]">
                  Resultados em todo o Planner
                </span>
                <button
                  type="button"
                  aria-label="Limpar busca"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--app-muted)] hover:bg-[var(--app-surface-muted)]"
                  onClick={() => setQuery("")}
                >
                  <X size={14} />
                </button>
              </div>
              {searchResults.length ? (
                <div className="space-y-1">
                  {searchResults.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[var(--app-surface-muted)]"
                      onClick={() => {
                        setQuery("");
                        router.push(r.href);
                      }}
                    >
                      <span className="text-[10px] font-semibold tracking-[0.12em] text-[var(--app-primary-text)] uppercase">
                        {r.type}
                      </span>
                      <b className="text-sm font-semibold text-[var(--app-text)]">
                        {r.title}
                      </b>
                      <small className="line-clamp-1 text-xs text-[var(--app-muted)]">
                        {r.detail}
                      </small>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--app-muted)]">
                  Nenhum resultado encontrado.
                </p>
              )}
            </div>
          </div>
        ) : null}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--app-border)] px-4 py-4 text-[10px] font-semibold tracking-[0.12em] text-[var(--app-muted)] sm:px-6 lg:px-8">
          <span>PERSONAL LIFE PLANNER · V3.0</span>
          <span>Dados locais neste dispositivo</span>
        </footer>
      </div>

      <CreateModal />

      {toast ? (
        <div className="fixed right-4 bottom-4 z-[60] flex max-w-sm items-center gap-2 rounded-2xl bg-[var(--app-primary)] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20">
            <Check size={14} />
          </span>
          {toast}
        </div>
      ) : null}
    </div>
  );
}
