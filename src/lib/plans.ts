// Keep credits and seats in step with the `plans` table in supabase/migrations.
export type Plan = { id: "starter" | "growth" | "scale"; name: string; price: number; credits: number; seats: number; link: string; blurb: string; features: string[] };

export const PLANS: Plan[] = [
  { id: "starter", name: "Starter", price: 47, credits: 100, seats: 3,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER || "https://buy.stripe.com/test_bJe9AT7cYdBH3Fx5NE2Ji00",
    blurb: "For founder-led sales and compact teams putting AI to work on the pipeline.",
    features: ["100 AI credits a month", "Up to 3 people", "Field suggestions with quoted evidence", "Follow-up drafts", "MEDDIC and BANT scorecards", "CSV import and export"] },
  { id: "growth", name: "Growth", price: 57, credits: 300, seats: 10,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_GROWTH || "https://buy.stripe.com/test_aFa8wP7cYdBHgsjgsi2Ji01",
    blurb: "For sales teams that run the week from the pipeline.",
    features: ["300 AI credits a month", "Up to 10 people", "Everything in Starter", "Custom agents and Slack delivery", "Ask CRMFill across every conversation", "Forecast and reports"] },
  { id: "scale", name: "Scale", price: 97, credits: 1000, seats: 25,
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE || "https://buy.stripe.com/test_3cIeVdgNyeFL2Bt4JA2Ji02",
    blurb: "For revenue organizations with high conversation volume and their own AI tooling.",
    features: ["1,000 AI credits a month", "Up to 25 people", "Everything in Growth", "MCP server for your AI assistant", "Custom scorecards and fields", "25 people and 1,000 credits a month"] },
];

export const TRIAL = { credits: 5, seats: 2 };
export const planByAmount = (cents: number) => PLANS.find((p) => p.price * 100 === cents);
// Feature gates by plan id (trial can try everything except MCP).
export const canUseMcp = (planId: string) => planId === "scale";
