import Link from "next/link";
import { notFound } from "next/navigation";
import { getContext } from "@/lib/session";
import { deleteDeal } from "../../actions";
import { Empty, Health, day } from "../../shared";
import DealForm from "../DealForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, orgId } = await getContext();
  const { data: deal } = await db.from("deals").select("*").eq("id", id).eq("org_id", orgId).maybeSingle();
  if (!deal) notFound();
  const [{ data: fields }, { data: convos }] = await Promise.all([
    db.from("crm_fields").select("key,label").eq("org_id", orgId).order("position"),
    db.from("conversations").select("id,title,occurred_at,status").eq("deal_id", id).order("occurred_at", { ascending: false }),
  ]);
  return (
    <>
      <Link href="/app/deals" className="dim">Back to deals</Link>
      <h1>{deal.name} <Health n={deal.health} /></h1>
      <section className="panel"><DealForm deal={{ ...deal, amount: Number(deal.amount) }} /></section>
      <div className="two-col">
        <section className="panel"><h2>CRM fields</h2><table><tbody>{fields?.map((f) => <tr key={f.key}><td className="dim">{f.label}</td><td>{deal.fields?.[f.key] || "Not captured"}</td></tr>)}</tbody></table></section>
        <section className="panel"><h2>Timeline</h2>{convos?.length ? <table><tbody>{convos.map((c) => <tr key={c.id}><td>{day(c.occurred_at)}</td><td><Link href={`/app/conversations/${c.id}`}>{c.title}</Link></td></tr>)}</tbody></table> : <Empty>No conversations linked.</Empty>}</section>
      </div>
      <form action={deleteDeal}><input type="hidden" name="id" value={id} /><button className="btn line small">Delete deal</button></form>
    </>
  );
}
