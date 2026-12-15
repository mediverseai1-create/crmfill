import { metered } from "@/lib/metered";
import { generateJson, S } from "@/lib/gemini";
import { postWebhook } from "@/lib/safe-url";

export const POST = (req: Request) => metered(req, async ({ db, orgId, org }, body) => {
  const { data: agent } = await db.from("agents").select("*").eq("id", body.id).eq("org_id", orgId).single();
  if (!agent) throw new Error("Agent not found");
  const { data: convos } = await db.from("conversations").select("title,occurred_at,analysis,transcript").eq("org_id", orgId).eq("status", "ready").order("occurred_at", { ascending: false }).limit(15);
  if (!convos?.length) throw new Error("This agent needs at least one analyzed conversation.");
  const { output } = await generateJson<{ output: string }>(
    `You are the sales agent "${agent.name}". Follow these instructions from the workspace owner:\n${agent.instructions}\nReply in plain text.`,
    [{ text: convos.map((c) => `## ${c.title} (${c.occurred_at.slice(0, 10)})\n${JSON.stringify(c.analysis)}\n${c.transcript.slice(0, 5000)}`).join("\n\n") }],
    S.obj({ output: S.str }),
  );
  let delivered = false;
  if (agent.send_to_webhook && org.webhook_url) delivered = await postWebhook(org.webhook_url, `${agent.name}\n\n${output}`).catch(() => false);
  await db.from("agent_runs").insert({ org_id: orgId, agent_id: agent.id, output, delivered });
  return { output, delivered };
});
