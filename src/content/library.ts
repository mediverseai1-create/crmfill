export type Article = { title: string; summary: string; body: [string, string][] };

export const BLOG: Record<string, Article> = {
  "why-crm-data-goes-stale": { title: "Why CRM data goes stale, and what actually helps", summary: "The record decays because updating it competes with selling.", body: [
    ["The cost sits with the wrong person", "A rep pays the price of data entry while managers and operations get the benefit. Any process built on that trade will slip the moment the quarter gets busy. Reminders and mandatory fields do not change the trade; they mostly produce placeholder values."],
    ["Shorten the gap", "Detail fades within hours. An update drafted straight after the call, checked in under a minute, keeps what a Friday afternoon reconstruction loses."],
    ["Keep the evidence", "A value with the buyer's own words beside it can be challenged and corrected. A value without them can only be believed or ignored."],
  ] },
  "meddic-on-a-first-call": { title: "Using MEDDIC on a first call without interrogating anyone", summary: "Qualification is learned in conversation, not recited from a checklist.", body: [
    ["Ask about their week, not your framework", "Questions such as how the team handles this today surface metrics and pain together. Buyers answer stories far more readily than checklists."],
    ["Leave gaps on purpose", "You rarely learn the decision process in one meeting. Recording what is still unknown gives the next call a purpose."],
    ["Name the economic buyer carefully", "Ask who else would want to see the result. It is easier to answer than who controls the budget."],
  ] },
  "follow-up-emails-that-get-replies": { title: "Follow-up emails that earn a reply", summary: "Short, specific and built to be answered.", body: [
    ["Lead with what they said", "Open with the problem in their words. It shows the message was written for them."],
    ["One next step", "Offer a single action with a date. Several requests tend to get none."],
    ["Send while it is warm", "A plain note today beats a polished one next week."],
  ] },
  "a-forecast-you-can-explain": { title: "A forecast you can explain", summary: "Published rules applied consistently beat hidden scoring.", body: [
    ["Publish the rule", "If the team knows that commit means late stage and healthy, arguments move from the number to the deals."],
    ["Treat silence as information", "A deal nobody has spoken to for three weeks is not in the same state as the day it was staged."],
    ["Separate judgement from arithmetic", "Let people and models read the signals. Let fixed code add them up."],
  ] },
  "recording-consent-basics": { title: "Recording consent: the habits that keep you safe", summary: "Say it, ask it, note it.", body: [
    ["Say it early", "Mention recording in the invitation and again at the start."],
    ["Offer a clean opt-out", "Take notes instead if anyone prefers. Trust is worth more than a transcript."],
    ["Know the stricter rule", "When participants are in different places, follow the more demanding law. This is general guidance, not legal advice."],
  ] },
  "handover-without-amnesia": { title: "Sales to success handover without the amnesia", summary: "Carry goals and promises across with the account.", body: [
    ["Write down the why", "The reason they bought matters more during onboarding than the list of features."],
    ["List every promise", "Dates, integrations and favors offered in passing are what customers remember."],
    ["Share the source", "Let the success team read the conversation, not only the summary."],
  ] },
};

export const DOCS: Record<string, Article> = {
  "getting-started": { title: "Getting started", summary: "From sign-up to your first approved field.", body: [
    ["Create your workspace", "Sign up with your work email and confirm it. A workspace, eight CRM fields and two scorecards are created automatically."],
    ["Add a deal", "Open Deals, add the company, amount and stage, or import a CSV with the columns name, company, contact_email, amount, stage, close_date."],
    ["Add a conversation", "Open Conversations, then paste a transcript, upload audio or record. Link it to the deal and analyze it."],
    ["Approve", "Review each suggested value and its quote. Approved values appear on the deal."],
  ] },
  "credits-and-plans": { title: "Credits and plans", summary: "What counts against your allowance.", body: [
    ["One action, one credit", "Analyzing a conversation, asking a question and running an agent each use one credit. Failed requests are refunded."],
    ["Reset", "Paid plan credits reset monthly. Trial credits do not reset."],
    ["Payment", "Checkout is on Stripe. Your plan changes when Stripe confirms the payment to our server, not when your browser returns."],
  ] },
  "agents-and-webhooks": { title: "Agents and Slack delivery", summary: "Write instructions, run, deliver.", body: [
    ["Write the job", "State what to read for, what to produce and how long it should be."],
    ["Add a webhook", "Under Integrations paste an https incoming-webhook address from Slack or another tool."],
    ["Run", "Tick deliver on the agent, then press Run."],
  ] },
  "mcp": { title: "MCP server", summary: "Connect an AI assistant to your workspace.", body: [
    ["Create a key", "Owners on the Scale plan create keys under Integrations. Copy it at once; it is not shown again."],
    ["Configure the client", "Use your site address followed by /api/mcp, with the header Authorization: Bearer YOUR_KEY."],
    ["Tools", "list_deals, search_conversations and get_conversation. All are read-only."],
  ] },
};

