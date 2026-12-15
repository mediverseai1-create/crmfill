import { redirect } from "next/navigation";
import { getContext } from "@/lib/session";
import { PLANS } from "@/lib/plans";
import { day } from "../shared";

export default async function Page({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const { orgId, sub, role } = await getContext();
  const link = (url: string) => { const u = new URL(url); u.searchParams.set("client_reference_id", orgId); return u.toString(); };
  const { checkout } = await searchParams;
  const want = PLANS.find((p) => p.id === checkout);
  if (want && role === "owner" && sub.plan_id !== want.id) redirect(link(want.link));
  const used = Math.min(100, (sub.credits_used / sub.plans.credits) * 100);
  return (
    <>
      <h1>Billing</h1>
      <section className="panel"><h2>{sub.plans.name} <span className={`tag ${sub.status === "active" ? "good" : "bad"}`}>{sub.status}</span></h2>
        <p>{sub.credits_used} of {sub.plans.credits} AI credits used{sub.plan_id === "trial" ? " (trial credits do not reset)" : ` since ${day(sub.period_start)}`}.</p>
        <div className="meter"><i style={{ width: `${used}%` }} /></div>
      </section>
      <div className="pricing">
        {PLANS.map((p) => (
          <div className="price" key={p.id}><h4>{p.name}</h4><p><strong>${p.price}</strong> <span className="dim">/ month</span></p><ul className="bul">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {sub.plan_id === p.id && sub.status === "active" ? <span className="tag good">Current plan</span> : role === "owner" ? <a className="btn" href={link(p.link)}>Upgrade to {p.name}</a> : <span className="dim">Ask your workspace owner to upgrade.</span>}
          </div>
        ))}
      </div>
      <p className="note">Your plan changes only after Stripe confirms the payment to our server. Refresh this page a minute after paying. If it has not changed, check that the payment completed in Stripe. To change or cancel an existing subscription, use the link in your Stripe receipt before buying another.</p>
    </>
  );
}
