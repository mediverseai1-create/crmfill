import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export function isPrivateIp(ip: string) {
  if (ip.includes(":")) return /^(::1?$|f[cd]|fe[89ab]|::ffff:)/i.test(ip);
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168);
}

/** Only public https endpoints, so a webhook cannot be aimed at the server's own network. */
export async function postWebhook(url: string, text: string) {
  const u = new URL(url);
  if (u.protocol !== "https:") throw new Error("Webhook must use https");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address);
  if (!addresses.length || addresses.some(isPrivateIp)) throw new Error("Webhook host is not allowed");
  const res = await fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }), redirect: "error", signal: AbortSignal.timeout(10000) });
  return res.ok;
}
