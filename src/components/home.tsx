"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./ui";
import { Mock, type Card } from "./blocks";

function useTicker(length: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((i + 1) % length), ms);
    return () => clearTimeout(t);
  }, [i, length, ms]);
  return [i, setI] as const;
}

const SCENES = [
  { a: "Call ended", tag: "32 min", b: "Budget mentioned", meta: "$120k", done: "CRM fields filled", mode: "Review waiting" },
  { a: "New email", tag: "Northwind", b: "Pricing question", meta: "Seats", done: "Reply drafted", mode: "You approve" },
  { a: "Deal quiet", tag: "At risk", b: "14 days", meta: "No reply", done: "Nudge suggested", mode: "Health 41" },
];
export function HeroStack() {
  const [step, setStep] = useTicker(SCENES.length * 4, 850);
  void setStep;
  const s = SCENES[Math.floor(step / 4)], shown = step % 4;
  const cls = (n: number, tone: string) => `scell label ${tone} ${shown >= n ? "" : "hide"}`;
  return (
    <div className="night" aria-label="Example: a call ends, CRMFill fills the fields and waits for approval">
      <div className="stack">
        <div className="srow"><div className={cls(0, "white square")}><Icon name="clock" /></div><div className={cls(0, "white grow")}>{s.a}</div><div className={cls(0, "white")}>{s.tag}</div></div>
        <div className="srow"><div className={cls(1, "white square")}><Icon name="star" /></div><div className={cls(1, "white grow")}>{s.b}</div><div className={cls(1, "white")}>{s.meta}</div></div>
        <div className="srow"><div className="scell label grow">Next move</div><div className="scell square" style={{ color: "var(--lime)" }}><Icon name="fill" /></div></div>
        <div className="srow"><div className={cls(2, "lime grow")}>{s.done}</div><div className={cls(2, "lime square")}><Icon name="check" /></div></div>
        <div className="srow"><div className={cls(3, "square")}><Icon name="user" /></div><div className={cls(3, "grow")}>{s.mode}</div></div>
      </div>
    </div>
  );
}

const SOLUTION_TABS = [
  { name: "Revenue Teams", icon: "grid", href: "/solutions/revenue-teams", title: "A pipeline record the entire company can trust.", text: "Dashboards and forecasts are only as reliable as the fields beneath them. CRMFill drafts each update from what was actually said, and a person signs it off.", point: "Data entry stops being a Friday task.", cards: [{ title: "Northwind", meta: "Proposal", rows: [["Economic buyer", "Finance director"], ["Next step", "Security review, Tue"]], foot: "Approved" }, { rows: [["Open deals with a next step", "38 of 42"]] }] },
  { name: "Sales Leaders", icon: "chart", href: "/solutions/sales-leaders", title: "Walk into pipeline review already informed.", text: "Every deal carries a health score, the risks behind it and the sentences that raised them. Spend the hour deciding, not reconstructing.", point: "Commit and at-risk totals are calculated, never guessed.", cards: [{ title: "Quarter view", meta: "Sample", rows: [["Weighted", "$1.21M"], ["Commit", "$840K"], ["At risk", "$230K"]] }, { rows: [["Ridgeway", "Champion silent 16 days"]] }] },
  { name: "Sales Reps", icon: "user", href: "/solutions/sales-reps", title: "Hang up and the admin is already done.", text: "Notes, fields and the follow-up email arrive as drafts. Verify a detail, approve, and move to the next conversation.", point: "Your judgment stays in control. The typing goes away.", cards: [{ title: "Follow-up draft", meta: "Ready", rows: [["Subject", "Pilot plan and dates"], ["To", "alex@northwind.example"]], foot: "Awaiting approval" }] },
] satisfies { cards: Card[]; [k: string]: unknown }[];

