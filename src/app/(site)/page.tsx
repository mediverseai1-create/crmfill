import Link from "next/link";
import EmailForm from "@/components/EmailForm";
import { Band, Close, Mock, Spacer, Strip } from "@/components/blocks";
import { Board, HeroStack, Solutions, Stories } from "@/components/home";
import { Icon, Mark } from "@/components/ui";

const ACTIONS = [
  ["send", "Draft the follow-up.", "AI writes the recap from the conversation while the details are fresh.", "Follow-ups", "/product/follow-up-automation"],
  ["user", "Identify the missing buyer.", "If no budget owner has surfaced, the deal flags it before it costs revenue.", "Deal gaps", "/product/super-agent"],
  ["clock", "Surface the stalled deal.", "Silence lowers the health score, so at-risk revenue rises to the top.", "Deal health", "/product/reporting-and-forecasting"],
  ["check", "Complete the record.", "Budget, process and next step are proposed with the sentence behind each.", "CRM fields", "/product/crm-auto-update"],
];
const AGENTS = [
  ["Sales", "Deck Briefer", "doc", "Turns a discovery call into the outline of a tailored deck."],
  ["Revenue operations", "Rival Watch", "star", "Summarizes which competitors buyers raised this week."],
  ["Marketing", "Story Spotter", "chat", "Finds moments worth turning into a customer story."],
  ["Enablement", "Question Gaps", "grid", "Lists the questions your team struggled to answer."],
  ["Leadership", "Loss Review", "chart", "Compares won and lost deals to surface patterns."],
  ["Success", "Friction Flag", "bell", "Points out conversations that are turning tense."],
];
const TABS = [
  { id: "agents", icon: "star", label: "AI sales agents", title: <>Describe the work.<br />The AI runs it.</>, text: "Every team sells differently. Write what should be checked or produced in plain sentences, and CRMFill runs it across your recent conversations. Results can post to Slack, and every run is kept so you can audit what it said and when.", point: "Your instructions are the entire configuration.", cta: "AI Sales Agents in detail", href: "/product/ai-sales-agents", quote: "“If a task needs a ticket to set up, it never gets set up.”", by: "Why agents are plain text" },
  { id: "mcp", icon: "plug", label: "MCP server", title: <>Question your pipeline<br />from your AI assistant.</>, text: "Connect Claude, Cursor or another MCP client with a workspace key. It can list deals, search conversations and open transcripts, read-only, so answers come from your records instead of a generic guess. Included on the Scale plan.", point: "Read-only by design, revocable at any time.", cta: "The MCP server in detail", href: "/product/mcp-server", quote: "“An assistant should look things up, not quietly change them.”", by: "Why the server cannot write" },
  { id: "record", icon: "mic", label: "Botless recording", title: <>Record the meeting.<br />Keep the bot out.</>, text: "Capture your microphone and the meeting tab straight from the browser, so no extra participant joins. Confirm consent before every session: the recorder will not start without it.", point: "No invite, no waiting room, no extra participant.", cta: "Botless recording in detail", href: "/product/botless-recording", quote: "“Leaving the bot out does not remove the duty to ask.”", by: "Why consent is built into the recorder" },
  { id: "forecast", icon: "chart", label: "Forecasting", title: <>Forecast on evidence,<br />not on optimism.</>, text: "Stage, amount and a health score built from field coverage, buyer signals and days of silence combine into weighted, commit and at-risk totals. The arithmetic is fixed and documented. The AI supplies signals, never the figures.", point: "Same inputs, same number, every time.", cta: "Forecasting in detail", href: "/product/reporting-and-forecasting", quote: "“A model may read the call. It should not do the math.”", by: "Why the math is deterministic" },
  { id: "score", icon: "check", label: "Scorecards", title: <>Coaching after every call,<br />not every quarter.</>, text: "Conversations are graded against MEDDIC, BANT or a rubric you write, with a short reason for every criterion. Managers coach from the same evidence the rep can read.", point: "Bring your own criteria or start with ours.", cta: "Scorecards in detail", href: "/product/ai-coaching-scorecards", quote: "“A score without its reason is just an argument waiting to happen.”", by: "Why every mark is explained" },
];

function Visual({ id }: { id: string }) {
  if (id === "agents") return <div className="tiles">{AGENTS.map(([team, name, icon, text]) => <article key={name} className="tile"><p className="label">{team}<Icon name="fill" size={12} /></p><p className="wrow" style={{ justifyContent: "flex-start" }}><Icon name={icon} />{name}</p><p>{text}</p></article>)}</div>;
  const cards = {
    mcp: [{ title: "Which deals slipped this month, and why?", rows: [["Compared close dates"], ["Read deal activity"], ["Found supporting call lines"]] as [string][] }, { title: "Northwind", meta: "$180K", rows: [["Budget approval started late", "See call"]] as [string, string][] }],
    record: [{ title: "Recording", meta: "00:14", rows: [["Microphone", "On"], ["Meeting tab audio", "On"], ["Consent confirmed", "Yes"]] as [string, string][], foot: "No bot joined" }, { rows: [["“Can you tell me more about the pilot?”"]] as [string][] }],
    forecast: [{ title: "Quarter forecast", meta: "42 open deals", rows: [["Pipeline", "$1.84M"], ["Weighted", "$1.21M"], ["Commit", "$840K"], ["At risk", "$320K"]] as [string, string][] }, { title: "Northwind", meta: "78 → 54", rows: [["Decision date passed with no reply"]] as [string][] }],
    score: [{ title: "Discovery call", meta: "Overall 4.1", rows: [["Metrics", "4.2"], ["Economic buyer", "3.5"], ["Decision process", "4.6"], ["Identify pain", "4.1"]] as [string, string][], foot: "Reasons attached" }],
  }[id]!;
  return <>{cards.map((c, i) => <Mock key={i} card={c} />)}</>;
}

