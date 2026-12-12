import { FOOTER } from "@/content/nav";
import { BLOG, COMPARISONS, DOCS, INTEGRATIONS, PLAYBOOKS } from "@/content/library";
export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = ["/", "/book", "/integrations", ...FOOTER.flat().flatMap((g) => g.links.map((l) => l.href)),
    ...Object.entries({ blog: BLOG, docs: DOCS, resources: PLAYBOOKS, compare: COMPARISONS, integrations: INTEGRATIONS }).flatMap(([b, o]) => Object.keys(o).map((s) => `/${b}/${s}`))];
  return [...new Set(paths)].map((p) => ({ url: base + p }));
}
