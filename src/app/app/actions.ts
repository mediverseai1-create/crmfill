"use server";
import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getContext } from "@/lib/session";
import { STAGES, healthScore } from "@/lib/forecast";
import { parseCsv } from "@/lib/csv";

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const check = (error: { message: string } | null) => { if (error) { console.error(error.message); throw new Error("Could not save your change."); } };
const done = () => revalidatePath("/app", "layout");

const Deal = z.object({
  name: z.string().min(1).max(160), company: z.string().max(160), contact_email: z.union([z.literal(""), z.email()]),
  amount: z.coerce.number().min(0).max(1e11), stage: z.enum(STAGES), close_date: z.union([z.literal(""), z.iso.date()]),
});
const dealInput = (get: (k: string) => string) => {
  const d = Deal.parse({ name: get("name"), company: get("company"), contact_email: get("contact_email"), amount: get("amount") || 0, stage: get("stage") || "discovery", close_date: get("close_date") });
  return { ...d, close_date: d.close_date || null };
};

export async function saveDeal(f: FormData) {
  const { db, orgId } = await getContext();
  const row = dealInput((k) => str(f, k, 200)), id = str(f, "id");
  check(id ? (await db.from("deals").update(row).eq("id", id).eq("org_id", orgId)).error : (await db.from("deals").insert({ ...row, org_id: orgId })).error);
  done();
}
export async function deleteDeal(f: FormData) {
  const { db, orgId } = await getContext();
  check((await db.from("deals").delete().eq("id", str(f, "id")).eq("org_id", orgId)).error);
  done(); redirect("/app/deals");
}
export async function importDeals(f: FormData) {
  const { db, orgId } = await getContext();
  const file = f.get("file") as File | null;
  if (!file?.size || file.size > 900_000) redirect("/app/deals?problem=size");
  const rows = parseCsv(await file.text()).slice(0, 1000).flatMap((r) => {
    try { return [{ ...dealInput((k) => (r[k] ?? "").slice(0, 200)), org_id: orgId }]; } catch { return []; }
  });
  if (!rows.length) redirect("/app/deals?problem=rows");
  check((await db.from("deals").insert(rows)).error);
  done(); redirect(`/app/deals?imported=${rows.length}`);
}

export async function deleteConversation(f: FormData) {
  const { db, orgId } = await getContext();
  const { data: c } = await db.from("conversations").select("audio_path").eq("id", str(f, "id")).eq("org_id", orgId).single();
  if (c?.audio_path) await db.storage.from("recordings").remove([c.audio_path]);
  check((await db.from("conversations").delete().eq("id", str(f, "id")).eq("org_id", orgId)).error);
  done(); redirect("/app/conversations");
}

export async function decideSuggestion(f: FormData) {
  const { db, orgId } = await getContext();
  const id = str(f, "id"), approve = str(f, "decision") === "approve", value = str(f, "value", 1000);
  const { data: s } = await db.from("suggestions").select("*, conversations(deal_id)").eq("id", id).eq("org_id", orgId).eq("status", "pending").single();
  if (!s) return;
  if (approve) {
    const dealId = (s.conversations as unknown as { deal_id: string | null }).deal_id;
    if (!dealId) throw new Error("Link this conversation to a deal before approving fields.");
    const [{ data: deal }, { count }] = await Promise.all([
      db.from("deals").select("fields,last_activity_at").eq("id", dealId).single(),
      db.from("crm_fields").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    ]);
    const fields = { ...(deal?.fields ?? {}), [s.field_key]: value || s.value };
    const { data: convo } = await db.from("conversations").select("analysis").eq("id", s.conversation_id).single();
    const health = healthScore({ filledFields: Object.values(fields).filter(Boolean).length, totalFields: count ?? 0, daysIdle: deal?.last_activity_at ? Math.floor((Date.now() - +new Date(deal.last_activity_at)) / 864e5) : null, signals: convo?.analysis?.signals });
    check((await db.from("deals").update({ fields, health }).eq("id", dealId)).error);
  }
  check((await db.from("suggestions").update({ status: approve ? "approved" : "rejected", value: value || s.value }).eq("id", id)).error);
  done();
}

