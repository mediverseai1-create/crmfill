import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyStripeSignature(body: string, header: string | null, secret: string, now = Date.now() / 1000) {
  if (!header || !secret) return false;
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find((p) => p[0] === "t")?.[1];
  if (!t || Math.abs(now - Number(t)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${body}`).digest("hex"));
  return parts.some(([k, v]) => k === "v1" && v?.length === expected.length && timingSafeEqual(Buffer.from(v), expected));
}