export const PLAYBOOKS: Record<string, Article> = {
  "discovery-prompt-pack": { title: "Prompt pack: after discovery", summary: "Questions and agents to run once a first call is processed.", body: [["Ask", "What problem did they describe, in their own words?"], ["Ask", "Which qualification fields are still unknown, and what should I ask next?"], ["Agent", "Write a five-bullet internal briefing for the solutions engineer."]] },
  "pipeline-review-agenda": { title: "Pipeline review agenda", summary: "Thirty minutes, risks first.", body: [["Minutes 0 to 10", "Walk the at-risk total deal by deal."], ["Minutes 10 to 20", "Confirm evidence behind each commit."], ["Minutes 20 to 30", "Agree one action and owner per deal."]] },
  "new-rep-ramp": { title: "First thirty days for a new rep", summary: "Learn from real calls.", body: [["Week 1", "Read summaries of ten recent discovery calls."], ["Week 2", "Score two of your own and compare with the generated scorecard."], ["Weeks 3 and 4", "Run your own follow-ups with a manager reviewing drafts."]] },
  "objection-library": { title: "Build an objection library", summary: "Collect what buyers push back on.", body: [["Collect", "Ask which objections appeared this month."], ["Respond", "Draft one honest answer for each."], ["Refresh", "Repeat monthly and retire stale entries."]] },
};

export const COMPARISONS: Record<string, { title: string; other: string; lede: string; rows: [string, string, string][] }> = {
  "manual-entry": { title: "manual CRM entry", other: "By hand", lede: "The default alternative is a rep, a blank form and a fading memory.", rows: [["Time after each call", "Review and approve", "Write it all"], ["Evidence for a value", "Quoted", "Rarely kept"], ["Consistency", "Same fields every time", "Varies by person"], ["Cost", "From $47 a month", "Selling hours"]] },
  "meeting-note-takers": { title: "meeting note takers", other: "Note takers", lede: "A transcript is a start. The pipeline still has to be updated.", rows: [["Transcript and summary", "Yes", "Usually"], ["CRM field suggestions with quotes", "Yes", "Varies"], ["Deal health and forecast", "Yes", "Not typical"], ["Bot joins the meeting", "No", "Often"]] },
  "revenue-intelligence-suites": { title: "revenue intelligence suites", other: "Large suites", lede: "Suites go deeper on integrations and analytics. CRMFill is built for teams that want AI-driven CRM updates live this week.", rows: [["Set-up", "Self-serve", "Often a project"], ["Native CRM sync", "No, CSV", "Commonly yes"], ["Pricing", "Published", "Often on request"], ["Best for", "Teams that want results this week", "Large rollouts with dedicated owners"]] },
  "spreadsheets": { title: "spreadsheet pipelines", other: "Spreadsheet", lede: "Flexible and free, until the numbers stop being trusted.", rows: [["Updates from conversations", "Suggested", "Typed"], ["Health score", "Calculated", "Build it yourself"], ["Access control", "Per workspace", "Per file"], ["Export", "CSV", "Native"]] },
  "general-ai-chatbots": { title: "pasting into a chatbot", other: "Chatbot", lede: "Useful once. Impossible to govern across a team.", rows: [["Stored against the deal", "Yes", "No"], ["Same questions every time", "Yes", "If you remember"], ["Quote verification", "Yes", "No"], ["Team access", "Shared workspace", "Copy and paste"]] },
};

