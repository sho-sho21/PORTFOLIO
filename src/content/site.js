// Single source of truth for every word, number and link on the site.
// Rules: only verified facts; never invent metrics; label demos as demos.
// Plain ESM (no Vite-only APIs) so both vite.config.js and the browser can import it.

export const SITE = {
  url: 'https://sho-sho21.github.io/PORTFOLIO/',
  base: '/PORTFOLIO/',
  title: 'Shaurya Thakur: Co-founder, Asoterik',
  description:
    "Shaurya Thakur, co-founder & MD of Asoterik and builder of SHOSHO & ASU. IIT Kharagpur '27. 0-to-1 AI systems, ground operations and brand strategy.",
  ogImage: 'https://sho-sho21.github.io/PORTFOLIO/og-preview.png',
};

export const PROFILE = {
  name: 'Shaurya Thakur',
  first: 'SHAURYA',
  last: 'THAKUR',
  role: 'Co-founder & Managing Director, Asoterik',
  roleShort: 'Co-founder & MD, Asoterik',
  education: {
    school: 'IIT Kharagpur',
    degree: 'B.Tech, Biotechnology & Biochemical Engineering',
    department: 'Department of Bioscience & Biotechnology',
    year: "'27",
    short: "IIT Kharagpur '27",
  },
  disciplines: ['AI systems', 'Ground operations', 'Brand strategy'],
  based: 'Kharagpur · Himachal Pradesh · Remote',
  email: '21shauryathakur@gmail.com',
  phoneDisplay: '+91 82190 27417',
  phoneHref: 'tel:+918219027417',
  whatsapp: '918219027417',
  cv: 'Shaurya_Thakur_CV.pdf', // built from this file by `npm run cv`
};

export const ASOTERIK = {
  name: 'Asoterik',
  url: 'https://asoterik.pages.dev',
  display: 'asoterik.pages.dev',
  tagline: 'Practical AI for growing businesses.',
  pitch:
    'Applied AI software that does the busywork and leaves the decisions to people. Built in India, opening country by country.',
  principles: [
    { k: 'Human approvals', v: 'The software drafts and prepares. A person approves anything that matters.' },
    { k: 'Operational clarity', v: 'Every enquiry, status and next step in one clear view.' },
    { k: 'Measurable outcomes', v: 'We judge the work by results a client can count.' },
  ],
};

export const WALKTHROUGH = {
  id: '1kNDYs0MNQfnBZSkdijfAX30QbZBaFX_5',
  embed: 'https://drive.google.com/file/d/1kNDYs0MNQfnBZSkdijfAX30QbZBaFX_5/preview',
  share: 'https://drive.google.com/file/d/1kNDYs0MNQfnBZSkdijfAX30QbZBaFX_5/view?usp=sharing',
  title: 'SHOSHO: customer walkthrough',
};

// The three stages of SHOSHO's acquisition loop, as asoterik.pages.dev describes it.
// The data inside each stage is illustrative sample data and is labelled as such on the page.
export const SHOSHO_FLOW = [
  {
    n: '01',
    title: 'Check every contact',
    line: 'Lead lists come in and every address is verified. Bad ones are set aside, never emailed.',
  },
  {
    n: '02',
    title: 'Draft, then approve',
    line: 'AI drafts the outreach on paid, metered models or on our own server. Nothing sends until a person approves it.',
  },
  {
    n: '03',
    title: 'Stop on reply',
    line: 'The moment someone replies or opts out, the sequence stops and the deal lands in the pipeline.',
  },
];

export const SHOSHO_STACK = ['Nemotron 3 Ultra', 'Ollama (self-hosted)', 'Claude', 'FastAPI', 'PostgreSQL + RLS', 'Passkeys', 'Razorpay + UPI', 'Playwright'];

