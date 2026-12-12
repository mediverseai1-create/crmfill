import Link from "next/link";
import { getContext } from "@/lib/session";
import { signOut, switchOrg } from "./actions";
import Sidebar from "./nav";
import "./app.css";

export const metadata = { title: "App", robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { org, orgs, orgId, sub, profile } = await getContext();
  const left = Math.max(sub.plans.credits - sub.credits_used, 0);
  return (
    <div className="shell">
      <Sidebar />
      <div style={{ minWidth: 0 }}>
        <div className="topbar">
          {orgs.length > 1 ? (
            <form action={switchOrg} className="row">
              <select name="org" defaultValue={orgId} className="input" aria-label="Workspace">{orgs.map((m) => <option key={m.org_id} value={m.org_id}>{(m.organizations as unknown as { name: string }).name}</option>)}</select>
              <button className="btn line small">Switch</button>
            </form>
          ) : <b style={{ fontWeight: 500 }}>{org.name}</b>}
          <div className="row" style={{ alignItems: "center" }}>
            <Link className="tag" href="/app/billing">{sub.plans.name} · {left} credits left</Link>
            <span className="dim">{profile.full_name || profile.email}</span>
            <form action={signOut}><button className="btn line small">Sign out</button></form>
          </div>
        </div>
        {sub.status !== "active" && <p className="note bad" style={{ margin: 16 }}>Your subscription is {sub.status.replace("_", " ")}. AI actions are paused. <Link href="/app/billing"><u>Open billing</u></Link></p>}
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
