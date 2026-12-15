import type { PageDef } from "./types";

export const SOLUTION_PAGES: Record<string, PageDef> = {
  "revenue-teams": {
    eyebrow: "Revenue teams", title: "One governed record of every deal,", muted: "shared by sales and operations.",
    lede: "Records go stale when updating them competes with selling. CRMFill's AI drafts each record from the conversation and asks your team only to verify it, so operations gets consistent data and reps keep their time.",
    bullets: ["Fewer reminders to update the CRM", "Consistent fields across the team", "Forecasts that rest on evidence"],
    cards: [{ title: "Field coverage", meta: "Sample team", rows: [["Northwind", "8 of 8"], ["Bluepeak", "7 of 8"], ["Lumen", "6 of 8"]] }],
    statement: "Clean data becomes a by-product when an update takes one click.", by: "The principle behind CRMFill",
    rows: [
      { title: "Data you never have to chase.", text: "Suggestions arrive with the conversation, so the update happens while the context is fresh.", bullets: ["One-click approval", "Evidence beside each value"], cards: [{ title: "To review", meta: "4", rows: [["Metrics"], ["Champion"], ["Next step"]] }] },
      { title: "The same questions asked of every deal.", text: "Shared fields and a default scorecard give managers like-for-like comparison across the whole team.", cards: [{ title: "MEDDIC", rows: [["Average", "3.8"]] }] },
      { title: "Open to your AI tools.", text: "Scale workspaces can let an AI assistant look up deals through the MCP server.", cards: [{ rows: [["What did buyers say about pricing?"]] }] },
    ],
    faq: [["How long does rollout take?", "Create a workspace, invite your team and add a conversation. There is no implementation project."], ["Can members see each other's calls?", "Yes. A workspace shares its conversations and deals. Separate workspaces cannot see each other."]],
  },
  "sales-leaders": {
    eyebrow: "Sales leaders", title: "Run the pipeline review", muted: "on evidence.",
    lede: "See which deals are healthy, which went quiet and what was actually said before the meeting starts. AI scores every deal, states the reasons and quotes the lines behind them.",
    bullets: ["Commit and at-risk totals", "Health scores with reasons", "Coaching evidence for every rep"],
    cards: [{ title: "Forecast", meta: "Sample", rows: [["Commit", "$840K"], ["At risk", "$320K"]] }],
    statement: "The strongest pipeline reviews start with the risks already on the table.", by: "For sales leaders",
    rows: [
      { title: "Detect silence early.", text: "Idle deals lose health automatically and move into the at-risk total.", cards: [{ title: "Quiet deals", rows: [["Ridgeway", "16 days"], ["Fabrikam", "22 days"]] }] },
      { title: "Coach with specifics.", text: "Open a scorecard, read the reason and point to the line in the transcript.", cards: [{ title: "Economic buyer", meta: "2.0", rows: [["No budget owner discussed"]] }] },
    ],
    faq: [["Does it rank reps?", "No leaderboard. Scores attach to conversations for coaching."]],
  },
  "sales-reps": {
    eyebrow: "Sales reps", title: "Close the call.", muted: "The admin is already done.",
    lede: "Summaries, field updates and the follow-up email are drafted by AI as soon as the conversation is analyzed. Reps verify, approve and move to the next buyer.",
    bullets: ["Summaries and action items", "A follow-up drafted from the conversation", "Approve from your phone"],
    cards: [{ title: "After your call", rows: [["Summary", "Ready"], ["6 fields", "To check"], ["Follow-up", "Drafted"]] }],
    statement: "Reps stay in control of what is recorded about their deals.", by: "For sales reps",
    rows: [{ title: "No next step is lost.", text: "Action items are extracted from every conversation.", cards: [{ rows: [["Send security pack", "Thu"], ["Book pilot kickoff", "Mon"]] }] }, { title: "Walk into every meeting prepared.", text: "Ask what this account cared about last time.", cards: [{ rows: [["Top concern", "Migration"]] }] }],
    faq: [["Will drafts sound like the rep?", "Drafts are direct and short, so they are quick to adapt."]],
  },
  "customer-success": {
    eyebrow: "Customer success", title: "Every commitment survives", muted: "the handover.",
    lede: "Everything discussed during the sale stays attached to the account, so onboarding starts with full context and no customer repeats their goals.",
    bullets: ["A timeline per deal", "Search for commitments", "Agents that flag friction"],
    cards: [{ title: "Northwind history", rows: [["Discovery", "3 Sep"], ["Demo", "12 Sep"], ["Signature", "2 Oct"]] }],
    statement: "A customer should never have to explain their goals twice.", by: "For customer success teams",
    rows: [{ title: "Ask what was agreed.", text: "Get a sourced answer about scope, dates and concerns.", cards: [{ rows: [["Launch before spring hiring"]] }] }, { title: "Hear tension early.", text: "Sentiment and risk signals are recorded on each conversation.", cards: [{ rows: [["Sentiment", "Negative"], ["Risk", "Delayed setup"]] }] }],
    faq: [["Is this a support desk?", "No. It records and interprets conversations. It does not manage tickets."]],
  },
};

