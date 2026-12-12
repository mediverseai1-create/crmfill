import { metered } from "@/lib/metered";
import { generateJson, S } from "@/lib/gemini";

export const POST = (req: Request) => metered(req, async ({ db, orgId }, body) => {
  const question = String(body.question ?? "").trim().slice(0, 1000);
  if (question.length < 3) throw new Error("Type a question first.");
  const [{ data: convos }, { data: deals }] = await Promise.all([
    db.from("conversations").select("id,title,occurred_at,transcript,analysis,deal_id").eq("org_id", orgId).eq("status", "ready").order("occurred_at", { ascending: false }).limit(40),
    db.from("deals").select("id,name,company,amount,stage,health,close_date,fields").eq("org_id", orgId).limit(200),
  ]);
  if (!convos?.length && !deals?.length) throw new Error("Add a conversation or a deal first, then ask about it.");
  const context = convos?.map((c, i) => `[${i + 1}] ${c.title} (${c.occurred_at.slice(0, 10)}) deal=${c.deal_id ?? "none"}\n${JSON.stringify(c.analysis)}\n${c.transcript.slice(0, 4000)}`).join("\n\n");
  const out = await generateJson<{ answer: string; sources: number[] }>(
    "Answer the sales question using only the records given. Cite conversation numbers in `sources`. If the records do not answer it, say so.",
    [{ text: `Deals:\n${JSON.stringify(deals)}\n\nConversations:\n${context}\n\nQuestion: ${question}` }],
    S.obj({ answer: S.str, sources: S.arr(S.num) }),
  );
  const sources = [...new Set(out.sources)].flatMap((n) => (convos?.[n - 1] ? [{ id: convos[n - 1].id, title: convos[n - 1].title }] : []));
  await db.from("questions").insert({ org_id: orgId, question, answer: out.answer, sources });
  return { answer: out.answer, sources };
});
