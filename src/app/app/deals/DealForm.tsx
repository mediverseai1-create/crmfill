import { STAGES } from "@/lib/forecast";
import { saveDeal } from "../actions";

type Deal = { id?: string; name?: string; company?: string; contact_email?: string; amount?: number; stage?: string; close_date?: string | null };
export default function DealForm({ deal = {} }: { deal?: Deal }) {
  return (
    <form action={saveDeal} className="row">
      {deal.id && <input type="hidden" name="id" value={deal.id} />}
      <label className="field">Deal name<input name="name" required maxLength={160} defaultValue={deal.name} /></label>
      <label className="field">Company<input name="company" maxLength={160} defaultValue={deal.company} /></label>
      <label className="field">Contact email<input name="contact_email" type="email" defaultValue={deal.contact_email} /></label>
      <label className="field">Amount (USD)<input name="amount" type="number" min="0" step="0.01" defaultValue={deal.amount} /></label>
      <label className="field">Stage<select name="stage" defaultValue={deal.stage ?? "discovery"}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label className="field">Close date<input name="close_date" type="date" defaultValue={deal.close_date ?? ""} /></label>
      <button className="btn">{deal.id ? "Save" : "Add deal"}</button>
    </form>
  );
}
