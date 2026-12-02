export const PROFILE = {
  name: 'Shaurya Thakur',
  monogram: 'ST',
  siteTitle: 'Shaurya Thakur — 0-to-1 Generalist',
  status: 'Active: Co-Founder & MD, SHOSHO & ASU · IIT Kharagpur',
  positioning:
    'Building AI workflows, running ground operations, and shaping brand strategy.',
  roleTag: '0-to-1 Generalist',
  pillars: ['AI Systems', 'Operations', 'Growth', 'Brand Strategy'],
  education: {
    institution: 'IIT Kharagpur',
    degree: "B.Tech Bioscience & Biotechnology '27",
    shortLabel: "IIT KGP '27",
  },
  email: '21shauryathakur@gmail.com',
  phoneDisplay: '+91 82190 27417',
  phoneHref: 'tel:+918219027417',
  whatsappNumber: '918219027417',
  portfolioUrl: 'https://sho-sho21.github.io/PORTFOLIO/',
  socials: [
    {
      label: 'Instagram (@tfps.iitkgp)',
      handle: '@tfps.iitkgp',
      url: 'https://www.instagram.com/tfps.iitkgp/',
    },
    {
      label: 'YouTube (@TFPSIITKgp)',
      handle: 'youtube.com/@TFPSIITKgp',
      url: 'https://www.youtube.com/@TFPSIITKgp',
    },
  ],
};

export const TELEMETRY = [
  { value: '100', suffix: '+', label: 'Members Led · TFPS' },
  { value: '₹2L', suffix: '+', label: 'Budget Managed' },
  { value: '15,000', suffix: '+', label: 'Daily Units Ops' },
  { value: '5.7K', suffix: '+', label: 'IG Audience Scaled' },
];

export const PROOF_STICKERS = [
  { label: 'SHOSHO & ASU · Founder', moduleId: 'shosho-asu' },
  { label: 'MMT Hidden Gem', moduleId: 'amarys-hygge' },
  { label: '15K+ Units / Day', moduleId: 'laxmi-eent' },
  { label: '100+ Team · TFPS', moduleId: 'tfps-iitkgp' },
  { label: "IIT KGP '27", action: 'scroll-modules' },
];

export const FILMS = [
  {
    id: 'afsanay',
    title: 'Afsanay',
    badge: 'Inter IIT',
    desc: 'Inter-IIT short film competition entry directed at TFPS IIT Kharagpur.',
    url: 'https://youtu.be/oq31X5R87Ys',
    youtubeId: 'oq31X5R87Ys',
    thumb: 'https://img.youtube.com/vi/oq31X5R87Ys/2.jpg',
  },
  {
    id: 'before-i-forget',
    title: 'Before I Forget',
    badge: 'Inter IIT',
    desc: 'Inter-IIT competition entry exploring memory, time, and the act of letting go.',
    url: 'https://youtu.be/V3cechi6Ovk',
    youtubeId: 'V3cechi6Ovk',
    thumb: 'https://img.youtube.com/vi/V3cechi6Ovk/hqdefault.jpg',
  },
  {
    id: 'chiaroscuro',
    title: 'Chiaroscuro: A Visual Study',
    badge: 'Short Film',
    desc: 'A meditation on light and shadow — shot on location with a single source, sculpting mood through contrast.',
    url: 'https://youtu.be/0iGqS7aUc6I',
    youtubeId: '0iGqS7aUc6I',
    thumb: 'https://img.youtube.com/vi/0iGqS7aUc6I/hqdefault.jpg',
  },
  {
    id: 'echoes-of-neo-noir',
    title: 'Echoes of Neo-Noir',
    badge: 'Short Film',
    desc: 'A rain-soaked descent into moral ambiguity — exploring atmosphere, dread, and the grammar of noir cinematography.',
    url: 'https://youtu.be/H4qab4yFVN4',
    youtubeId: 'H4qab4yFVN4',
    thumb: 'https://img.youtube.com/vi/H4qab4yFVN4/hqdefault.jpg',
  },
];

