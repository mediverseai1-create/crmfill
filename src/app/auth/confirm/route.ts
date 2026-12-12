import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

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
  return NextResponse.redirect(new URL(error ? "/login?error=link" : safe, base));
}
