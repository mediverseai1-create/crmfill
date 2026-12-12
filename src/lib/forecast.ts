// Deterministic pipeline maths. The AI never produces these numbers.
export const STAGES = ["discovery", "demo", "proposal", "negotiation", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_WEIGHT: Record<Stage, number> = { discovery: 0.1, demo: 0.25, proposal: 0.5, negotiation: 0.7, won: 1, lost: 0 };

export type Signals = { positive: string[]; risks: string[] };
export function healthScore(input: { filledFields: number; totalFields: number; daysIdle: number | null; signals?: Signals }) {
  const coverage = input.totalFields ? input.filledFields / input.totalFields : 0;
  let score = 40 + Math.round(coverage * 30);
  score += Math.min(input.signals?.positive.length ?? 0, 4) * 5;
  score -= Math.min(input.signals?.risks.length ?? 0, 4) * 8;
  if (input.daysIdle !== null) score -= input.daysIdle > 30 ? 25 : input.daysIdle > 14 ? 15 : input.daysIdle > 7 ? 5 : 0;
  return Math.max(0, Math.min(100, score));
}

export type ForecastDeal = { amount: number; stage: Stage; health: number };
export function forecast(deals: ForecastDeal[]) {
  const open = deals.filter((d) => d.stage !== "won" && d.stage !== "lost");
  const sum = (list: ForecastDeal[]) => list.reduce((t, d) => t + d.amount, 0);
  return {
    open: open.length,
    pipeline: sum(open),
    weighted: Math.round(open.reduce((t, d) => t + d.amount * STAGE_WEIGHT[d.stage] * (0.5 + d.health / 100), 0)),
    commit: sum(open.filter((d) => (d.stage === "proposal" || d.stage === "negotiation") && d.health >= 70)),
    atRisk: sum(open.filter((d) => d.health < 50)),
    won: sum(deals.filter((d) => d.stage === "won")),
  };
}
export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
