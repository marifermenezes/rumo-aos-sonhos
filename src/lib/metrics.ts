import type { AppState, Habit } from "../types/app";

export function uuid(): string {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function iso(d: Date): string {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function brl(n: number): string {
  return Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function fmtMin(m: number): string {
  const rounded = Math.round(m);
  return rounded >= 60
    ? `${Math.floor(rounded / 60)}h${rounded % 60 ? ` ${rounded % 60}m` : ""}`
    : `${rounded}m`;
}

export function logOf(state: AppState, day: string): string[] {
  return (state.logs[day] || []).filter((id) => state.habits.some((h) => h.id === id));
}

export function minOf(state: AppState, day: string, habit: Habit): number {
  return state.mins?.[day]?.[habit.id] ?? habit.minutes ?? 0;
}

export function minsOf(state: AppState, day: string): number {
  const done = logOf(state, day);
  return state.habits
    .filter((h) => done.includes(h.id))
    .reduce((acc, h) => acc + minOf(state, day, h), 0);
}

export function rateOf(state: AppState, day: string): number {
  return state.habits.length ? logOf(state, day).length / state.habits.length : 0;
}

export function didDay(state: AppState, day: string, id: string): boolean {
  return id === "all" ? logOf(state, day).length > 0 : logOf(state, day).includes(id);
}

export function goalSaved(state: AppState, goalId: string): number {
  return state.deposits
    .filter((d) => d.goalId === goalId)
    .reduce((acc, d) => acc + d.amount, 0);
}

export function firstDay(state: AppState): string | undefined {
  return Object.keys(state.logs)
    .filter((d) => logOf(state, d).length > 0)
    .sort()[0];
}

export function streakOf(state: AppState, id: string) {
  let cur = 0;
  let d = new Date();
  if (!didDay(state, iso(d), id)) d = addDays(d, -1);
  while (didDay(state, iso(d), id)) {
    cur++;
    d = addDays(d, -1);
  }
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  let total = 0;
  Object.keys(state.logs)
    .sort()
    .forEach((day) => {
      if (!didDay(state, day, id)) return;
      total += id === "all" ? logOf(state, day).length : 1;
      run = prev && iso(addDays(new Date(`${prev}T12:00`), 1)) === day ? run + 1 : 1;
      best = Math.max(best, run);
      prev = day;
    });
  let count30 = 0;
  for (let i = 0; i < 30; i++) {
    if (didDay(state, iso(addDays(new Date(), -i)), id)) count30++;
  }
  return { cur, best: Math.max(best, cur), total, rate: Math.round((count30 / 30) * 100) };
}

export function avgRateWindow(state: AppState, offsetDays: number): number | null {
  const fd = firstDay(state);
  if (!fd) return null;
  const ds = [...Array(30)]
    .map((_, i) => iso(addDays(new Date(), -(offsetDays + i))))
    .filter((d) => d >= fd);
  return ds.length ? (ds.reduce((a, d) => a + rateOf(state, d), 0) / ds.length) * 100 : null;
}

export function buildSeries(state: AppState, range: "w" | "m") {
  const fd = firstDay(state);
  const out: { label: string; pct: number; mins: number; has: boolean }[] = [];
  const today = new Date();
  const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  for (let i = 11; i >= 0; i--) {
    const days: string[] = [];
    let label = "";
    if (range === "w") {
      for (let j = 0; j < 7; j++) days.push(iso(addDays(today, -(i * 7 + j))));
      label = `${days[6].slice(8)}/${days[6].slice(5, 7)}`;
    } else {
      const m = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const totalDays = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let j = 1; j <= totalDays; j++) {
        const d = new Date(m.getFullYear(), m.getMonth(), j);
        if (d <= today) days.push(iso(d));
      }
      label = months[m.getMonth()];
    }
    const valid = fd ? days.filter((d) => d >= fd) : [];
    out.push({
      label,
      pct: valid.length ? Math.round((valid.reduce((a, d) => a + rateOf(state, d), 0) / valid.length) * 100) : 0,
      mins: days.reduce((a, d) => a + minsOf(state, d), 0),
      has: valid.length > 0,
    });
  }
  return out;
}
