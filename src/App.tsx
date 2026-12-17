import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AuthView } from "./components/AuthView";
import { DreamsTab } from "./components/DreamsTab";
import { HabitTab } from "./components/HabitTab";
import { HomeTab } from "./components/HomeTab";
import { DecorLayer, Icon } from "./components/Icons";
import { InstallBanner } from "./components/InstallBanner";
import { DayInfoModal, ProfileModal, TimeModal } from "./components/Modals";
import { ThemeStudioModal } from "./components/ThemeStudioModal";
import { TrendsTab } from "./components/TrendsTab";
import { iso, logOf, minOf, uuid } from "./lib/metrics";
import { createCloudApi, emptyState, loadCloudState, LOCAL_STATE_KEY, sb } from "./lib/supabase";
import { applyTheme, normalizeTheme } from "./lib/theme";
import type { AppState, IconName, TabId, ThemeConfig } from "./types/app";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [state, setState] = useState<AppState>(() => emptyState());
  const [tab, setTab] = useState<TabId>("home");
  const [sel, setSel] = useState<Date>(() => new Date());
  const [pickId, setPickId] = useState("all");
  const [toastMsg, setToastMsg] = useState("");

  const [timeHabitId, setTimeHabitId] = useState<string | null>(null);
  const [dayInfo, setDayInfo] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const lastToday = useRef(iso(new Date()));
  const lastHour = useRef(new Date().getHours());
  const [, setClockTick] = useState(0);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(""), 1800);
  }, []);

  const db = useMemo(() => createCloudApi(user, toast), [user, toast]);

  const persistLocal = useCallback((next: AppState) => {
    if (!sb) localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(next));
  }, []);

  // Apply theme whenever it changes
  useEffect(() => {
    applyTheme(state.theme);
  }, [state.theme]);

  const enterCloud = useCallback(
    async (u: User) => {
      setUser(u);
      try {
        const loaded = await loadCloudState(u);
        setState(loaded);
      } catch (e) {
        toast(`Erro ao carregar: ${e instanceof Error ? e.message : "tente novamente"}`);
      }
      setAuthReady(true);
    },
    [toast]
  );

  // Boot: restore session or localStorage
  useEffect(() => {
    if (!sb) {
      try {
        const raw = localStorage.getItem(LOCAL_STATE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setState({ ...emptyState(), ...parsed, theme: normalizeTheme(parsed.theme) });
        }
      } catch {
        // ignore invalid local storage
      }
      setAuthReady(true);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        enterCloud(data.session.user);
      } else {
        setAuthReady(true);
      }
    });
  }, [enterCloud]);

  // Automatic day & greeting rollover even if PWA stays open in background
  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      const today = iso(now);
      const h = now.getHours();
      if (today !== lastToday.current) {
        setSel((prev) => (iso(prev) === lastToday.current ? now : prev));
        lastToday.current = today;
        lastHour.current = h;
        setClockTick((t) => t + 1);
      } else if (h !== lastHour.current) {
        lastHour.current = h;
        setClockTick((t) => t + 1);
      }
    };
    const onVis = () => {
      if (!document.hidden) syncClock();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", syncClock);
    const id = window.setInterval(syncClock, 60000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", syncClock);
      window.clearInterval(id);
    };
  }, []);

  const userName = (
    state.displayName ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "você"
  ).replace(/^./, (c) => c.toUpperCase());

  function updateState(updater: (prev: AppState) => AppState) {
    setState((prev) => {
      const next = updater(prev);
      persistLocal(next);
      return next;
    });
  }

  function toggleHabit(habitId: string) {
    const day = iso(sel);
    const current = new Set(logOf(state, day));
    const wasDone = current.has(habitId);
    if (wasDone) {
      current.delete(habitId);
      db.logOff(habitId, day);
    } else {
      current.add(habitId);
      db.logOn(habitId, day);
      toast("Boa! Mais um passo.");
    }
    updateState((prev) => {
      const nextMins = { ...prev.mins };
      if (wasDone && nextMins[day]) {
        const dayCopy = { ...nextMins[day] };
        delete dayCopy[habitId];
        nextMins[day] = dayCopy;
      }
      return { ...prev, logs: { ...prev.logs, [day]: [...current] }, mins: nextMins };
    });
  }

  function setHabitMinutes(habitId: string, minutes: number | null) {
    const day = iso(sel);
    const current = new Set(logOf(state, day));
    const wasDone = current.has(habitId);
    if (minutes === null && !wasDone) {
      updateState((prev) => {
        const dayCopy = { ...(prev.mins[day] || {}) };
        delete dayCopy[habitId];
        return { ...prev, mins: { ...prev.mins, [day]: dayCopy } };
      });
      return;
    }
    current.add(habitId);
    db.logOn(habitId, day, minutes);
    updateState((prev) => {
      const dayCopy = { ...(prev.mins[day] || {}) };
      if (minutes === null) delete dayCopy[habitId];
      else dayCopy[habitId] = minutes;
      return {
        ...prev,
        logs: { ...prev.logs, [day]: [...current] },
        mins: { ...prev.mins, [day]: dayCopy },
      };
    });
    toast("Tempo atualizado");
  }

  function addHabit(name: string, minutes: number, dreamId: string, icon: IconName) {
    const h = { id: uuid(), name, icon, minutes, dreamId };
    db.habit(h);
    updateState((prev) => ({ ...prev, habits: [...prev.habits, h] }));
    toast("Hábito criado");
  }

  function deleteHabit(id: string) {
    db.del("habits", id);
    updateState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  }

  function addDream(name: string, why: string, icon: IconName) {
    const d = { id: uuid(), name, icon, why };
    db.dream(d);
    updateState((prev) => ({ ...prev, dreams: [...prev.dreams, d] }));
  }

  function deleteDream(id: string) {
    db.del("dreams", id);
    updateState((prev) => ({
      ...prev,
      dreams: prev.dreams.filter((d) => d.id !== id),
      habits: prev.habits.map((h) => (h.dreamId === id ? { ...h, dreamId: "" } : h)),
    }));
  }

  function addGoal(name: string, target: number, dreamId: string, icon: IconName) {
    const g = { id: uuid(), name, icon, target, dreamId };
    db.goal(g);
    updateState((prev) => ({ ...prev, goals: [...prev.goals, g] }));
  }

  function deleteGoal(id: string) {
    db.del("goals", id);
    updateState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
      deposits: prev.deposits.filter((d) => d.goalId !== id),
    }));
  }

  function addDeposit(goalId: string, amount: number) {
    const dep = { id: uuid(), goalId, amount, date: iso(new Date()) };
    db.deposit(dep);
    updateState((prev) => ({ ...prev, deposits: [...prev.deposits, dep] }));
    toast("Mais perto do sonho");
  }

  function addNote(habitId: string, text: string) {
    const note = { id: uuid(), habitId, date: iso(new Date()), text };
    db.note(note);
    updateState((prev) => ({ ...prev, notes: [...prev.notes, note] }));
    toast("Nota salva");
  }

  function saveProfile(displayName: string, avatar: string, dailyMinutes: number) {
    updateState((prev) => {
      const next = { ...prev, displayName, avatar, dailyMinutes };
      db.profile(next);
      return next;
    });
    toast("Perfil atualizado");
  }

  function saveTheme(theme: ThemeConfig) {
    updateState((prev) => {
      const next = { ...prev, theme };
      db.profile(next);
      return next;
    });
    setStudioOpen(false);
    toast("Aparência salva!");
  }

  function exportBackup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    a.download = "rumo-aos-sonhos-backup.json";
    a.click();
  }

  async function importBackup(file: File) {
    try {
      const parsed = JSON.parse(await file.text());
      updateState(() => ({ ...emptyState(), ...parsed, theme: normalizeTheme(parsed.theme) }));
      toast("Importado");
    } catch {
      alert("Arquivo inválido.");
    }
  }

  async function logout() {
    if (sb) await sb.auth.signOut();
    setUser(null);
    setState(emptyState());
  }

  const timeHabit = timeHabitId ? state.habits.find((h) => h.id === timeHabitId) : null;
  const showAuth = sb !== null && !user;

  return (
    <>
      <DecorLayer
        style={state.theme.decor}
        bgImage={state.theme.bgImage}
        bgOpacity={state.theme.bgOpacity}
      />
      <InstallBanner onToast={toast} />

      {!authReady ? null : showAuth ? (
        <AuthView theme={state.theme} onLogin={enterCloud} />
      ) : (
        <div className="app">
          {!sb && (
            <div className="banner">
              Modo local: seus dados ficam só neste navegador. Configure o Supabase para guardar na nuvem.
            </div>
          )}

          <main>
            {tab === "home" && (
              <HomeTab
                state={state}
                sel={sel}
                userName={userName}
                canLogout={sb !== null}
                onSelectDate={setSel}
                onToggleHabit={toggleHabit}
                onDeleteHabit={deleteHabit}
                onOpenTime={setTimeHabitId}
                onAddHabit={addHabit}
                onMoodInput={(day, val) => updateState((p) => ({ ...p, mood: { ...p.mood, [day]: val } }))}
                onMoodCommit={(day, val) => db.mood(day, val)}
                onOpenProfile={() => setProfileOpen(true)}
                onOpenStudio={() => setStudioOpen(true)}
                onLogout={logout}
              />
            )}

            {tab === "habit" && (
              <HabitTab
                state={state}
                pickId={pickId}
                onChangePick={setPickId}
                onOpenDay={setDayInfo}
                onAddNote={addNote}
                onDeleteHabit={deleteHabit}
              />
            )}

            {tab === "trends" && (
              <TrendsTab
                state={state}
                isCloud={sb !== null}
                onExport={exportBackup}
                onImport={importBackup}
              />
            )}

            {tab === "dreams" && (
              <DreamsTab
                state={state}
                onAddDream={addDream}
                onDeleteDream={deleteDream}
                onAddGoal={addGoal}
                onDeleteGoal={deleteGoal}
                onAddDeposit={addDeposit}
              />
            )}
          </main>

          <nav className="bottom">
            {(
              [
                ["home", "home", "Hoje"],
                ["habit", "flame", "Hábito"],
                ["trends", "chart", "Evolução"],
                ["dreams", "globe", "Sonhos"],
              ] as [TabId, IconName, string][]
            ).map(([id, icon, label]) => (
              <button
                key={id}
                type="button"
                className={tab === id ? "active" : ""}
                onClick={() => {
                  setTab(id);
                  window.scrollTo(0, 0);
                }}
              >
                <Icon name={icon} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {timeHabit && (
        <TimeModal
          habit={timeHabit}
          day={iso(sel)}
          initialMinutes={minOf(state, iso(sel), timeHabit)}
          onSave={(mins) => setHabitMinutes(timeHabit.id, mins)}
          onReset={() => setHabitMinutes(timeHabit.id, null)}
          onClose={() => setTimeHabitId(null)}
        />
      )}

      {dayInfo && (
        <DayInfoModal
          state={state}
          day={dayInfo}
          pickId={pickId}
          onEditInHome={(dt) => {
            setSel(dt);
            setTab("home");
          }}
          onClose={() => setDayInfo(null)}
        />
      )}

      {profileOpen && (
        <ProfileModal
          initialName={userName}
          initialAvatar={state.avatar}
          initialGoal={state.dailyMinutes}
          onSave={saveProfile}
          onOpenStudio={() => setStudioOpen(true)}
          onToast={toast}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {studioOpen && (
        <ThemeStudioModal
          initialTheme={state.theme}
          onSave={saveTheme}
          onCancel={(orig) => {
            applyTheme(orig);
            setStudioOpen(false);
          }}
          onToast={toast}
        />
      )}

      <div id="toast" className={toastMsg ? "show" : ""}>
        {toastMsg}
      </div>
    </>
  );
}