export const LENSES = {
  all: 'All',
  'ai-ventures': 'AI & Ventures',
  'ops-growth': 'Ops & Growth',
  leadership: 'Leadership',
};

export const MODULES = [
  {
    id: 'shosho-asu',
    slug: 'work/shosho-asu.html',
    code: 'MOD-01 · VENTURE',
    period: '2026–Present',
    live: true,
    featured: true,
    lenses: ['ai-ventures', 'ops-growth', 'leadership'],
    title: 'SHOSHO & ASU',
    shortTitle: 'SHOSHO & ASU',
    posterAsset: 'shosho-asu',
    posterOverlayAsset: 'mood-shosho-mascot',
    role: 'Co-Founder & Managing Director',
    location: 'Himachal Pradesh · Goa · Remote',
    summary:
      'Local-first AI business automation and desktop companion SaaS platform built for SMBs and hospitality operators.',
    metric: '3-Tier SaaS · Razorpay/UPI Monetization · SMB & Hospitality Rollout',
    tags: [
      '0-to-1 Venture',
      'AI Automation SaaS',
      'Razorpay / UPI',
      'Product Positioning',
      'Client Ops',
    ],
    context:
      'Small-and-medium businesses and independent hospitality operators in high-touch markets like Himachal Pradesh and Goa struggle with fragmented guest communication, manual bookings, and scattered operational workflows — without wanting bloated enterprise cloud lock-in.',
    execution: [
      'Led on-ground market discovery across hospitality and SMB operators to isolate high-friction daily workflows.',
      'Defined product positioning and end-to-end brand & UX direction for the local-first AI desktop companion.',
      'Architected the 3-tier pricing model and Razorpay / UPI monetization flow tailored for Indian SMB adoption.',
      'Managed client operations and onboarding while partnering closely with my technical co-founder on backend architecture.',
    ],
    impact:
      'Turned raw operator pain points into a commercially structured SaaS offering with clear packaging, localized payments, and repeatable hospitality onboarding.',
    ctaAction: { label: 'Request Demo / Deck', intent: 'ai-automation' },
    links: [],
  },
  {
    id: 'rbp-megoforex',
    slug: 'work/rbp-megoforex.html',
    code: 'MOD-02 · FINTECH & GROWTH',
    period: 'Sep–Oct 2026',
    live: false,
    featured: false,
    lenses: ['ai-ventures', 'ops-growth'],
    title: 'RBP Finivis & MegoForex',
    shortTitle: 'RBP FINIVIS × MEGOFOREX',
    posterAsset: 'rbp-finivis',
    role: 'Creative Direction, Marketing Lead & Operations Management Intern',
    location: 'Panchkula, Haryana (RBI-Licensed FFMC)',
    summary:
      'Built outbound/CRM growth pipelines alongside cross-functional delivery across engineering, cloud, risk, and 2 website launches.',
    metric: '2 End-to-End Site Launches · Zoho CRM/Flow + Outbound Stack',
    tags: [
      'Zoho CRM / Flow',
      'Interakt',
      'Instantly.ai',
      'PhantomBuster',
      'Cross-Functional Ops',
    ],
    context:
      'Joined RBP Finivis Pvt. Ltd. (RBI-licensed FFMC · CHG FFMC 0297-2023) and MegoForex to bridge customer acquisition systems with technical execution across full-stack, cloud, risk, and marketing functions.',
    execution: [
      'Designed and operated automated growth and lead pipelines integrating Zoho CRM / Zoho Flow, Interakt (WhatsApp engagement), Instantly.ai, and PhantomBuster.',
      'Orchestrated daily workflows across a multidisciplinary team of full-stack engineers, cloud-management specialists, risk analysts, and marketing strategists.',
      'Directed two end-to-end website deployment projects from planning through launch, aligning engineering and cloud delivery with marketing and risk requirements.',
    ],
    impact:
      'Delivered both web platforms on schedule and within scope while reducing cross-team handoff friction between technical builders and commercial stakeholders.',
    pipeline: ['PhantomBuster', 'Instantly.ai', 'Zoho Flow', 'Interakt'],
    links: [{ label: 'rbpfinivis.com', url: 'https://rbpfinivis.com' }],
  },
  {
    id: 'amarys-hygge',
    slug: 'work/amarys-hygge.html',
    code: 'MOD-03 · BRAND & HOSPITALITY',
    period: '2022–Present',
    live: false,
    featured: false,
    lenses: ['ops-growth'],
    title: 'Amarys Boutique Stays & Hygge Home, Manali',
    shortTitle: 'AMARYS & HYGGE',
    posterAsset: 'amarys-manali',
    role: 'Brand & Marketing Strategist',
    location: 'Kullu / Manali, Himachal Pradesh',
    summary:
      'Full brand overhaul, website, menus, B2B brochure, and GMB SEO — winning MakeMyTrip’s "Hidden Gem of the Year".',
    metric: 'MakeMyTrip "Hidden Gem of the Year"',
    tags: [
      'Brand Overhaul',
      'Website & Print',
      'B2B Brochure',
      'GMB SEO',
      'OTA Growth',
    ],
    context:
      'Unbranded boutique properties in Manali and Kullu faced intense OTA competition from established regional resorts and lacked a cohesive visual or digital identity.',
    execution: [
      'Spearheaded a full brand overhaul and visual identity redesign spanning website, in-house menus, B2B brochures, and print/graphic collateral.',
      'Executed Google My Business (GMB) local SEO and guest touchpoint unification from concept to print.',
      'Engineered targeted customer engagement loops converting stay experience into organic referrals, repeat bookings, and OTA review momentum.',
    ],
    impact:
      'Won MakeMyTrip’s "Hidden Gem of the Year" recognition, repositioning the properties above established regional competitors.',
    links: [],
  },
  {
    id: 'laxmi-eent',
    slug: 'work/laxmi-eent.html',
    code: 'MOD-04 · GROUND OPS & B2B',
    period: 'Summer 2024',
    live: false,
    featured: false,
    lenses: ['ops-growth', 'leadership'],
    title: 'Laxmi Eent Udyog, Pilani',
    shortTitle: 'LAXMI EENT UDYOG',
    posterAsset: 'laxmi-01',
    role: 'Operations Manager Intern & B2B Client Relations',
    location: 'Pilani, Rajasthan',
    summary:
      'Directed a 70–80 person floor workforce, 15,000+ daily brick logistics (incl. BITS Pilani), and digitized paper records into Excel.',
    metric: '70–80 Workforce · 15,000+ Units/Day',
    tags: [
      'Floor Ops',
      'Supply Chain',
      'Excel Digitization',
      'SOP Design',
      'B2B Accounts',
    ],
    context:
      'High-volume manufacturing and institutional supply depended on manual paper registers, creating reconciliation delays and bottlenecks across production and dispatch.',
    execution: [
      'Directed daily production-floor operations for a 70–80 person workforce, optimizing shift schedules, task allocation, and throughput targets.',
      'Orchestrated end-to-end logistics for 15,000+ brick units per day from raw-material intake to dispatch, guaranteeing spec-compliant delivery to institutional accounts including BITS Pilani.',
      'Digitized legacy paper record systems into structured Excel workflows and implemented corrective SOPs with senior management.',
    ],
    impact:
      'Cut reconciliation time significantly, eliminated manual cross-checking, improved auditability, and protected high-value institutional B2B repeat orders.',
    links: [],
  },
  {
    id: 'toto-infotainment',
    slug: 'work/toto-infotainment.html',
    code: 'MOD-05 · PRODUCT & DATA',
    period: '2023',
    live: false,
    featured: false,
    lenses: ['ai-ventures', 'ops-growth'],
    title: 'Toto Infotainment App',
    shortTitle: 'TOTO INFOTAINMENT',
    posterAsset: 'toto-infotainment',
    role: 'Content, Data & Product Strategy Lead (Applied Thesis)',
    location: 'Remote',
    summary:
      'Led data procurement/cleaning pipelines, Duolingo benchmarking, and content taxonomy overhaul to lift SEO and discoverability.',
    metric: 'Live Web App · Full Taxonomy & SEO Overhaul',
    tags: [
      'Product Strategy',
      'Data Cleaning',
      'SEO & Taxonomy',
      'Competitor Teardowns',
    ],
    externalBadge: {
      label: 'Live App',
      url: 'https://hometotoinfotainment.netlify.app/',
    },
    context:
      'High-volume educational/infotainment content suffered from inconsistent formatting, weak metadata structure, and underperforming organic discoverability.',
    execution: [
      'Coordinated a cross-functional team across editorial, data, and design around shared delivery timelines and quality standards.',
      'Led large-scale data procurement and cleaning pipelines, standardizing formats across high-volume content records.',
      'Benchmarked against category leaders including Duolingo and pitched demographic insights to senior stakeholders to win approval for an end-to-end content taxonomy rebuild.',
    ],
    impact:
      'Drove measurable growth in platform user traffic, SEO rankings, and content discoverability across the app.',
    links: [
      {
        label: 'Launch Toto Infotainment App',
        url: 'https://hometotoinfotainment.netlify.app/',
      },
    ],
  },
  {
    id: 'tfps-iitkgp',
    slug: 'work/tfps.html',
    code: 'MOD-06 · LEADERSHIP & MEDIA',
    period: '2024–2025',
    live: false,
    featured: false,
    lenses: ['leadership', 'ops-growth'],
    cinemaTheme: true,
    title: 'TFPS, IIT Kharagpur',
    shortTitle: 'TFPS, IIT KHARAGPUR',
    posterAsset: 'tfps-production-night',
    role: 'Governor & Head',
    location: 'IIT Kharagpur · Est. 2010',
    summary:
      'Led 100+ members, secured and deployed ₹2L+ budget, negotiated vendor contracts, and scaled @tfps.iitkgp to 5,700+ followers.',
    metric: '100+ Members · ₹2L+ Budget · 5.7K+ IG Growth',
    tags: [
      '100+ Team Led',
      '₹2L+ Budget',
      'Vendor Negotiation',
      '5.7K+ IG Growth',
      '4+ Films Directed',
    ],
    context:
      'Headed IIT Kharagpur’s official Technology Filmmaking & Photography Society (alumni include Biswapati Sarkar of TVF) across competitive Inter-IIT productions, workshops, and digital growth.',
    execution: [
      'Commanded a 100+ member creative and production organization spanning filmmakers, editors, cinematographers, and designers.',
      'Secured a ₹2 Lakh+ annual operating budget by out-pitching competing bodies in Gymkhana presentations and expanded resources through alumni outreach.',
      'Negotiated high-value vendor contracts and managed location logistics, scheduling, and equipment allocation across 4+ Inter-IIT and independent productions.',
      'Scaled @tfps.iitkgp to 5,700+ Instagram followers through teaser drops, timed social rollouts, and a curated content calendar.',
    ],
    impact:
      'Delivered Inter-IIT competition entries and independent shorts on budget while maximizing ROI per production rupee and growing campus-wide audience reach.',
    films: FILMS,
    links: [
      {
        label: 'YouTube (@TFPSIITKgp)',
        url: 'https://www.youtube.com/@TFPSIITKgp',
      },
      {
        label: 'Instagram (@tfps.iitkgp)',
        url: 'https://www.instagram.com/tfps.iitkgp/',
      },
    ],
  },
  {
    id: 'lab-side-quests',
    slug: 'dossier.html#lab',
    code: 'MOD-07 · LAB / SIDE QUESTS',
    period: 'Ongoing',
    live: true,
    featured: false,
    lenses: ['ai-ventures'],
    title: 'Lab / Side Quests',
    posterAsset: 'mood-ai-lab',
    role: 'Local Multi-AI Orchestration & Visual Experiments',
    location: 'Local Workstation · IIT Kharagpur',
    summary:
      'Local multi-AI orchestration pipelines (Ollama, FastMCP, Claude CLI, Gemini API bridges) paired with narrative filmmaking.',
    metric: 'Zero-Cost Local Routing · FastMCP + Ollama + CLI Bridges',
    tags: [
      'Ollama',
      'FastMCP',
      'Claude CLI',
      'Gemini API',
      'Narrative Editing',
    ],
    context:
      'Experimenting at the intersection of personal AI infrastructure and creative craft — building local-first automation bridges that cut token waste and accelerate daily execution.',
    execution: [
      'Built multi-model routing workflows connecting Ollama local models, FastMCP servers, Claude CLI, and Gemini API bridges.',
      'Applied structured prompting and automated outreach/research tooling to personal operator workflows.',
      'Maintained an independent creative practice in screenwriting, cinematography, and narrative editing (Adobe Premiere Pro).',
    ],
    impact:
      'Transfers directly into SHOSHO & ASU’s local-first AI architecture and practical workflow automation for operators.',
    links: [],
  },
];

