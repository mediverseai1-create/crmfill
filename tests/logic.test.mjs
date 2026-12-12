import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { forecast, healthScore } from "../src/lib/forecast.ts";
import { toCsv, parseCsv } from "../src/lib/csv.ts";
import { verifyStripeSignature } from "../src/lib/stripe-signature.ts";
import { isPrivateIp } from "../src/lib/safe-url.ts";
import { planByAmount } from "../src/lib/plans.ts";

test("forecast totals are deterministic", () => {
  const f = forecast([{ amount: 1000, stage: "proposal", health: 80 }, { amount: 500, stage: "demo", health: 30 }, { amount: 200, stage: "won", health: 90 }]);
  assert.deepEqual(f, { open: 2, pipeline: 1500, weighted: 750, commit: 1000, atRisk: 500, won: 200 });
});
test("health stays in range and falls when idle", () => {
  const fresh = healthScore({ filledFields: 8, totalFields: 8, daysIdle: 0 });
  assert.equal(fresh, 70);
  assert.ok(healthScore({ filledFields: 8, totalFields: 8, daysIdle: 45 }) < fresh);
  assert.equal(healthScore({ filledFields: 0, totalFields: 8, daysIdle: 99, signals: { positive: [], risks: ["a", "b", "c", "d"] } }), 0);
});
test("csv escapes formulas and round-trips quotes", () => {
  const out = toCsv([{ a: "=1+1", b: 'say "hi", ok' }], ["a", "b"]);
  assert.match(out, /"'=1\+1"/);
  assert.equal(parseCsv(out)[0].b, 'say "hi", ok');
});
test("stripe signature accepts only the right secret and a recent time", () => {
  const t = 1000, sig = createHmac("sha256", "whsec_x").update(`${t}.{}`).digest("hex");
  assert.ok(verifyStripeSignature("{}", `t=${t},v1=${sig}`, "whsec_x", 1010));
  assert.ok(!verifyStripeSignature("{}", `t=${t},v1=${sig}`, "whsec_y", 1010));
  assert.ok(!verifyStripeSignature("{}", `t=${t},v1=${sig}`, "whsec_x", 9999));
});
test("private addresses are refused", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "192.168.0.1", "169.254.169.254", "::1"]) assert.ok(isPrivateIp(ip), ip);
  assert.ok(!isPrivateIp("8.8.8.8"));
});
test("payment amounts map to the three plans", () => {
  assert.deepEqual([4700, 5700, 9700, 100].map((c) => planByAmount(c)?.id), ["starter", "growth", "scale", undefined]);
});