// High-resolution interactive walkthrough chapters built from real 2880x1800 desktop
// and 780x1688 mobile release-build captures (synthetic Pinewood Retreat demo data).
export const WALKTHROUGH_CHAPTERS = [
  {
    id: 'ask',
    n: '01',
    short: 'Ask SHOSHO',
    title: 'Ask SHOSHO',
    desktop: 'shosho-ask-desktop',
    mobile: 'shosho-ask-mobile',
    line: 'Plain questions answered straight from the workspace, using only the tools the assistant is allowed to call.',
    pins: [
      { n: '1', x: '29%', y: '21%', label: 'Plain query', text: '“Who replied to our offsite emails today?”' },
      { n: '2', x: '29%', y: '26%', label: 'Scoped tool trace', text: 'Reads outreach unibox list in 0.0 s — no unrestricted DB access.' },
      { n: '3', x: '29%', y: '34%', label: 'Grounded answer', text: 'Summarises Asha Mehta & Kavya Nair and offers reviewable drafts.' },
    ],
  },
  {
    id: 'outreach',
    n: '02',
    short: 'Outreach',
    title: 'Outreach & Approval Gate',
    desktop: 'shosho-outreach-desktop',
    mobile: 'shosho-outreach-mobile',
    line: 'Warmed mailboxes, A/B variants, and hash-bound approval before any contact enrols or a sequence activates.',
    pins: [
      { n: '1', x: '50%', y: '21%', label: 'Hash-bound gate', text: 'Sequences stay in Draft until a person approves enrollment.' },
      { n: '2', x: '38%', y: '48%', label: 'A/B variants', text: 'Sent, replied, bounced, and unsubscribe metrics side by side.' },
      { n: '3', x: '83%', y: '82%', label: 'Mailbox health', text: 'Health 100 · encrypted vault · hard 50/day cap.' },
    ],
  },
  {
    id: 'conversations',
    n: '03',
    short: 'Unibox',
    title: 'Conversations (Unibox)',
    desktop: 'shosho-conversations-desktop',
    mobile: 'shosho-conversations-mobile',
    line: 'Every connected mailbox in one inbox. A reply immediately stops the sequence; AI drafts, a human hits send.',
    pins: [
      { n: '1', x: '86%', y: '34%', label: 'Stop on reply', text: 'Detected replies halt follow-ups automatically.' },
      { n: '2', x: '78%', y: '66%', label: 'Human-in-the-loop', text: '“Draft with AI” prepares text; edit freely before sending.' },
    ],
  },
  {
    id: 'crm',
    n: '04',
    short: 'CRM',
    title: 'CRM Pipeline',
    desktop: 'shosho-crm-kanban-desktop',
    mobile: 'shosho-crm-kanban-mobile',
    line: 'Deals tracked across New, Contacted, Replied, Proposal sent, and Negotiating — synced live with Ask SHOSHO.',
    pins: [
      { n: '1', x: '27%', y: '58%', label: 'Northwind Tech', text: 'Leadership offsite · 35 people · ₹4,20,000.' },
      { n: '2', x: '60%', y: '58%', label: 'Lumen Labs', text: 'Annual sales kick-off · ₹6,50,000 · Replied.' },
    ],
  },
  {
    id: 'work',
    n: '05',
    short: 'Team & Handover',
    title: 'Team Work & Specialist Handover',
    desktop: 'shosho-work-desktop',
    mobile: 'shosho-work-mobile',
    line: 'Shared tasks, owners, and blockers — plus fixed-price Specialist Handover paid in tokens after admin approval.',
    pins: [
      { n: '1', x: '46%', y: '53%', label: 'Priority queue', text: 'Follow-ups and deal blockers assigned by owner.' },
      { n: '2', x: '52%', y: '83%', label: 'Specialist Handover', text: 'Human QA, workflows, and builds priced cleanly in tokens.' },
    ],
  },
];

