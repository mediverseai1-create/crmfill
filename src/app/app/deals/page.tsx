import Link from "next/link";
import { getContext } from "@/lib/session";
import { STAGES, money } from "@/lib/forecast";
import { importDeals } from "../actions";
import { Empty, Health, day } from "../shared";
import DealForm from "./DealForm";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; stage?: string; imported?: string; problem?: string }> }) {
  const { q = "", stage = "", imported, problem } = await searchParams;
  const { db, orgId } = await getContext();
  let query = db.from("deals").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(500);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "\\$&")}%`);
  if ((STAGES as readonly string[]).includes(stage)) query = query.eq("stage", stage);
  const { data: deals } = await query;
  return (
    <>
      <h1>Deals</h1>
      {imported && <p className="note">Imported {Number(imported)} deals.</p>}
      {problem && <p className="note bad">{problem === "size" ? "Choose a CSV file under 900 KB." : "No valid rows. Columns: name, company, contact_email, amount, stage, close_date."}</p>}
      <section className="panel"><h2>New deal</h2><DealForm />
        <form action={importDeals} className="row"><label className="field">Import CSV (name, company, contact_email, amount, stage, close_date)<input name="file" type="file" accept=".csv,text/csv" required /></label><button className="btn line small">Import</button></form>
      </section>
      <section className="panel">
        <form className="row"><input className="input" style={{ maxWidth: 240 }} name="q" defaultValue={q} placeholder="Search deals" aria-label="Search deals" />
          <select className="input" style={{ maxWidth: 180 }} name="stage" defaultValue={stage} aria-label="Stage"><option value="">All stages</option>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
          <button className="btn line small">Filter</button><a className="btn line small" href="/api/export?type=deals">Export CSV</a></form>
        {deals?.length ? <div className="scroll"><table><thead><tr><th>Deal</th><th>Company</th><th>Amount</th><th>Stage</th><th>Close</th><th>Health</th></tr></thead><tbody>
          {deals.map((d) => <tr key={d.id}><td><Link href={`/app/deals/${d.id}`}>{d.name}</Link></td><td>{d.company || "None"}</td><td>{money(Number(d.amount))}</td><td>{d.stage}</td><td>{day(d.close_date)}</td><td><Health n={d.health} /></td></tr>)}
        </tbody></table></div> : <Empty>No deals found.</Empty>}
      </section>
    </>
  );
}
