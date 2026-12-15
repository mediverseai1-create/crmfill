import List from "./list";
import EmailForm from "@/components/EmailForm";
import { Close, FaqBlock, Spacer } from "@/components/blocks";
export const metadata = { title: "Integrations" };
export default function Page() {
  return (
    <>
      <div className="wrap">
        <section className="ihero">
          <div className="ihero-copy cell"><span className="eyebrow">Integrations</span><h1>Connect the tools you run. <span className="dim">Labeled by method.</span></h1><p>Each entry says exactly how it connects: upload, webhook, CSV, paste or MCP.</p><EmailForm /></div>
          <div className="streak"><div className="tiles" style={{ gridTemplateColumns: "1fr 1fr 1fr", gap: 1 }}>{["Zoom", "Meet", "Teams", "Slack", "Zapier", "Make", "Claude", "Gmail", "CSV"].map((n) => <div key={n} className="wcard" style={{ height: 100, display: "grid", placeItems: "center", fontWeight: 500 }}>{n}</div>)}</div></div>
        </section>
        <Spacer />
        <List />
        <Spacer />
        <FaqBlock items={[["Is there a native CRM sync?", "Not yet. CSV is the supported route."], ["Which connection methods are supported?", "Uploads, browser capture, CSV, webhooks, paste and MCP."]]} />
        <Spacer />
      </div>
      <Close />
    </>
  );
}
