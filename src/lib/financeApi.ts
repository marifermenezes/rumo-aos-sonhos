import { sb } from "./supabase";

export type CurrencyCode = "BRL" | "EUR" | "USD" | "CAD" | "GBP";

export interface SimulationInput {
  targetAmountBrl: number;
  currentSavedBrl: number;
  monthlyContributionBrl: number;
  annualRatePercent: number;
  targetCurrency: CurrencyCode;
}

export interface ExchangeQuote {
  currency: CurrencyCode;
  brlPerUnit: number;
  source: string;
  fetchedAt: string;
}

export interface MonthlyProjectionPoint {
  month: number;
  balanceBrl: number;
  totalContributedBrl: number;
  totalInterestBrl: number;
}

export interface SimulationResult {
  monthsToGoal: number;
  estimatedGoalDate: string;
  projectedFinalBalanceBrl: number;
  totalContributedBrl: number;
  totalInterestBrl: number;
  targetInCurrency: number;
  savedInCurrency: number;
  monthlyInCurrency: number;
  quote: ExchangeQuote;
  timeline: MonthlyProjectionPoint[];
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

const LOCAL_FX: Record<CurrencyCode, number> = {
  BRL: 1,
  EUR: 6.2,
  USD: 5.75,
  CAD: 4.15,
  GBP: 7.35,
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function simulateLocally(input: SimulationInput): SimulationResult {
  const rate = LOCAL_FX[input.targetCurrency] || 1;
  const quote: ExchangeQuote = {
    currency: input.targetCurrency,
    brlPerUnit: rate,
    source: input.targetCurrency === "BRL" ? "BASE" : "FALLBACK",
    fetchedAt: new Date().toISOString(),
  };

  let balance = round2(input.currentSavedBrl);
  const target = round2(input.targetAmountBrl);
  const monthly = round2(input.monthlyContributionBrl);
  const monthlyRate = input.annualRatePercent > 0 ? Math.pow(1 + input.annualRatePercent / 100, 1 / 12) - 1 : 0;

  if (balance >= target) {
    return {
      monthsToGoal: 0,
      estimatedGoalDate: new Date().toISOString().slice(0, 10),
      projectedFinalBalanceBrl: balance,
      totalContributedBrl: balance,
      totalInterestBrl: 0,
      targetInCurrency: round2(target / rate),
      savedInCurrency: round2(balance / rate),
      monthlyInCurrency: round2(monthly / rate),
      quote,
      timeline: [{ month: 0, balanceBrl: balance, totalContributedBrl: balance, totalInterestBrl: 0 }],
    };
  }

  if (monthly <= 0 && monthlyRate <= 0) {
    throw new Error("Com aporte mensal zero e rendimento zero, não é possível alcançar a meta.");
  }

  let totalContributed = balance;
  let totalInterest = 0;
  let months = 0;
  const timeline: MonthlyProjectionPoint[] = [
    { month: 0, balanceBrl: balance, totalContributedBrl: balance, totalInterestBrl: 0 },
  ];

  while (balance < target && months < 600) {
    months++;
    const interest = round2(balance * monthlyRate);
    balance = round2(balance + interest + monthly);
    totalContributed = round2(totalContributed + monthly);
    totalInterest = round2(totalInterest + interest);
    if (months <= 12 || months % 3 === 0 || balance >= target) {
      timeline.push({ month: months, balanceBrl: balance, totalContributedBrl: totalContributed, totalInterestBrl: totalInterest });
    }
  }

  if (balance < target) {
    throw new Error("A meta ultrapassa 50 anos com os valores informados. Tente aumentar o aporte mensal.");
  }

  const est = new Date();
  est.setMonth(est.getMonth() + months);

  return {
    monthsToGoal: months,
    estimatedGoalDate: est.toISOString().slice(0, 10),
    projectedFinalBalanceBrl: balance,
    totalContributedBrl: totalContributed,
    totalInterestBrl: totalInterest,
    targetInCurrency: round2(target / rate),
    savedInCurrency: round2(input.currentSavedBrl / rate),
    monthlyInCurrency: round2(monthly / rate),
    quote,
    timeline,
  };
}

export async function runSavingsSimulation(
  input: SimulationInput
): Promise<{ result: SimulationResult; engine: "java" | "local" }> {
  let token: string | undefined;
  if (sb) {
    const { data } = await sb.auth.getSession();
    token = data.session?.access_token;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/api/v1/simulations/savings`, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as SimulationResult;
      return { result: data, engine: "java" };
    }

    if (res.status === 400 || res.status === 422) {
      const pd = await res.json().catch(() => null);
      throw new Error(pd?.detail || "Verifique os valores informados.");
    }
  } catch (err) {
    window.clearTimeout(timer);
    if (err instanceof Error && err.name !== "AbortError" && !/fetch|network|failed/i.test(err.message)) {
      throw err;
    }
  }

  return { result: simulateLocally(input), engine: "local" };
}

export function fmtCurrency(value: number, currency: CurrencyCode): string {
  const locales: Record<CurrencyCode, string> = {
    BRL: "pt-BR",
    EUR: "de-DE",
    USD: "en-US",
    CAD: "en-CA",
    GBP: "en-GB",
  };
  return Number(value).toLocaleString(locales[currency], { style: "currency", currency });
}
