import { supabaseAdmin } from "@/lib/supabase/server";
import { verifyStripeSignature } from "@/lib/stripe-signature";
import { planByAmount } from "@/lib/plans";

// Paid access is granted only here, from a signed Stripe event.
export async function POST(req: Request) {
  const body = await req.text();
  if (!verifyStripeSignature(body, req.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET ?? "")) return new Response("Bad signature", { status: 400 });
  const db = supabaseAdmin();
  if (!db) return new Response("Service temporarily unavailable", { status: 503 });
  const event = JSON.parse(body);
  const o = event.data.object;
  const { data: seen } = await db.from("billing_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return Response.json({ received: true });

  let orgId: string | null = null;
  const now = new Date().toISOString();
  let error;
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const plan = planByAmount(o.amount_subtotal);
    orgId = /^[0-9a-f-]{36}$/i.test(o.client_reference_id ?? "") ? o.client_reference_id : null;
    if (o.payment_status === "paid" && plan && orgId) {
      ({ error } = await db.from("subscriptions").update({ plan_id: plan.id, status: "active", credits_used: 0, period_start: now, stripe_customer_id: o.customer, stripe_subscription_id: o.subscription, updated_at: now }).eq("org_id", orgId));
    } else console.warn("Unmatched checkout", event.id, o.amount_subtotal, orgId);
  } else if (event.type === "customer.subscription.deleted") {
    ({ error } = await db.from("subscriptions").update({ status: "canceled", updated_at: now }).eq("stripe_subscription_id", o.id));
  } else if (event.type === "invoice.payment_failed") {
    ({ error } = await db.from("subscriptions").update({ status: "past_due", updated_at: now }).eq("stripe_customer_id", o.customer));
  } else if (event.type === "invoice.paid") {
    ({ error } = await db.from("subscriptions").update({ status: "active", updated_at: now }).eq("stripe_customer_id", o.customer));
  }
  if (error) return new Response("Database error", { status: 500 });
  await db.from("billing_events").insert({ id: event.id, type: event.type, org_id: orgId });
  return Response.json({ received: true });
}
