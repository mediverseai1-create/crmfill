import TextHero from "@/components/TextHero";
export const metadata = { title: "Terms of Use" };
const SECTIONS: [string, string][] = [
  ["The service", "CRMFill uses AI to turn conversations into CRM records, drafts and deal signals. Features may change."],
  ["AI output", "Results can be wrong or incomplete. Review them before relying on them."],
  ["Acceptable use", "Do not record without consent, upload data you have no right to process, or attempt to access other workspaces."],
  ["Payment", "Paid plans are billed through Stripe. Access follows the payment status reported by Stripe."],
  ["Ending use", "You may stop at any time. We may suspend accounts that break these terms."],
  ["Liability", "The service is provided as is, to the extent permitted by law."]];
export default function Page() {
  return (
    <div className="wrap">
      <TextHero title="Terms of Use." muted="The terms for using CRMFill." />
      <article className="prose">{SECTIONS.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}</article>
    </div>
  );
}