export function Solutions() {
  const [i, setI] = useState(0);
  const t = SOLUTION_TABS[i];
  return (
    <>
      <div className="stabs" role="tablist">{SOLUTION_TABS.map((s, n) => <button key={s.name} role="tab" aria-selected={n === i} aria-label={s.name} onClick={() => setI(n)}><i><Icon name={s.icon} /></i><span className="label">{s.name}</span></button>)}</div>
      <div className="spanel">
        <div className="spanel-copy">
          <div><h3>{t.title}</h3><p className="sub">{t.text}</p><p>{t.point}</p><Link className="tlink" href={t.href}>CRMFill for {t.name}<Icon name="right" size={14} /></Link></div>
          <p className="principle">“Nothing is written to a deal until a person approves it.”<small>A product rule, not a setting</small></p>
        </div>
        <div className="spanel-visual">{t.cards.map((c, n) => <Mock key={n} card={c} />)}</div>
      </div>
    </>
  );
}

const STORIES = [
  { tab: "Discovery", q: "“The call covered budget, timing and two rivals. None of it should depend on my memory at six o'clock.”", who: "The account executive", a: ["8", "Standard fields checked on every call"], b: ["1", "Click to approve each value"] },
  { tab: "Pipeline review", q: "“Show me which deals went quiet, and the exact line that should have worried us.”", who: "The sales manager", a: ["0-100", "Health score on every deal"], b: ["100%", "Of scores have a written reason"] },
  { tab: "Handover", q: "“What did we promise before they signed? I need it before the kickoff, not after.”", who: "The customer success lead", a: ["1", "Timeline of every conversation"], b: ["CSV", "Export whenever you want it"] },
  { tab: "RevOps", q: "“I want our own fields and our own rubric, without raising a ticket for either.”", who: "The revenue operations owner", a: ["Any", "Custom CRM fields you define"], b: ["0", "Lines of code needed"] },
];
export function Stories() {
  const [i, setI] = useTicker(STORIES.length, 7000);
  const s = STORIES[i];
  return (
    <>
      <div className="quote-row">
        <div className="cell"><p className="q">{s.q}</p><p>{s.who}<br /><span className="label dim">Illustrative scenario</span></p></div>
        <div className="cell stats">{[s.a, s.b].map(([n, label]) => <div key={label} className="stat cell"><b>{n}</b><span>{label}</span></div>)}<Link className="tlink" href="/customers">All customer scenarios<Icon name="right" size={14} /></Link></div>
      </div>
      <div className="qtabs" role="tablist">{STORIES.map((x, n) => <button key={x.tab} role="tab" aria-selected={n === i} onClick={() => setI(n)}>{x.tab}</button>)}</div>
    </>
  );
}

const TILES = ["Upload MP3", "Upload M4A", "Upload WAV", "Browser recorder", "Paste transcript", "Paste email", "Zoom files", "Meet files", "Teams files", "CSV import", "CSV export", "Slack webhook", "Zapier hook", "Make hook", "Custom webhook", "MCP: Claude", "MCP: Cursor", "Any CRM via CSV", "Gmail paste", "Outlook paste", "Mail draft", "Phone notes", "Meeting notes", "Your API key"];
const CATS = [
  { label: "Capture", strong: "Record in the browser, without a bot.", rest: " Or upload files from the recorder you already use.", lit: [0, 1, 2, 3, 6, 7, 8] },
  { label: "CRM", strong: "Bring deals in and take them out.", rest: " CSV moves records to and from the CRM you have.", lit: [9, 10, 17] },
  { label: "Communication", strong: "Deliver results where the team works.", rest: " Agent reports go to Slack, and follow-ups open in your mail app.", lit: [11, 18, 19, 20] },
  { label: "Custom", strong: "Connect anything else.", rest: " Webhooks and an MCP server cover the rest.", lit: [12, 13, 14, 15, 16, 23] },
];
export function Board() {
  const [i, setI] = useTicker(CATS.length, 5000);
  return (
    <div className="cell">
      <div className="stage">{TILES.map((t, n) => <span key={t} className={CATS[i].lit.includes(n) ? "lit" : ""}>{t}</span>)}</div>
      <div className="itabs" role="tablist">{CATS.map((c, n) => <button key={c.label} role="tab" aria-selected={n === i} onClick={() => setI(n)}><span className="label">{c.label}</span><b>{c.strong}</b>{c.rest}</button>)}</div>
    </div>
  );
}
