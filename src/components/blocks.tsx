import EmailForm from "./EmailForm";
import { Icon } from "./ui";

export const Spacer = () => <div className="spacer"><div className="gutter" /><div /><div className="gutter" /></div>;
export const Band = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className="band"><div className="gutter" /><div className={`body ${className}`}>{children}</div><div className="gutter" /></div>
);
export const WORKS_WITH = ["Zoom recordings", "Google Meet", "Microsoft Teams", "Slack", "CSV import", "MCP clients"];
export const Strip = () => <div className="strip" aria-label="Works with">{WORKS_WITH.map((w) => <div key={w}>{w}</div>)}</div>;

export function Close({ title = "Let AI keep your CRM current.", text = "Start with five free AI credits. No card required." }) {
  return (
    <section className="wrap">
      <div className="night close">
        <span className="chip label"><Icon name="check" size={14} />Evidence-backed from the first call</span>
        <h2>{title}</h2><p>{text}</p><EmailForm />
      </div>
    </section>
  );
}

export type Faq = [string, string][];
export function FaqBlock({ items }: { items: Faq }) {
  return (
    <Band className="faq">
      <h4 style={{ fontSize: 28 }}>FAQ. <span className="dim">What operators ask before rollout.</span></h4>
      <div>{items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </Band>
  );
}

/* Small product illustrations used across the marketing pages. All figures are sample data. */
export type Card = { title?: string; meta?: string; rows?: [string, string?][]; foot?: string };
export function Mock({ card }: { card: Card }) {
  return (
    <div className="wcard" style={{ fontSize: 14 }}>
      {card.title && <div className="wrow"><b style={{ fontWeight: 600 }}>{card.title}</b><span className="dim">{card.meta}</span></div>}
      <div style={{ display: "grid", gap: 12 }}>
        {card.rows?.map(([a, b]) => <div key={a} className="wrow"><span>{a}</span>{b && <span style={{ color: "var(--indigo)", textAlign: "right" }}>{b}</span>}</div>)}
      </div>
      {card.foot && <div className="wrow"><span className="chip" style={{ background: "var(--lime)", border: 0 }}>{card.foot}</span><span className="label dim">Sample</span></div>}
    </div>
  );
}
