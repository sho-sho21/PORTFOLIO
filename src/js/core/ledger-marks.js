// Bespoke micro-SVG illustrations for the Homepage Ledger, Reel genre tags,
// Work archive rows, and Dossier interactive discipline matrix.
// Pure vector linework — zero ASCII, zero external dependencies, GPU-animatable.

export const PROJECT_GENRES = {
  'shosho-asu': { label: 'AI OS Console', color: '#d6fffd', text: '#0d0e0b', dot: '#d6fffd', disc: 'ai' },
  'rbp-megoforex': { label: 'Quant & Growth Bus', color: '#c9a84c', text: '#0b0b09', dot: '#c9a84c', disc: 'ops' },
  'amarys-hygge': { label: 'Editorial Atlas', color: '#e63926', text: '#ece7dc', dot: '#e63926', disc: 'brand' },
  'laxmi-eent': { label: 'Blueprint & Ops', color: '#e26b4a', text: '#0e1011', dot: '#e26b4a', disc: 'ops' },
  'toto-infotainment': { label: 'Cultural Archive', color: '#dfc07b', text: '#0f1110', dot: '#dfc07b', disc: 'ai' },
  tfps: { label: '35mm Cinema Rig', color: '#e3c56f', text: '#141310', dot: '#e3c56f', disc: 'lead' },
};

// 5 bespoke micro-illustrations for the Homepage Ledger rows (warm paper ink + vermilion).
export function ledgerMark(index) {
  switch (index) {
    case 0: // 100,000+ Daily domain records filtered — converging signal funnel
      return `<svg class="ledger__mark" viewBox="0 0 88 44" fill="none" aria-hidden="true" focusable="false">
        <path class="lm-stroke" pathLength="100" d="M4 7 C26 7, 38 22, 74 22" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.45"/>
        <path class="lm-stroke" pathLength="100" d="M4 14 C26 14, 38 22, 74 22" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/>
        <path class="lm-stroke lm-stroke--accent" pathLength="100" d="M4 22 L74 22" stroke="currentColor" stroke-width="1.6"/>
        <path class="lm-stroke" pathLength="100" d="M4 30 C26 30, 38 22, 74 22" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.65"/>
        <path class="lm-stroke" pathLength="100" d="M4 37 C26 37, 38 22, 74 22" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.45"/>
        <line x1="30" y1="5" x2="30" y2="15" stroke="currentColor" stroke-width="1.2"/>
        <line x1="30" y1="29" x2="30" y2="39" stroke="currentColor" stroke-width="1.2"/>
        <line x1="48" y1="10" x2="48" y2="18" stroke="currentColor" stroke-width="1.2"/>
        <line x1="48" y1="26" x2="48" y2="34" stroke="currentColor" stroke-width="1.2"/>
        <circle class="lm-dot" cx="77" cy="22" r="4.5" fill="var(--vermilion-ink)"/>
      </svg>`;
    case 1: // 15,000+ Units a day — kiln brick stack + dispatch rail
      return `<svg class="ledger__mark" viewBox="0 0 88 44" fill="none" aria-hidden="true" focusable="false">
        <rect x="6" y="25" width="16" height="8" rx="1" stroke="currentColor" stroke-width="1.3"/>
        <rect x="24" y="25" width="16" height="8" rx="1" stroke="currentColor" stroke-width="1.3"/>
        <rect x="15" y="15" width="16" height="8" rx="1" stroke="currentColor" stroke-width="1.3"/>
        <rect x="33" y="15" width="16" height="8" rx="1" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.65"/>
        <rect x="24" y="5" width="16" height="8" rx="1" stroke="var(--vermilion-ink)" stroke-width="1.5"/>
        <path class="lm-stroke lm-stroke--accent" pathLength="100" d="M52 29 L80 29 M74 23 L80 29 L74 35" stroke="var(--vermilion-ink)" stroke-width="1.5" stroke-linecap="square"/>
        <line x1="4" y1="38" x2="82" y2="38" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/>
      </svg>`;
    case 2: // 100+ People led — organized crew formation matrix
      return `<svg class="ledger__mark" viewBox="0 0 88 44" fill="none" aria-hidden="true" focusable="false">
        ${Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => {
            const x = 10 + c * 8.5;
            const y = 8 + r * 9;
            const hi = r === 1 && c === 4;
            return `<circle class="${hi ? 'lm-dot' : 'lm-pip'}" cx="${x}" cy="${y}" r="${hi ? 3.2 : 1.7}" fill="${hi ? 'var(--vermilion-ink)' : 'currentColor'}" fill-opacity="${hi ? 1 : r === 0 || c < 7 ? 0.8 : 0.35}"/>`;
          }).join(''),
        ).join('')}
      </svg>`;
    case 3: // ₹2L+ Annual budget secured — allocation ledger bars
      return `<svg class="ledger__mark" viewBox="0 0 88 44" fill="none" aria-hidden="true" focusable="false">
        <line x1="6" y1="38" x2="82" y2="38" stroke="currentColor" stroke-width="1.2"/>
        <rect class="lm-bar" x="12" y="26" width="10" height="12" fill="currentColor" fill-opacity="0.28"/>
        <rect class="lm-bar" x="28" y="20" width="10" height="18" fill="currentColor" fill-opacity="0.48"/>
        <rect class="lm-bar" x="44" y="13" width="10" height="25" fill="currentColor" fill-opacity="0.72"/>
        <rect class="lm-bar" x="60" y="6" width="14" height="32" fill="var(--vermilion-ink)"/>
        <line x1="6" y1="6" x2="82" y2="6" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.45"/>
      </svg>`;
    case 4: // 5.7K+ Organic audience built — rising growth spline
    default:
      return `<svg class="ledger__mark" viewBox="0 0 88 44" fill="none" aria-hidden="true" focusable="false">
        <line x1="6" y1="38" x2="82" y2="38" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/>
        <path class="lm-stroke lm-stroke--accent" pathLength="100" d="M6 34 C22 33, 30 28, 42 22 C54 16, 62 10, 77 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M6 34 C22 33, 30 28, 42 22 C54 16, 62 10, 77 8 L77 38 L6 38 Z" fill="currentColor" fill-opacity="0.08"/>
        <circle class="lm-dot" cx="77" cy="8" r="4.2" fill="var(--vermilion-ink)"/>
      </svg>`;
  }
}

