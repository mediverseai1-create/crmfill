import TextHero from "@/components/TextHero";
import { Close, FaqBlock, Spacer } from "@/components/blocks";
import { CRM_FAQ } from "@/content/library";
export const metadata = { title: "CRM questions" };
export default function Page() {
  return (
    <>
      <div className="wrap">
        <TextHero title="CRM questions." muted="Plain answers." />
        {CRM_FAQ.map(([h, items]) => <section key={h}><Spacer /><h2 style={{ padding: "32px 20px", fontSize: 32 }}>{h}</h2><FaqBlock items={items} /></section>)}
        <Spacer />
      </div>
      <Close />
    </>
  );
}
