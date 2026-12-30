/**
 * All copy for the landing page lives here.
 * Structure, facts and links follow https://www.checkfirst.ai/; the wording is
 * a rewrite. Paste the original text over any string to use it verbatim.
 */
const SITE = "https://www.checkfirst.ai";

export const links = {
  demo: `${SITE}/#cta`,
  calendar: "https://meetings-eu1.hubspot.com/aman-hemchand",
  calculator: `${SITE}/calculator/`,
  results: `${SITE}/results/`,
  tour: `${SITE}/tour/`,
  about: `${SITE}/about/`,
  brief: `${SITE}/downloads/scheduleai-executive-brief.pdf`,
  signIn: "https://schedule.checkfirst.ai/auth/jwt/sign-in",
  trust: "https://trust.checkfirst.ai",
  status: "https://status.checkfirst.ai/",
};

export const nav = [
  { label: "How it works", href: "#how" },
  { label: "Agents", href: "#agents" },
  { label: "Security", href: "#trust" },
  { label: "How we start", href: "#start" },
  { label: "FAQ", href: "#faq" },
  { label: "Results", href: links.results },
];

export const hero = {
  product: "ScheduleAI by Checkfirst",
  title: ["The right auditor.", "Every audit."],
  accent: "In minutes.",
  body: "Scheduling for certification, inspection and accreditation bodies. ScheduleAI tests each accreditation, scheme and competence rule, picks the best-qualified person, drafts the plan and handles client dates. Your planners keep the final say.",
  note: "Begin with a single scheme or region.",
  assurances: ["ISO/IEC 27001 certified", "EU hosted", "Planners approve every change"],
};

export const proof = {
  title: "A month of planning, done in",
  value: "12",
  unit: "minutes",
  body: "One global certification body planned 49,000 audit-hours for 800 auditors across 12 countries.",
  stats: [
    { value: "100%", label: "of 305 mostly integrated audits scheduled for a global assurance provider, 96% of them automatically" },
    { value: "90%", label: "of a full year of audits allocated in two minutes at an international certification and inspection body" },
    { value: "73%", label: "of work now done in-house at a European certification body, up from 59%" },
  ],
};

export const voices = {
  title: "Planners notice first",
  intro: "What customers have told Checkfirst, in summary.",
  items: [
    { text: "Matching qualifications by hand across a thousand audits took ages. Now it happens automatically, and the knowledge sits in one place instead of one head.", who: "Inspections team leader", org: "European testing, inspection and certification group" },
    { text: "It copes with the most complex division: thousands of audits, several countries, many different qualifications.", who: "Director", org: "European testing, inspection and certification group" },
    { text: "Generative AI is being put to work to improve the service clients receive.", who: "Director of Finance & Corporate Services", org: "National accreditation body" },
    { text: "Seeing a month of work finish in twelve minutes left them lost for words.", who: "Managing Director", org: "Global certification body, 800 auditors" },
  ],
};

export type Tone = "good" | "warn" | "bad" | "accent" | "plain";
export type Chapter = {
  id: string;
  name: string;
  title: string;
  body: string;
  facts: { value: string; label: string; tone: Tone }[];
};

