"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { NAV_ROWS, PROJECT_SUBS, activeNavId, computeRowPositions, type NavRow } from "./nav";
import { NavIcon } from "./NavIcon";

/** Curva e tempos de animação do DESIGN.md, seção 3. */
const EASE = "cubic-bezier(.22,.9,.24,1)";
const WIDTH_CLOSED = 80;
const WIDTH_OPEN = 288;

type Hover = { id: string; tipTop: number } | null;

/**
 * Menu lateral de vidro (DESIGN.md, seção 3; referência: docs/prototipo/codigo/Sidebar.dc.html).
 *
 * - 3 cartões de vidro: marca, navegação e usuário.
 * - Recolhido tem 80px; expandido tem 288px e passa POR CIMA do conteúdo (o conteúdo não se move).
 * - Uma única pílula de vidro desliza até o item sob o ponteiro (ou com foco do teclado).
 * - Uma barra preta de 4×26px marca o item ativo.
 */
export function GlassSidebar() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<Hover>(null);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const focusSearchWhenOpen = useRef(false);

  const activeId = activeNavId(pathname);

  // Lista de linhas visíveis: os subitens de Projetos só entram com o menu aberto e expandido.
  const rows = useMemo<NavRow[]>(() => {
    const list: NavRow[] = [];
    for (const row of NAV_ROWS) {
      list.push(row);
      if (row.kind === "item" && row.expandable && open && projectsOpen) {
        list.push(...PROJECT_SUBS);
      }
    }
    return list;
  }, [open, projectsOpen]);

  const positions = useMemo(() => computeRowPositions(rows), [rows]);

  // Teclado: Esc recolhe o menu; Ctrl+K (ou Cmd+K no Mac) abre e foca a busca.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setHover(null);
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        focusSearchWhenOpen.current = true;
        setOpen(true);
        // Se o menu já estava aberto, o foco vai direto.
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Depois que o menu abre, coloca o foco na busca (quando foi pedido).
  useEffect(() => {
    if (open && focusSearchWhenOpen.current) {
      focusSearchWhenOpen.current = false;
      searchRef.current?.focus();
    }
  }, [open]);

  function transition(value: string): string {
    return reduced ? "none" : value;
  }

  function enterRow(id: string, element: HTMLElement) {
    const root = rootRef.current;
    const rect = element.getBoundingClientRect();
    const rootTop = root ? root.getBoundingClientRect().top : 0;
    setHover({ id, tipTop: rect.top - rootTop + (rect.height - 38) / 2 });
  }

  function openSearch() {
    focusSearchWhenOpen.current = true;
    setOpen(true);
    searchRef.current?.focus();
  }

  const hoverPos = hover ? positions[hover.id] : undefined;
  const hoverRow = hover ? rows.find((row) => row.id === hover.id) : undefined;
  const activePos = activeId ? positions[activeId] : undefined;

  const fade: CSSProperties = {
    opacity: open ? 1 : 0,
    transition: transition(`opacity 260ms ${EASE}`),
  };
  const glassCard = "glass text-ink";

  const tipVisible = !open && hover !== null && hoverRow?.kind === "item";

  return (
    <div
      ref={rootRef}
      data-open={open}
      className="fixed top-4 bottom-4 left-4 z-40 hidden flex-col gap-2.5 md:flex"
      style={{
        width: open ? WIDTH_OPEN : WIDTH_CLOSED,
        transition: transition(`width 420ms ${EASE}`),
      }}
    >
      {/* 1. Marca */}
      <div
        className={cn(glassCard, "relative flex shrink-0 items-center gap-3 rounded-[24px] p-3")}
      >
        <div
          className="bg-accent text-on-accent flex size-14 shrink-0 items-center justify-center rounded-2xl"
          style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35)" }}
        >
          <NavIcon d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" size={26} />
        </div>
        <div className="min-w-0 overflow-hidden whitespace-nowrap" style={fade} aria-hidden={!open}>
          <div className="text-[17px] font-semibold tracking-[-0.01em]">Personal Life Planner</div>
          <div className="text-muted text-[13px]">Organização do grupo</div>
        </div>
        {/* O botão visível tem 36px; a área de toque invisível ao redor completa 44px. */}
        <button
          type="button"
          onClick={() => {
            setOpen((value) => !value);
            setHover(null);
          }}
          aria-expanded={open}
          aria-label={open ? "Recolher menu" : "Expandir menu"}
          className="text-ink absolute top-1/2 -right-4 -mt-[18px] flex size-9 items-center justify-center rounded-full before:absolute before:-inset-1 before:content-['']"
          style={{
            border: "1px solid var(--glass-border-strong)",
            background: "var(--glass-strong)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            boxShadow: "0 4px 14px rgba(0,0,0,0.16)",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{
              transform: `rotate(${open ? 180 : 0}deg)`,
              transition: transition(`transform 420ms ${EASE}`),
            }}
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      {/* 2. Navegação */}
      <nav
        aria-label="Menu principal"
        onScroll={() => setHover(null)}
        className={cn(
          glassCard,
          "thin-scrollbar flex min-h-0 flex-col gap-1.5 overflow-x-hidden overflow-y-auto rounded-[28px] p-3",
        )}
      >
        {/* Busca: com o menu aberto é um campo; recolhido é um botão que abre o menu. */}
        <div className="relative shrink-0">
          <div
            role="search"
            className="text-ink flex h-11 items-center gap-3 overflow-hidden rounded-2xl px-3"
            style={{
              border: "1px solid var(--glass-border)",
              background: "var(--glass)",
            }}
          >
            <NavIcon
              d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"
              size={22}
              className="ml-[5px] shrink-0"
            />
            <label htmlFor="menu-busca" className="visually-hidden">
              Buscar em tudo
            </label>
            <input
              id="menu-busca"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar em tudo"
              tabIndex={open ? 0 : -1}
              className="placeholder:text-muted min-w-0 flex-1 bg-transparent text-[15px] outline-none"
              style={fade}
              aria-describedby={query ? "menu-busca-aviso" : undefined}
            />
            <kbd
              className="text-muted rounded-md px-1.5 py-0.5 font-sans text-[12px] whitespace-nowrap"
              style={{ ...fade, border: "1px solid var(--border)" }}
              aria-hidden="true"
            >
              Ctrl K
            </kbd>
          </div>
          {!open ? (
            <button
              type="button"
              onClick={openSearch}
              aria-label="Buscar"
              className="absolute inset-0 rounded-2xl"
            />
          ) : null}
          {open && query ? (
            <p id="menu-busca-aviso" role="status" className="text-muted px-3 pt-1.5 text-[13px]">
              A busca em tudo entra na Fase 2.
            </p>
          ) : null}
        </div>

        <div
          className="relative mt-1.5"
          onMouseLeave={() => setHover(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHover(null);
          }}
        >
          {/* A pílula: UM elemento só, que desliza com translateY até a linha em destaque. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 left-0 rounded-2xl"
            style={{
              height: hoverPos?.height ?? 44,
              transform: `translateY(${hoverPos?.top ?? 0}px)`,
              opacity: hoverPos ? 1 : 0,
              background: "var(--glass-strong)",
              border: "1px solid var(--glass-border-strong)",
              boxShadow: "0 4px 14px rgba(0,0,0,0.10)",
              transition: transition(
                `transform 320ms ${EASE}, height 320ms ${EASE}, opacity 180ms ease`,
              ),
            }}
          />
          {/* A barra do item ativo: 4×26px, encostada na borda esquerda do cartão. */}
          <div
            aria-hidden="true"
            className="bg-accent absolute top-0 -left-3 h-[26px] w-1 rounded-r"
            style={{
              transform: `translateY(${activePos ? activePos.top + (activePos.height - 26) / 2 : 0}px)`,
              opacity: activePos ? 1 : 0,
              transition: transition(`transform 320ms ${EASE}`),
            }}
          />

          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {rows.map((row) => {
              if (row.kind === "head") {
                return (
                  <li key={row.id} className="relative flex h-[26px] items-center pl-3">
                    <span
                      className="text-muted font-mono text-[11px] font-semibold tracking-[.04em] whitespace-nowrap uppercase"
                      style={fade}
                    >
                      {row.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 right-3 left-3 h-px"
                      style={{
                        background: "var(--glass-rule)",
                        opacity: open ? 0 : 1,
                        transition: transition(`opacity 260ms ${EASE}`),
                      }}
                    />
                  </li>
                );
              }

              if (row.kind === "sub") {
                return (
                  <li key={row.id} className="h-[38px]">
                    <Link
                      href={row.href}
                      onMouseEnter={(event) => enterRow(row.id, event.currentTarget)}
                      onFocus={(event) => enterRow(row.id, event.currentTarget)}
                      className="text-ink relative ml-[27px] flex h-full items-center gap-2.5 rounded-r-2xl pl-7 text-[15px] whitespace-nowrap no-underline"
                      style={{ borderLeft: "2px solid var(--glass-rule)" }}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: row.color }}
                      />
                      {row.label}
                    </Link>
                  </li>
                );
              }

              const active = row.id === activeId;
              return (
                <li key={row.id} className="relative flex h-11 items-center">
                  <Link
                    href={row.href}
                    aria-label={row.badge ? `${row.label}, ${row.badge} pendentes` : row.label}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={(event) => enterRow(row.id, event.currentTarget)}
                    onFocus={(event) => enterRow(row.id, event.currentTarget)}
                    className="text-ink relative flex h-full min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-2xl px-3 no-underline"
                  >
                    <span
                      className={cn(
                        "relative flex size-8 shrink-0 items-center justify-center rounded-[10px]",
                        active ? "bg-accent text-on-accent" : "text-ink bg-transparent",
                      )}
                    >
                      <NavIcon d={row.icon} />
                      {row.badge ? (
                        <span
                          data-decor
                          aria-hidden="true"
                          className="bg-danger absolute top-0.5 right-0.5 size-2 rounded-full"
                          style={{
                            border: "2px solid var(--bg)",
                            boxSizing: "content-box",
                            opacity: open ? 0 : 1,
                            transition: transition(`opacity 260ms ${EASE}`),
                          }}
                        />
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "flex-1 text-base whitespace-nowrap",
                        active && "font-semibold",
                      )}
                      style={fade}
                    >
                      {row.label}
                    </span>
                    {row.badge ? (
                      <span
                        data-decor
                        aria-hidden="true"
                        className={cn(
                          "bg-hi text-on-hi rounded-full px-[9px] py-0.5 text-[13px] font-semibold whitespace-nowrap",
                          row.expandable && "mr-9",
                        )}
                        style={fade}
                      >
                        {row.badge}
                      </span>
                    ) : null}
                  </Link>
                  {row.expandable ? (
                    <button
                      type="button"
                      onClick={() => setProjectsOpen((value) => !value)}
                      aria-expanded={projectsOpen}
                      aria-label={projectsOpen ? "Esconder projetos" : "Mostrar projetos"}
                      tabIndex={open ? 0 : -1}
                      className="text-ink absolute right-1.5 flex size-9 items-center justify-center rounded-full bg-transparent before:absolute before:-inset-1 before:content-['']"
                      style={{ ...fade, pointerEvents: open ? "auto" : "none" }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        aria-hidden="true"
                        style={{
                          transform: `rotate(${projectsOpen ? 180 : 0}deg)`,
                          transition: transition(`transform 420ms ${EASE}`),
                        }}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* 3. Usuário */}
      <div className={cn(glassCard, "shrink-0 overflow-hidden rounded-[24px] p-3")}>
        <div className="flex items-center gap-3 px-1">
          <div
            className="bg-surface text-ink relative flex size-12 shrink-0 items-center justify-center rounded-full font-semibold"
            style={{ boxShadow: "0 2px 8px rgba(0,0,0,.08)" }}
          >
            <span aria-hidden="true">GL</span>
            <span
              aria-hidden="true"
              className="bg-accent absolute right-0 bottom-0 size-3 rounded-full"
              style={{ border: "2px solid var(--bg)", boxSizing: "border-box" }}
            />
            <span className="visually-hidden">Gleydson. Em foco até 11h30.</span>
          </div>
          <div
            className="min-w-0 overflow-hidden whitespace-nowrap"
            style={fade}
            aria-hidden="true"
          >
            <div className="text-base font-semibold">Gleydson</div>
            <div className="text-muted text-[13px]">Em foco até 11h30</div>
          </div>
        </div>
      </div>

      {/* Balão com o nome do item (só com o menu recolhido). Fica fora do cartão para não ser cortado. */}
      <div
        aria-hidden="true"
        className="text-ink pointer-events-none absolute top-0 flex items-center gap-2 rounded-xl px-3 py-2 text-[15px] font-semibold whitespace-nowrap"
        style={{
          left: "calc(100% + 14px)",
          transform: `translateY(${hover?.tipTop ?? 0}px)`,
          opacity: tipVisible ? 1 : 0,
          background: "var(--glass-tip)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid var(--glass-border-strong)",
          boxShadow: "0 6px 18px rgba(0,0,0,0.16)",
          transition: transition(`transform 260ms ${EASE}, opacity 160ms ease`),
        }}
      >
        {hoverRow?.label ?? ""}
        {hoverRow?.kind === "item" && hoverRow.badge ? (
          <span data-decor className="bg-danger rounded-full px-[7px] py-px text-[12px] text-white">
            {hoverRow.badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}
