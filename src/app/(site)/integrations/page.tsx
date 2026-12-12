import List from "./list";
import EmailForm from "@/components/EmailForm";
import { Close, FaqBlock, Spacer } from "@/components/blocks";
export const metadata = { title: "Integrations" };
export default function Page() {
  return (
    <>
      <div className="wrap">
        <section className="ihero">
          <div className="ihero-copy cell"><span className="eyebrow">Integrations</span><h1>Work with the tools you have. <span className="dim">Honestly labelled.</span></h1><p>Each entry says exactly how it connects: upload, webhook, CSV, paste or MCP.</p><EmailForm /></div>
          <div className="streak"><div className="tiles" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 1 }}>{["Zoom", "Meet", "Teams", "Slack", "Zapier", "Make", "Claude", "Gmail", "CSV"].map((n) => <div key={n} className="wcard" style={{ height: 100, display: "grid", placeItems: "center", fontWeight: 500 }}>{n}</div>)}</div></div>
        </section>
        <Spacer />
        <List />
        <Spacer />
        <FaqBlock items={[["Is there a native CRM sync?", "Not yet. CSV is the supported route."], ["Can you build an integration?", "Tell us what you need through the contact page."]]} />
        <Spacer />
      </div>
      <Close />
    </>
  );
}
