import { useState, type ChangeEvent } from "react";
import { addDays, avgRateWindow, buildSeries, fmtMin, iso, logOf, minOf, minsOf } from "../lib/metrics";
import type { AppState } from "../types/app";
import { Icon } from "./Icons";

interface Props {
  state: AppState;
  isCloud: boolean;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function TrendsTab({ state, isCloud, onExport, onImport }: Props) {
  const [range, setRange] = useState<"w" | "m">("w");
  const days = [...Array(30)].map((_, i) => iso(addDays(new Date(), -i)));

  const cur = avgRateWindow(state, 0);
  const prev = avgRateWindow(state, 30);
  const c = Math.round(cur ?? 0);
  let tag = "Começando";
  let cmp = "Ainda não há 30 dias anteriores para comparar.";
  if (prev !== null && cur !== null) {
    const diff = Math.round(cur - prev);
    tag = diff >= 5 ? "Subindo" : diff <= -5 ? "Caindo" : "Estável";
    cmp =
      diff === 0
        ? "Igual aos 30 dias anteriores."
        : `${diff > 0 ? "+" : ""}${diff} pontos em relação aos 30 dias anteriores.`;
  } else if (cur !== null) {
    tag = c >= 70 ? "Ótimo início" : "Em construção";
  }

  const allDays = Object.keys(state.logs);
  const totalHours = fmtMin(allDays.reduce((a, d) => a + minsOf(state, d), 0));
  const activeDays = allDays.filter((d) => logOf(state, d).length > 0).length;
  const avgFocus = fmtMin(days.reduce((a, d) => a + minsOf(state, d), 0) / 30);
  const moodVals = days.map((d) => state.mood[d]).filter((v): v is number => v != null);
  const avgMood = moodVals.length
    ? (moodVals.reduce((a, b) => a + b, 0) / moodVals.length).toFixed(1)
    : "–";

  const pts = buildSeries(state, range);
  const W = 320;
  const H = 130;
  const px = 14;
  const n = pts.length;
  const X = (i: number) => px + (i * (W - 2 * px)) / (n - 1);
  const Y = (p: number) => 10 + (H - 30) * (1 - p / 100);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.pct).toFixed(1)}`).join(" ");
  const area = `${line} L${X(n - 1)},${H - 20} L${X(0)},${H - 20} Z`;

  const colors = ["var(--c4)", "var(--c3)", "var(--c2)", "var(--c1)"];
  const per = state.dreams.map((d) => ({ d, m: 0 }));
  days.forEach((day) => {
    const doneIds = logOf(state, day);
    state.habits
      .filter((h) => doneIds.includes(h.id))
      .forEach((h) => {
        const entry = per.find((p) => p.d.id === h.dreamId);
        if (entry) entry.m += minOf(state, day, h);
      });
  });
  const tot = per.reduce((a, p) => a + p.m, 0);
  let acc = 0;
  const donutBg = tot
    ? `conic-gradient(${per
        .map((p, i) => {
          const s = acc;
          acc += (p.m / tot) * 100;
          return `${colors[i % 4]} ${s}% ${acc}%`;
        })
        .join(",")})`
    : "var(--c0)";

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (isCloud) {
      alert("A importação está disponível só no modo local. Na nuvem seus dados já ficam salvos.");
      e.target.value = "";
      return;
    }
    onImport(f);
    e.target.value = "";
  }

  return (
    <section className="view active">
      <h2 className="title">Minha evolução</h2>

      <div className="card hero">
        <div className="ring2"><span>{c}%</span></div>
        <div>
          <span className="tag">{tag}</span>
          <h3>Ritmo dos últimos 30 dias</h3>
          <small>Você concluiu {c}% dos hábitos planejados. {cmp}</small>
          <div className="bar light"><div style={{ width: `${c}%` }} /></div>
        </div>
      </div>

      <div className="card">
        <div className="sechead" style={{ marginTop: 0 }}>
          <h3>Constância ao longo do tempo</h3>
          <div className="seg">
            <button type="button" className={range === "w" ? "on" : ""} onClick={() => setRange("w")}>Semanas</button>
            <button type="button" className={range === "m" ? "on" : ""} onClick={() => setRange("m")}>Meses</button>
          </div>
        </div>
        <div id="evoChart">
          <svg viewBox={`0 0 ${W} ${H}`}>
            <defs>
              <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--p)" stopOpacity=".35" />
                <stop offset="1" stopColor="var(--p)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 50, 100].map((v) => (
              <line key={v} x1={px} x2={W - px} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeDasharray="3 4" />
            ))}
            <path d={area} fill="url(#evoGrad)" />
            <path d={line} fill="none" stroke="var(--p)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => (
              <circle
                key={i}
                cx={X(i)}
                cy={Y(p.pct)}
                r={i === n - 1 ? 4.5 : 2.8}
                fill={i === n - 1 ? "var(--dark)" : "var(--p)"}
              />
            ))}
            {pts.map((p, i) =>
              i % 2 === (n - 1) % 2 ? (
                <text key={i} x={X(i)} y={H - 4} fontSize="8.5" fill="var(--muted)" textAnchor="middle">
                  {p.label}
                </text>
              ) : null
            )}
          </svg>
          <div className="evoinfo">
            <span>Atual: <b>{pts[n - 1].pct}%</b></span>
            <span>Melhor: <b>{Math.max(...pts.map((p) => p.pct))}%</b></span>
            <span>Tempo no período: <b>{fmtMin(pts[n - 1].mins)}</b></span>
          </div>
        </div>
      </div>

      <div className="row2">
        <div className="card tint-blue">
          <small className="cap"><Icon name="clock" /> HORAS TOTAIS</small>
          <div className="mid">{totalHours}</div>
          <small className="muted">desde o início</small>
        </div>
        <div className="card tint-pink">
          <small className="cap"><Icon name="trophy" /> DIAS ATIVOS</small>
          <div className="mid">{activeDays}</div>
          <small className="muted">com algum hábito</small>
        </div>
      </div>

      <div className="row2">
        <div className="card">
          <small className="cap"><Icon name="clock" /> FOCO / DIA</small>
          <div className="mid">{avgFocus}</div>
          <small className="muted">média 30 dias</small>
        </div>
        <div className="card">
          <small className="cap"><Icon name="smile" /> HUMOR MÉDIO</small>
          <div className="mid">{avgMood}</div>
          <small className="muted">média 30 dias</small>
        </div>
      </div>

      <div className="card">
        <h3>Tempo por sonho · 30 dias</h3>
        <div className="row" style={{ marginTop: 10 }}>
          <div className="donut" style={{ background: donutBg }}>
            <span>{fmtMin(tot)}</span>
          </div>
          <div style={{ flex: 1, minWidth: 140 }}>
            {per.length === 0 ? (
              <small className="muted">Cadastre um sonho e vincule seus hábitos para ver a divisão do tempo.</small>
            ) : (
              per.map((p, i) => (
                <div key={p.d.id} className="lg">
                  <i style={{ background: colors[i % 4] }} />
                  <span>{p.d.name}<br /><small>{fmtMin(p.m)}</small></span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="card backup-card">
        <span className="backup-lbl">Backup</span>
        <div className="backup-btns">
          <button type="button" className="soft sm" onClick={onExport}>
            <Icon name="download" /> Exportar
          </button>
          <label className="soft sm btn">
            <Icon name="upload" /> Importar
            <input type="file" accept=".json" hidden onChange={handleFile} />
          </label>
        </div>
      </div>
    </section>
  );
}
