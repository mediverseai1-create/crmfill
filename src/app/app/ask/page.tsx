import Link from "next/link";
import { getContext } from "@/lib/session";
import { AskBox } from "../parts";
import { day } from "../shared";

export default async function Page() {
  const { db, orgId } = await getContext();
  const { data } = await db.from("questions").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(20);
  return (
    <>
      <h1>Ask CRMFill</h1>
      <AskBox />
      {data?.map((q) => (
        <section className="panel" key={q.id}><h2>{q.question}</h2><p className="pre">{q.answer}</p>
          <div className="row">{(q.sources as { id: string; title: string }[]).map((s) => <Link key={s.id} className="tag" href={`/app/conversations/${s.id}`}>{s.title}</Link>)}<span className="dim">{day(q.created_at)}</span></div>
        </section>
      ))}
    </>
  );
}