export const DISCIPLINES = [
  {
    id: 'ai',
    no: '01',
    name: 'AI Systems',
    color: '#d6fffd',
    tools: 'Ollama · FastMCP · Claude · Nemotron 3 Ultra · PostgreSQL RLS',
    proof: 'Co-founded Asoterik, shipping SHOSHO (human-approved AI workspace) and ASU (isolated internal operator), plus a local-first router lab.',
    href: 'work/shosho-asu.html',
    linkLabel: 'Inspect SHOSHO & ASU',
    svg: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><rect x="6" y="10" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="34" y="10" width="16" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="20" y="32" width="16" height="14" rx="2" stroke="#d6fffd" stroke-width="1.5"/><path d="M22 18 H34 M14 26 V39 H20 M42 26 V39 H36" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.7"/><circle cx="28" cy="39" r="2.6" fill="#d6fffd"/></svg>`,
  },
  {
    id: 'ops',
    no: '02',
    name: 'Commercial & Data Ops',
    color: '#c9a84c',
    tools: 'SQL / Extraction · Valuation Models · Zoho Flow · Instantly.ai · Excel SOPs',
    proof: 'Filtered 100,000+ daily expiring domain records for Namekart, ran a 15,000+ brick/day kiln floor in Pilani, and wired outbound CRM growth for RBP Finivis.',
    href: 'work/rbp-megoforex.html',
    linkLabel: 'Inspect Namekart · RBP',
    svg: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M6 12 C20 12, 24 28, 46 28 M6 20 C20 20, 26 28, 46 28 M6 28 H46 M6 36 C20 36, 26 28, 46 28 M6 44 C20 44, 24 28, 46 28" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.65"/><line x1="22" y1="10" x2="22" y2="20" stroke="#c9a84c" stroke-width="1.6"/><line x1="22" y1="36" x2="22" y2="46" stroke="#c9a84c" stroke-width="1.6"/><circle cx="48" cy="28" r="3.5" fill="#c9a84c"/></svg>`,
  },
  {
    id: 'brand',
    no: '03',
    name: 'Brand & Hospitality',
    color: '#e63926',
    tools: 'Visual Identity · Web & Print · Local SEO · OTA Growth',
    proof: "Rebuilt two boutique Manali stays across identity, website, menus, B2B brochure, and Google Business Profile — earning MakeMyTrip's Hidden Gem of the Year.",
    href: 'work/amarys-hygge.html',
    linkLabel: 'Inspect Amarys & Hygge',
    svg: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M6 40 L18 20 L27 32 L36 16 L50 40" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 44 H50" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.45"/><circle cx="41" cy="14" r="4.5" stroke="#e63926" stroke-width="1.4"/><circle cx="41" cy="14" r="1.5" fill="#e63926"/></svg>`,
  },
  {
    id: 'lead',
    no: '04',
    name: 'Cinema & Leadership',
    color: '#e3c56f',
    tools: '100+ Crew Ops · ₹2L+ Budget · Vendor Negotiation · Premiere Pro',
    proof: "Served as Governor & Head of TFPS, IIT Kharagpur: managed 100+ members, ₹2L+ Gymkhana budget, 4+ Inter-IIT/short shoots, and grew @tfps.iitkgp to 5,700+ followers.",
    href: 'work/tfps.html',
    linkLabel: 'Inspect TFPS, IIT Kharagpur',
    svg: `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><rect x="6" y="14" width="44" height="28" rx="2" stroke="currentColor" stroke-width="1.5"/><line x1="6" y1="22" x2="50" y2="22" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.4"/><line x1="6" y1="34" x2="50" y2="34" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.4"/><circle cx="28" cy="28" r="5" stroke="#e3c56f" stroke-width="1.5"/><circle cx="28" cy="28" r="1.8" fill="#e3c56f"/></svg>`,
  },
];