// Product screens captured from the release build with synthetic demo data (no real clients). Files come from media-src/ via npm run images.
export const SHOSHO_SHOTS = {
  lead: { name: 'shosho-ask-desktop', title: 'Ask SHOSHO', line: 'Plain questions, answered from the workspace: the assistant reads the inbox with the tools it is allowed and says what it found.' },
  grid: [
    { name: 'shosho-crm-kanban-desktop', title: 'CRM pipeline', line: 'Deals on a drag-and-drop board; every move is saved and logged.' },
    { name: 'shosho-conversations-desktop', title: 'Conversations', line: 'Every mailbox in one inbox; a reply stops the sequence.' },
    { name: 'shosho-outreach-desktop', title: 'Outreach', line: 'Sequences, mailboxes and results in one place.' },
    { name: 'shosho-work-desktop', title: 'Team work', line: 'Tasks, owners and blockers for the whole team, plus Specialist Handover for work a person should do.' },
  ],
  phone: ['shosho-ask-mobile', 'shosho-crm-kanban-mobile', 'shosho-conversations-mobile', 'shosho-work-mobile'],
};

export const LENSES = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & Ventures' },
  { id: 'ops', label: 'Ops & Growth' },
  { id: 'lead', label: 'Leadership' },
];

export const PROJECTS = [
  {
    id: 'shosho-asu',
    no: '01',
    slug: 'work/shosho-asu.html',
    title: 'SHOSHO & ASU',
    cardTitle: 'SHOSHO & ASU',
    by: 'by Asoterik',
    kicker: 'Local-first AI SaaS',
    discipline: 'AI & Ventures',
    lenses: ['ai', 'ops', 'lead'],
    period: '2026 – now',
    year: '2026',
    role: 'Co-founder & Managing Director',
    location: 'India · Remote',
    theme: 'dark',
    poster: 'shosho',
    logline: 'Practical AI that does the busywork and leaves the decisions to people.',
    summary:
      "SHOSHO is Asoterik's flagship: one AI-first workspace for winning and serving clients. It checks your contacts, runs careful outreach, stops the moment someone replies and keeps every deal in one place, with a person approving each important step. ASU is our internal AI operator: it tests and improves SHOSHO in an isolated workspace.",
    context:
      "Growing businesses lose deals in the gaps between tools: enquiries in one inbox, outreach in another, proposals in documents and follow-ups in someone's head. They don't need another chatbot. They need one system they can trust, where AI drafts and a person decides.",
    execution: [
      'Co-founded Asoterik and lead it as Managing Director: strategy, positioning, pricing and client operations.',
      'Ran on-ground discovery with hospitality and SMB operators to find the daily workflows that actually cost them deals.',
      "Set SHOSHO's product direction around three rules: human approvals, operational clarity, measurable outcomes.",
      'Designed the three-plan model (Base, Pro, Max, priced in INR) with UPI and Razorpay billing, prepaid token top-ups and Specialist Handover: fixed-price work from our team, paid in tokens once a client admin approves.',
      'Work with my co-founder and CTO on the architecture: client AI on paid, metered models with one fallback and a hard 20% cost cap (or on our own server), and each client walled off from the others with PostgreSQL row-level security.',
      'Direct ASU, our internal AI operator, which tests and improves SHOSHO in an isolated workspace. Nothing ships without a human sign-off.',
    ],
    outcome:
      'Built, packaged and priced for India, with human approval designed into every step. Now opening to its first clients.',
    roleShort: 'Co-founder & MD',
    metric: { value: '2880px', label: 'interactive UI walkthrough inside' },
    credits: ['0→1 Venture', 'AI Product', 'Pricing & Packaging', 'Brand & UX', 'Client Ops'],
    links: [
      { label: 'Explore Asoterik', url: 'https://asoterik.pages.dev', external: true },
      { label: 'Open interactive tour', url: '#walkthrough', external: false },
    ],
  },
  {
    id: 'rbp-megoforex',
    no: '02',
    slug: 'work/rbp-megoforex.html',
    title: 'Growth, Data & Commercial Operations',
    cardTitle: 'Namekart · RBP Finivis',
    by: 'Namekart · RBP Finivis × MegoForex',
    kicker: '100,000+ daily domain records · outbound CRM & two fintech launches',
    discipline: 'Growth, Data & Ops',
    lenses: ['ai', 'ops', 'lead'],
    period: 'Sep 2025 – Oct 2026',
    year: '2026',
    role: 'Operations Consultant (Namekart) · Marketing & Ops Intern (RBP Finivis)',
    location: 'Remote · Panchkula, Haryana',
    theme: 'dark',
    poster: 'rbp',
    logline: 'Cold-email outreach and two launches for an RBI-licensed forex firm, after filtering 100,000+ domain records a day.',
    summary:
      'Two commercial-operations roles: built structured data extraction and buyer-signal models for Namekart across 100,000+ daily expiring domain records, and engineered the outbound CRM pipeline and two website launches for RBP Finivis × MegoForex.',
    context:
      'Both engagements sat where raw market data meets revenue work. At Namekart, acquisition analysts needed a repeatable way to isolate commercial-grade expiring domains from 100,000+ daily records without manual review. At RBP Finivis, an RBI-licensed full-fledged money changer (FFMC licence 0297-2023) building white-label forex and remittance infrastructure alongside MegoForex, outbound acquisition and website delivery had to move together.',
    chapters: [
      {
        org: 'Namekart Private Limited',
        role: 'Operations Consultant',
        meta: 'Contractor · Remote · Sep 2025 – Jun 2026',
        items: [
          'Queried and filtered 100,000+ daily expiring and pending-delete domain records to isolate high-value resale and acquisition opportunities, replacing manual review with structured, repeatable data extraction.',
          'Built prospect and market-research models evaluating company activity, social presence, and buyer signals to rank opportunities by commercial potential and end-user demand.',
          'Recommended data-backed acquisition price ranges by benchmarking brand value, market demand, and comparable relevance for the acquisition team.',
          'Validated intern research outputs and flagged discrepancies to maintain data accuracy across high-volume research workflows.',
        ],
      },
      {
        org: 'RBP Finivis × MegoForex',
        role: 'Creative Direction, Marketing & Operations Management Intern',
        meta: 'Panchkula, Haryana · Sep – Oct 2026',
        items: [
          'Engineered automated outbound and CRM growth pipelines across PhantomBuster, Instantly.ai, Zoho Flow, and Interakt (WhatsApp engagement).',
          'Coordinated engineering, cloud, risk, and marketing through two website launches for an RBI-licensed FFMC (licence 0297-2023).',
          'Directed both web launches from planning to release, keeping technical delivery aligned with marketing and risk requirements.',
        ],
      },
    ],
    outcome:
      'At Namekart, analysts worked from ranked, checked shortlists instead of manual sweeps of 100,000+ daily domain records. At RBP Finivis, both websites shipped on schedule and in scope with fewer hand-off gaps between engineering and commercial teams.',
    roleShort: 'Ops Consultant & Growth Intern',
    metric: { value: '100,000+', label: 'daily domain records filtered' },
    credits: ['100,000+ Daily Records', 'Buyer-Signal Models', 'Price Benchmarking', 'Research QA', 'Zoho CRM / Flow', 'Interakt', 'Instantly.ai', 'PhantomBuster'],
    domainStages: [
      { k: '01 · Filter', name: '100,000+ Daily Feed', line: 'Expiring and pending-delete records queried with repeatable extraction rules.' },
      { k: '02 · Score', name: 'Buyer Signals', line: 'Company activity, social presence, and end-user demand ranked by potential.' },
      { k: '03 · Price', name: 'Valuation Ranges', line: 'Acquisition bids benchmarked against brand value and comparable sales.' },
      { k: '04 · Verify', name: 'Research QA', line: 'Intern outputs checked and discrepancies flagged before acquisition calls.' },
    ],
    pipeline: [
      { name: 'PhantomBuster', role: 'Find', line: 'Collects prospect lists for the campaign.' },
      { name: 'Instantly.ai', role: 'Reach', line: 'Runs the sequenced cold-email campaigns.' },
      { name: 'Zoho Flow', role: 'Route', line: 'Syncs replies and leads into Zoho CRM.' },
      { name: 'Interakt', role: 'Convert', line: 'Carries the conversation on to WhatsApp.' },
    ],
    links: [{ label: 'rbpfinivis.com', url: 'https://rbpfinivis.com', external: true }],
  },
  {
    id: 'amarys-hygge',
    no: '03',
    slug: 'work/amarys-hygge.html',
    title: 'Amarys & Hygge Home, Manali',
    cardTitle: 'Amarys & Hygge, Manali',
    by: 'Kullu – Manali, Himachal',
    kicker: 'Brand turnaround · MakeMyTrip Hidden Gem of the Year',
    discipline: 'Ops & Growth',
    lenses: ['ops'],
    period: '2022 – now',
    year: '2022',
    role: 'Brand & Marketing Strategist',
    location: 'Kullu – Manali, Himachal Pradesh',
    theme: 'paper',
    poster: 'amarys',
    logline: "A brand turnaround that put two boutique stays on MakeMyTrip's map.",
    summary:
      "A full brand overhaul (identity, website, menus, B2B brochure and Google Business local SEO) that earned MakeMyTrip's 'Hidden Gem of the Year'.",
    context:
      'Two unbranded boutique stays in Manali and Kullu competed against established regional resorts on every booking site, with no consistent visual identity or web presence.',
    execution: [
      'Rebuilt the visual identity across the website, café menus, B2B brochure and printed guest materials.',
      'Managed Google Business Profile local SEO and kept every guest touchpoint consistent, from concept to print.',
      'Built follow-up habits that turned stays into referrals, repeat bookings and stronger OTA reviews.',
    ],
    outcome:
      "Earned MakeMyTrip's 'Hidden Gem of the Year', putting both properties ahead of larger regional resorts.",
    roleShort: 'Brand & Marketing Strategist',
    metric: { value: 'Hidden Gem', label: 'of the Year, MakeMyTrip' },
    credits: ['Brand Overhaul', 'Website & Print', 'B2B Brochure', 'Local SEO', 'OTA Growth'],
    touchpoints: [
      { k: 'Identity', v: 'Visual identity and brand system' },
      { k: 'Website', v: 'The brand website' },
      { k: 'Menus', v: 'In-house café menus' },
      { k: 'B2B brochure', v: 'Trade brochure for partners' },
      { k: 'Print', v: 'Printed guest materials' },
      { k: 'Local SEO', v: 'Google Business Profile' },
      { k: 'Guest loop', v: 'Referrals, repeat stays, OTA reviews' },
    ],
    links: [],
  },
  {
    id: 'laxmi-eent',
    no: '04',
    slug: 'work/laxmi-eent.html',
    title: 'Laxmi Eent Udyog, Pilani',
    cardTitle: 'Laxmi Eent Udyog',
    by: 'Pilani, Rajasthan',
    kicker: '15,000+ units a day · BITS Pilani B2B',
    discipline: 'Ops & Leadership',
    lenses: ['ops', 'lead'],
    period: 'Summer 2024',
    year: '2024',
    role: 'Operations Manager Intern & B2B Client Relations',
    location: 'Pilani, Rajasthan',
    theme: 'dark',
    hero: 'laxmi-01',
    logline: 'Running a 70–80 person production floor at 15,000+ units a day.',
    summary:
      'Ran daily floor operations and dispatch for 15,000+ bricks a day, including institutional supply to BITS Pilani, and replaced paper registers with Excel tracking.',
    context:
      'Daily production and institutional dispatch ran on paper registers, slowing reconciliation and hiding delays between the kiln floor and loading trucks.',
    execution: [
      'Ran daily operations for 70–80 workers: shift schedules, task assignments and daily output targets.',
      'Handled logistics for 15,000+ bricks a day, from raw clay intake to truck dispatch, meeting spec requirements for BITS Pilani and other institutional buyers.',
      'Moved paper registers into Excel sheets and wrote simple corrective SOPs with senior management.',
    ],
    outcome:
      'Reconciliation became faster and auditable, manual cross-checking dropped off, and repeat institutional orders stayed on track.',
    roleShort: 'Operations Manager Intern',
    metric: { value: '15,000+', label: 'units a day, intake to dispatch' },
    credits: ['Floor Ops', 'Supply Chain', 'Excel Digitisation', 'SOP Design', 'B2B Accounts'],
    gallery: [
      { img: 'laxmi-01', cap: 'The drying yard at full volume' },
      { img: 'laxmi-03', cap: 'Moulding lines, morning shift' },
      { img: 'laxmi-04', cap: 'Hands at the moulding bed' },
      { img: 'laxmi-02', cap: 'Dusk at the plinth' },
      { img: 'laxmi-05', cap: 'Clay preparation, kiln on the horizon' },
      { img: 'laxmi-06', cap: 'Material run along the kiln lane' },
      { img: 'laxmi-07', cap: 'The Laxmi Eent chimney' },
    ],
    links: [],
  },
  {
    id: 'toto-infotainment',
    no: '05',
    slug: 'work/toto-infotainment.html',
    title: 'Toto Infotainment',
    cardTitle: 'Toto Infotainment',
    by: 'Applied thesis (BTP)',
    kicker: 'Language-learning app · product, data & taxonomy',
    discipline: 'Product & Data',
    lenses: ['ai', 'ops'],
    period: '2025 – 26',
    year: '2025',
    role: 'Content, Data & Product Strategy Lead (Applied Thesis)',
    location: 'Totopara, West Bengal · Remote',
    theme: 'dark',
    hero: 'toto-infotainment',
    logline: 'A free app that helps the children of Totopara learn their own language.',
    summary:
      'Gathered and cleaned source language records, benchmarked against Duolingo and rebuilt the content taxonomy for a web and offline Android app that teaches Toto through stories, songs and games.',
    context:
      "Toto is spoken by around 1,600 people, almost all in one village, Totopara in West Bengal's Jalpaiguri district, and UNESCO lists it as critically endangered. The learning material that existed was scattered, inconsistent and hard to find.",
    execution: [
      'Coordinated writers, data contributors and designers around shared deadlines and quality checks.',
      'Sourced and cleaned raw language records, standardising formats before app import.',
      'Benchmarked against Duolingo and similar apps, then pitched and won approval to rebuild the content taxonomy from scratch.',
    ],
    outcome:
      'Shipped as a free web app and an offline Android app, with organised lessons that are easier to browse and expand.',
    roleShort: 'Product & Data Lead',
    metric: { value: 'Web + APK', label: 'free, works offline' },
    credits: ['Product Strategy', 'Data Cleaning', 'Content Taxonomy', 'Competitor Teardowns'],
    links: [
      { label: 'Open the live app', url: 'https://hometotoinfotainment.netlify.app/', external: true },
      { label: 'Project overview (PDF)', url: 'assets/toto-report.pdf', external: true },
    ],
  },
  {
    id: 'tfps',
    no: '06',
    slug: 'work/tfps.html',
    title: 'TFPS, IIT Kharagpur',
    cardTitle: 'TFPS, IIT Kharagpur',
    by: 'Governor & Head',
    kicker: '100+ members · ₹2L+ budget · screening room',
    discipline: 'Leadership & Media',
    lenses: ['lead', 'ops'],
    period: '2024 – 25',
    year: '2024',
    role: 'Governor & Head',
    location: 'IIT Kharagpur',
    theme: 'cinema',
    hero: 'tfps-production-night',
    logline: 'Leading a 100-member film society: budget, crews, vendors and audience.',
    summary:
      'Led 100+ members, secured and deployed a ₹2L+ annual budget, negotiated vendor contracts and grew @tfps.iitkgp to 5,700+ followers.',
    context:
      "The Technology Filmmaking & Photography Society is IIT Kharagpur's official film and photography club. It competes at Inter-IIT and runs workshops and productions all year.",
    execution: [
      'Led 100+ filmmakers, editors, cinematographers and designers.',
      'Won a ₹2L+ annual operating budget at Gymkhana pitches and brought in extra backing through alumni outreach.',
      'Negotiated vendor rates and managed locations, schedules and gear across 4+ Inter-IIT and independent shoots.',
      'Grew @tfps.iitkgp to 5,700+ Instagram followers through teaser drops, timed releases and a steady publishing calendar.',
    ],
    outcome:
      'Delivered competition entries and independent shorts on budget while stretching every rupee further and reaching a wider campus audience.',
    roleShort: 'Governor & Head',
    metric: { value: '100+', label: 'members led' },
    credits: ['100+ Team Led', '₹2L+ Budget', 'Vendor Negotiation', '5.7K+ IG Growth', '4+ Productions'],
    gallery: [
      { img: 'tfps-crew', cap: 'The society, full house', wide: true },
      { img: 'tfps-production-night', cap: 'Night shoot on water' },
      { img: 'tfps-railtrack-study', cap: 'Overhead study, railway tracks' },
      { img: 'mood-tfps-mascot-02', cap: 'Production still' },
      { img: 'tfps-illustration', cap: 'Poster artwork' },
      { img: 'mood-tfps-mascot-01', cap: 'Production still' },
      { img: 'tfps-core', cap: 'Core team', wide: true },
    ],
    links: [
      { label: 'YouTube @TFPSIITKgp', url: 'https://www.youtube.com/@TFPSIITKgp', external: true },
      { label: 'Instagram @tfps.iitkgp', url: 'https://www.instagram.com/tfps.iitkgp/', external: true },
    ],
  },
];

