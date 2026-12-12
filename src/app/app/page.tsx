import Link from "next/link";
import { getContext } from "@/lib/session";
import { STAGES, forecast, money, type ForecastDeal } from "@/lib/forecast";
import { Empty, Health, day } from "./shared";

export default async function Dashboard() {
  const { db, orgId, sub, profile } = await getContext();
  const [{ data: deals }, { data: convos }, { count: pending }, { count: drafts }] = await Promise.all([
    db.from("deals").select("id,name,company,amount,stage,health").eq("org_id", orgId),
    db.from("conversations").select("id,title,status,occurred_at").eq("org_id", orgId).order("created_at", { ascending: false }).limit(6),
    db.from("suggestions").select("id", { count: "exact", head: true }).eq("org_id", orgId).eq("status", "pending"),
    db.from("follow_ups").select("id", { count: "exact", head: true }).eq("org_id", orgId).eq("status", "draft"),
  ]);
  const list = (deals ?? []).map((d) => ({ ...d, amount: Number(d.amount) })) as (ForecastDeal & { id: string; name: string; company: string })[];
  const f = forecast(list);
  const byStage = STAGES.map((s) => ({ s, total: list.filter((d) => d.stage === s).reduce((t, d) => t + d.amount, 0), n: list.filter((d) => d.stage === s).length }));
  const max = Math.max(1, ...byStage.map((b) => b.total));
  const risky = list.filter((d) => d.stage !== "won" && d.stage !== "lost" && d.health < 50).slice(0, 5);
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}><h1>Hello{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.</h1><Link className="btn" href="/app/conversations">Add a conversation</Link></div>
      {!list.length && !convos?.length && <div className="note">Start here: <Link href="/app/deals"><u>add a deal</u></Link>, then <Link href="/app/conversations"><u>add a conversation</u></Link> and approve what CRMFill finds.</div>}
      <div className="stats4">
        {[["Open pipeline", money(f.pipeline)], ["Weighted", money(f.weighted)], ["At risk", money(f.atRisk)], ["Fields to review", pending ?? 0], ["Draft follow-ups", drafts ?? 0], ["Credits used", `${sub.credits_used}/${sub.plans.credits}`]].map(([l, v]) => <div className="panel" key={l}><span className="label dim">{l}</span><b>{v}</b></div>)}
      </div>
      <div className="two-col">
        <section className="panel"><h2>Pipeline by stage</h2>{byStage.map((b) => <div className="bar-row" key={b.s}><span style={{ textTransform: "capitalize" }}>{b.s} ({b.n})</span><div className="meter"><i style={{ width: `${(b.total / max) * 100}%` }} /></div><span>{money(b.total)}</span></div>)}</section>
        <section className="panel"><h2>Needs attention</h2>{risky.length ? <table><tbody>{risky.map((d) => <tr key={d.id}><td><Link href={`/app/deals/${d.id}`}>{d.name}</Link></td><td>{money(d.amount)}</td><td><Health n={d.health} /></td></tr>)}</tbody></table> : <Empty>No open deals below a health of 50.</Empty>}</section>
      </div>
      <section className="panel"><h2>Recent conversations</h2>{convos?.length ? <table><tbody>{convos.map((c) => <tr key={c.id}><td><Link href={`/app/conversations/${c.id}`}>{c.title}</Link></td><td>{day(c.occurred_at)}</td><td><span className="tag">{c.status}</span></td></tr>)}</tbody></table> : <Empty>Nothing yet.</Empty>}</section>
    </>
  );
}
