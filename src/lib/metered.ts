import { NextResponse } from "next/server";
import { getContext } from "./session";
import { supabaseAdmin } from "./supabase/server";

type Ctx = Awaited<ReturnType<typeof getContext>>;
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Charges one credit, runs the work, refunds if it throws. */
export async function metered(req: Request, work: (ctx: Ctx, body: Record<string, string>) => Promise<object>) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return fail("Cross-site request refused", 403);
  const ctx = await getContext();
  const body = await req.json().catch(() => ({}));
  const { data: allowed } = await ctx.db.rpc("consume_credit", { o: ctx.orgId });
  if (!allowed) return fail("You have used all the AI credits on your plan. Upgrade under Billing to continue.", 402);
  try {
    return NextResponse.json(await work(ctx, body));
  } catch (e) {
    await supabaseAdmin()?.rpc("refund_credit", { o: ctx.orgId });
    console.error(e);
    return fail(e instanceof Error ? e.message : "Something went wrong", 502);
  }
}
