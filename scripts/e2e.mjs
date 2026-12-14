// End-to-end check against a real Supabase project and a running server.
// Creates two temporary users and removes everything it created when it ends.
// Run:  node --env-file=.env.local scripts/e2e.mjs
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { createHmac, createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

const { NEXT_PUBLIC_SUPABASE_URL: URL_, NEXT_PUBLIC_SUPABASE_ANON_KEY: ANON, SUPABASE_SERVICE_ROLE_KEY: SERVICE } = process.env;
const BASE = process.env.E2E_BASE || "http://localhost:3000";
const admin = createClient(URL_, SERVICE, { auth: { persistSession: false } });
let failed = 0;
const ok = (name, pass, detail = "") => { console.log(`${pass ? "PASS" : "FAIL"} ${name}${pass || !detail ? "" : " -> " + detail}`); if (!pass) failed++; };
const users = [], orgs = [], paths = [], leads = [];

async function makeUser(tag) {
  const email = `e2e-${tag}-${randomBytes(4).toString("hex")}@example.com`, password = randomBytes(18).toString("base64url");
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `E2E ${tag}`, company: `E2E ${tag} Co` } });
  if (error) throw error;
  users.push(data.user.id);
  const jar = new Map();
  const db = createServerClient(URL_, ANON, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (l) => l.forEach((c) => jar.set(c.name, c.value)) } });
  const signIn = await db.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  await new Promise((r) => setTimeout(r, 500));
  const cookie = () => [...jar].map(([n, v]) => `${n}=${encodeURIComponent(v)}`).join("; ");
  const { data: profile, error: pe } = await db.from("profiles").select("current_org_id").single();
  if (pe) throw pe;
  orgs.push(profile.current_org_id);
  return { db, email, id: data.user.id, org: profile.current_org_id, cookie };
}