export const OTHER_PAGES: Record<string, PageDef> = {
  enterprise: {
    eyebrow: "Enterprise", title: "Built for larger revenue organizations.", muted: "Governed from day one.",
    lede: "Workspace isolation is enforced in the database, recordings sit in private storage and every AI output is reviewable. Scale supports up to 25 people and 1,000 AI credits a month.",
    bullets: ["Up to 25 people and 1,000 AI credits a month on Scale", "Custom fields and scorecards", "Row level security between workspaces"],
    cards: [{ title: "Governance", rows: [["Approval", "Required for every write"], ["Isolation", "Per workspace"], ["Storage", "Private"]] }],
    statement: "We state what CRMFill does not do before anyone signs up. Single sign-on is not available today.", by: "How we scope",
    rows: [{ title: "Controls you can inspect.", text: "Workspace isolation is enforced by database row level security, and recordings sit in a private bucket.", cards: [{ rows: [["Isolation", "Row level security"], ["Storage", "Private"]] }] }, { title: "Fits your sales process.", text: "Define the fields and rubrics your teams already use.", cards: [{ rows: [["Custom fields"], ["Custom scorecards"]] }] }],
    faq: [["Is single sign-on available?", "Not at present."], ["Does CRMFill hold SOC 2 or HIPAA certification?", "No. Do not upload protected health information."]],
  },
  security: {
    eyebrow: "Security", title: "Your conversations are sensitive.", muted: "The controls are explicit.",
    lede: "What protects your data today, stated plainly, including what is not yet in place.",
    bullets: ["HTTPS in transit", "Row level security between workspaces", "Payment details handled by Stripe, never by CRMFill"],
    cards: [{ title: "Access", rows: [["Your workspace", "Allowed"], ["Other workspaces", "Denied"]] }],
    statement: "CRMFill holds no SOC 2, ISO 27001 or HIPAA certification. If your procurement process requires one, we are not yet the right fit.", by: "Direct answer",
    rows: [
      { title: "Encrypted by the platform.", text: "Data is stored with Supabase, which encrypts it at rest, and travels over TLS.", cards: [{ rows: [["In transit", "TLS"], ["At rest", "Provider encryption"]] }] },
      { title: "Separated by design.", text: "Every record belongs to a workspace, and the database itself refuses cross-workspace reads.", cards: [{ rows: [["Policy", "Members only"]] }] },
      { title: "AI processing.", text: "Text and audio you analyze are sent to Google's Gemini API to produce results. Review Google's terms for your plan.", cards: [{ rows: [["Processor", "Google Gemini"]] }] },
    ],
    faq: [["Can I delete my data?", "Yes. Delete conversations and deals in the app at any time."]],
  },
  "recording-compliance": {
    eyebrow: "Recording consent", title: "Obtain consent before you record.", muted: "Every time.",
    lede: "Recording laws differ by country and state. This page is general information, not legal advice.",
    bullets: ["Tell participants before you start", "State why you are recording", "Stop if anyone objects"],
    cards: [{ title: "Before recording", rows: [["Everyone informed", "Yes"], ["Consent given", "Yes"]] }],
    statement: "When in doubt, obtain explicit agreement from everyone on the call.", by: "The safe default",
    rows: [
      { title: "United States.", text: "Some states allow one participant to consent. Others, including California and Florida, generally require everyone. Calls across state lines should follow the stricter rule.", cards: [{ rows: [["Safest approach", "All-party consent"]] }] },
      { title: "European Union and United Kingdom.", text: "Recording is processing of personal data. You need a lawful basis, clear notice and a way to honor data rights.", cards: [{ rows: [["Notice", "Required"]] }] },
      { title: "Canada, Australia and elsewhere.", text: "Federal and regional rules apply. Check the law where each participant is located.", cards: [{ rows: [["Check", "Each location"]] }] },
      { title: "How CRMFill supports compliance.", text: "The recorder will not start until you confirm that participants have been told and have agreed.", cards: [{ rows: [["Confirmation", "Required"]] }] },
    ],
    faq: [["Does CRMFill announce itself to participants?", "No. Informing participants is your responsibility."]],
  },
  about: {
    eyebrow: "About", title: "We build the AI layer", muted: "between conversation and CRM.",
    lede: "CRMFill exists because revenue teams lose selling hours to data entry while leadership still cannot trust the pipeline. We build AI that reads every conversation, drafts the record and shows its evidence.",
    bullets: ["Evidence over memory", "AI drafts, people approve", "State plainly what the product does not do"],
    cards: [{ title: "Operating rules", rows: [["Never invent a value"], ["Never send without approval"], ["Show the source"]] }],
    statement: "Automation earns trust only when it can be checked quickly.", by: "What guides the product",
    rows: [{ title: "What we are building.", text: "A workspace that turns conversations into records, drafts and risk signals without a consulting project.", cards: [{ rows: [["Calls → Fields → Forecast"]] }] }],
    faq: [["Which AI models does CRMFill use?", "Analysis and transcription run on Google Gemini."]],
  },
  customers: {
    eyebrow: "Customer scenarios", title: "How revenue teams use it.", muted: "Worked examples.",
    lede: "CRMFill is new, so these are realistic scenarios built from real product steps. The companies are fictional and no results are claimed.",
    bullets: ["Illustrative, not testimonials", "Built from real product steps", "No invented results"],
    cards: [{ title: "Scenarios", rows: [["Northwind", "Discovery"], ["Ridgeway", "Stalled deal"], ["Lumen", "Handover"]] }],
    statement: "When customers agree to be quoted, their words will appear here with their names.", by: "Our policy on quotes",
    rows: [
      { title: "Northwind: ten calls a week, no notes.", text: "A software team uploads each discovery call. Fields arrive as suggestions, the rep approves them between meetings and exports the pipeline on Friday.", cards: [{ rows: [["Input", "Recordings"], ["Output", "Approved fields"]] }] },
      { title: "Ridgeway: the deal that went quiet.", text: "Two weeks without contact lowers the health score. The manager asks what was last agreed and finds an unanswered pricing question.", cards: [{ rows: [["Health", "74 → 59"]] }] },
      { title: "Lumen: from signature to onboarding.", text: "Customer success asks what was promised before signature and reads the answer with its sources.", cards: [{ rows: [["Promises found", "3"]] }] },
    ],
    faq: [["What do the scenarios show?", "Each one follows the product's actual steps: analyze, review evidence, approve."]],
  },
};
