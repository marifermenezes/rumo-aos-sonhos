import { useState, type FormEvent } from "react";
import { addDays, iso, logOf, rateOf, streakOf } from "../lib/metrics";
import type { AppState } from "../types/app";
import { FireSvg } from "./Icons";

interface Props {
  state: AppState;
  pickId: string;
  onChangePick: (id: string) => void;
  onOpenDay: (day: string) => void;
  onAddNote: (habitId: string, text: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitTab({ state, pickId, onChangePick, onOpenDay, onAddNote, onDeleteHabit }: Props) {
  const [noteText, setNoteText] = useState("");
  const activePick = pickId !== "all" && !state.habits.some((h) => h.id === pickId) ? "all" : pickId;
  const s = streakOf(state, activePick);

  const moodDays = Object.keys(state.mood).filter(
    (k) => state.mood[k] != null && (activePick === "all" || logOf(state, k).includes(activePick))
  );
  const avgMood = moodDays.length
    ? (moodDays.reduce((a, k) => a + state.mood[k], 0) / moodDays.length).toFixed(1)
    : "–";

  const today = new Date();
  const first = addDays(today, -(11 * 7 + today.getDay()));
  const cells = [...Array(84)].map((_, i) => {
    const d = addDays(first, i);
    if (d > today) return { key: `pad-${i}`, future: true as const };
    const k = iso(d);
    const r = activePick === "all" ? rateOf(state, k) : logOf(state, k).includes(activePick) ? 1 : 0;
    const lvl = r === 0 ? 0 : r < 0.34 ? 1 : r < 0.67 ? 2 : r < 1 ? 3 : 4;
    const hm = state.mood[k] != null ? ` · Humor ${state.mood[k]}/10` : "";
    return {
      key: k,
      future: false as const,
      lvl,
      title: `${k.split("-").reverse().join("/")}${hm}`,
    };
  });

  const notes = state.notes
    .filter((n) => activePick === "all" || n.habitId === activePick)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  function submitNote(e: FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(activePick, noteText.trim());
    setNoteText("");
  }

  return (
    <section className="view active">
      <h2 className="title">Meu hábito</h2>
      <select className="pick" value={activePick} onChange={(e) => onChangePick(e.target.value)}>
        <option value="all">Todos os hábitos</option>
        {state.habits.map((h) => (
          <option key={h.id} value={h.id}>{h.name}</option>
        ))}
      </select>

      <div className="card center">
        <FireSvg />
        <div className="huge">{s.cur}</div>
        <small className="cap">DIAS SEGUIDOS</small>
        <div className="four">
          <div><b>{s.best}</b><small>MELHOR</small></div>
          <div><b>{s.total}</b><small>TOTAL</small></div>
          <div><b>{s.rate}%</b><small>TAXA 30D</small></div>
          <div><b>{avgMood}</b><small>HUMOR</small></div>
        </div>
      </div>

      <div className="card">
        <small className="cap">ÚLTIMAS 12 SEMANAS</small>
        <div className="heatmap">
          {cells.map((cell) =>
            cell.future ? (
              <i key={cell.key} style={{ visibility: "hidden" }} />
            ) : (
              <i
                key={cell.key}
                className={`c${cell.lvl}`}
                data-day={cell.key}
                title={cell.title}
                role="button"
                tabIndex={0}
                onClick={() => onOpenDay(cell.key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenDay(cell.key);
                  }
                }}
              />
            )
          )}
        </div>
        <div className="legend">
          <small className="muted">menos</small>
          <i className="c0" /><i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" />
          <small className="muted">mais</small>
        </div>
      </div>

      <small className="cap pad">NOTAS</small>
      <div>
        {notes.length === 0 ? (
          <p className="muted"><small>Sem notas ainda.</small></p>
        ) : (
          notes.map((n) => {
            const h = state.habits.find((x) => x.id === n.habitId);
            return (
              <div key={n.id} className="note">
                <small>
                  {n.date.split("-").reverse().join("/")}
                  {h ? ` · ${h.name}` : ""}
                </small>
                {n.text}
              </div>
            );
          })
        )}
      </div>

      {activePick !== "all" && (
        <>
          <form className="form" onSubmit={submitNote}>
            <input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Como foi hoje?"
              required
            />
            <button className="primary" type="submit">Salvar</button>
          </form>
          <button
            type="button"
            className="ghost"
            onClick={() => {
              if (confirm("Remover este hábito e o histórico dele?")) {
                onDeleteHabit(activePick);
                onChangePick("all");
              }
            }}
          >
            Remover hábito
          </button>
        </>
      )}
    </section>
  );
}