// Titles and honours exactly as published on the TFPS YouTube channel.
export const FILMS = [
  { id: 'oq31X5R87Ys', title: 'Afsanay', note: 'Inter-IIT 2024 entry', img: 'film-afsanay' },
  { id: 'V3cechi6Ovk', title: 'Before I Forget', note: 'Runner-up · Inter IIT Cultural Meet 6.0', img: 'film-before-i-forget' },
  { id: '0iGqS7aUc6I', title: 'Rewind', note: 'Short film', img: 'film-rewind' },
  { id: 'H4qab4yFVN4', title: 'FRAME-D', note: 'Short film', img: 'film-frame-d' },
];

export const STATS = [
  { value: 100000, prefix: '', suffix: '+', label: 'Daily domain records filtered', where: 'Namekart Private Limited', locale: 'en-US' },
  { value: 15000, prefix: '', suffix: '+', label: 'Units a day, intake to dispatch', where: 'Laxmi Eent Udyog, Pilani' },
  { value: 100, prefix: '', suffix: '+', label: 'People led', where: 'TFPS, IIT Kharagpur' },
  { value: 2, prefix: '₹', suffix: 'L+', label: 'Annual budget secured', where: 'TFPS, IIT Kharagpur' },
  { value: 5.7, prefix: '', suffix: 'K+', label: 'Organic audience built', where: '@tfps.iitkgp', decimals: 1 },
];