export const SHOSHO_SIM_STEPS = {
  1: 'WhatsApp booking query captured locally',
  2: 'Drafted rate-card reply via local model (0 cloud lock-in)',
  3: 'UPI payment link dispatched · ₹0 manual follow-up',
};

export const LAXMI_OPS_MODES = {
  paper: {
    k1: 'Workflow',
    v1: 'Manual cross-checks',
    k2: 'Reconciliation',
    v2: 'High reconciliation lag',
  },
  excel: {
    k1: 'Throughput',
    v1: '15,000+ units/day tracked',
    k2: 'Workforce & B2B',
    v2: '70–80 workforce SOPs · BITS Pilani B2B',
  },
};

export const LAB_ROUTER_PINGS = [
  '[PING 1/3] ollama (qwen2.5-coder:7b) · 18ms · 0 cloud tokens',
  '[PING 2/3] fastmcp tools synced · 4 local bridges active',
  '[PING 3/3] claude-cli <-> gemini-api fallback [ARMED]',
];

export const CONTACT_INTENTS = {
  'founders-office': {
    label: "Founder's Office",
    subject: "Founder's Office Opportunity — Shaurya Thakur",
    body: "Hi Shaurya,\n\nI checked out your portfolio and would love to discuss a Founder's Office / Generalist role with our team.\n\nBest,",
  },
  'ai-automation': {
    label: 'AI / Automation',
    subject: 'AI & Workflow Automation Inquiry — Shaurya Thakur',
    body: "Hi Shaurya,\n\nSaw your work on SHOSHO & ASU and local AI orchestration. Let's connect on an AI / automation build.\n\nBest,",
  },
  'ops-strategy': {
    label: 'Operations & Strategy',
    subject: 'Operations & Growth Strategy — Shaurya Thakur',
    body: 'Hi Shaurya,\n\nLoved the execution across RBP Finivis, Laxmi Eent Udyog, and Amarys & Hygge. Would like to discuss an operations / growth opportunity.\n\nBest,',
  },
  'say-hi': {
    label: 'Say Hi',
    subject: 'Hello — Shaurya Thakur Portfolio',
    body: 'Hi Shaurya,\n\nJust came across your portfolio and wanted to say hi and connect!\n\nBest,',
  },
};

export function getModuleById(id) {
  return MODULES.find((mod) => mod.id === id) || null;
}
