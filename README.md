# CRMFill

Turns sales calls, meetings and emails into CRM field suggestions, follow-up drafts, scorecards and a forecast.
Next.js 16, React 19, TypeScript, Supabase, Google Gemini, Stripe Payment Links. No Vercel dependencies.

## Run locally
```powershell
npm install
```
Copy `.env.example` to `.env.local`, fill it in, then:
```powershell
npm run dev
```
Checks: `npm test` (logic and database security rules), `npm run typecheck`, `npm run build`.

## 1. Supabase
1. Create a project and run `supabase/migrations/0001_init.sql`, then `0002_grants.sql`, in the SQL editor.
2. Authentication > URL configuration: set Site URL to your domain and add `https://YOUR_DOMAIN/auth/confirm` (and `http://localhost:3000/auth/confirm`) to Redirect URLs.
3. Keep "Confirm email" switched on. Invitations rely on a confirmed address.
4. For real volume, configure your own SMTP sender.

Form submissions (demo, contact) are stored in the `leads` table. No email is sent; check the table.

## 2. Gemini
Set `GEMINI_API_KEY`. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`; if it is busy the app tries `gemini-3.1-flash-lite` and `gemini-flash-lite-latest`.
After changing models or keys, rerun the end-to-end check with the server running:
`node --env-file=.env.local scripts/e2e.mjs` (it creates two temporary users and removes them).

## 3. Stripe
The three links in `src/lib/plans.ts` are **test mode** links ($47, $57, $97).
1. Developers > Webhooks: add `https://YOUR_DOMAIN/api/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.deleted`.
2. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Make each link a **monthly recurring** price. A one-time link would grant monthly credits indefinitely.
4. Before launch, create live links and set `NEXT_PUBLIC_STRIPE_LINK_*`.

The app adds `client_reference_id` (the workspace) to the link; the webhook matches the plan by the pre-tax amount.
Manual activation, if ever needed (SQL editor):
```sql
update subscriptions set plan_id='growth', status='active', credits_used=0, period_start=now() where org_id='WORKSPACE_ID';
```

## 4. Hostinger (Node.js Web App)
Needs a plan that includes Node.js web apps (check in hPanel; typically Business or Cloud).
1. hPanel > Websites > Add website > Node.js Apps > import from GitHub, choose this repository, branch `main`.
2. Framework Next.js, Node **22**, build command `npm run build`, start command `npm start`, root directory `/`.
3. Add every variable from `.env.example` **before the first build**: `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.
4. Deploy, then check `/`, `/signup` and the runtime logs.

### Custom domain
Attach the domain to the website in hPanel, point its DNS as hPanel shows, enable SSL, then update `NEXT_PUBLIC_SITE_URL`, the Supabase URLs and the Stripe webhook address, and redeploy.

## Limits worth knowing
- Audio uploads up to 15 MB.
- CRM exchange is CSV only; there is no live Salesforce or HubSpot sync.
- Agents run on demand, not on a schedule.
- Plan credits and seats live in both `src/lib/plans.ts` and the `plans` table; change them together.
- Legal pages are drafts and need review.
