import { getContext } from "@/lib/session";
import { toCsv } from "@/lib/csv";

const TABLES = {
  deals: ["name", "company", "contact_email", "amount", "stage", "close_date", "health", "fields", "created_at"],
  conversations: ["title", "kind", "occurred_at", "status", "analysis"],
  follow_ups: ["recipient", "subject", "body", "status", "created_at"],
  scores: ["overall", "results", "created_at"],
};

export async function GET(req: Request) {
  const { db, orgId } = await getContext();
  const type = new URL(req.url).searchParams.get("type") as keyof typeof TABLES;
  if (!Object.hasOwn(TABLES, type)) return new Response("Unknown export", { status: 400 });
  const { data } = await db.from(type).select(TABLES[type].join(",")).eq("org_id", orgId).limit(5000);
  return new Response(toCsv((data ?? []) as unknown as Record<string, unknown>[], TABLES[type]), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="crmfill-${type}.csv"` },
  });
}
