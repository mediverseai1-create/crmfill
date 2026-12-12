import type { PageDef } from "@/content/types";
import { Band, Close, FaqBlock, Mock, Spacer, Strip } from "./blocks";
import EmailForm from "./EmailForm";

export default function InnerPage({ page }: { page: PageDef }) {
  return (
    <>
      <div className="wrap">
        <section className="ihero">
          <div className="ihero-copy cell">
            <span className="eyebrow">{page.eyebrow}</span>
            <h1>{page.title} <span className="dim">{page.muted}</span></h1>
            <p>{page.lede}</p>
            <ul className="bul">{page.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            <EmailForm />
          </div>
          <div className="streak">{page.cards.map((c, i) => <Mock key={i} card={c} />)}</div>
        </section>
        <Strip />
        <Spacer />
        <Band className="statement">{page.statement}<small>{page.by}</small></Band>
        <Spacer />
        {page.rows.map((r, i) => (
          <Band key={r.title}>
            <section className="frow" style={{ gridAutoFlow: "dense" }}>
              <div className="txt" style={{ order: i % 2 ? 2 : 0 }}>
                <h3>{r.title}</h3><p className="dim">{r.text}</p>
                {r.bullets && <ul className="bul">{r.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
              </div>
              <div className={`streak ${i % 2 ? "lime" : ""}`}>{r.cards.map((c, n) => <Mock key={n} card={c} />)}</div>
            </section>
          </Band>
        ))}
        <Spacer />
        <FaqBlock items={page.faq} />
        <Spacer />
      </div>
      <Close />
    </>
  );
}
