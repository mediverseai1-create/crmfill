import { notFound } from "next/navigation";
import InnerPage from "@/components/InnerPage";
import { INTEGRATIONS } from "@/content/library";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(INTEGRATIONS).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P) { return { title: `${INTEGRATIONS[(await params).slug]?.name} integration` }; }
export default async function Page({ params }: P) {
  const i = INTEGRATIONS[(await params).slug];
  if (!i) notFound();
  return <InnerPage page={{
    eyebrow: i.kind, title: `CRMFill and ${i.name}.`, muted: "How they work together.", lede: i.summary, bullets: i.steps,
    cards: [{ title: i.name, meta: i.kind, rows: i.steps.map((_, n) => [`Step ${n + 1}`] as [string]) }],
    statement: `${i.name} is a trademark of its owner. CRMFill is not affiliated with or endorsed by it.`, by: "About this page",
    rows: [{ title: "Set it up.", text: "Complete these steps.", bullets: i.steps, cards: [{ title: "CRMFill", rows: [["Method", i.kind]] }] }],
    faq: [["Which plan do I need?", i.kind === "MCP" ? "Scale." : "Any plan, including the trial."]],
  }} />;
}