export const chapters: Chapter[] = [
  {
    id: "today",
    name: "Today",
    title: "Spreadsheets eat the month",
    body: "Qualifications sit in one file and availability in another, while travel lives in somebody's memory. A single cancellation sends you back to the start.",
    facts: [
      { value: "3", label: "planners in one file", tone: "plain" },
      { value: "v7", label: "and still not final", tone: "bad" },
    ],
  },
  {
    id: "match",
    name: "Match",
    title: "Each allocation passes every rule",
    body: "More than 35 rules run each time. If nobody holds all the competencies, ScheduleAI pairs a lead with a co-auditor so the audit complies. Anyone excluded comes with a reason.",
    facts: [
      { value: "35+", label: "rules per allocation", tone: "accent" },
      { value: "2 of 2", label: "roles covered", tone: "good" },
    ],
  },
  {
    id: "plan",
    name: "Plan",
    title: "Your planners open a drafted month",
    body: "One run places thousands of audits, using your own team first. Each booking is then graded: green is fine, amber deserves a look and red breaks a rule, such as a weekend date or a competency gap.",
    facts: [
      { value: "11", label: "on track", tone: "good" },
      { value: "2", label: "to check", tone: "warn" },
      { value: "2", label: "rule breaks", tone: "bad" },
    ],
  },
  {
    id: "chase",
    name: "Chase",
    title: "Client emails look after themselves",
    body: "ScheduleAI asks clients which dates suit them within the audit window, follows up, and moves to the next contact if needed. A planner signs off each date with one click before anyone gets a confirmation.",
    facts: [{ value: "4–6 h", label: "saved per planner each week at a global inspection marketplace", tone: "accent" }],
  },
  {
    id: "make-room",
    name: "Make room",
    title: "Date already taken? It opens a slot",
    body: "When a client wants a booked day, ScheduleAI looks for ways to clear it, trying the same team and internal auditors first and keeping all audits in their windows. You compare current with proposed, and a planner decides.",
    facts: [
      { value: "2", label: "bookings move", tone: "accent" },
      { value: "2", label: "stay in window", tone: "good" },
    ],
  },
  {
    id: "change",
    name: "Change",
    title: "One thing changes. The rest stays put",
    body: "Say an auditor is off sick. ScheduleAI settles that booking and any it disturbs, and offers swaps where other tools hand you a list of conflicts.",
    facts: [
      { value: "1", label: "booking moved", tone: "accent" },
      { value: "13", label: "untouched", tone: "good" },
    ],
  },
  {
    id: "optimise",
    name: "Optimise",
    title: "Hidden margin comes to the surface",
    body: "The whole programme is reviewed continuously and every improvement is ranked: subcontracted days brought in-house, trips grouped, better dates. You see the maths and the trade-offs, then a planner approves.",
    facts: [
      { value: "€1,400", label: "saved by one internal swap in the sample data", tone: "good" },
    ],
  },
];

export const segments = {
  title: "Made for the way you work",
  body: "Testing, inspection and certification bodies each follow their own scheme rules. Find yours.",
  items: [
    { name: "Certification bodies", detail: "ISO 9001, 14001, 45001 and 27001, with integrated teams and rotation", href: `${SITE}/for/management-system-certification/` },
    { name: "Food safety & GFSI", detail: "BRCGS, FSSC 22000, IFS and SQF, with category approvals and certificate windows", href: `${SITE}/for/food-safety-gfsi/` },
    { name: "Inspection bodies", detail: "Repeat and ad-hoc visits, due dates, routes and quick re-planning", href: `${SITE}/for/inspection-bodies/` },
    { name: "Accreditation bodies", detail: "Lead assessors, technical experts, independence checks and assessment cycles", href: `${SITE}/for/accreditation-bodies/` },
  ],
  rolesLabel: "Or start from your role",
  roles: [
    { name: "Leadership", href: `${SITE}/leadership/` },
    { name: "Operations directors", href: `${SITE}/operations/` },
    { name: "Planning teams", href: `${SITE}/autopilot/` },
    { name: "Quality managers", href: `${SITE}/quality/` },
    { name: "IT and security", href: `${SITE}/it-security/` },
  ],
};

