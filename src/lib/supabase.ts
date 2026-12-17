import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { AppState, Deposit, Dream, Goal, Habit, Note, ThemeConfig } from "../types/app";
import { DEFAULT_THEME, loadCachedTheme, normalizeTheme } from "./theme";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://lsjhkfidvwypkhqitkrf.supabase.co";
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_bF8UqLAdOWnBZ2CyDSjw1g_V1m1iW6u";

export const LOCAL_STATE_KEY = "rumo-aos-sonhos-v2";

export const sb: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

export function emptyState(): AppState {
  return {
    dreams: [],
    habits: [],
    logs: {},
    mood: {},
    notes: [],
    goals: [],
    deposits: [],
    dailyMinutes: 60,
    mins: {},
    displayName: "",
    avatar: "",
    theme: loadCachedTheme(),
  };
}

async function fetchAll(table: string): Promise<Record<string, unknown>[]> {
  if (!sb) return [];
  let out: Record<string, unknown>[] = [];
  let from = 0;
  for (;;) {
    const { data, error } = await sb.from(table).select("*").range(from, from + 999);
    if (error) throw error;
    const rows = (data || []) as Record<string, unknown>[];
    out = out.concat(rows);
    if (rows.length < 1000) break;
    from += 1000;
  }
  return out;
}

export async function loadCloudState(user: User): Promise<AppState> {
  if (!sb) return emptyState();
  const [dr, hb, lg, md, nt, gl, dp, pf] = await Promise.all(
    ["dreams", "habits", "habit_logs", "moods", "notes", "goals", "deposits", "profiles"].map(fetchAll)
  );

  if (!pf.length && !dr.length && !hb.length && !gl.length) {
    const fresh = emptyState();
    await sb.from("profiles").upsert({ user_id: user.id, daily_minutes: 60 });
    return fresh;
  }

  const profile = pf[0] || {};
  const logs: Record<string, string[]> = {};
  const mins: Record<string, Record<string, number>> = {};
  const mood: Record<string, number> = {};

  lg.forEach((r) => {
    const day = String(r.day);
    const habitId = String(r.habit_id);
    (logs[day] ||= []).push(habitId);
    if (r.minutes != null) (mins[day] ||= {})[habitId] = Number(r.minutes);
  });

  md.forEach((r) => {
    mood[String(r.day)] = Number(r.value);
  });

  const cloudTheme = profile.theme ? normalizeTheme(profile.theme as Partial<ThemeConfig>) : loadCachedTheme();

  return {
    dreams: dr.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      icon: String(r.icon || "target"),
      why: String(r.why || ""),
    })),
    habits: hb.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      icon: String(r.icon || "book"),
      minutes: Number(r.minutes ?? 15),
      dreamId: r.dream_id ? String(r.dream_id) : "",
    })),
    logs,
    mood,
    notes: nt.map((r) => ({
      id: String(r.id),
      habitId: r.habit_id ? String(r.habit_id) : "all",
      date: String(r.day),
      text: String(r.text),
    })),
    goals: gl.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      icon: String(r.icon || "wallet"),
      target: Number(r.target),
      dreamId: r.dream_id ? String(r.dream_id) : "",
    })),
    deposits: dp.map((r) => ({
      id: String(r.id),
      goalId: String(r.goal_id),
      amount: Number(r.amount),
      date: String(r.day),
    })),
    dailyMinutes: Number(profile.daily_minutes ?? 60),
    mins,
    displayName: String(profile.display_name || ""),
    avatar: String(profile.avatar || ""),
    theme: cloudTheme || DEFAULT_THEME,
  };
}

export function createCloudApi(user: User | null, onError: (msg: string) => void) {
  const run = async (promise: PromiseLike<{ error: { message: string } | null }>) => {
    if (!sb || !user) return;
    const { error } = await promise;
    if (error) {
      console.error(error);
      onError(`Erro ao salvar: ${error.message}`);
    }
  };
  const nul = (v?: string) => (v ? v : null);

  return {
    dream: (d: Dream) =>
      sb && user && run(sb.from("dreams").upsert({ id: d.id, user_id: user.id, name: d.name, icon: d.icon, why: d.why })),
    habit: (h: Habit) =>
      sb &&
      user &&
      run(sb.from("habits").upsert({ id: h.id, user_id: user.id, name: h.name, icon: h.icon, minutes: h.minutes, dream_id: nul(h.dreamId) })),
    goal: (g: Goal) =>
      sb &&
      user &&
      run(sb.from("goals").upsert({ id: g.id, user_id: user.id, name: g.name, icon: g.icon, target: g.target, dream_id: nul(g.dreamId) })),
    deposit: (d: Deposit) =>
      sb && user && run(sb.from("deposits").insert({ id: d.id, user_id: user.id, goal_id: d.goalId, amount: d.amount, day: d.date })),
    note: (n: Note) =>
      sb &&
      user &&
      run(sb.from("notes").insert({ id: n.id, user_id: user.id, habit_id: nul(n.habitId === "all" ? "" : n.habitId), day: n.date, text: n.text })),
    mood: (day: string, value: number) =>
      sb && user && run(sb.from("moods").upsert({ user_id: user.id, day, value })),
    logOn: (habitId: string, day: string, minutes?: number | null) =>
      sb &&
      user &&
      run(
        sb.from("habit_logs").upsert(
          minutes === undefined
            ? { user_id: user.id, habit_id: habitId, day }
            : { user_id: user.id, habit_id: habitId, day, minutes },
          { onConflict: "habit_id,day" }
        )
      ),
    logOff: (habitId: string, day: string) =>
      sb && user && run(sb.from("habit_logs").delete().eq("habit_id", habitId).eq("day", day)),
    del: (table: string, id: string) =>
      sb && user && run(sb.from(table).delete().eq("id", id)),
    profile: async (state: AppState) => {
      if (!sb || !user) return;
      const base = {
        user_id: user.id,
        daily_minutes: state.dailyMinutes,
        display_name: state.displayName || null,
        avatar: state.avatar || null,
      };
      const { error } = await sb.from("profiles").upsert({ ...base, theme: state.theme });
      if (error) {
        // Fallback if migration-003 (profiles.theme) hasn't been executed yet
        if (/theme/i.test(error.message)) {
          await run(sb.from("profiles").upsert(base));
        } else {
          console.error(error);
          onError(`Erro ao salvar: ${error.message}`);
        }
      }
    },
  };
}
