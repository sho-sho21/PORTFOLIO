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
    degree: 'B.Tech, Bioscience & Biotechnology',
    year: "'27",
    short: "IIT Kharagpur '27",
  },
  disciplines: ['AI systems', 'Ground operations', 'Brand strategy'],
  based: 'Kharagpur · Himachal Pradesh · Remote',
  email: '21shauryathakur@gmail.com',
  phoneDisplay: '+91 82190 27417',
  phoneHref: 'tel:+918219027417',
  whatsapp: '918219027417',
  cv: null, // set to 'Shaurya_Thakur_CV.pdf' once the file is in public/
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
    metric: { value: 'Live demo', label: 'customer walkthrough inside' },
    credits: ['0→1 Venture', 'AI Product', 'Pricing & Packaging', 'Brand & UX', 'Client Ops'],
    links: [
      { label: 'Explore Asoterik', url: 'https://asoterik.pages.dev', external: true },
      { label: 'Walkthrough on Google Drive', url: 'https://drive.google.com/file/d/1kNDYs0MNQfnBZSkdijfAX30QbZBaFX_5/view?usp=sharing', external: true },
    ],
  },
  {
    id: 'rbp-megoforex',
    no: '02',
    slug: 'work/rbp-megoforex.html',
    title: 'RBP Finivis × MegoForex',
    cardTitle: 'RBP Finivis × MegoForex',
    by: 'Panchkula, Haryana',
    kicker: 'Automated B2B / fintech growth pipeline',
    discipline: 'Ops & Growth',
    lenses: ['ai', 'ops'],
    period: 'Sep – Oct 2026',
    year: '2026',
    role: 'Creative Direction, Marketing & Operations Management Intern',
    location: 'Panchkula, Haryana',
    theme: 'dark',
    poster: 'rbp',
    logline: 'An automated growth pipeline for an RBI-licensed forex company.',
    summary:
      'Built the outbound and CRM growth stack (PhantomBuster → Instantly.ai → Zoho Flow → Interakt) while coordinating engineering, cloud, risk and marketing through two website launches.',
    context:
      'RBP Finivis is an RBI-licensed full-fledged money changer (FFMC licence 0297-2023) building white-label forex and remittance infrastructure for Indian banks, alongside its MegoForex brand. Customer acquisition and technical delivery had to move as one system.',
    execution: [
      'Designed and ran automated lead and growth pipelines across Zoho CRM / Zoho Flow, Interakt (WhatsApp engagement), Instantly.ai and PhantomBuster.',
      'Coordinated daily work across full-stack engineers, cloud specialists, risk analysts and marketing strategists.',
      'Directed two end-to-end website projects from planning to launch, keeping engineering and cloud delivery aligned with marketing and risk requirements.',
    ],
    outcome:
      'Both web platforms shipped on schedule and in scope, with far less hand-off friction between technical builders and commercial teams.',
    roleShort: 'Marketing & Ops Intern',
    metric: { value: '2', label: 'website launches, end to end' },
    credits: ['Zoho CRM / Flow', 'Interakt', 'Instantly.ai', 'PhantomBuster', 'Cross-functional Ops'],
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
      'Two unbranded boutique properties in Manali and Kullu were up against established regional resorts on every OTA, with no cohesive visual or digital identity.',
    execution: [
      'Led a full brand overhaul and visual identity across the website, in-house menus, B2B brochures and print collateral.',
      'Ran Google Business Profile local SEO and unified every guest touchpoint, from concept to print.',
      'Built guest engagement loops that turned stays into organic referrals, repeat bookings and OTA review momentum.',
    ],
    outcome:
      "Won MakeMyTrip's 'Hidden Gem of the Year' recognition, repositioning the properties above established regional competitors.",
    roleShort: 'Brand & Marketing Strategist',
    metric: { value: 'Hidden Gem', label: 'of the Year, MakeMyTrip' },
    credits: ['Brand Overhaul', 'Website & Print', 'B2B Brochure', 'Local SEO', 'OTA Growth'],
    touchpoints: [
      { k: 'Identity', v: 'Visual identity and brand system' },
      { k: 'Website', v: 'The brand website' },
      { k: 'Menus', v: 'In-house café menus' },
      { k: 'B2B brochure', v: 'Trade brochure for partners' },
      { k: 'Print', v: 'Print and graphic collateral' },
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
      'Directed floor operations and logistics for 15,000+ bricks a day, including institutional supply to BITS Pilani, and moved paper registers to structured Excel workflows.',
    context:
      'High-volume manufacturing and institutional supply ran on manual paper registers, which meant reconciliation delays and bottlenecks between production and dispatch.',
    execution: [
      'Directed daily floor operations for a 70–80 person workforce: shift schedules, task allocation and throughput targets.',
      'Ran logistics for 15,000+ bricks a day, from raw-material intake to dispatch, with spec-compliant delivery to institutional accounts including BITS Pilani.',
      'Digitised the paper record system into structured Excel workflows and set corrective SOPs with senior management.',
    ],
    outcome:
      'Reconciliation got faster and auditable, manual cross-checking went away, and high-value institutional repeat orders were protected.',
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
      'Led data procurement and cleaning, benchmarked against Duolingo and rebuilt the content taxonomy for a web and offline Android app that teaches the Toto language through stories, songs and games.',
    context:
      "Toto is spoken by around 1,600 people, almost all in one village, Totopara in West Bengal's Jalpaiguri district, and UNESCO lists it as critically endangered. The learning material that existed was scattered, inconsistent and hard to find.",
    execution: [
      'Coordinated a cross-functional team across editorial, data and design around shared timelines and quality standards.',
      'Led data procurement and cleaning pipelines, standardising formats across the content records.',
      'Benchmarked against category leaders including Duolingo, and pitched the insights to win approval for an end-to-end content taxonomy rebuild.',
    ],
    outcome:
      'Shipped as a free web app and an offline Android app, with structured content that is easier to find and grow.',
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
      'Led a 100+ member organisation of filmmakers, editors, cinematographers and designers.',
      'Secured a ₹2 lakh+ annual operating budget by out-pitching competing bodies at Gymkhana presentations, and added resources through alumni outreach.',
      'Negotiated vendor contracts and ran locations, schedules and equipment across 4+ Inter-IIT and independent productions.',
      'Grew @tfps.iitkgp to 5,700+ Instagram followers with teaser drops, timed rollouts and a planned content calendar.',
    ],
    outcome:
      'Competition entries and independent shorts delivered on budget, with more return on every production rupee and a bigger campus audience.',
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
  { value: 100, prefix: '', suffix: '+', label: 'People led', where: 'TFPS, IIT Kharagpur' },
  { value: 2, prefix: '₹', suffix: 'L+', label: 'Annual budget secured', where: 'TFPS, IIT Kharagpur' },
  { value: 15000, prefix: '', suffix: '+', label: 'Units a day, intake to dispatch', where: 'Laxmi Eent Udyog, Pilani' },
  { value: 5.7, prefix: '', suffix: 'K+', label: 'Organic audience built', where: '@tfps.iitkgp', decimals: 1 },
];