export const waysIn = {
  title: "Pick your starting point",
  items: [
    { name: "Talk for 30 minutes", detail: "Watch ScheduleAI handle a scenario like yours, then decide whether you want a free custom demo. Pricing fits your size, small bodies included.", action: "Book a call", href: links.demo },
    { name: "Work out your savings", detail: "Five figures and two minutes give you planning time, subcontracting, travel and CO₂, plus a licence estimate.", action: "Open the calculator", href: links.calculator },
    { name: "Share the executive brief", detail: "Two pages for a CEO, COO or CFO covering the business case, the evidence and how a pilot is measured.", action: "Download the PDF", href: links.brief },
  ],
  press: [
    { name: "Yahoo Finance", href: "https://uk.finance.yahoo.com/news/checkfirst-raises-1-5m-pre-130212106.html" },
    { name: "Info-Tech Research Group", href: "https://www.infotech.com/videos/checkfirst-how-ai-is-used-in-inspection-workflows-to-collect-and-verify-on-site-data" },
    { name: "Red Swan Partners", href: "https://www.redswanpartners.com/spotlight-series/benjamin-lambert" },
    { name: "Grit Daily", href: "https://gritdaily.com/checkfirst-on-site-data-verification/" },
    { name: "El Referente", href: "https://elreferente.es/portugal/inversiones/checkfirst-levanta-1m-ronda-inversion-pre-seed/" },
  ],
};

export const agents = {
  title: "Agents for the jobs you repeat",
  body: "Choose a job and an agent does the groundwork on the same scheduling engine. It reads only what the task needs and asks before it changes anything.",
  items: [
    { kind: "Read-only", name: "Find qualified inspectors who are free" },
    { kind: "Check", name: "Validate a schedule before you share it" },
    { kind: "Action", name: "Plan one visit for several standards" },
    { kind: "Action", name: "Rebook an audit the client refused" },
    { kind: "Action", name: "Bring external work in-house" },
    { kind: "Action", name: "Group travel by region" },
  ],
  note: "These are 6 of 14 agents. You can also compose your own, with its own data scope and triggers.",
  rules: [
    { name: "Planners approve", detail: "No proposal is booked until a planner accepts it." },
    { name: "Read-only means read-only", detail: "Agents see what their user can see, and look-only agents cannot write." },
    { name: "Every run is logged", detail: "The request, the lookups and the proposal are all kept. You can switch AI off entirely." },
  ],
};

export const trust = {
  title: "The rules came from certification bodies",
  body: "This isn't field-service software with new labels. Your rules are configured with your planners, and each allocation shows the ones it passed.",
  items: [
    { name: "Independently certified", detail: "ISO/IEC 27001 and GDPR compliant, hosted on AWS in Ireland, with independent penetration tests." },
    { name: "Enterprise commitments", detail: "99.9% uptime SLA. Critical issues get an answer in one hour, day or night, and a fix within eight." },
    { name: "Explainable AI", detail: "Deterministic optimisation makes the plan, so results repeat and can be explained. Agents handle the language around it." },
    { name: "Your data stays yours", detail: "It never trains models and is never pooled. Export it whenever you like; it is deleted when the contract ends." },
    { name: "Fits your stack", detail: "REST API, webhooks, an Intact integration and Outlook sync. Google Calendar is on its way." },
  ],
};

export const team = {
  title: "A London team that knows the industry",
  body: "Checkfirst was founded in 2021 and is backed by investors including Notion Capital. Its advisors once led UKAS, Bureau Veritas, TÜV SÜD, SGS and UL Solutions.",
};

export const start = {
  title: "Try it on your data, then decide",
  body: "The first step is free and runs on your own audits, auditors and scheme rules.",
  steps: [
    { when: "Weeks 0–2", name: "Custom demo", detail: "Free. Your audits, planned by the engine and set beside what really happened." },
    { when: "Weeks 2–6", name: "Scoping and integration", detail: "Fixed fee, agreed in writing. Rules, procedures and ERP connection." },
    { when: "Weeks 6–14", name: "Pilot", detail: "One division goes live and the licence starts." },
    { when: "After week 14", name: "Go live", detail: "Roll out across divisions and countries." },
  ],
  needTitle: "What we ask from you",
  needs: ["An export of auditors and their competencies", "Your past audits", "Half an hour with the person who builds the plan"],
};

