import { redirect } from "next/navigation";
import { cache } from "react";
import { configured, supabaseServer } from "./supabase/server";

/** Signed-in user, their current workspace and plan. Redirects when signed out. */
export const getContext = cache(async () => {
  if (!configured()) redirect("/login?setup=1");
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  await db.rpc("accept_invites");
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).single();
  const { data: mine } = await db.from("memberships").select("org_id, role, organizations(name, webhook_url)").eq("user_id", user.id);
  const membership = mine?.find((m) => m.org_id === profile?.current_org_id) ?? mine?.[0];
  if (!profile || !membership) redirect("/login?setup=1");
  const orgId = membership.org_id as string;
  const { data: sub } = await db.from("subscriptions").select("*, plans(name, credits, seats)").eq("org_id", orgId).single();
  return {
    db, user, profile, orgId, role: membership.role as "owner" | "member",
    org: membership.organizations as unknown as { name: string; webhook_url: string | null },
    orgs: mine ?? [],
    sub: sub as { plan_id: string; status: string; credits_used: number; period_start: string; plans: { name: string; credits: number; seats: number } },
  };
});