const get = (u, path) => fetch(BASE + path, { headers: { cookie: u.cookie() }, redirect: "manual" });
const api = async (u, path, body) => { const r = await fetch(BASE + path, { method: "POST", headers: { cookie: u.cookie(), "content-type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// Submits a rendered server-action form the way a browser without JavaScript would.
async function submit(u, path, match, values) {
  const html = await (await get(u, path)).text();
  const form = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map((m) => m[0]).find((f) => f.includes("$ACTION") && match(f));
  if (!form) throw new Error(`No matching form on ${path}`);
  const data = new FormData();
  for (const [tag] of form.matchAll(/<input\b[^>]*>/g)) {
    const name = tag.match(/\bname="([^"]*)"/)?.[1], type = tag.match(/\btype="([^"]*)"/)?.[1];
    if (name && (type === "hidden" || name.startsWith("$ACTION"))) data.append(unescape(name), unescape(tag.match(/\bvalue="([^"]*)"/)?.[1] ?? ""));
  }
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  const r = await fetch(BASE + path, { method: "POST", headers: { cookie: u.cookie(), origin: BASE }, body: data, redirect: "manual" });
  if (r.status >= 400) throw new Error(`Action on ${path} returned ${r.status}`);
}

try {
  const a = await makeUser("a"), b = await makeUser("b");
  const count = async (u, t) => (await u.db.from(t).select("*", { count: "exact", head: true })).count;
  ok("sign-up creates a workspace with 8 fields and 2 scorecards", (await count(a, "crm_fields")) === 8 && (await count(a, "scorecards")) === 2);

  for (const p of ["/app", "/app/conversations", "/app/deals", "/app/follow-ups", "/app/scorecards", "/app/agents", "/app/ask", "/app/forecast", "/app/reports", "/app/integrations", "/app/settings", "/app/billing", "/app/notifications"]) {
    const r = await get(a, p), html = await r.text();
    ok(`page ${p} renders when signed in`, r.status === 200 && !html.includes("That did not work"), String(r.status));
  }

  await submit(a, "/app/deals", (f) => f.includes('name="contact_email"'), { name: "Northwind rollout", company: "Northwind", contact_email: "alex@northwind.example", amount: "48000", stage: "proposal", close_date: "" });
  const deal = (await a.db.from("deals").select("*").single()).data;
  ok("add a deal through the form", deal?.name === "Northwind rollout" && Number(deal.amount) === 48000);
  ok("another workspace cannot see the deal", (await count(b, "deals")) === 0);
  const foreign = await b.db.from("deals").insert({ org_id: a.org, name: "intrusion" });
  ok("another workspace cannot write into it", Boolean(foreign.error));
  const selfUpgrade = await a.db.from("subscriptions").update({ plan_id: "scale" }).eq("org_id", a.org);
  ok("a user cannot upgrade their own plan", Boolean(selfUpgrade.error));

  const csv = new Blob(["name,company,amount,stage\r\nLumen renewal,Lumen,9000,demo\r\n"], { type: "text/csv" });
  await submit(a, "/app/deals", (f) => f.includes('type="file"'), { file: new File([csv], "d.csv", { type: "text/csv" }) });
  ok("import deals from CSV", (await count(a, "deals")) === 2);
  const exported = await (await get(a, "/api/export?type=deals")).text();
  ok("export deals to CSV", exported.includes("Northwind rollout") && exported.includes("Lumen renewal"));

  const transcript = `Rep: Thanks for joining, Alex. What is slowing your team down?
Alex: Onboarding a new hire takes six weeks and we want it under three. That is the whole reason we are looking.
Rep: Who signs off on the budget?
Alex: Our finance director, Priya Shah, approves anything over forty thousand dollars.
Alex: We are also talking to another vendor called Brightdesk.
Rep: What happens next?
Alex: Send me the pilot plan by Thursday, then our security team reviews it for two weeks.`;
  const convo = (await a.db.from("conversations").insert({ org_id: a.org, created_by: a.id, deal_id: deal.id, title: "Northwind discovery", transcript }).select("id").single()).data;
  const analysed = await api(a, "/api/analyze", { id: convo.id });
  ok("AI analyses a transcript", analysed.status === 200, JSON.stringify(analysed.body));
  const sugg = (await a.db.from("suggestions").select("*").eq("conversation_id", convo.id)).data ?? [];
  ok("field suggestions are saved", sugg.length >= 3, `${sugg.length}`);
  ok("most quotes are found word for word", sugg.filter((s) => s.verified).length >= Math.ceil(sugg.length * 0.7), `${sugg.filter((s) => s.verified).length}/${sugg.length}`);
  console.log("     suggested:", sugg.map((s) => `${s.field_key}=${s.value}`).join(" | ").slice(0, 600));
  ok("follow-up draft is saved", (await count(a, "follow_ups")) === 1);
  ok("scorecard result is saved", (await count(a, "scores")) === 1);
  const detail = await (await get(a, `/app/conversations/${convo.id}`)).text();
  ok("conversation page shows the suggestions", detail.includes("Suggested CRM fields") && detail.includes("Priya"));
  ok("another workspace cannot open it", (await get(b, `/app/conversations/${convo.id}`)).status === 404 || !(await (await get(b, `/app/conversations/${convo.id}`)).text()).includes("Priya"));

  if (sugg.length) {
    await submit(a, `/app/conversations/${convo.id}`, (f) => f.includes(sugg[0].id), { decision: "approve", value: sugg[0].value });
    const after = (await a.db.from("deals").select("fields,health").eq("id", deal.id).single()).data;
    ok("approving a field writes it to the deal", after.fields[sugg[0].field_key] === sugg[0].value);
  }
  const follow = (await a.db.from("follow_ups").select("*").single()).data;
  if (follow) {
    await submit(a, "/app/follow-ups", (f) => f.includes(follow.id), { recipient: follow.recipient, subject: "Edited subject", body: follow.body, status: "approved" });
    const row = (await a.db.from("follow_ups").select("subject,status").single()).data;
    ok("edit and approve a follow-up", row.subject === "Edited subject" && row.status === "approved");
  }

  if (existsSync(process.env.E2E_AUDIO ?? "")) {
    const path = `${a.org}/e2e.wav`;
    const up = await a.db.storage.from("recordings").upload(path, readFileSync(process.env.E2E_AUDIO), { contentType: "audio/wav" });
    paths.push(path);
    ok("upload a recording to private storage", !up.error, up.error?.message);
    ok("another workspace cannot download it", Boolean((await b.db.storage.from("recordings").download(path)).error));
    const rec = (await a.db.from("conversations").insert({ org_id: a.org, deal_id: deal.id, title: "Audio call", audio_path: path }).select("id").single()).data;
    const r = await api(a, "/api/analyze", { id: rec.id });
    const t = (await a.db.from("conversations").select("transcript").eq("id", rec.id).single()).data.transcript;
    ok("AI transcribes the recording", r.status === 200 && /budget|pilot|friday/i.test(t), JSON.stringify(r.body) + t.slice(0, 120));
  }

  const asked = await api(a, "/api/ask", { question: "Who approves the budget at Northwind?" });
  ok("Ask answers from the records", asked.status === 200 && /priya|finance/i.test(asked.body.answer), JSON.stringify(asked.body).slice(0, 300));

  await submit(a, "/app/agents", (f) => f.includes('name="instructions"'), { name: "Risk watch", instructions: "List the biggest risk in each recent conversation in one line each." });
  const agent = (await a.db.from("agents").select("id").single()).data;
  const run = await api(a, "/api/agents", { id: agent.id });
  ok("an agent runs", run.status === 200 && run.body.output.length > 10, JSON.stringify(run.body));

  const used = async () => (await a.db.from("subscriptions").select("credits_used").single()).data.credits_used;
  const spent = await used();
  const bad = await api(a, "/api/analyze", { id: "00000000-0000-0000-0000-000000000000" });
  ok("a failed AI request is refunded", bad.status === 502 && (await used()) === spent, `${bad.status} ${spent}->${await used()}`);
  while ((await a.db.rpc("consume_credit", { o: a.org })).data);
  ok("requests stop when credits run out", (await api(a, "/api/ask", { question: "Anything?" })).status === 402);

  if (process.env.STRIPE_WEBHOOK_SECRET) {
    const event = JSON.stringify({ id: `evt_e2e_${Date.now()}`, type: "checkout.session.completed", data: { object: { amount_subtotal: 9700, payment_status: "paid", client_reference_id: a.org, customer: `cus_e2e_${Date.now()}`, subscription: null } } });
    const t = Math.floor(Date.now() / 1000), sig = createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET).update(`${t}.${event}`).digest("hex");
    const send = (s) => fetch(`${BASE}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": `t=${t},v1=${s}` }, body: event });
    ok("webhook refuses a bad signature", (await send("0".repeat(64))).status === 400);
    ok("webhook accepts a signed payment", (await send(sig)).status === 200);
    const s = (await a.db.from("subscriptions").select("plan_id,credits_used").single()).data;
    ok("payment activates the Scale plan and resets credits", s.plan_id === "scale" && s.credits_used === 0, JSON.stringify(s));
    await admin.from("billing_events").delete().eq("org_id", a.org);

    const key = "crmf_" + randomBytes(24).toString("hex");
    await a.db.from("api_keys").insert({ org_id: a.org, name: "e2e", key_hash: createHash("sha256").update(key).digest("hex"), last4: key.slice(-4) });
    const mcp = async (k) => fetch(`${BASE}/api/mcp`, { method: "POST", headers: { authorization: `Bearer ${k}`, "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "list_deals", arguments: {} } }) });
    const good = await mcp(key);
    ok("MCP lists this workspace's deals", good.status === 200 && (await good.text()).includes("Northwind"));
    ok("MCP refuses a wrong key", (await mcp("crmf_wrong")).status === 401);
  }

  await submit(a, "/app/settings", (f) => f.includes('type="email"'), { email: b.email });
  await get(b, "/app");
  ok("an invited colleague joins the workspace", (await count(b, "deals")) === 2);
  ok("and stays in their own workspace until they switch", (await b.db.from("profiles").select("current_org_id").eq("id", b.id).single()).data.current_org_id === b.org);

  const leadEmail = `e2e-lead-${Date.now()}@example.com`;
  const anon = createClient(URL_, ANON, { auth: { persistSession: false } });
  leads.push(leadEmail);
  ok("a visitor can send the contact form data", !(await anon.from("leads").insert({ kind: "demo", email: leadEmail })).error);
  ok("a visitor cannot read leads", Boolean((await anon.from("leads").select("*")).error));
} catch (e) {
  ok("script completed", false, e.message);
} finally {
  if (paths.length) await admin.storage.from("recordings").remove(paths);
  for (const e of leads) await admin.from("leads").delete().eq("email", e);
  for (const id of users) await admin.auth.admin.deleteUser(id);
  for (const id of orgs) await admin.from("organizations").delete().eq("id", id);
  console.log(`\ncleaned up ${users.length} test users; ${failed} failure(s)`);
  process.exitCode = failed ? 1 : 0;
}
