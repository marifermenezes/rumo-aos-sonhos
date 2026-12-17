import { useState, type FormEvent } from "react";
import { addDays, brl, goalSaved, iso, logOf } from "../lib/metrics";
import type { AppState, Goal, IconName } from "../types/app";
import { Icon, IconPicker, IconTile } from "./Icons";
import { SimulatorModal } from "./SimulatorModal";

interface Props {
  state: AppState;
  onAddDream: (name: string, why: string, icon: IconName) => void;
  onDeleteDream: (id: string) => void;
  onAddGoal: (name: string, target: number, dreamId: string, icon: IconName) => void;
  onDeleteGoal: (id: string) => void;
  onAddDeposit: (goalId: string, amount: number) => void;
}

export function DreamsTab({
  state,
  onAddDream,
  onDeleteDream,
  onAddGoal,
  onDeleteGoal,
  onAddDeposit,
}: Props) {
  const [dreamName, setDreamName] = useState("");
  const [dreamWhy, setDreamWhy] = useState("");
  const [dreamIcon, setDreamIcon] = useState<IconName>("target");

  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDreamId, setGoalDreamId] = useState("");
  const [goalIcon, setGoalIcon] = useState<IconName>("wallet");

  const [depValues, setDepValues] = useState<Record<string, string>>({});
  const [simGoal, setSimGoal] = useState<Goal | "free" | null>(null);

  function submitDream(e: FormEvent) {
    e.preventDefault();
    if (!dreamName.trim()) return;
    onAddDream(dreamName.trim(), dreamWhy.trim(), dreamIcon);
    setDreamName("");
    setDreamWhy("");
  }

  function submitGoal(e: FormEvent) {
    e.preventDefault();
    const t = Number(goalTarget);
    if (!goalName.trim() || !(t > 0)) return;
    onAddGoal(goalName.trim(), t, goalDreamId, goalIcon);
    setGoalName("");
    setGoalTarget("");
    setGoalDreamId("");
  }

  function submitDeposit(e: FormEvent, goalId: string) {
    e.preventDefault();
    const v = Number(depValues[goalId]);
    if (!(v > 0)) return;
    onAddDeposit(goalId, v);
    setDepValues((prev) => ({ ...prev, [goalId]: "" }));
  }

  return (
    <section className="view active">
      <h2 className="title">Sonhos & economias</h2>

      <div>
        {state.dreams.length === 0 ? (
          <div className="card empty">
            <b>Nenhum sonho cadastrado</b>
            <small className="muted">
              Adicione seus objetivos em <b>+ Novo sonho</b> abaixo.<br />
              Ex.: <i>Fazer uma viagem · Aprender um idioma · Nova carreira</i>
            </small>
          </div>
        ) : (
          state.dreams.map((d, i) => {
            const hs = state.habits.filter((h) => h.dreamId === d.id);
            let done = 0;
            let total = 0;
            for (let k = 0; k < 30; k++) {
              const l = logOf(state, iso(addDays(new Date(), -k)));
              hs.forEach((h) => {
                total++;
                if (l.includes(h.id)) done++;
              });
            }
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <div key={d.id} className="card">
                <div className="dhead">
                  <IconTile name={d.icon} index={i} />
                  <strong>{d.name}</strong>
                  <button
                    type="button"
                    className="del"
                    title="Remover sonho"
                    onClick={() => confirm("Remover sonho?") && onDeleteDream(d.id)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
                {d.why && <small className="muted" style={{ display: "block", marginTop: 6 }}>{d.why}</small>}
                <div className="row between" style={{ marginTop: 10 }}>
                  <small>Constância · 30 dias</small>
                  <b>{pct}%</b>
                </div>
                <div className="bar pale"><div style={{ width: `${pct}%` }} /></div>
                <small className="muted">{hs.length} hábito(s) vinculado(s)</small>
              </div>
            );
          })
        )}
      </div>

      <details className="card add">
        <summary><Icon name="plus" /> Novo sonho</summary>
        <form className="form" onSubmit={submitDream}>
          <input
            value={dreamName}
            onChange={(e) => setDreamName(e.target.value)}
            placeholder="Ex.: Viagem dos sonhos, Novo idioma..."
            required
          />
          <textarea
            value={dreamWhy}
            onChange={(e) => setDreamWhy(e.target.value)}
            placeholder="Por que esse sonho é importante pra você?"
          />
          <IconPicker value={dreamIcon} onChange={setDreamIcon} />
          <button className="primary" type="submit">Adicionar</button>
        </form>
      </details>

      <div className="sechead">
        <h3>Economias</h3>
        <button type="button" className="soft sm" onClick={() => setSimGoal("free")}>
          <Icon name="chart" /> Simulador
        </button>
      </div>
      <div>
        {state.goals.length === 0 ? (
          <div className="card empty">
            <b>Nenhuma meta de economia</b>
            <small className="muted">
              Crie uma caixinha em <b>+ Nova meta de economia</b> abaixo.<br />
              Ex.: <i>Reserva de emergência · Viagem de férias · Curso</i>
            </small>
          </div>
        ) : (
          state.goals.map((g, i) => {
            const saved = goalSaved(state, g.id);
            const pc = Math.min(100, Math.round((saved / g.target) * 100));
            const hist = state.deposits
              .filter((d) => d.goalId === g.id)
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 4);
            return (
              <div key={g.id} className="card">
                <div className="dhead">
                  <IconTile name={g.icon} index={i + 1} />
                  <strong>{g.name}</strong>
                  <button
                    type="button"
                    className="soft sm"
                    title="Simular prazo e câmbio"
                    onClick={() => setSimGoal(g)}
                  >
                    <Icon name="chart" /> Simular
                  </button>
                  <button
                    type="button"
                    className="del"
                    title="Remover meta"
                    onClick={() => confirm("Remover meta e depósitos?") && onDeleteGoal(g.id)}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
                <div className="money" style={{ marginTop: 10 }}>
                  {brl(saved)} <small>de {brl(g.target)}</small>
                </div>
                <div className="bar pale"><div style={{ width: `${pc}%` }} /></div>
                <small className="muted">{pc}% · faltam {brl(Math.max(0, g.target - saved))}</small>
                <form className="dep" onSubmit={(e) => submitDeposit(e, g.id)}>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Valor guardado (R$)"
                    value={depValues[g.id] ?? ""}
                    onChange={(e) => setDepValues((prev) => ({ ...prev, [g.id]: e.target.value }))}
                    required
                  />
                  <button className="primary" type="submit">Guardar</button>
                </form>
                {hist.length > 0 && (
                  <div className="hist">
                    {hist.map((d) => (
                      <div key={d.id}>
                        <span>{d.date.split("-").reverse().join("/")}</span>
                        <span>+ {brl(d.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <details className="card add">
        <summary><Icon name="plus" /> Nova meta de economia</summary>
        <form className="form" onSubmit={submitGoal}>
          <input
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            placeholder="Ex.: Reserva de emergência, Viagem..."
            required
          />
          <input
            type="number"
            min="1"
            step="0.01"
            value={goalTarget}
            onChange={(e) => setGoalTarget(e.target.value)}
            placeholder="Valor alvo (R$)"
            required
          />
          <select value={goalDreamId} onChange={(e) => setGoalDreamId(e.target.value)}>
            <option value="">Sem sonho vinculado</option>
            {state.dreams.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <IconPicker value={goalIcon} onChange={setGoalIcon} />
          <button className="primary" type="submit">Criar meta</button>
        </form>
      </details>

      {simGoal && (
        <SimulatorModal
          goal={simGoal === "free" ? null : simGoal}
          saved={simGoal === "free" ? 0 : goalSaved(state, simGoal.id)}
          onClose={() => setSimGoal(null)}
        />
      )}
    </section>
  );
}
