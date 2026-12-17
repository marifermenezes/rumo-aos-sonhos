import { useEffect, useState } from "react";
import { fmtCurrency, runSavingsSimulation, type CurrencyCode, type SimulationResult } from "../lib/financeApi";
import { brl } from "../lib/metrics";
import type { Goal } from "../types/app";
import { Icon } from "./Icons";

interface Props {
  goal?: Goal | null;
  saved?: number;
  onClose: () => void;
}

const CURRENCIES: CurrencyCode[] = ["BRL", "EUR", "USD", "CAD", "GBP"];

export function SimulatorModal({ goal, saved = 0, onClose }: Props) {
  const [target, setTarget] = useState(goal?.target ?? 50000);
  const [currentSaved, setCurrentSaved] = useState(saved);
  const [monthly, setMonthly] = useState(1000);
  const [rate, setRate] = useState(10);
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<{ result: SimulationResult; engine: "java" | "local" } | null>(null);

  async function calculate() {
    setLoading(true);
    setError("");
    try {
      const res = await runSavingsSimulation({
        targetAmountBrl: Math.max(1, target || 1),
        currentSavedBrl: Math.max(0, currentSaved || 0),
        monthlyContributionBrl: Math.max(0, monthly || 0),
        annualRatePercent: Math.max(0, rate || 0),
        targetCurrency: currency,
      });
      setData(res);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Erro ao simular.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    calculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const r = data?.result;

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheetbox">
        <div className="row between">
          <h3>{goal ? `Simulador · ${goal.name}` : "Simulador financeiro"}</h3>
          <button type="button" className="inst-x" onClick={onClose} title="Fechar">
            <Icon name="close" />
          </button>
        </div>
        {goal ? (
          <small className="muted">
            Meta: <b>{brl(target)}</b> · Guardado: <b>{brl(currentSaved)}</b>
          </small>
        ) : (
          <div className="row2">
            <label className="lbl">
              Valor da meta (R$)
              <input type="number" min={1} step={500} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
            </label>
            <label className="lbl">
              Já guardado (R$)
              <input type="number" min={0} step={100} value={currentSaved} onChange={(e) => setCurrentSaved(Number(e.target.value))} />
            </label>
          </div>
        )}

        <div className="row2">
          <label className="lbl">
            Aporte mensal (R$)
            <input
              type="number"
              min={0}
              step={100}
              value={monthly}
              onChange={(e) => setMonthly(Number(e.target.value))}
            />
          </label>
          <label className="lbl">
            Rendimento (% a.a.)
            <input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="chips">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`soft sm${currency === c ? " on" : ""}`}
              onClick={() => setCurrency(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <button type="button" className="primary full" onClick={calculate} disabled={loading}>
          {loading ? "Calculando…" : "Simular projeção"}
        </button>

        {error && <p className="authmsg">{error}</p>}

        {r && (
          <div className="sim-box">
            <div className="row between">
              <span className="tag">
                {data?.engine === "java"
                  ? `API Java · Câmbio ${r.quote.source === "LIVE" ? "ao vivo" : "ref."}`
                  : "Cálculo local (API Java offline)"}
              </span>
              {r.quote.currency !== "BRL" && (
                <small className="muted">1 {r.quote.currency} ≈ {brl(r.quote.brlPerUnit)}</small>
              )}
            </div>

            <div className="day-summary" style={{ marginTop: 10 }}>
              <div className="day-stat">
                <b>{r.monthsToGoal === 0 ? "Concluída!" : `${r.monthsToGoal}m`}</b>
                <small>Prazo</small>
              </div>
              <div className="day-stat">
                <b>{r.estimatedGoalDate.split("-").reverse().slice(1).join("/")}</b>
                <small>Previsão</small>
              </div>
              <div className="day-stat">
                <b>{brl(r.totalInterestBrl)}</b>
                <small>Juros</small>
              </div>
            </div>

            {r.quote.currency !== "BRL" && (
              <div className="sim-fx">
                <span>Meta em {r.quote.currency}: <b>{fmtCurrency(r.targetInCurrency, r.quote.currency)}</b></span>
                <span>Aporte/mês: <b>{fmtCurrency(r.monthlyInCurrency, r.quote.currency)}</b></span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