// Why someone should hire him, each claim resting on work shown elsewhere on this site.
export const OFFER = [
  { k: 'I ship AI people can trust', v: 'SHOSHO went from an idea to a priced product where AI drafts and a person approves. I set its direction, its three rules and its plans.' },
  { k: 'I build the growth engine too', v: 'Outbound and CRM pipelines for an RBI-licensed forex firm, and repeatable filters over 100,000+ domain records a day at Namekart.' },
  { k: 'I can run the floor', v: 'A 70–80 person kiln at 15,000+ bricks a day, and a 100+ member film society on a ₹2L+ budget I pitched for and won.' },
];

export const MANIFESTO =
  "I work across functions on purpose. I've filtered 100,000+ daily domain records for an acquisition desk, run a brick-kiln floor at 15,000 units a day, led a 100-person film society, rebuilt a hotel brand and wired outbound growth for an RBI-licensed forex firm. Now I'm building Asoterik, an applied AI company. The job stays the same: get something working from zero, then make it repeatable.";

export const TIMELINE = [
  { when: '2026 – now', what: 'Co-founder & Managing Director', where: 'Asoterik · SHOSHO & ASU', href: 'work/shosho-asu.html' },
  { when: 'Sep – Oct 2026', what: 'Creative Direction, Marketing & Ops Intern', where: 'RBP Finivis × MegoForex', href: 'work/rbp-megoforex.html' },
  { when: 'Sep 2025 – Jun 2026', what: 'Operations Consultant (Contractor)', where: 'Namekart Private Limited · Remote', href: 'work/rbp-megoforex.html' },
  { when: '2025 – 26', what: 'Content, Data & Product Strategy Lead', where: 'Toto Infotainment (applied thesis)', href: 'work/toto-infotainment.html' },
  { when: '2024 – 25', what: 'Governor & Head', where: 'TFPS, IIT Kharagpur', href: 'work/tfps.html' },
  { when: 'Summer 2024', what: 'Operations Manager Intern', where: 'Laxmi Eent Udyog, Pilani', href: 'work/laxmi-eent.html' },
  { when: '2022 – now', what: 'Brand & Marketing Strategist', where: 'Amarys & Hygge Home, Manali', href: 'work/amarys-hygge.html' },
  { when: "Class of '27", what: 'B.Tech, Biotechnology & Biochemical Engineering', where: 'IIT Kharagpur · Dept. of Bioscience & Biotechnology', href: null },
];

