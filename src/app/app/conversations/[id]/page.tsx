import Link from "next/link";
import { notFound } from "next/navigation";
import { getContext } from "@/lib/session";
import { decideSuggestion, deleteConversation } from "../../actions";
import { RunButton } from "../../parts";
import { Empty, day } from "../../shared";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, orgId } = await getContext();
  const { data: c } = await db.from("conversations").select("*, deals(id,name)").eq("id", id).eq("org_id", orgId).maybeSingle();
  if (!c) notFound();
  const [{ data: suggestions }, { data: fields }, { data: score }, { data: follow }] = await Promise.all([
    db.from("suggestions").select("*").eq("conversation_id", id).order("created_at"),
    db.from("crm_fields").select("key,label").eq("org_id", orgId),
    db.from("scores").select("overall,results,scorecards(name)").eq("conversation_id", id).maybeSingle(),
    db.from("follow_ups").select("subject,status").eq("conversation_id", id).limit(1).maybeSingle(),
  ]);
  const label = (k: string) => fields?.find((f) => f.key === k)?.label ?? k;
  const a = c.analysis;
  const deal = c.deals as unknown as { id: string; name: string } | null;
  return (
    <>
      <Link href="/app/conversations" className="dim">Back to conversations</Link>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div><h1>{c.title}</h1><p className="dim">{c.kind} · {day(c.occurred_at)} · {deal ? <Link href={`/app/deals/${deal.id}`}><u>{deal.name}</u></Link> : "no deal linked"}</p></div>
        <div className="row"><RunButton url="/api/analyze" body={{ id }} label={c.status === "ready" ? "Analyze again (1 credit)" : "Analyze (1 credit)"} busy="Analyzing..." />
          <form action={deleteConversation}><input type="hidden" name="id" value={id} /><button className="btn line small">Delete</button></form></div>
      </div>
      {c.error && <p className="note bad">{c.error}</p>}
      {a && <section className="panel"><h2>Summary <span className={`tag ${a.sentiment === "negative" ? "bad" : "good"}`}>{a.sentiment}</span></h2><p>{a.summary}</p>
        <div className="two-col">
          <div><p className="label dim">Action items</p><ul className="bul">{a.action_items?.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
          <div><p className="label dim">Risks</p><ul className="bul">{a.signals?.risks?.map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
        </div></section>}
      <section className="panel">
        <h2>Suggested CRM fields</h2>
        {!suggestions?.length && <Empty>No suggestions yet.</Empty>}
        {suggestions?.map((s) => (
          <form key={s.id} action={decideSuggestion} style={{ display: "grid", gap: 8, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
            <input type="hidden" name="id" value={s.id} />
            <label className="field">{label(s.field_key)}<input name="value" defaultValue={s.value} disabled={s.status !== "pending"} maxLength={1000} /></label>
            <p className="quote">“{s.quote}” {!s.verified && <span className="tag bad">quote not found word for word: check it</span>}</p>
            {s.status === "pending" ? <div className="row"><button className="btn small" name="decision" value="approve" disabled={!deal}>Approve</button><button className="btn line small" name="decision" value="reject">Reject</button></div> : <span className={`tag ${s.status === "approved" ? "good" : "bad"}`}>{s.status}</span>}
          </form>
        ))}
        {!deal && suggestions?.length ? <p className="note">Link a deal to approve fields.</p> : null}
      </section>
      <div className="two-col">
        {score && <section className="panel"><h2>{(score.scorecards as unknown as { name: string }).name} score: {score.overall} / 5</h2><table><tbody>{(score.results as { criterion: string; score: number; evidence: string }[]).map((r) => <tr key={r.criterion}><td>{r.criterion}</td><td>{r.score}</td><td className="dim">{r.evidence}</td></tr>)}</tbody></table></section>}
        {follow && <section className="panel"><h2>Follow-up</h2><p>{follow.subject}</p><Link className="btn line small" href="/app/follow-ups">Review draft ({follow.status})</Link></section>}
      </div>
      {c.transcript && <section className="panel"><h2>Transcript</h2><p className="pre">{c.transcript}</p></section>}
    </>
  );
}
