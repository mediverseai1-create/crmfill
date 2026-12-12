import Link from "next/link";
import { getContext } from "@/lib/session";
import { STAGE_WEIGHT, forecast, money, type ForecastDeal } from "@/lib/forecast";
import { Empty, Health, day } from "../shared";

export default async function Page() {
  const { db, orgId } = await getContext();
  const { data } = await db.from("deals").select("id,name,amount,stage,health,close_date").eq("org_id", orgId).not("stage", "in", "(won,lost)").order("health");
  const deals = (data ?? []).map((d) => ({ ...d, amount: Number(d.amount) })) as (ForecastDeal & { id: string; name: string; close_date: string | null })[];
  const f = forecast(deals);
  return (
    <>
      <h1>Forecast</h1>
      <div className="stats4">{[["Pipeline", f.pipeline], ["Weighted", f.weighted], ["Commit", f.commit], ["At risk", f.atRisk]].map(([l, v]) => <div className="panel" key={l}><span className="label dim">{l}</span><b>{money(v as number)}</b></div>)}</div>
      <p className="note">Weighted = amount × stage weight × (0.5 + health ÷ 100). Commit = proposal or negotiation with health 70+. At risk = health below 50.</p>
      <section className="panel"><h2>Open deals, weakest first</h2>
        {deals.length ? <div className="scroll"><table><thead><tr><th>Deal</th><th>Stage</th><th>Stage weight</th><th>Amount</th><th>Close</th><th>Health</th></tr></thead><tbody>
          {deals.map((d) => <tr key={d.id}><td><Link href={`/app/deals/${d.id}`}>{d.name}</Link></td><td>{d.stage}</td><td>{STAGE_WEIGHT[d.stage] * 100}%</td><td>{money(d.amount)}</td><td>{day(d.close_date)}</td><td><Health n={d.health} /></td></tr>)}
        </tbody></table></div> : <Empty>No open deals.</Empty>}
      </section>
    </>
  );
}