export const LAB = {
  tools: ['Ollama', 'FastMCP', 'Claude CLI', 'Gemini API', 'Premiere Pro'],
  blurb:
    'My own workstation runs a small multi-model lab: local models first, cloud models only when a task needs them, all behind tools I wrote. The same instincts run through SHOSHO.',
};

export const CONTACT_INTENTS = [
  {
    id: 'asoterik',
    label: 'Asoterik / SHOSHO demo',
    subject: 'SHOSHO demo request',
    body: "Hi Shaurya,\n\nI saw SHOSHO on your portfolio and would like a demo for my business.\n\nCompany:\nWhat slows us down:\n\nThanks,",
  },
  {
    id: 'founders-office',
    label: "Founder's Office",
    subject: "Founder's Office opportunity",
    body: "Hi Shaurya,\n\nI went through your portfolio and would love to talk about a Founder's Office / generalist role with our team.\n\nBest,",
  },
  {
    id: 'ai-ops',
    label: 'AI engineering & ops',
    subject: 'AI engineering & operations',
    body: "Hi Shaurya,\n\nYour work on SHOSHO and local AI systems caught my eye. I'd like to talk about an AI / operations build.\n\nBest,",
  },
  {
    id: 'press',
    label: 'Partnerships / press',
    subject: 'Partnership / press enquiry',
    body: 'Hi Shaurya,\n\nI am reaching out about a partnership / press opportunity with you and Asoterik.\n\nBest,',
  },
];

// Per-page <head> data, keyed by the page's path relative to the site root.
export const PAGES = {
  'index.html': {
    title: SITE.title,
    description: SITE.description,
    url: SITE.url,
  },
  'work.html': {
    title: 'Selected Work: Shaurya Thakur',
    description: 'Six 0-to-1 productions across AI ventures, operations, growth and leadership, 2022–2026.',
    url: SITE.url + 'work.html',
  },
  'dossier.html': {
    title: 'Dossier: Shaurya Thakur',
    description: "Press kit, credits 2022–2026 and the local AI lab of Shaurya Thakur, co-founder of Asoterik. IIT Kharagpur '27.",
    url: SITE.url + 'dossier.html',
  },
};
for (const p of PROJECTS) {
  PAGES[p.slug] = {
    title: `${p.title}: Shaurya Thakur`,
    description: `${p.logline} ${p.role}, ${p.period}.`,
    url: SITE.url + p.slug,
  };
}

export const projectById = (id) => PROJECTS.find((p) => p.id === id);
export const nextProject = (id) => {
  const i = PROJECTS.findIndex((p) => p.id === id);
  return PROJECTS[(i + 1) % PROJECTS.length];
};
