export type NavLink = { href: string; title: string; sub?: string; icon?: string };

export const PRODUCT: NavLink[] = [
  { href: "/product/super-agent", title: "Super Agent", sub: "Put your sales data to work", icon: "bot" },
  { href: "/product/ai-sales-agents", title: "AI Sales Agents", sub: "Hand off repeatable sales chores", icon: "star" },
  { href: "/product/ask-crmfill", title: "Ask CRMFill", sub: "Answers drawn from your own calls", icon: "chat" },
  { href: "/product/call-recordings-and-transcription", title: "Recordings and Transcripts", sub: "Keep the source of every deal", icon: "mic" },
  { href: "/product/reporting-and-forecasting", title: "Reporting and Forecasting", sub: "A pipeline number you can explain", icon: "chart" },
  { href: "/product/ai-coaching-scorecards", title: "Coaching Scorecards", sub: "MEDDIC, BANT or your own rubric", icon: "check" },
  { href: "/product/follow-up-automation", title: "Follow-up Drafts", sub: "The email is ready before you are", icon: "send" },
  { href: "/product/crm-auto-update", title: "CRM Auto-Update", sub: "Fields filled, with the proof", icon: "fill" },
];
export const PRODUCT_EXTRA: NavLink[] = [
  { href: "/product/mcp-server", title: "MCP Server", icon: "plug" },
  { href: "/product/botless-recording", title: "Botless Recording", icon: "mic" },
  { href: "/product/agents-directory", title: "Agent Directory", icon: "grid" },
  { href: "/product/mobile-app", title: "On Your Phone", icon: "user" },
  { href: "/integrations", title: "All integrations", icon: "right" },
];
export const SOLUTIONS: NavLink[] = [
  { href: "/solutions/revenue-teams", title: "Revenue Teams", sub: "One clean record for everyone", icon: "grid" },
  { href: "/solutions/sales-leaders", title: "Sales Leaders", sub: "Review deals on evidence", icon: "chart" },
  { href: "/solutions/sales-reps", title: "Sales Reps", sub: "Finish the call, skip the typing", icon: "user" },
  { href: "/solutions/customer-success", title: "Customer Success", sub: "Carry promises past the signature", icon: "shield" },
];
export const RESOURCES: NavLink[] = [
  { href: "/blog", title: "Blog" }, { href: "/docs", title: "Documentation" }, { href: "/resources", title: "Playbooks and prompts" },
  { href: "/crm-faq", title: "CRM questions" }, { href: "/compare", title: "Comparisons" }, { href: "/security", title: "Security" },
  { href: "/recording-compliance", title: "Recording consent" }, { href: "/pricing", title: "Pricing" },
];
export const FOOTER: { title: string; links: NavLink[] }[][] = [
  [{ title: "Product", links: [...PRODUCT, ...PRODUCT_EXTRA.slice(0, 4)] }],
  [
    { title: "Solutions", links: SOLUTIONS },
    { title: "Enterprise", links: [{ href: "/security", title: "Security" }, { href: "/recording-compliance", title: "Recording consent" }] },
    { title: "Compare", links: [{ href: "/compare/manual-entry", title: "CRMFill vs manual entry" }, { href: "/compare", title: "More comparisons" }] },
  ],
  [
    { title: "Resources", links: [...RESOURCES.slice(0, 4), { href: "/customers", title: "Customer scenarios" }, { href: "/careers", title: "Careers" }] },
    { title: "CRMFill", links: [{ href: "/about", title: "About" }, { href: "/pricing", title: "Pricing" }, { href: "/enterprise", title: "Enterprise" }, { href: "/partner-program", title: "Partner Program" }, { href: "/contact-us", title: "Contact" }] },
    { title: "Legal", links: [{ href: "/privacy-policy", title: "Privacy Policy" }, { href: "/terms-of-use", title: "Terms of Use" }] },
  ],
];
