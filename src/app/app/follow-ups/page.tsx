import { getContext } from "@/lib/session";
import { saveFollowUp } from "../actions";
import { Empty, day } from "../shared";

export default async function Page() {
  const { db, orgId } = await getContext();
  const { data } = await db.from("follow_ups").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(50);
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}><h1>Follow-ups</h1><a className="btn line small" href="/api/export?type=follow_ups">Export CSV</a></div>
      <p className="dim">CRMFill never sends email. Save your edits, open the draft in your mail app, then mark it sent.</p>
      {!data?.length && <Empty>Analyze a conversation to get a draft.</Empty>}
      {data?.map((m) => (
        <form key={m.id} action={saveFollowUp} className="panel">
          <input type="hidden" name="id" value={m.id} />
          <div className="row"><span className={`tag ${m.status === "sent" ? "good" : m.status === "discarded" ? "bad" : ""}`}>{m.status}</span><span className="dim">{day(m.created_at)}</span></div>
          <label className="field">To<input name="recipient" defaultValue={m.recipient} /></label>
          <label className="field">Subject<input name="subject" defaultValue={m.subject} required /></label>
          <label className="field">Message<textarea name="body" rows={9} defaultValue={m.body} required /></label>
          <div className="row">
            <button className="btn small" name="status" value="approved">Save and approve</button>
            <a className="btn line small" href={`mailto:${encodeURIComponent(m.recipient)}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`}>Open in mail app</a>
            <button className="btn line small" name="status" value="sent">Mark sent</button>
            <button className="btn line small" name="status" value="discarded">Discard</button>
          </div>
        </form>
      ))}
    </>
  );
}
