import { generateJson, S } from "./gemini";
import { healthScore, type Signals } from "./forecast";
import type { getContext } from "./session";

export type Analysis = {
  transcript: string; summary: string; sentiment: string; topics: string[]; action_items: string[];
  signals: Signals; fields: { key: string; value: string; quote: string }[];
  follow_up: { subject: string; body: string }; scores: { criterion: string; score: number; evidence: string }[];
};

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const MIME: Record<string, string> = { mp3: "audio/mp3", wav: "audio/wav", m4a: "audio/mp4", mp4: "audio/mp4", ogg: "audio/ogg", webm: "audio/webm", aac: "audio/aac", flac: "audio/flac" };

export async function analyzeConversation(ctx: Awaited<ReturnType<typeof getContext>>, id: string) {
  const { db, orgId } = ctx;
  const { data: c } = await db.from("conversations").select("*").eq("id", id).eq("org_id", orgId).single();
  if (!c) throw new Error("Conversation not found");
  const [{ data: fields }, { data: card }] = await Promise.all([
    db.from("crm_fields").select("key,label,hint").eq("org_id", orgId).order("position"),
    db.from("scorecards").select("*").eq("org_id", orgId).eq("is_default", true).limit(1).maybeSingle(),
  ]);
  await db.from("conversations").update({ status: "processing", error: null }).eq("id", id);
  try {
    const parts: Parameters<typeof generateJson>[1] = [{ text: `CRM fields to fill (key: meaning):\n${fields?.map((f) => `${f.key}: ${f.label}. ${f.hint}`).join("\n")}\n\nScore each criterion 0-5: ${(card?.criteria as string[] | undefined)?.join(", ") ?? "none"}\nConversation type: ${c.kind}. Title: ${c.title}` }];
    if (c.audio_path && !c.transcript) {
      const { data: file, error } = await db.storage.from("recordings").download(c.audio_path);
      if (error || !file) throw new Error("Could not read the recording");
      parts.push({ inline_data: { mime_type: MIME[c.audio_path.split(".").pop()!.toLowerCase()] ?? "audio/mp3", data: Buffer.from(await file.arrayBuffer()).toString("base64") } });
      parts.push({ text: "Transcribe the recording in `transcript` with speaker labels, then analyze it." });
    } else {
      parts.push({ text: `<conversation>\n${c.transcript}\n</conversation>\nReturn an empty string for transcript.` });
    }
    const a = await generateJson<Analysis>(
      "You are a careful sales operations analyst. Every CRM field needs a short verbatim quote that supports it. Write the follow-up email in a plain, warm, specific voice.",
      parts,
      S.obj({
        transcript: S.str, summary: S.str, sentiment: { type: "STRING", enum: ["positive", "neutral", "negative"] },
        topics: S.arr(S.str), action_items: S.arr(S.str),
        signals: S.obj({ positive: S.arr(S.str), risks: S.arr(S.str) }),
        fields: S.arr(S.obj({ key: S.str, value: S.str, quote: S.str })),
        follow_up: S.obj({ subject: S.str, body: S.str }),
        scores: S.arr(S.obj({ criterion: S.str, score: S.num, evidence: S.str })),
      }),
    );
    const transcript = c.transcript || a.transcript;
    const keys = new Set(fields?.map((f) => f.key));
    const hay = norm(transcript);
    const found = a.fields.filter((f) => keys.has(f.key) && f.value.trim());

    // Replace earlier pending output so a re-run does not duplicate it.
    await db.from("suggestions").delete().eq("conversation_id", id).eq("status", "pending");
    await db.from("follow_ups").delete().eq("conversation_id", id).eq("status", "draft");
    await db.from("scores").delete().eq("conversation_id", id);
    if (found.length) await db.from("suggestions").insert(found.map((f) => ({ org_id: orgId, conversation_id: id, field_key: f.key, value: f.value, quote: f.quote, verified: Boolean(norm(f.quote)) && hay.includes(norm(f.quote)) })));
    const { data: deal } = c.deal_id ? await db.from("deals").select("*").eq("id", c.deal_id).single() : { data: null };
    if (a.follow_up.body) await db.from("follow_ups").insert({ org_id: orgId, conversation_id: id, recipient: deal?.contact_email ?? "", subject: a.follow_up.subject, body: a.follow_up.body });
    if (card && a.scores.length) {
      const results = a.scores.map((s) => ({ ...s, score: Math.max(0, Math.min(5, s.score)) }));
      await db.from("scores").insert({ org_id: orgId, conversation_id: id, scorecard_id: card.id, overall: Math.round((results.reduce((t, s) => t + s.score, 0) / results.length) * 10) / 10, results });
    }
    const { error } = await db.from("conversations").update({ status: "ready", transcript, analysis: { summary: a.summary, sentiment: a.sentiment, topics: a.topics, action_items: a.action_items, signals: a.signals } }).eq("id", id);
    if (error) throw new Error("Could not save the analysis");
    if (deal) {
      const health = healthScore({ filledFields: Object.values(deal.fields ?? {}).filter(Boolean).length, totalFields: fields?.length ?? 0, daysIdle: Math.floor((Date.now() - +new Date(c.occurred_at)) / 864e5), signals: a.signals });
      await db.from("deals").update({ health, last_activity_at: c.occurred_at }).eq("id", deal.id);
    }
    await db.from("notifications").insert({ org_id: orgId, title: `${found.length} field suggestions ready: ${c.title}`.slice(0, 200), href: `/app/conversations/${id}` });
    return { ok: true };
  } catch (e) {
    await db.from("conversations").update({ status: "failed", error: e instanceof Error ? e.message : "Analysis failed" }).eq("id", id);
    throw e;
  }
}