export async function saveFollowUp(f: FormData) {
  const { db, orgId } = await getContext();
  const status = z.enum(["draft", "approved", "sent", "discarded"]).parse(str(f, "status"));
  check((await db.from("follow_ups").update({ status, recipient: str(f, "recipient", 200), subject: str(f, "subject", 300), body: str(f, "body", 10000) }).eq("id", str(f, "id")).eq("org_id", orgId)).error);
  done();
}

export async function addScorecard(f: FormData) {
  const { db, orgId } = await getContext();
  const criteria = str(f, "criteria").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12);
  if (!str(f, "name") || !criteria.length) throw new Error("Give the scorecard a name and at least one criterion.");
  check((await db.from("scorecards").insert({ org_id: orgId, name: str(f, "name", 80), criteria })).error);
  done();
}
export async function setDefaultScorecard(f: FormData) {
  const { db, orgId } = await getContext();
  await db.from("scorecards").update({ is_default: false }).eq("org_id", orgId);
  check((await db.from("scorecards").update({ is_default: true }).eq("id", str(f, "id")).eq("org_id", orgId)).error);
  done();
}

export async function addAgent(f: FormData) {
  const { db, orgId } = await getContext();
  const instructions = str(f, "instructions", 4000);
  if (!str(f, "name") || instructions.length < 10) throw new Error("Give the agent a name and at least a sentence of instructions.");
  check((await db.from("agents").insert({ org_id: orgId, name: str(f, "name", 80), instructions, send_to_webhook: f.get("send") === "on" })).error);
  done();
}

export async function addField(f: FormData) {
  const { db, orgId } = await getContext();
  const label = str(f, "label", 60);
  const key = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^[^a-z]+|_+$/g, "").slice(0, 40);
  if (!key) throw new Error("Use a label that starts with a letter.");
  check((await db.from("crm_fields").insert({ org_id: orgId, key, label, hint: str(f, "hint", 300), position: 100 })).error);
  done();
}

// Delete from any simple workspace list. The table name is checked against a fixed set.
export async function remove(f: FormData) {
  const { db, orgId } = await getContext();
  const table = z.enum(["scorecards", "agents", "crm_fields", "invites", "api_keys"]).parse(str(f, "table"));
  check((await db.from(table).delete().eq("id", str(f, "id")).eq("org_id", orgId)).error);
  done();
}

export async function saveWorkspace(f: FormData) {
  const { db, orgId, user } = await getContext();
  check((await db.from("profiles").update({ full_name: str(f, "full_name", 120) }).eq("id", user.id)).error);
  if (f.has("org_name")) check((await db.from("organizations").update({ name: str(f, "org_name", 120) || "My workspace" }).eq("id", orgId)).error);
  done();
}
export async function saveWebhook(f: FormData) {
  const { db, orgId } = await getContext();
  const url = str(f, "webhook_url", 500);
  if (url && !z.url({ protocol: /^https$/ }).safeParse(url).success) throw new Error("The webhook must be an https address.");
  check((await db.from("organizations").update({ webhook_url: url || null }).eq("id", orgId)).error);
  done();
}
export async function invite(f: FormData) {
  const { db, orgId } = await getContext();
  const email = z.email().parse(str(f, "email", 200).toLowerCase());
  check((await db.from("invites").insert({ org_id: orgId, email })).error);
  done();
}
export async function removeMember(f: FormData) {
  const { db, orgId } = await getContext();
  check((await db.from("memberships").delete().eq("org_id", orgId).eq("user_id", str(f, "user_id"))).error);
  done();
}

export async function createApiKey(_: unknown, f: FormData) {
  const { db, orgId } = await getContext();
  const key = `crmf_${randomBytes(24).toString("hex")}`;
  const { error } = await db.from("api_keys").insert({ org_id: orgId, name: str(f, "name", 60) || "Assistant", key_hash: createHash("sha256").update(key).digest("hex"), last4: key.slice(-4) });
  done();
  return error ? { error: "Only workspace owners can create keys." } : { key };
}

export async function markRead() {
  const { db, orgId } = await getContext();
  await db.from("notifications").update({ read: true }).eq("org_id", orgId).eq("read", false);
  done();
}
export async function switchOrg(f: FormData) {
  const { db, user } = await getContext();
  check((await db.from("profiles").update({ current_org_id: str(f, "org") }).eq("id", user.id)).error);
  done(); redirect("/app");
}
export async function signOut() {
  const { db } = await getContext();
  await db.auth.signOut();
  redirect("/login");
}
