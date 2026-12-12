-- CRMFill schema. Run once in the Supabase SQL editor.

create table public.plans (
  id text primary key,
  name text not null,
  price_cents int not null,
  credits int not null,
  seats int not null
);
insert into public.plans values
  ('trial','Free trial',0,5,2),
  ('starter','Starter',4700,100,3),
  ('growth','Growth',5700,300,10),
  ('scale','Scale',9700,1000,25);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  webhook_url text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '',
  current_org_id uuid references public.organizations on delete set null
);

create table public.memberships (
  org_id uuid not null references public.organizations on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  email text not null check (email = lower(email)),
  created_at timestamptz not null default now(),
  unique (org_id, email)
);

create table public.subscriptions (
  org_id uuid primary key references public.organizations on delete cascade,
  plan_id text not null default 'trial' references public.plans,
  status text not null default 'active' check (status in ('active','past_due','canceled')),
  credits_used int not null default 0,
  period_start timestamptz not null default now(),
  stripe_customer_id text,
  stripe_subscription_id text,
  updated_at timestamptz not null default now()
);

create table public.billing_events (
  id text primary key,
  type text not null,
  org_id uuid,
  created_at timestamptz not null default now()
);

create table public.crm_fields (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  key text not null check (key ~ '^[a-z][a-z0-9_]{0,39}$'),
  label text not null check (char_length(label) between 1 and 60),
  hint text not null default '' check (char_length(hint) <= 300),
  position int not null default 0,
  unique (org_id, key)
);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  company text not null default '',
  contact_email text not null default '',
  amount numeric(14,2) not null default 0 check (amount >= 0),
  stage text not null default 'discovery'
    check (stage in ('discovery','demo','proposal','negotiation','won','lost')),
  close_date date,
  health int not null default 50 check (health between 0 and 100),
  fields jsonb not null default '{}',
  last_activity_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  created_by uuid references public.profiles on delete set null,
  deal_id uuid,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null default 'call' check (kind in ('call','email','meeting','note')),
  occurred_at timestamptz not null default now(),
  transcript text not null default '' check (char_length(transcript) <= 200000),
  audio_path text,
  status text not null default 'pending' check (status in ('pending','processing','ready','failed')),
  error text,
  analysis jsonb,
  created_at timestamptz not null default now(),
  unique (id, org_id),
  foreign key (deal_id, org_id) references public.deals (id, org_id) on delete set null (deal_id),
  check (audio_path is null or audio_path like org_id::text || '/%')
);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  conversation_id uuid not null,
  field_key text not null,
  value text not null,
  quote text not null default '',
  verified boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  foreign key (conversation_id, org_id) references public.conversations (id, org_id) on delete cascade
);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  conversation_id uuid,
  recipient text not null default '',
  subject text not null,
  body text not null,
  status text not null default 'draft' check (status in ('draft','approved','sent','discarded')),
  created_at timestamptz not null default now(),
  foreign key (conversation_id, org_id) references public.conversations (id, org_id) on delete cascade
);

create table public.scorecards (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  criteria jsonb not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  conversation_id uuid not null,
  scorecard_id uuid not null,
  overall numeric(3,1) not null check (overall between 0 and 5),
  results jsonb not null,
  created_at timestamptz not null default now(),
  foreign key (conversation_id, org_id) references public.conversations (id, org_id) on delete cascade,
  foreign key (scorecard_id, org_id) references public.scorecards (id, org_id) on delete cascade
);

create table public.agents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  instructions text not null check (char_length(instructions) between 10 and 4000),
  send_to_webhook boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  agent_id uuid not null,
  output text not null,
  delivered boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (agent_id, org_id) references public.agents (id, org_id) on delete cascade
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  question text not null,
  answer text not null,
  sources jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  title text not null,
  href text not null default '/app',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations on delete cascade,
  name text not null,
  key_hash text not null unique,
  last4 text not null,
  created_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('demo','contact','partner')),
  email text not null check (char_length(email) between 5 and 200),
  name text not null default '' check (char_length(name) <= 120),
  company text not null default '' check (char_length(company) <= 160),
  message text not null default '' check (char_length(message) <= 4000),
  created_at timestamptz not null default now()
);

create index on public.memberships (user_id);
create index on public.deals (org_id, stage);
create index on public.conversations (org_id, occurred_at desc);
create index on public.suggestions (org_id, status);
create index on public.follow_ups (org_id, created_at desc);
create index on public.scores (org_id, created_at desc);
create index on public.agent_runs (org_id, created_at desc);
create index on public.notifications (org_id, read);

-- Helpers (security definer avoids recursive policies)
create function public.is_member(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where org_id = o and user_id = auth.uid());
$$;
create function public.is_owner(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships where org_id = o and user_id = auth.uid() and role = 'owner');
$$;

