import Link from "next/link";
import { getContext } from "@/lib/session";
import { addScorecard, remove, setDefaultScorecard } from "../actions";
import { Empty, day } from "../shared";

export default async function Page() {
  const { db, orgId } = await getContext();
  const [{ data: cards }, { data: scores }] = await Promise.all([
    db.from("scorecards").select("*").eq("org_id", orgId).order("created_at"),
    db.from("scores").select("id,overall,created_at,conversation_id,conversations(title),scorecards(name)").eq("org_id", orgId).order("created_at", { ascending: false }).limit(50),
  ]);
  const avg = scores?.length ? (scores.reduce((t, s) => t + Number(s.overall), 0) / scores.length).toFixed(1) : "None yet";
  return (
    <>
      <h1>Scorecards</h1>
      <div className="two-col">
        {cards?.map((c) => (
          <section className="panel" key={c.id}>
            <h2>{c.name} {c.is_default && <span className="tag good">default</span>}</h2>
            <ul className="bul">{(c.criteria as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="row">
              {!c.is_default && <form action={setDefaultScorecard}><input type="hidden" name="id" value={c.id} /><button className="btn small">Make default</button></form>}
              {!c.is_default && <form action={remove}><input type="hidden" name="table" value="scorecards" /><input type="hidden" name="id" value={c.id} /><button className="btn line small">Delete</button></form>}
            </div>
          </section>
        ))}
        <form action={addScorecard} className="panel"><h2>New scorecard</h2><label className="field">Name<input name="name" required maxLength={80} /></label><label className="field">Criteria, one per line<textarea name="criteria" rows={5} required /></label><button className="btn">Add</button></form>
      </div>
      <section className="panel"><h2>Recent results (average {avg})</h2>
        {scores?.length ? <table><tbody>{scores.map((s) => <tr key={s.id}><td><Link href={`/app/conversations/${s.conversation_id}`}>{(s.conversations as unknown as { title: string }).title}</Link></td><td>{(s.scorecards as unknown as { name: string }).name}</td><td>{day(s.created_at)}</td><td>{s.overall}</td></tr>)}</tbody></table> : <Empty>No scored conversations yet.</Empty>}
      </section>
    </>
  );
}
