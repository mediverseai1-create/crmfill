import TextHero from "@/components/TextHero";
export const metadata = { title: "Privacy Policy" };
const SECTIONS: [string, string][] = [
  ["What we collect", "Account details, the conversations, recordings and deal data you add, usage counts, and the details you enter when you sign up."],
  ["How we use it", "To provide the service, meter usage and take payment. We do not sell personal data."],
  ["Processors", "Supabase (database, authentication, storage), Google Gemini (AI processing), Stripe (payments) and Hostinger (hosting)."],
  ["Your responsibilities", "You must have a lawful basis, and any required consent, to record or upload other people’s conversations."],
  ["Retention and rights", "Data is kept until you delete it or close the workspace. You can delete conversations and deals in the app at any time."],
  ["Cookies", "We use only the cookies needed to keep you signed in. There is no advertising or analytics tracking."]];
export default function Page() {
  return (
    <div className="wrap">
      <TextHero title="Privacy Policy." muted="How CRMFill handles your data." />
      <article className="prose">{SECTIONS.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}</article>
    </div>
  );
}
