import LeadForm from "@/components/LeadForm";
import TextHero from "@/components/TextHero";
import { Close, FaqBlock, Spacer } from "@/components/blocks";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <>
      <div className="wrap">
        <TextHero title="Contact us." muted="Questions, requests and security reports."><LeadForm kind="contact" button="Send message" /></TextHero>
        <Spacer />
        <FaqBlock items={[["How does CRMFill help a small team?", "It drafts the records and emails that otherwise take the evening, and keeps the evidence with them."], ["What makes it different from a note taker?", "The output is a proposed CRM update and a pipeline view, not only a summary."], ["How does it connect to my tools?", "Uploads, browser capture, CSV, webhooks and MCP. See the integrations page."], ["How is my data protected?", "Workspace isolation in the database and private storage. See the security page."]]} />
        <Spacer />
      </div>
      <Close />
    </>
  );
}
