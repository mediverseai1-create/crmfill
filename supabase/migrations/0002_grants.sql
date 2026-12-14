-- Table permissions. Required on Supabase projects that do not grant them automatically.
-- Row level security (0001) still decides which rows each person can reach. Safe to run again.
grant usage on schema public to anon, authenticated, service_role;

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

grant select on public.plans to anon, authenticated;
grant insert on public.leads to anon, authenticated;

grant select, insert, update, delete on
  public.crm_fields, public.deals, public.conversations, public.suggestions, public.follow_ups,
  public.scorecards, public.scores, public.agents, public.agent_runs, public.questions,
  public.notifications, public.invites, public.api_keys
  to authenticated;

grant select, update on public.organizations to authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, current_org_id) on public.profiles to authenticated;
grant select, delete on public.memberships to authenticated;
grant select on public.subscriptions to authenticated;

grant execute on function public.is_member(uuid), public.is_owner(uuid), public.accept_invites(), public.consume_credit(uuid)
  to authenticated, service_role;
revoke execute on function public.refund_credit(uuid) from public, anon, authenticated;
grant execute on function public.refund_credit(uuid) to service_role;
