import { today } from "./utils";

export type CalendarView = "mes" | "semana" | "agenda" | "ano";

export function parseCalendarView(value: string | undefined): CalendarView {
  return value === "semana" || value === "agenda" || value === "ano"
    ? value
    : "mes";
}

export function toDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function parseDateParam(value: string | undefined): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return today();
  }
  const [yearValue, monthValue, dayValue] = value.split("-");
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(year, month - 1, day);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return today();
  }
  return value;
}

export function dateFromString(value: string): Date {
  const [yearValue, monthValue, dayValue] = value.split("-");
  return new Date(
    Number(yearValue ?? "1970"),
    Number(monthValue ?? "1") - 1,
    Number(dayValue ?? "1"),
  );
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7;
  return addDays(date, -offset);
}

export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function firstWeekdayOffset(date: Date): number {
  return (new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 6) % 7;
}

export function getCalendarRange(
  view: CalendarView,
  anchorDate: Date,
): { from: string; to: string } {
  if (view === "semana") {
    const start = startOfWeek(anchorDate);
    return {
      from: toDateString(start),
      to: toDateString(addDays(start, 6)),
    };
  }
  if (view === "ano") {
    return {
      from: toDateString(new Date(anchorDate.getFullYear(), 0, 1)),
      to: toDateString(new Date(anchorDate.getFullYear(), 11, 31)),
    };
  }
  return {
    from: toDateString(startOfMonth(anchorDate)),
    to: toDateString(endOfMonth(anchorDate)),
  };
}

export function calendarHref(view: CalendarView, date?: string): string {
  const params = new URLSearchParams();
  params.set("view", view);
  if (date) {
    params.set("date", date);
  }
  return `/calendario?${params.toString()}`;
}

export function navigationDates(
  view: CalendarView,
  anchorDate: Date,
): { previous: string; next: string } {
  if (view === "semana") {
    const start = startOfWeek(anchorDate);
    return {
      previous: toDateString(addDays(start, -7)),
      next: toDateString(addDays(start, 7)),
    };
  }
  if (view === "ano") {
    return {
      previous: toDateString(new Date(anchorDate.getFullYear() - 1, 0, 1)),
      next: toDateString(new Date(anchorDate.getFullYear() + 1, 0, 1)),
    };
  }
  const month = startOfMonth(anchorDate);
  return {
    previous: toDateString(
      new Date(month.getFullYear(), month.getMonth() - 1, 1),
    ),
    next: toDateString(new Date(month.getFullYear(), month.getMonth() + 1, 1)),
  };
}
