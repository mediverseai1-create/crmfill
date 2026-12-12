import Link from "next/link";
import { getContext } from "@/lib/session";
import { addField, invite, remove, removeMember, saveWorkspace } from "../actions";

export default async function Page() {
  const { db, orgId, org, role, profile, user, sub } = await getContext();
  const [{ data: members }, { data: invites }, { data: fields }] = await Promise.all([
    db.from("memberships").select("user_id,role,profiles(full_name,email)").eq("org_id", orgId),
    db.from("invites").select("id,email").eq("org_id", orgId),
    db.from("crm_fields").select("*").eq("org_id", orgId).order("position"),
  ]);
  const owner = role === "owner";
  return (
    <>
      <h1>Settings</h1>
      <form action={saveWorkspace} className="panel"><h2>Profile and workspace</h2>
        <p className="dim">Signed in as {profile.email}. <Link href="/reset-password"><u>Change password</u></Link></p>
        <label className="field">Your name<input name="full_name" defaultValue={profile.full_name} maxLength={120} /></label>
        {owner && <label className="field">Workspace name<input name="org_name" defaultValue={org.name} maxLength={120} /></label>}
        <button className="btn">Save</button>
      </form>
      <section className="panel"><h2>People ({members?.length ?? 0} of {sub.plans.seats})</h2>
        <table><tbody>{members?.map((m) => { const p = m.profiles as unknown as { full_name: string; email: string }; return <tr key={m.user_id}><td>{p.full_name || p.email}<br /><span className="dim">{p.email}</span></td><td>{m.role}</td><td>{owner && m.user_id !== user.id && <form action={removeMember}><input type="hidden" name="user_id" value={m.user_id} /><button className="btn line small">Remove</button></form>}</td></tr>; })}</tbody></table>
        {owner && <form action={invite} className="row"><label className="field">Invite by email<input name="email" type="email" required /></label><button className="btn small">Invite</button></form>}
        {owner && <p className="dim" style={{ fontSize: 13 }}>No email is sent. Ask your colleague to sign up or sign in with this address, then choose this workspace from the switcher at the top.</p>}
        {owner && invites?.map((i) => <form key={i.id} action={remove} className="row"><input type="hidden" name="table" value="invites" /><input type="hidden" name="id" value={i.id} /><span>{i.email} (waiting)</span><button className="btn line small">Cancel</button></form>)}
      </section>
      <section className="panel"><h2>CRM fields</h2>
        <table><tbody>{fields?.map((f) => <tr key={f.id}><td>{f.label}</td><td className="dim">{f.hint}</td><td><form action={remove}><input type="hidden" name="table" value="crm_fields" /><input type="hidden" name="id" value={f.id} /><button className="btn line small">Delete</button></form></td></tr>)}</tbody></table>
        <form action={addField} className="row"><label className="field">Label<input name="label" required maxLength={60} /></label><label className="field">What belongs in it<input name="hint" maxLength={300} /></label><button className="btn small">Add field</button></form>
      </section>
    </>
  );
}
