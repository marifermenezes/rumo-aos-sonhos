import { useState, type FormEvent } from "react";
import { addDays, fmtMin, iso, logOf, minOf, minsOf, rateOf, streakOf } from "../lib/metrics";
import type { AppState, IconName } from "../types/app";
import { Icon, IconPicker, IconTile } from "./Icons";

interface Props {
  state: AppState;
  sel: Date;
  userName: string;
  canLogout: boolean;
  onSelectDate: (d: Date) => void;
  onToggleHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenTime: (habitId: string) => void;
  onAddHabit: (name: string, minutes: number, dreamId: string, icon: IconName) => void;
  onMoodInput: (day: string, val: number) => void;
  onMoodCommit: (day: string, val: number) => void;
  onOpenProfile: () => void;
  onOpenStudio: () => void;
  onLogout: () => void;
}

export function HomeTab({
  state,
  sel,
  userName,
  canLogout,
  onSelectDate,
  onToggleHabit,
  onDeleteHabit,
  onOpenTime,
  onAddHabit,
  onMoodInput,
  onMoodCommit,
  onOpenProfile,
  onOpenStudio,
  onLogout,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMins, setNewMins] = useState(15);
  const [newDreamId, setNewDreamId] = useState("");
  const [newIcon, setNewIcon] = useState<IconName>("book");

  const now = new Date();
  const day = iso(sel);
  const today = iso(now);
  const hour = now.getHours();
  const greeting = `${hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite"}, ${userName}`;
  const dateLabel = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  const mon = addDays(now, -((now.getDay() + 6) % 7));
  const weekDays = ["S", "T", "Q", "Q", "S", "S", "D"].map((label, i) => {
    const k = iso(addDays(mon, i));
    return { label, k, count: logOf(state, k).length };
  });

  const doneIds = logOf(state, day);
  const done = doneIds.length;
  const total = state.habits.length;
  const ringOffset = 263.9 * (1 - (total ? done / total : 0));

  const last7 = [...Array(7)].map((_, i) => addDays(now, i - 6));
  const weekPct = Math.round((last7.reduce((a, d) => a + rateOf(state, iso(d)), 0) / 7) * 100);
  const focusMins = minsOf(state, day);
  const moodValue = state.mood[day];
  const streak = streakOf(state, "all").cur;

  function submitHabit(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddHabit(newName.trim(), Math.max(1, newMins || 10), newDreamId, newIcon);
    setNewName("");
    setNewMins(15);
    setNewDreamId("");
  }

  return (
    <section className="view active">
      <header className="greet">
        <button className="avatar" type="button" onClick={onOpenProfile} title="Editar perfil">
          {state.avatar && state.avatar.startsWith("data:image/") ? (
            <img src={state.avatar} alt="" />
          ) : (
            userName.charAt(0).toUpperCase()
          )}
        </button>
        <div className="gtxt">
          <small>{dateLabel}</small>
          <div>{greeting}</div>
        </div>
        <button className="iconbtn" type="button" onClick={onOpenStudio} title="Personalizar aparência">
          <Icon name="palette" />
        </button>
        {canLogout && (
          <button className="iconbtn" type="button" onClick={onLogout} title="Sair">
            <Icon name="logout" />
          </button>
        )}
      </header>

      <h1>
        Sua semana,<br />
        <span>em pequenas vitórias.</span>
      </h1>

      <div className="weekchips">
        {weekDays.map((w) => (
          <button
            key={w.k}
            type="button"
            className={`chip${w.k === day ? " sel" : ""}`}
            onClick={() => onSelectDate(new Date(`${w.k}T12:00`))}
          >
            {w.label}
            <b>{w.count}</b>
          </button>
        ))}
      </div>

      <div className="card ringcard">
        <div className="ringbox">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" className="rtrack" />
            <circle
              cx="50"
              cy="50"
              r="42"
              className="rfill"
              transform="rotate(-90 50 50)"
              style={{ strokeDashoffset: ringOffset }}
            />
          </svg>
          <div className="ringtxt">
            <b>{done}/{total}</b>
            <small>CONCLUÍDOS</small>
          </div>
        </div>
        <ul className="rstats">
          <li><Icon name="flame" /><span>Sequência</span><b>{streak} dias</b></li>
          <li><Icon name="chart" /><span>Esta semana</span><b>{weekPct}%</b></li>
          <li><Icon name="clock" /><span>Foco no dia</span><b>{fmtMin(focusMins)}</b></li>
        </ul>
      </div>

      <div className="sechead">
        <h3>{day === today ? "Hoje" : sel.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</h3>
        {(state.habits.length > 0 || editing) && (
          <button type="button" className="link" onClick={() => setEditing((v) => !v)}>
            {editing ? "Concluir" : "Editar"}
          </button>
        )}
      </div>

      <div>
        {state.habits.length === 0 ? (
          <div className="card empty">
            <b>Sua rotina começa aqui</b>
            <small className="muted">
              Abra <b>+ Novo hábito</b> abaixo para criar o primeiro.<br />
              Ex.: <i>Ler 15 min · Treinar · Meditar · Estudar</i>
            </small>
          </div>
        ) : (
          state.habits.map((hb, i) => {
            const dr = state.dreams.find((d) => d.id === hb.dreamId);
            const ok = doneIds.includes(hb.id);
            const mins = minOf(state, day, hb);
            return (
              <div
                key={hb.id}
                className={`card habit${ok ? " done" : ""}`}
                onClick={() => !editing && onToggleHabit(hb.id)}
              >
                <IconTile name={hb.icon} index={i} />
                <div className="info">
                  <div className="name">{hb.name}</div>
                  <div className="sub">{dr ? dr.name : "Sem sonho vinculado"}</div>
                </div>
                {editing ? (
                  <button
                    type="button"
                    className="del"
                    title="Remover"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Remover este hábito e o histórico dele?")) onDeleteHabit(hb.id);
                    }}
                  >
                    <Icon name="trash" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`timechip${mins !== hb.minutes ? " mod" : ""}`}
                      title="Ajustar tempo"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTime(hb.id);
                      }}
                    >
                      <Icon name="clock" />
                      {mins}m
                    </button>
                    <div className="check">
                      <Icon name="check" />
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      <details className="card add">
        <summary><Icon name="plus" /> Novo hábito</summary>
        <form className="form" onSubmit={submitHabit}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ex.: Ler 15 páginas, Meditar, Treinar..."
            required
          />
          <input
            type="number"
            min={1}
            value={newMins}
            onChange={(e) => setNewMins(Number(e.target.value))}
            style={{ maxWidth: 90 }}
            title="Minutos"
          />
          <select value={newDreamId} onChange={(e) => setNewDreamId(e.target.value)}>
            <option value="">Sem sonho vinculado</option>
            {state.dreams.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <IconPicker value={newIcon} onChange={setNewIcon} />
          <button className="primary" type="submit">Adicionar</button>
        </form>
      </details>

      <div className="card">
        <small className="cap">CONSTÂNCIA · ÚLTIMOS 7 DIAS</small>
        <div className="pills">
          {last7.map((d) => {
            const k = iso(d);
            return (
              <div key={k} className={k === today ? "today" : ""}>
                <i style={{ height: `${Math.max(14, rateOf(state, k) * 84)}px` }} />
                {"DSTQQSS"[d.getDay()]}
              </div>
            );
          })}
        </div>
      </div>

      <div className="row2">
        <div className="card tint-blue">
          <small className="cap"><Icon name="clock" /> FOCO</small>
          <div className="mid">{fmtMin(focusMins)}</div>
          <div className="bar">
            <div style={{ width: `${Math.min(100, (focusMins / state.dailyMinutes) * 100)}%` }} />
          </div>
          <small className="muted">meta: {state.dailyMinutes} min</small>
        </div>
        <div className="card tint-pink">
          <small className="cap"><Icon name="smile" /> HUMOR</small>
          <div className="mid">
            <span>{moodValue ?? "–"}</span>
            <small> / 10</small>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={moodValue ?? 5}
            onChange={(e) => onMoodInput(day, Number(e.target.value))}
            onMouseUp={(e) => onMoodCommit(day, Number(e.currentTarget.value))}
            onTouchEnd={(e) => onMoodCommit(day, Number(e.currentTarget.value))}
            onKeyUp={(e) => onMoodCommit(day, Number(e.currentTarget.value))}
          />
        </div>
      </div>
    </section>
  );
}