export const MANIFESTO =
  "I'm a generalist on purpose. I've run a brick-kiln floor at 15,000 units a day, led a 100-person film society, turned around a hotel brand and wired a growth stack for a fintech. Now I'm building an AI company. The thread is the same every time: take something from nothing to working, then make it repeatable.";

export const TIMELINE = [
  { when: '2026 – now', what: 'Co-founder & Managing Director', where: 'Asoterik · SHOSHO & ASU', href: 'work/shosho-asu.html' },
  { when: 'Sep – Oct 2026', what: 'Creative Direction, Marketing & Ops Intern', where: 'RBP Finivis × MegoForex', href: 'work/rbp-megoforex.html' },
  { when: '2025 – 26', what: 'Content, Data & Product Strategy Lead', where: 'Toto Infotainment (applied thesis)', href: 'work/toto-infotainment.html' },
  { when: '2024 – 25', what: 'Governor & Head', where: 'TFPS, IIT Kharagpur', href: 'work/tfps.html' },
  { when: 'Summer 2024', what: 'Operations Manager Intern', where: 'Laxmi Eent Udyog, Pilani', href: 'work/laxmi-eent.html' },
  { when: '2022 – now', what: 'Brand & Marketing Strategist', where: 'Amarys & Hygge Home, Manali', href: 'work/amarys-hygge.html' },
  { when: "Class of '27", what: 'B.Tech, Bioscience & Biotechnology', where: 'IIT Kharagpur', href: null },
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
