import TextHero from "@/components/TextHero";
export const metadata = { title: "Privacy Policy" };
const SECTIONS: [string, string][] = [
  ["What we collect", "Account details, the conversations, recordings and deal data you add, usage counts, and messages you send through our forms."],
  ["How we use it", "To provide the service, meter usage, take payment and reply to you. We do not sell personal data."],
  ["Processors", "Supabase (database, authentication, storage), Google Gemini (AI processing), Stripe (payments) and Hostinger (hosting)."],
  ["Your responsibilities", "You must have a lawful basis, and any required consent, to record or upload other people’s conversations."],
  ["Retention and rights", "Data is kept until you delete it or close the workspace. You may ask to access, correct or erase your data through the contact page."],
  ["Cookies", "We use only the cookies needed to keep you signed in. There is no advertising or analytics tracking."]];
export default function Page() {
  return (
    <div className="wrap">
      <TextHero title="Privacy Policy." muted="Draft pending legal review." />
      <article className="prose">{SECTIONS.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}</article>
    </div>
  );
}
