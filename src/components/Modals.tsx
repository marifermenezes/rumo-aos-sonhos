import { useState, type ChangeEvent } from "react";
import { resizeSquareImage } from "../lib/image";
import { fmtMin, logOf, minOf, minsOf } from "../lib/metrics";
import type { AppState, Habit } from "../types/app";
import { Icon } from "./Icons";

export function TimeModal({
  habit,
  day,
  initialMinutes,
  onSave,
  onReset,
  onClose,
}: {
  habit: Habit;
  day: string;
  initialMinutes: number;
  onSave: (mins: number) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [val, setVal] = useState(initialMinutes);
  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheetbox">
        <h3>{habit.name}</h3>
        <small className="muted">
          Quanto tempo você fez em {day.split("-").reverse().join("/")}? Padrão: {habit.minutes} min
        </small>
        <div className="stepper">
          <button type="button" onClick={() => setVal((v) => Math.max(0, v - 5))}>−5</button>
          <input
            type="number"
            min={0}
            max={600}
            value={val}
            onChange={(e) => setVal(Math.max(0, Math.min(600, Number(e.target.value) || 0)))}
          />
          <button type="button" onClick={() => setVal((v) => Math.min(600, v + 5))}>+5</button>
        </div>
        <div className="chips">
          {[10, 15, 20, 30, 45, 60].map((m) => (
            <button key={m} type="button" className="soft" onClick={() => setVal(m)}>
              {m}m
            </button>
          ))}
        </div>
        <button type="button" className="primary full" onClick={() => { onSave(val); onClose(); }}>
          Salvar e concluir
        </button>
        <button type="button" className="ghost" onClick={() => { onReset(); onClose(); }}>
          Voltar ao padrão ({habit.minutes} min)
        </button>
      </div>
    </div>
  );
}

export function DayInfoModal({
  state,
  day,
  pickId,
  onEditInHome,
  onClose,
}: {
  state: AppState;
  day: string;
  pickId: string;
  onEditInHome: (dt: Date) => void;
  onClose: () => void;
}) {
  const dt = new Date(`${day}T12:00`);
  const label = dt.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const doneIds = logOf(state, day);
  const mood = state.mood[day];
  const mins = minsOf(state, day);
  const hs = pickId === "all" ? state.habits : state.habits.filter((h) => h.id === pickId);
  const dayNotes = state.notes.filter((n) => n.date === day && (pickId === "all" || n.habitId === pickId));

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheetbox">
        <h3 style={{ textTransform: "capitalize" }}>{label}</h3>
        <div className="day-summary">
          <div className="day-stat"><b>{doneIds.length}/{state.habits.length}</b><small>Hábitos</small></div>
          <div className="day-stat"><b>{fmtMin(mins)}</b><small>Foco</small></div>
          <div className="day-stat"><b>{mood != null ? `${mood}/10` : "–"}</b><small>Humor</small></div>
        </div>
        <div className="day-list">
          {hs.length === 0 ? (
            <small className="muted">Nenhum hábito cadastrado.</small>
          ) : (
            hs.map((h) => {
              const ok = doneIds.includes(h.id);
              return (
                <div key={h.id} className={`day-item${ok ? " ok" : ""}`}>
                  <Icon name={ok ? "check" : h.icon} />
                  <span>{h.name}</span>
                  <small>{ok ? `${minOf(state, day, h)}m` : "não feito"}</small>
                </div>
              );
            })
          )}
        </div>
        {dayNotes.length > 0 && (
          <div className="day-list">
            {dayNotes.map((n) => (
              <div key={n.id} className="note" style={{ margin: 0 }}>
                <small>Nota</small>
                {n.text}
              </div>
            ))}
          </div>
        )}
        <button type="button" className="primary full" onClick={() => { onEditInHome(dt); onClose(); }}>
          Editar este dia em Hoje
        </button>
        <button type="button" className="ghost" onClick={onClose}>Fechar</button>
      </div>
    </div>
  );
}

export function ProfileModal({
  initialName,
  initialAvatar,
  initialGoal,
  onSave,
  onOpenStudio,
  onToast,
  onClose,
}: {
  initialName: string;
  initialAvatar: string;
  initialGoal: number;
  onSave: (name: string, avatar: string, dailyMinutes: number) => void;
  onOpenStudio: () => void;
  onToast: (msg: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [photo, setPhoto] = useState(initialAvatar);
  const [goal, setGoal] = useState(initialGoal);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setPhoto(await resizeSquareImage(f));
    } catch {
      onToast("Não consegui ler essa imagem");
    }
  }

  async function shareInstallLink() {
    const url = `${location.origin}${location.pathname.replace(/index\.html$/, "")}?instalar=1`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Rumo aos Sonhos", text: "Baixe o app Rumo aos Sonhos:", url });
        return;
      } catch {
        // user cancelled share
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      onToast("Link copiado!");
    } catch {
      prompt("Copie o link:", url);
    }
  }

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheetbox">
        <h3>Meu perfil</h3>
        <div className="pavatar avatar">
          {photo && photo.startsWith("data:image/") ? (
            <img src={photo} alt="" />
          ) : (
            (name || "?").charAt(0).toUpperCase()
          )}
        </div>
        <div className="row" style={{ justifyContent: "center" }}>
          <label className="soft btn">
            <Icon name="upload" /> Trocar foto
            <input type="file" accept="image/*" hidden onChange={handleFile} />
          </label>
          <button type="button" className="soft" onClick={() => setPhoto("")}>Remover foto</button>
        </div>
        <label className="lbl">
          Nome
          <input maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="lbl">
          Meta diária de estudo (minutos)
          <input
            type="number"
            min={5}
            step={5}
            value={goal}
            onChange={(e) => setGoal(Math.max(5, Number(e.target.value) || 60))}
          />
        </label>
        <button
          type="button"
          className="primary full"
          onClick={() => {
            onSave(name.trim(), photo, Math.max(5, goal || 60));
            onClose();
          }}
        >
          Salvar
        </button>
        <button
          type="button"
          className="soft sm full"
          style={{ justifyContent: "center", padding: 10 }}
          onClick={() => {
            onClose();
            onOpenStudio();
          }}
        >
          <Icon name="palette" /> Estúdio de aparência (cores, fontes e fundo)
        </button>
        <button
          type="button"
          className="soft sm full"
          style={{ justifyContent: "center", padding: 10 }}
          onClick={shareInstallLink}
        >
          <Icon name="share" /> Compartilhar link de download do app
        </button>
      </div>
    </div>
  );
}
