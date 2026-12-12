"use client";
import { useActionState, useEffect, useRef } from "react";
import { sendLead } from "@/app/actions/lead";

export default function LeadForm({ kind, button }: { kind: "demo" | "contact" | "partner"; button: string }) {
  const [state, action, pending] = useActionState(sendLead, null);
  const email = useRef<HTMLInputElement>(null);
  useEffect(() => { if (email.current) email.current.value = sessionStorage.getItem("lead-email") ?? ""; }, []);
  if (state?.ok) return <p className="note" role="status">{state.message}</p>;
  return (
    <form action={action} className="form">
      <input type="hidden" name="kind" value={kind} />
      <input name="website" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
      <label className="field">Work email<input ref={email} name="email" type="email" required /></label>
      <label className="field">Name<input name="name" maxLength={120} /></label>
      <label className="field">Company<input name="company" maxLength={160} /></label>
      <label className="field">{kind === "demo" ? "What would you like to see?" : "Message"}<textarea name="message" rows={4} maxLength={4000} /></label>
      {state && <p className="note bad" role="alert">{state.message}</p>}
      <button className="btn" disabled={pending}>{pending ? "Sending..." : button}</button>
    </form>
  );
}