-- Workspace bootstrap for each new user
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  insert into organizations (name)
    values (left(coalesce(nullif(trim(new.raw_user_meta_data->>'company'),''), 'My workspace'), 120))
    returning id into o;
  insert into profiles (id, email, full_name, current_org_id)
    values (new.id, lower(new.email), left(coalesce(new.raw_user_meta_data->>'full_name',''),120), o);
  insert into memberships (org_id, user_id, role) values (o, new.id, 'owner');
  insert into subscriptions (org_id) values (o);
  insert into crm_fields (org_id, key, label, hint, position) values
    (o,'metrics','Metrics','Measurable outcome the buyer wants',1),
    (o,'economic_buyer','Economic buyer','Who controls the budget',2),
    (o,'decision_criteria','Decision criteria','What the buyer will judge on',3),
    (o,'decision_process','Decision process','Steps and people needed to approve',4),
    (o,'pain','Pain','The problem driving the purchase',5),
    (o,'champion','Champion','Person arguing for us internally',6),
    (o,'competitors','Competitors','Other options being considered',7),
    (o,'next_step','Next step','Agreed next action and date',8);
  insert into scorecards (org_id, name, criteria, is_default) values
    (o,'MEDDIC','["Metrics","Economic buyer","Decision criteria","Decision process","Identify pain","Champion"]',true),
    (o,'BANT','["Budget","Authority","Need","Timeline"]',false);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Join workspaces that invited this confirmed email, within the seat limit.
-- The current workspace is never changed, so nobody is moved into a stranger's space unnoticed.
create function public.accept_invites() returns int
language plpgsql security definer set search_path = public as $$
declare i record; mail text; n int := 0; lim int;
begin
  select lower(email) into mail from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if mail is null then return 0; end if;
  for i in select * from invites where email = mail loop
    select p.seats into lim from subscriptions s join plans p on p.id = s.plan_id where s.org_id = i.org_id for update of s;
    if (select count(*) from memberships where org_id = i.org_id) < lim then
      insert into memberships (org_id, user_id) values (i.org_id, auth.uid()) on conflict do nothing;
      delete from invites where id = i.id;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- Atomic usage metering. Trial never resets; paid plans reset every month.
create function public.consume_credit(o uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare s subscriptions; lim int;
begin
  if not is_member(o) then return false; end if;
  select * into s from subscriptions where org_id = o for update;
  if s.status <> 'active' then return false; end if;
  if s.plan_id <> 'trial' and s.period_start < now() - interval '1 month' then
    update subscriptions set credits_used = 0, period_start = now() where org_id = o;
    s.credits_used := 0;
  end if;
  select credits into lim from plans where id = s.plan_id;
  if s.credits_used >= lim then return false; end if;
  update subscriptions set credits_used = credits_used + 1 where org_id = o;
  return true;
end $$;

create function public.refund_credit(o uuid) returns void
language sql security definer set search_path = public as $$
  update subscriptions set credits_used = greatest(credits_used - 1, 0) where org_id = o;
$$;
revoke execute on function public.refund_credit(uuid) from public, anon, authenticated;
grant execute on function public.refund_credit(uuid) to service_role;

-- Row level security
do $$
declare t text;
begin
  foreach t in array array['plans','organizations','profiles','memberships','invites','subscriptions','billing_events',
    'crm_fields','deals','conversations','suggestions','follow_ups','scorecards','scores','agents','agent_runs',
    'questions','notifications','api_keys','leads'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  -- Workspace data: full access for members of that workspace only
  foreach t in array array['crm_fields','deals','conversations','suggestions','follow_ups','scorecards','scores',
    'agents','agent_runs','questions','notifications'] loop
    execute format('create policy member_all on public.%I for all to authenticated using (public.is_member(org_id)) with check (public.is_member(org_id))', t);
  end loop;
end $$;

create policy read_plans on public.plans for select to anon, authenticated using (true);
create policy org_read on public.organizations for select to authenticated using (public.is_member(id));
create policy org_update on public.organizations for update to authenticated using (public.is_owner(id)) with check (public.is_owner(id));
create policy profile_read on public.profiles for select to authenticated using (
  id = auth.uid() or exists (select 1 from public.memberships m where m.user_id = profiles.id and public.is_member(m.org_id)));
create policy profile_update on public.profiles for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and (current_org_id is null or public.is_member(current_org_id)));
revoke update on public.profiles from authenticated;
grant update (full_name, current_org_id) on public.profiles to authenticated;
create policy member_read on public.memberships for select to authenticated using (public.is_member(org_id));
create policy member_remove on public.memberships for delete to authenticated using (public.is_owner(org_id) and role <> 'owner');
create policy invite_owner on public.invites for all to authenticated using (public.is_owner(org_id)) with check (public.is_owner(org_id));
create policy sub_read on public.subscriptions for select to authenticated using (public.is_member(org_id));
create policy keys_owner on public.api_keys for all to authenticated using (public.is_owner(org_id)) with check (public.is_owner(org_id));
create policy lead_insert on public.leads for insert to anon, authenticated with check (true);

-- Private bucket for call recordings, one folder per workspace
insert into storage.buckets (id, name, public, file_size_limit)
  values ('recordings', 'recordings', false, 15728640) on conflict (id) do nothing;
create policy recordings_member on storage.objects for all to authenticated
  using (bucket_id = 'recordings' and public.is_member(((storage.foldername(name))[1])::uuid))
  with check (bucket_id = 'recordings' and public.is_member(((storage.foldername(name))[1])::uuid));
