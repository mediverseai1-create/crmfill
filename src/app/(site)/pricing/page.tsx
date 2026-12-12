import Link from "next/link";
import TextHero from "@/components/TextHero";
import { Close, FaqBlock, Spacer } from "@/components/blocks";
import { PLANS, TRIAL } from "@/lib/plans";
export const metadata = { title: "Pricing" };
const ROWS: [string, ...string[]][] = [
  ["AI credits a month", "100", "300", "1,000"], ["People", "3", "10", "25"], ["Field suggestions and follow-ups", "✓", "✓", "✓"],
  ["Scorecards, forecast, reports", "✓", "✓", "✓"], ["Agents and Ask CRMFill", "✓", "✓", "✓"], ["MCP server", "—", "—", "✓"],
];
export default function Page() {
  return (
    <>
      <div className="wrap">
        <TextHero title="Pricing." muted="Three plans, published."><p>Start with {TRIAL.credits} free AI credits and {TRIAL.seats} seats. Checkout is handled by Stripe.</p></TextHero>
        <Spacer />
        <div className="pricing">
          {PLANS.map((p, i) => (
            <div key={p.id} className={`price ${i === 1 ? "best" : ""}`}>
              <h4>{p.name}</h4><p><strong>${p.price}</strong> <span className="dim">/ month</span></p><p className="dim">{p.blurb}</p>
              <ul className="bul">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <Link className="btn" href={`/signup?plan=${p.id}`}>Choose {p.name}</Link>
            </div>
          ))}
        </div>
        <Spacer />
        <div className="cell" style={{ overflowX: "auto" }}>
          <div className="trow label" style={{ gridTemplateColumns: "1.4fr repeat(3, minmax(80px,1fr))" }}><span>Compare</span>{PLANS.map((p) => <span key={p.id} style={{ justifyContent: "center" }}>{p.name}</span>)}</div>
          {ROWS.map(([label, ...v]) => <div key={label} className="trow" style={{ gridTemplateColumns: "1.4fr repeat(3, minmax(80px,1fr))" }}><span>{label}</span>{v.map((x, i) => <span key={i} style={{ justifyContent: "center", background: "none", color: "inherit" }}>{x}</span>)}</div>)}
        </div>
        <Spacer />
        <FaqBlock items={[["What is a credit?", "One analysis, one question or one agent run."], ["When does my plan change?", "When Stripe confirms your payment to our server, usually within a minute."], ["How do I cancel?", "Through the link in your Stripe receipt, or contact us."], ["Do unused credits roll over?", "No."]]} />
        <Spacer />
      </div>
      <Close />
    </>
  );
}
