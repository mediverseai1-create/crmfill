import { getContext } from "@/lib/session";
import { STAGES, forecast, money, type ForecastDeal } from "@/lib/forecast";

export default async function Page() {
  const { db, orgId } = await getContext();
  const now = new Date().getTime();
  const since = new Date(now - 56 * 864e5).toISOString();
  const [{ data: deals }, { data: convos }, { data: sugg }] = await Promise.all([
    db.from("deals").select("amount,stage,health").eq("org_id", orgId),
    db.from("conversations").select("occurred_at,kind").eq("org_id", orgId).gte("occurred_at", since),
    db.from("suggestions").select("status").eq("org_id", orgId),
  ]);
  const list = (deals ?? []).map((d) => ({ ...d, amount: Number(d.amount) })) as ForecastDeal[];
  const f = forecast(list);
  const weeks = Array.from({ length: 8 }, (_, i) => { const from = now - (8 - i) * 7 * 864e5; return { label: new Date(from).toLocaleDateString("en-US", { day: "numeric", month: "short" }), n: (convos ?? []).filter((c) => +new Date(c.occurred_at) >= from && +new Date(c.occurred_at) < from + 7 * 864e5).length }; });
  const max = Math.max(1, ...weeks.map((w) => w.n));
  const count = (s: string) => (sugg ?? []).filter((x) => x.status === s).length;
  const won = list.filter((d) => d.stage === "won").length, closed = won + list.filter((d) => d.stage === "lost").length;
  return (
    <>
      <h1>Reports</h1>
      <div className="stats4">{[["Won", money(f.won)], ["Win rate", closed ? `${Math.round((won / closed) * 100)}%` : "No closed deals"], ["Fields approved", count("approved")], ["Fields rejected", count("rejected")]].map(([l, v]) => <div className="panel" key={l}><span className="label dim">{l}</span><b>{v}</b></div>)}</div>
      <div className="two-col">
        <section className="panel"><h2>Conversations per week</h2>{weeks.map((w) => <div className="bar-row" key={w.label}><span>{w.label}</span><div className="meter"><i style={{ width: `${(w.n / max) * 100}%` }} /></div><span>{w.n}</span></div>)}</section>
        <section className="panel"><h2>Deals by stage</h2><table><tbody>{STAGES.map((s) => { const x = list.filter((d) => d.stage === s); return <tr key={s}><td>{s}</td><td>{x.length}</td><td>{money(x.reduce((t, d) => t + d.amount, 0))}</td></tr>; })}</tbody></table></section>
      </div>
      <section className="panel"><h2>Exports</h2><div className="row">{[["deals", "Deals"], ["conversations", "Conversations"], ["follow_ups", "Follow-ups"], ["scores", "Scores"]].map(([t, l]) => <a key={t} className="btn line small" href={`/api/export?type=${t}`}>{l} CSV</a>)}</div></section>
    </>
  );
}
