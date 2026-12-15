"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Logo } from "./ui";

type Mode = "login" | "signup" | "forgot" | "reset";
const COPY = { login: ["Welcome back.", "Sign in"], signup: ["Create your workspace.", "Create account"], forgot: ["Reset your password.", "Send reset link"], reset: ["Choose a new password.", "Save password"] };
const ready = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function AuthForm({ mode }: { mode: Mode }) {
  const [msg, setMsg] = useState<{ bad?: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const email = useRef<HTMLInputElement>(null);
  useEffect(() => { if (mode === "signup" && email.current) email.current.value = sessionStorage.getItem("lead-email") ?? ""; }, [mode]);
  useEffect(() => { if (new URLSearchParams(location.search).get("error")) setMsg({ bad: true, text: "That link has expired or was already used." }); }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setMsg(null);
    const auth = supabaseBrowser().auth, origin = location.origin;
    const next = new URLSearchParams(location.search).get("next") ?? "";
    const target = /^\/app(\/|$)/.test(next) ? next : "/app";
    const { data, error } =
      mode === "login" ? await auth.signInWithPassword({ email: f.email, password: f.password })
      : mode === "signup" ? await auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name, company: f.company, plan: new URLSearchParams(location.search).get("plan") ?? undefined }, emailRedirectTo: `${origin}/auth/confirm?next=/app` } })
      : mode === "forgot" ? await auth.resetPasswordForEmail(f.email, { redirectTo: `${origin}/auth/confirm?next=/reset-password` })
      : await auth.updateUser({ password: f.password });
    setBusy(false);
    if (error) return setMsg({ bad: true, text: error.message });
    if (mode === "forgot") return setMsg({ text: "If an account exists for that address, a reset link is on its way." });
    if (mode === "signup" && !(data as { session?: unknown }).session) return setMsg({ text: "Check your email to confirm your address, then sign in." });
    const plan = new URLSearchParams(location.search).get("plan");
    location.assign(plan && /^[a-z]+$/.test(plan) && target === "/app" ? `/app/billing?checkout=${plan}` : target);
  }

  return (
    <div className="auth">
      <div>
        <Link href="/"><Logo /></Link>
        <h2 style={{ fontSize: 32, textAlign: "center" }}>{COPY[mode][0]}</h2>
        {!ready && <p className="note bad">Sign-in is temporarily unavailable. Please try again shortly.</p>}
        <form className="form" style={{ maxWidth: 360 }} onSubmit={submit}>
          {mode === "signup" && <><label className="field">Your name<input name="name" required maxLength={120} autoComplete="name" /></label><label className="field">Company<input name="company" required maxLength={120} autoComplete="organization" /></label></>}
          {mode !== "reset" && <label className="field">Work email<input ref={email} name="email" type="email" required autoComplete="email" /></label>}
          {mode !== "forgot" && <label className="field">Password<input name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
          {msg && <p className={`note ${msg.bad ? "bad" : ""}`} role="status">{msg.text}</p>}
          <button className="btn" disabled={busy || !ready}>{busy ? "Please wait..." : COPY[mode][1]}</button>
        </form>
        <p className="dim" style={{ fontSize: 14 }}>
          {mode === "login" ? <><Link href="/forgot-password">Forgot password?</Link> · <Link href="/signup">Sign up</Link></> : <Link href="/login">Back to sign in</Link>}
        </p>
      </div>
      <div className="night" style={{ display: "grid", placeItems: "center", padding: 48 }}><p style={{ position: "relative", fontSize: 32, maxWidth: 420, lineHeight: 1.25 }}>“Every value comes with the evidence behind it.”</p></div>
    </div>
  );
}