export const pricing = {
  title: "You pay per scheduled day",
  body: "A scheduled day is one calendar day on which one auditor has a confirmed appointment. Several appointments that day still count once. Rates fall as volume grows, and there is an annual platform fee.",
  points: [
    { name: "Unlimited changes", detail: "Rescheduling and re-optimising never add scheduled days." },
    { name: "Onboarding on real audits", detail: "Your rules and auditors are set up during the pilot, with no sandbox." },
    { name: "Hands-on training", detail: "Each planner learns on their own schedule." },
    { name: "A named success lead", detail: "One contact from onboarding onwards, and 60 days of close support after go-live." },
  ],
};

export const faq = {
  title: "Questions from first calls",
  items: [
    { q: "Does it work for inspections as well as audits?", a: "Yes. Inspectors and assessors are matched the same way: on qualifications, windows, distance and availability. National accreditation programmes and multi-country teams are covered too." },
    { q: "Can it plan integrated, multi-standard audits?", a: "Yes. Competency and accreditation body are checked for each standard, and a team is formed if no one person covers them all. It planned 305 largely integrated audits for a global assurance provider in 11 min 24 s." },
    { q: "What if our data is messy?", a: "That's normal. A readiness check on whatever you have shows what is missing or inconsistent, and the custom demo then runs on the same extract." },
    { q: "What if it gets an allocation wrong?", a: "It doesn't guess. An audit it can't place is held back with the reason, nothing is booked without a planner, and overrides are logged with who and why." },
    { q: "Is a language model making the decisions?", a: "No. The plan comes from deterministic optimisation. AI agents only handle language work such as reading client emails and suggesting dates." },
    { q: "Our auditors run their own diaries. Does it fit?", a: "Yes. Permissions and priorities are set per team, so auditors can manage their diaries while a manager keeps oversight." },
    { q: "Does it replace our ERP or certification system?", a: "No. That stays your system of record. ScheduleAI connects by REST API and webhooks, or runs as an engine behind your own interface." },
    { q: "What will you need from our team?", a: "A project lead, a senior scheduler for two sessions, a data contact for about a day and a technical lead for the integration." },
    { q: "What does it cost?", a: "The two-week demo is free and the four-week scoping phase has a fixed fee. After that you pay an annual licence per scheduled day, plus a platform fee." },
    { q: "How are IAF MD 5 durations and MD 1 multi-site audits handled?", a: "Audit days come from your own platform or procedure and are never altered. For multi-site work, the central function and sampled sites are planned as one programme." },
    { q: "Are unannounced audits supported?", a: "Yes, for food and product schemes, together with rotation limits and conflict-of-interest lists." },
    { q: "What happens to our data if we leave?", a: "You can export it in standard formats at any time, and it is deleted when the contract ends." },
  ],
};

export const cta = {
  title: "See next month planned with your own audits",
  body: "It starts with a 30-minute call. After that comes a free two-week demo on a month of your audits.",
};

export const footer = {
  groups: [
    { name: "Product", items: [
      { label: "How it works", href: "#how" }, { label: "The engine", href: `${SITE}/engine/` }, { label: "Agents", href: "#agents" }, { label: "Case studies", href: links.results }, { label: "FAQ", href: "#faq" } ] },
    { name: "Industry", items: segments.items.map((s) => ({ label: s.name, href: s.href })) },
    { name: "Resources", items: [
      { label: "Buyer's checklist", href: `${SITE}/resources/#checklist` }, { label: "Library", href: `${SITE}/resources/#library` }, { label: "Trust centre", href: links.trust }, { label: "System status", href: links.status } ] },
    { name: "Company", items: [
      { label: "About", href: links.about }, { label: "Contact", href: `${SITE}/contact/` }, { label: "Careers", href: "https://100hires.com/c/checkfirst" }, { label: "Sign in", href: links.signIn } ] },
  ],
  email: "contact@checkfirst.ai",
  address: "The Brew, Eagle House, 163 City Road, London EC1V 1NR",
  legal: "© 2026 Checkfirst Limited. Registered in England and Wales, No. 13659810",
  policies: [
    { label: "Privacy", href: `${SITE}/privacy/` }, { label: "Terms", href: `${SITE}/terms/` }, { label: "Legal notice", href: `${SITE}/about/#impressum` },
  ],
};