export default function Home() {
  return (
    <>
      <div className="wrap">
        <section className="hero">
          <div className="hero-copy cell">
            <div>
              <div className="chips"><span className="chip label"><Icon name="check" size={14} />Human-approved <span className="dim">writes</span></span><span className="chip label"><Icon name="mic" size={14} />No meeting <span className="dim">bot</span></span></div>
              <h1>AI that turns every conversation into pipeline.</h1>
              <p>CRMFill analyzes every sales call, meeting and email, fills your CRM with evidence-backed fields, scores deal risk and drafts the next move. Your team approves. Revenue operations stays current without the data entry.</p>
            </div>
            <EmailForm />
          </div>
          <HeroStack />
        </section>
        <Strip />

        <section>
          <div className="head">
            <p className="label">AI that acts first</p>
            <h2>Deals cool quickly. Move first with <span className="boxed"><Mark size={34} />CRMFill</span></h2>
            <p>The moment a conversation is analyzed, the next action is waiting for approval.</p>
          </div>
          <div className="cards4">
            {ACTIONS.map(([icon, strong, text, button, href]) => (
              <Link key={strong} href={href} className="acard">
                <div className="top"><span className="ico lg"><Icon name={icon} /></span><p><b>{strong}</b> {text}</p></div>
                <div className="rail"><i><Icon name="fill" size={14} /></i><span className="label">{button}</span></div>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="head center"><h2>Hear every buyer. Read every deal.<br /><span className="dim">Act on what comes next.</span></h2></div>
          <div>
            {TABS.map((t, i) => (
              <article key={t.id} className="ptab" style={{ top: 78 + i * 48 }}>
                <div className="ptab-bar"><div><span className="ico"><Icon name={t.icon} /></span><span className="label">{t.label}</span></div><div /></div>
                <div className="ptab-main">
                  <div className="ptab-copy">
                    <div className="ptab-text"><h3>{t.title}</h3><p>{t.text}</p><p className="point"><Icon name="right" />{t.point}</p><Link className="tlink" href={t.href}>{t.cta}<Icon name="right" size={14} /></Link></div>
                    <p className="principle">{t.quote}<small>{t.by}</small></p>
                  </div>
                  <div className="ptab-visual"><Visual id={t.id} /></div>
                </div>
              </article>
            ))}
          </div>
          <div className="pcards">
            <article className="pcard">
              <div className="art"><p className="wrow"><span>YOUR CRM</span><span style={{ color: "var(--lime)" }}>APPROVED</span></p><p>READING TRANSCRIPT</p><p>&quot;We need this live before the spring hiring round.&quot;</p><p>PAIN → Onboarding is too slow<br />NEXT STEP → Pilot scope, Thursday</p></div>
              <Link href="/product/crm-auto-update"><b>CRM Auto-Update</b>Accurate records without the data entry</Link>
            </article>
            <article className="pcard">
              <div className="art"><p style={{ color: "#fff" }}>What keeps coming up as an objection?</p><p>ALL DEALS · LAST 40 CALLS</p><div className="bars">{[55, 40, 68, 35, 90].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div></div>
              <Link href="/product/ask-crmfill"><b>Ask CRMFill</b>One question across every conversation</Link>
            </article>
            <article className="pcard">
              <div className="art"><p>FOLLOW-UP DRAFT</p><p style={{ color: "#fff" }}>Subject: Pilot scope and timing</p><p>Hi Alex,<br />Thanks for walking me through how onboarding works today. As discussed, I will send the pilot scope by Thursday and set up the security review with your team.</p></div>
              <Link href="/product/follow-up-automation"><b>Follow-up Drafts</b>Drafted from the call, sent by your team</Link>
            </article>
          </div>
        </section>

        <section>
          <Spacer />
          <Band className="cmp-head">
            <h2 className="dim">Note takers transcribe.<br />Dashboards summarize.</h2>
            <h2 style={{ paddingBottom: 56, marginTop: 8 }}><span className="boxed"><Mark size={40} />CRMFill</span> acts.</h2>
          </Band>
          <Band className="table">
            <div className="trow label"><span>What you get</span><span>CRMFill</span><span>Manual entry</span></div>
            {["Fields suggested from the conversation", "A quoted sentence behind each value", "Follow-up drafted from the conversation", "Recording without a meeting bot", "Deal health recalculated from evidence", "Scorecard on every call", "Ask questions across all calls", "Live in minutes, with no implementation project"].map((row) => (
              <div className="trow" key={row}><span>{row}</span><span><Icon name="check" /></span><span>No</span></div>
            ))}
          </Band>
          <Spacer />
          <Band className="cmp-cta"><h3>Test it on your last call.</h3><p>Add one transcript and review the evidence-backed fields it returns.</p><EmailForm /></Band>
          <Spacer />
        </section>
      </div>

      <section className="bleed">
        <div className="wrap">
          <div className="head center"><h2>Built for every role in the revenue organization.</h2></div>
          <Solutions />
          <div className="spacer"><div className="gutter" /><div /><div className="gutter" /></div>
        </div>
      </section>

      <div className="wrap">
        <section><div className="head center"><h2>Moments it is built for.</h2><p className="dim">Illustrative scenarios, not customer testimonials.</p></div><Stories /></section>
        <section>
          <div className="head center"><h2>Fits your stack.<br /><span className="dim">Ingests every signal.</span></h2><p>Exactly what connects today, labeled by method.</p></div>
          <Board />
          <Spacer />
        </section>
      </div>
      <Close title="Put AI to work on your pipeline." />
    </>
  );
}
