import { createHash } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/server";
import { canUseMcp } from "@/lib/plans";

// Minimal read-only Model Context Protocol server (streamable HTTP, JSON responses).
const TOOLS = [
  { name: "list_deals", description: "List deals with stage, amount, health and CRM fields", inputSchema: { type: "object", properties: { stage: { type: "string" } } } },
  { name: "search_conversations", description: "Search conversations by text in title or transcript", inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "get_conversation", description: "Get one conversation with transcript and analysis", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
];

export async function POST(req: Request) {
  const db = supabaseAdmin();
  if (!db) return Response.json({ error: "Service temporarily unavailable" }, { status: 503 });
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const { data: key } = await db.from("api_keys").select("org_id").eq("key_hash", createHash("sha256").update(token).digest("hex")).maybeSingle();
  if (!key) return Response.json({ error: "Invalid API key" }, { status: 401 });
  const { data: sub } = await db.from("subscriptions").select("plan_id,status").eq("org_id", key.org_id).single();
  if (!sub || sub.status !== "active" || !canUseMcp(sub.plan_id)) return Response.json({ error: "MCP requires an active Scale plan" }, { status: 403 });

  const msg = await req.json().catch(() => null);
  if (!msg?.method) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  if (msg.id === undefined) return new Response(null, { status: 202 });
  const reply = (result: object) => Response.json({ jsonrpc: "2.0", id: msg.id, result });
  if (msg.method === "initialize") return reply({ protocolVersion: "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "crmfill", version: "1.0.0" } });
  if (msg.method === "ping") return reply({});
  if (msg.method === "tools/list") return reply({ tools: TOOLS });
  if (msg.method !== "tools/call") return Response.json({ jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "Unknown method" } });

  const { name, arguments: args = {} } = msg.params ?? {};
  let data: unknown;
  if (name === "list_deals") {
    let q = db.from("deals").select("id,name,company,amount,stage,health,close_date,fields").eq("org_id", key.org_id).limit(100);
    if (args.stage) q = q.eq("stage", args.stage);
    data = (await q).data;
  } else if (name === "search_conversations") {
    const term = String(args.query ?? "").replace(/[^\p{L}\p{N} ]/gu, " ").slice(0, 80);
    data = (await db.from("conversations").select("id,title,occurred_at,analysis").eq("org_id", key.org_id).or(`title.ilike.%${term}%,transcript.ilike.%${term}%`).limit(20)).data;
  } else if (name === "get_conversation") {
    data = (await db.from("conversations").select("title,occurred_at,transcript,analysis").eq("org_id", key.org_id).eq("id", String(args.id)).maybeSingle()).data;
  } else return reply({ isError: true, content: [{ type: "text", text: "Unknown tool" }] });
  return reply({ content: [{ type: "text", text: JSON.stringify(data ?? null) }] });
}
