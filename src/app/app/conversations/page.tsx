import Link from "next/link";
import { getContext } from "@/lib/session";
import { NewConversation } from "../parts";
import { Empty, day } from "../shared";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const { db, orgId, user } = await getContext();
  let query = db.from("conversations").select("id,title,kind,status,occurred_at,deals(name)").eq("org_id", orgId).order("occurred_at", { ascending: false }).limit(200);
  if (q) query = query.ilike("title", `%${q.replace(/[%_\\]/g, "\\$&")}%`);
  const [{ data: list }, { data: deals }] = await Promise.all([query, db.from("deals").select("id,name").eq("org_id", orgId).order("name")]);
  return (
    <>
      <h1>Conversations</h1>
      <NewConversation orgId={orgId} userId={user.id} deals={deals ?? []} />
      <section className="panel">
        <form className="row"><input className="input" style={{ maxWidth: 280 }} name="q" defaultValue={q} placeholder="Search titles" aria-label="Search titles" /><button className="btn line small">Search</button><a className="btn line small" href="/api/export?type=conversations">Export CSV</a></form>
        {list?.length ? <div className="scroll"><table><thead><tr><th>Title</th><th>Deal</th><th>Type</th><th>Date</th><th>Status</th></tr></thead><tbody>
          {list.map((c) => <tr key={c.id}><td><Link href={`/app/conversations/${c.id}`}>{c.title}</Link></td><td>{(c.deals as unknown as { name: string } | null)?.name ?? "Unlinked"}</td><td>{c.kind}</td><td>{day(c.occurred_at)}</td><td><span className={`tag ${c.status === "ready" ? "good" : c.status === "failed" ? "bad" : ""}`}>{c.status}</span></td></tr>)}
        </tbody></table></div> : <Empty>{q ? "No matches." : "No conversations yet."}</Empty>}
      </section>
    </>
  );
}
