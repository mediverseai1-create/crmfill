"use server";
import { z } from "zod";
import { configured, supabaseServer } from "@/lib/supabase/server";

const Lead = z.object({ kind: z.enum(["demo", "contact", "partner"]), email: z.email().max(200), name: z.string().max(120), company: z.string().max(160), message: z.string().max(4000), website: z.string().max(0) });

export async function sendLead(_: unknown, form: FormData) {
  const parsed = Lead.safeParse(Object.fromEntries(["kind", "email", "name", "company", "message", "website"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!parsed.success) return { ok: false, message: "Please check your email address and try again." };
  if (!configured()) return { ok: false, message: "This form is not connected yet, so your message was not sent." };
  const { website: _trap, ...row } = parsed.data;
  const { error } = await (await supabaseServer()).from("leads").insert(row);
  return error ? { ok: false, message: "We could not save that. Please try again." } : { ok: true, message: "Thank you. Your message has been received." };
}
