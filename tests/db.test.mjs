// Runs the real migration in an embedded Postgres with minimal Supabase stubs.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
let orgA, orgB;

async function as(user, fn) {
  await db.exec(`set role authenticated; select set_config('app.uid','${user}',false);`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true),'')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
    create table storage.objects (bucket_id text, name text);
    create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
  `);
  // No default grants are stubbed: the migrations must grant everything themselves.
  for (const file of ["0001_init.sql", "0002_grants.sql"]) await db.exec(readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"));
  await db.query("insert into auth.users (id,email,email_confirmed_at) values ($1,'a@x.test',now()),($2,'b@x.test',now())", [A, B]);
  const org = async (u) => (await db.query("select current_org_id o from profiles where id=$1", [u])).rows[0].o;
  orgA = await org(A); orgB = await org(B);
});

test("signup creates a workspace with defaults", async () => {
  const r = await as(A, () => db.query("select (select count(*) from crm_fields)::int f, (select count(*) from scorecards)::int s"));
  assert.deepEqual(r.rows[0], { f: 8, s: 2 });
});

test("one workspace cannot read or write another", async () => {
  await as(A, () => db.query("insert into deals (org_id,name) values ($1,'Secret')", [orgA]));
  const seen = await as(B, () => db.query("select * from deals"));
  assert.equal(seen.rows.length, 0);
  await assert.rejects(as(B, () => db.query("insert into deals (org_id,name) values ($1,'x')", [orgA])), /row-level security/);
});

test("a row cannot point at another workspace's deal", async () => {
  const d = (await db.query("select id from deals where org_id=$1", [orgA])).rows[0].id;
  await assert.rejects(as(B, () => db.query("insert into conversations (org_id,deal_id,title) values ($1,$2,'t')", [orgB, d])), /foreign key/);
});

test("users cannot change their own plan or join by editing their profile", async () => {
  await assert.rejects(as(A, () => db.query("update subscriptions set plan_id='scale'")), /permission denied/);
  assert.equal((await db.query("select plan_id from subscriptions where org_id=$1", [orgA])).rows[0].plan_id, "trial");
  await assert.rejects(as(B, () => db.query("update profiles set current_org_id=$1 where id=$2", [orgA, B])), /row-level security/);
});

test("trial credits stop at five and cannot be self-refunded", async () => {
  const results = [];
  for (let i = 0; i < 6; i++) results.push((await as(A, () => db.query("select consume_credit($1) ok", [orgA]))).rows[0].ok);
  assert.deepEqual(results, [true, true, true, true, true, false]);
  await assert.rejects(as(A, () => db.query("select refund_credit($1)", [orgA])), /permission denied/);
  assert.equal((await as(B, () => db.query("select consume_credit($1) ok", [orgA]))).rows[0].ok, false);
});

test("invites are accepted only by the invited, confirmed email", async () => {
  await as(A, () => db.query("insert into invites (org_id,email) values ($1,'b@x.test')", [orgA]));
  assert.equal((await as(B, () => db.query("select accept_invites() n"))).rows[0].n, 1);
  assert.equal((await as(B, () => db.query("select count(*)::int n from deals"))).rows[0].n, 1);
  assert.equal((await db.query("select current_org_id o from profiles where id=$1", [B])).rows[0].o, orgB, "invite must not switch the current workspace");
});

test("visitors can read plans and send a lead, and nothing else", async () => {
  await db.exec("set role anon");
  try {
    assert.equal((await db.query("select count(*)::int n from plans")).rows[0].n, 4);
    await db.query("insert into leads (kind,email) values ('demo','v@x.test')");
    await assert.rejects(db.query("select * from leads"), /permission denied/);
    await assert.rejects(db.query("select * from deals"), /permission denied/);
  } finally { await db.exec("reset role"); }
});
