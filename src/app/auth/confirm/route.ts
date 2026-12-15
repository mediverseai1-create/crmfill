import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const next = q.get("next") ?? "/app";
  const safe = /^\/(?![/\\])/.test(next) ? next : "/app";
  const db = await supabaseServer();
  const code = q.get("code"), token_hash = q.get("token_hash"), type = q.get("type") as EmailOtpType | null;
  const { error } = code ? await db.auth.exchangeCodeForSession(code)
    : token_hash && type ? await db.auth.verifyOtp({ token_hash, type })
    : { error: new Error("missing") };
  const base = process.env.NEXT_PUBLIC_SITE_URL || req.url;
  // A plan picked on the pricing page continues to checkout once the address is confirmed.
  const plan = !error && safe === "/app" ? (await db.auth.getUser()).data.user?.user_metadata?.plan : null;
  const to = PLANS.some((p) => p.id === plan) ? `/app/billing?checkout=${plan}` : safe;
  return NextResponse.redirect(new URL(error ? "/login?error=link" : to, base));
}
