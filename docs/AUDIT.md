# Reference audit and implementation checklist

Reference: attention.com (audited 2026-12-12). Product built: CRMFill.

## 1. Page inventory (sitemap: 725 URLs)

| Group | Reference count | CRMFill route |
|---|---|---|
| Home | 1 | `/` |
| Product | 12 | `/product/[slug]` |
| Solutions | 4 | `/solutions/[slug]` |
| Customers + stories | 14 | `/customers` (illustrative scenarios, no invented customers) |
| Comparisons | 8 | `/compare`, `/compare/[slug]` (categories, not named vendors) |
| Enterprise, security, compliance | 3 | same-named routes (contact, careers, partners and demo booking were removed: sign-up is the single call to action) |
| Integrations | 178 | `/integrations`, `/integrations/[slug]` (only what really works) |
| Blog | 254 | `/blog`, `/blog/[slug]` |
| Salesforce FAQ | 56 | `/crm-faq` |
| Exclusive content / help centre | 22 | `/resources`, `/docs` |
| Legal | 2 | `/privacy-policy`, `/terms-of-use` |
| Who's who (pages about real people) | 145 | not replicated |
| Podcast | 11 | not replicated (there is no CRMFill podcast) |
| Pricing | none | `/pricing` (added for the three supplied plans) |
| App (sign-in required, not inspectable) | - | `/app/*`, designed from the public product visuals |

## 2. Home section order
1. Split hero (copy and email capture left, dark animated card stack right)
2. Logo strip
3. "Proactive" headline and four action cards with a button rail
4. Platform: stacked sticky tabs (agents, MCP, recording, forecast, scorecards) and three product cards
5. Comparison table (legacy vs product) with email CTA
6. Dark solutions band with three tabs
7. Customer quote carousel with four tabs
8. Integrations board with four category tabs
9. Dark closing CTA, then footer with outlined wordmark

## 3. Navigation
Header: logo; Product, Solutions (dropdowns); Customers; Resources (dropdown); Sign in; primary button.
Mobile: full-screen menu with drill-down rows, sign-in and primary button at the bottom.
Footer columns: Product, Solutions/Enterprise/Compare, Resources/Company/Legal.

## 4. Visual system
- Container 1248px inside 1280px; header 78px sticky.
- Colours: page #fafafa, ink #14131a, muted #706f74, line #ededed, indigo #4545e5, night #1e0d40 / #180a33, lime #c8f249.
- Type: headings Roobert (commercial; substituted with Overused Grotesk), body Overused Grotesk, labels Departure Mono.
- H1 56/61.6 -1.68px; H2 48/52.8; H3 36/39.6; body 16/22.4.
- Bordered cells with 8px radius form the page grid; 104px side gutters; 64px spacer rows.
- Inner pages: split hero with a streaked lavender panel, logo strip, quote band, alternating feature rows (lavender and lime panels with white UI cards), FAQ, closing CTA.

## 5. Product features
Call and email capture, bot-free recording, CRM field filling with approval, follow-up drafts, scorecards (MEDDIC, BANT, custom), custom agents, ask-anything, forecasting and deal health, reports, MCP server, integrations.

## 6. Pricing
The reference publishes none. CRMFill: Starter $47, Growth $57, Scale $97 (assumed monthly) plus a free trial.

## 7. User journeys
Visit -> sign up -> add a call or email -> review suggested CRM fields -> approve -> deal updates, forecast moves, follow-up drafted -> export or push -> upgrade via Stripe.

## 8. Responsive behaviour
Below 1024px columns stack, header collapses to a menu, card rows become horizontal scrollers, comparison table stays two-column.

## Deliberate differences
No G2/Gartner badges, customer logos, testimonials, SOC 2 or HIPAA claims: CRMFill has not earned them.
No use of the reference's logo, images, videos or wording.

## Implementation status
- [x] Design system, header, mega menus, mobile drill-down, footer
- [x] Home page, all nine sections
- [x] Product (12), solutions (4), enterprise, security, consent, about, customers
- [x] Pricing, comparisons, integrations, blog, docs, playbooks, CRM questions, legal
- [x] Sign-up, sign-in, password reset, protected routes
- [x] Dashboard, conversations, deals, follow-ups, scorecards, agents, ask, forecast, reports, integrations, settings, billing, notifications
- [x] Schema, row level security, storage, usage metering, Stripe webhook, MCP endpoint
- [ ] End-to-end run against a real Supabase project, Gemini key and Stripe webhook
- [ ] Visual check of the signed-in dashboard (needs Supabase)
- [ ] Far fewer articles and integration pages than the reference (only real content and real connections)
- [ ] Hostinger deployment and custom domain