export const INTEGRATIONS: Record<string, { name: string; kind: string; summary: string; steps: string[] }> = {
  zoom: { name: "Zoom", kind: "Recording upload", summary: "Upload the audio or video file Zoom saves.", steps: ["Download the recording from Zoom.", "Add a conversation and attach the file (15 MB or less; the audio-only M4A is smallest)."] },
  "google-meet": { name: "Google Meet", kind: "Recording or browser capture", summary: "Upload a Meet recording or capture the tab.", steps: ["Open the recorder and share the Meet tab with audio.", "Or upload the saved recording."] },
  "microsoft-teams": { name: "Microsoft Teams", kind: "Recording or browser capture", summary: "Upload a Teams recording or capture Teams on the web.", steps: ["Download the recording, or use the recorder with Teams in a tab.", "Analyze and approve."] },
  slack: { name: "Slack", kind: "Incoming webhook", summary: "Post agent results to a channel.", steps: ["Create an incoming webhook in Slack.", "Paste the https address under Integrations.", "Tick delivery on an agent."] },
  zapier: { name: "Zapier", kind: "Webhook", summary: "Send agent output to a catch hook.", steps: ["Create a Catch Hook trigger.", "Paste its address under Integrations. The payload has one field, text."] },
  make: { name: "Make", kind: "Webhook", summary: "Start a scenario from agent output.", steps: ["Add a custom webhook module.", "Paste its address under Integrations."] },
  salesforce: { name: "Salesforce", kind: "CSV exchange", summary: "Move deals by CSV. There is no live sync.", steps: ["Export a report as CSV and import it under Deals.", "Export from CRMFill and load it with Salesforce's import tools."] },
  hubspot: { name: "HubSpot", kind: "CSV exchange", summary: "Move deals by CSV. There is no live sync.", steps: ["Export deals from HubSpot and import them under Deals.", "Export from CRMFill and use HubSpot import."] },
  pipedrive: { name: "Pipedrive", kind: "CSV exchange", summary: "Move deals by CSV. There is no live sync.", steps: ["Export from Pipedrive, rename columns to match, import."] },
  gmail: { name: "Gmail", kind: "Paste and compose", summary: "Paste threads in; open drafts in your mail app.", steps: ["Add a conversation of type Email and paste the thread.", "Open an approved follow-up in your mail client."] },
  outlook: { name: "Outlook", kind: "Paste and compose", summary: "Paste threads in; open drafts in your mail app.", steps: ["Add a conversation of type Email and paste the thread.", "Open an approved follow-up in your mail client."] },
  claude: { name: "Claude", kind: "MCP", summary: "Let Claude read deals and conversations.", steps: ["Create an API key on the Scale plan.", "Add /api/mcp as a remote MCP server with the bearer token."] },
  cursor: { name: "Cursor", kind: "MCP", summary: "Query your workspace from Cursor.", steps: ["Create an API key on the Scale plan.", "Add the MCP server in Cursor settings."] },
};

export const CRM_FAQ: [string, [string, string][]][] = [
  ["CRM basics", [["What is a CRM?", "A system that records the people, companies and deals a business is working with, and what happens to them."], ["What is an opportunity?", "A specific potential sale with an amount, a stage and usually a target close date."], ["What is the difference between a lead and a contact?", "A lead is someone not yet qualified. A contact is a known person attached to an account."], ["What is pipeline?", "The total value of open opportunities."]]],
  ["Data hygiene", [["Which fields matter most?", "The ones someone will act on: next step, decision maker, pain, amount and close date."], ["How often should deals be updated?", "After every meaningful conversation."], ["What is weighted pipeline?", "Each open amount multiplied by a probability for its stage."], ["How do I deal with duplicates?", "Pick one record of truth, merge history into it and agree a naming rule."]]],
  ["Using CRMFill with a CRM", [["Do I have to replace my CRM?", "No. Keep it as the system of record and exchange CSV files."], ["What columns does import accept?", "name, company, contact_email, amount, stage and close_date."], ["Which stages exist?", "discovery, demo, proposal, negotiation, won and lost."]]],
];
