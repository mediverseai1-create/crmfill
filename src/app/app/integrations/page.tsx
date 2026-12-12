import Link from "next/link";
import { getContext } from "@/lib/session";
import { canUseMcp } from "@/lib/plans";
import { remove, saveWebhook } from "../actions";
import { ApiKeyForm } from "../parts";
import { day } from "../shared";

export default async function Page() {
  const { db, orgId, org, role, sub } = await getContext();
  const { data: keys } = await db.from("api_keys").select("id,name,last4,created_at").eq("org_id", orgId);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return (
    <>
      <h1>Integrations</h1>
      <div className="two-col">
        <section className="panel"><h2>Outgoing webhook</h2><p className="dim">Agent results are posted as {"{ text }"}. Works with Slack incoming webhooks, Zapier and Make.</p>
          {role === "owner" ? <form action={saveWebhook} className="row"><label className="field">https address<input name="webhook_url" type="url" defaultValue={org.webhook_url ?? ""} /></label><button className="btn small">Save</button></form> : <p className="note">Only the workspace owner can change this.</p>}
        </section>
        <section className="panel"><h2>MCP server</h2><p className="dim">Endpoint: <code>{site}/api/mcp</code>. Read-only access for your AI assistant.</p>
          {!canUseMcp(sub.plan_id) ? <p className="note">Available on the Scale plan. <Link href="/app/billing"><u>Upgrade</u></Link></p> : role !== "owner" ? <p className="note">Only the workspace owner can manage keys.</p> : <ApiKeyForm />}
          {keys?.map((k) => <form key={k.id} action={remove} className="row" style={{ justifyContent: "space-between" }}><input type="hidden" name="table" value="api_keys" /><input type="hidden" name="id" value={k.id} /><span>{k.name} ····{k.last4} <span className="dim">{day(k.created_at)}</span></span><button className="btn line small">Revoke</button></form>)}
        </section>
        <section className="panel"><h2>CRM exchange</h2><p className="dim">Move deals between CRMFill and your CRM by CSV.</p><div className="row"><Link className="btn line small" href="/app/deals">Import</Link><a className="btn line small" href="/api/export?type=deals">Export deals</a></div></section>
      </div>
    </>
  );
}
