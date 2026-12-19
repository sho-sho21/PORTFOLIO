// Bespoke interactive commercial-operations schematics for Namekart × RBP Finivis.
// Exports:
//   - initDomainFunnels()   mounts idempotently into every [data-domain-funnel]
//   - initGrowthPipelines() mounts idempotently into every [data-growth-pipeline]
//
// Zero external dependencies, GPU-only transforms/opacity/stroke-dashoffset,
// WCAG AA contrast, full prefers-reduced-motion compliance.

let labSeq = 0;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function uid(prefix) {
  labSeq += 1;
  return `${prefix}-${labSeq}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// ═══════════════════════════════════════════════════════════════
// 1. Namekart Domain Signal Funnel ([data-domain-funnel])
// ═══════════════════════════════════════════════════════════════

const DF_GATES = [
  {
    id: 'brand',
    num: '01',
    short: 'BRAND',
    label: 'Brand Value',
    criteria: 'Short, pronounceable, category-fit .com/.io/.in',
    micro: 'FIT',
    factor: 0.042,
    cx: 230,
  },
  {
    id: 'buyer',
    num: '02',
    short: 'BUYER',
    label: 'Buyer Signals',
    criteria: 'Active companies, hiring, social footprint',
    micro: 'SIGNALS',
    factor: 0.16,
    cx: 338,
  },
  {
    id: 'demand',
    num: '03',
    short: 'DEMAND',
    label: 'Comparable Demand',
    criteria: 'Benchmark category sales & end-user appetite',
    micro: 'COMPS',
    factor: 0.28,
    cx: 446,
  },
  {
    id: 'qa',
    num: '04',
    short: 'QA',
    label: 'QA Validation',
    criteria: 'Intern outputs audited & discrepancies removed',
    micro: 'AUDIT',
    factor: 0.24,
    cx: 554,
  },
];

// Strictly synthetic illustrative sample records (NOT real Namekart bids/sales).
const DF_RECORDS = [
  {
    domain: 'clearledger.com',
    category: 'Fintech / Accounting',
    range: '$1,800 – $3,400',
    checks: { brand: true, buyer: true, demand: true, qa: true },
    note: 'Synthetic sample: crisp two-word .com matching active B2B bookkeeping companies and clean comparable sales benchmarks.',
  },
  {
    domain: 'northgrid.io',
    category: 'Energy / Infra SaaS',
    range: '$1,200 – $2,600',
    checks: { brand: true, buyer: true, demand: true, qa: true },
    note: 'Synthetic sample: pronounceable .io name with active hiring signals in adjacent analytics firms; passes QA audit.',
  },
  {
    domain: 'finroute.in',
    category: 'Payments / India',
    range: '$900 – $2,100',
    checks: { brand: true, buyer: true, demand: true, qa: true },
    note: 'Synthetic sample: direct regional .in category fit with multiple active fintech operators in neighboring namespaces.',
  },
  {
    domain: 'pinewoodstays.com',
    category: 'Hospitality / Travel',
    range: '$650 – $1,400',
    checks: { brand: true, buyer: true, demand: true, qa: false },
    note: 'Synthetic sample: strong brand and buyer signals, but flagged at QA Validation for an illustrative research discrepancy.',
  },
  {
    domain: 'paybridge.co',
    category: 'Payments / Alt-TLD',
    range: '$450 – $950',
    checks: { brand: true, buyer: true, demand: false, qa: true },
    note: 'Synthetic sample: clean brand and prospect presence, held back by softer comparable resale demand on .co.',
  },
  {
    domain: 'quickdealz-99.xyz',
    category: 'Low-signal noise',
    range: '$0 – $40',
    checks: { brand: false, buyer: false, demand: false, qa: false },
    note: 'Synthetic sample: hyphenated numeral-heavy .xyz pattern with no credible commercial buyer indicators.',
  },
  {
    domain: 'temp-biz24.net',
    category: 'Low-signal noise',
    range: '$0 – $25',
    checks: { brand: false, buyer: false, demand: false, qa: false },
    note: 'Synthetic sample: generic hyphenated construction lacking end-user demand or brandability.',
  },
  {
    domain: 'aa123-sale.info',
    category: 'Low-signal noise',
    range: '$0 – $15',
    checks: { brand: false, buyer: false, demand: false, qa: false },
    note: 'Synthetic sample: alphanumeric noise record dropped immediately once the Brand Value gate is enabled.',
  },
];

function computeRecordStatus(record, activeGates) {
  const activeIds = DF_GATES.filter((g) => activeGates[g.id]).map((g) => g.id);
  const failsActive = activeIds.some((id) => !record.checks[id]);
  if (failsActive) return 'out';
  const passesAllFour = DF_GATES.every((g) => record.checks[g.id]);
  return passesAllFour ? 'high' : 'review';
}

function formatStatusChip(status) {
  if (status === 'high') return { label: 'HIGH SIGNAL', cls: 'olab__chip--high', color: '#78e5ad', bg: 'rgba(120,229,173,0.12)', stroke: 'rgba(120,229,173,0.42)' };
  if (status === 'review') return { label: 'REVIEW', cls: 'olab__chip--review', color: '#dfc26e', bg: 'rgba(201,168,76,0.14)', stroke: 'rgba(201,168,76,0.5)' };
  return { label: 'FILTERED OUT', cls: 'olab__chip--out', color: '#ff7e6d', bg: 'rgba(230,57,38,0.14)', stroke: 'rgba(230,57,38,0.44)' };
}

function computeIllustrativePass(activeGates) {
  let activeCount = 0;
  let value = 100000;
  for (const gate of DF_GATES) {
    if (activeGates[gate.id]) {
      activeCount += 1;
      value *= gate.factor;
    }
  }
  if (activeCount === 0) {
    return { activeCount: 0, numeric: 100000, text: '100,000+ (unfiltered)', pct: 1 };
  }
  const rounded = value >= 1000 ? Math.round(value / 100) * 100 : value >= 100 ? Math.round(value / 10) * 10 : Math.max(25, Math.round(value / 5) * 5);
  // Visual log-ish bar width so small pass counts still read cleanly above 0
  const pct = Math.max(0.06, Math.min(1, Math.log10(rounded) / 5));
  return {
    activeCount,
    numeric: rounded,
    text: `~${rounded.toLocaleString('en-US')} illustrative`,
    pct,
  };
}

function buildDomainFunnelSvg(prefix) {
  // Intake calibrated bars inside left column (x: 18..146)
  const ticks = [];
  for (let i = 0; i < 18; i += 1) {
    const y = 178 + i * 5.2;
    const w = 14 + ((i * 19) % 44);
    ticks.push(`<rect x="${134 - w}" y="${y.toFixed(1)}" width="${w}" height="2.4" rx="1" fill="${i % 4 === 0 ? '#c9a84c' : 'rgba(236,231,220,0.22)'}" />`);
  }

  // Gate stations
  const gatesMarkup = DF_GATES.map((g) => {
    const x = g.cx - 32;
    return `
      <g class="df__gate-svg" data-df-svg-gate="${g.id}" role="button" tabindex="0" aria-pressed="false" aria-label="Toggle ${escapeHtml(g.label)} filter gate">
        <rect class="df__gate-housing" x="${x}" y="46" width="64" height="258" rx="3" fill="rgba(16,16,13,0.9)" stroke="#4c473b" stroke-width="1" />
        <text x="${g.cx}" y="62" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.6" font-weight="600" letter-spacing="0.06em" fill="#c4beb0">${g.num} ${g.short}</text>
        <line x1="${x + 8}" y1="68" x2="${x + 56}" y2="68" stroke="rgba(236,231,220,0.12)" stroke-width="1" />

        <!-- Top movable caliper jaw -->
        <g class="df__gate-jaw" data-df-jaw-top="${g.id}">
          <rect x="${x + 5}" y="74" width="54" height="62" rx="2" fill="#1d1b14" stroke="rgba(201,168,76,0.45)" stroke-width="1" />
          <line x1="${x + 12}" y1="90" x2="${x + 52}" y2="90" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <line x1="${x + 12}" y1="102" x2="${x + 52}" y2="102" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <line x1="${x + 12}" y1="114" x2="${x + 52}" y2="114" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <rect x="${x + 5}" y="132" width="54" height="4" rx="1" fill="#c9a84c" data-df-edge-top="${g.id}" />
        </g>

        <!-- Bottom movable caliper jaw -->
        <g class="df__gate-jaw" data-df-jaw-bot="${g.id}">
          <rect x="${x + 5}" y="210" width="54" height="62" rx="2" fill="#1d1b14" stroke="rgba(201,168,76,0.45)" stroke-width="1" />
          <line x1="${x + 12}" y1="228" x2="${x + 52}" y2="228" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <line x1="${x + 12}" y1="240" x2="${x + 52}" y2="240" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <line x1="${x + 12}" y1="252" x2="${x + 52}" y2="252" stroke="rgba(201,168,76,0.25)" stroke-width="1" />
          <rect x="${x + 5}" y="210" width="54" height="4" rx="1" fill="#c9a84c" data-df-edge-bot="${g.id}" />
        </g>

        <!-- Center gate aperture readout -->
        <circle cx="${g.cx}" cy="174" r="3" fill="#78e5ad" data-df-pip="${g.id}" />

        <!-- Bottom status pill -->
        <rect x="${g.cx - 22}" y="279" width="44" height="17" rx="2" fill="#161511" stroke="#4c473b" stroke-width="1" data-df-pill="${g.id}" />
        <text x="${g.cx}" y="290.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.2" font-weight="600" letter-spacing="0.08em" fill="#aba495" data-df-pill-text="${g.id}">OFF</text>
      </g>
    `;
  }).join('');

  // Right-side synthetic shortlist rows (x: 648..904, y: 48..304 -> 8 rows @ 32px pitch)
  const rowsMarkup = DF_RECORDS.map((rec, i) => {
    const y = 48 + i * 32;
    return `
      <g class="df__row-svg" data-df-svg-row="${i}" role="button" tabindex="0" aria-label="Inspect synthetic sample ${escapeHtml(rec.domain)}">
        <rect class="df__row-bg" x="648" y="${y}" width="256" height="28" rx="3" fill="#161511" stroke="rgba(236,231,220,0.14)" stroke-width="1" />
        <circle cx="661" cy="${y + 14}" r="3.2" fill="#78e5ad" data-df-row-dot="${i}" />
        <text x="671" y="${y + 17.5}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10.2" font-weight="500" fill="#ece7dc" data-df-row-domain="${i}">${escapeHtml(rec.domain)}</text>
        <rect x="816" y="${y + 5.5}" width="80" height="17" rx="2" fill="rgba(120,229,173,0.12)" stroke="rgba(120,229,173,0.42)" stroke-width="1" data-df-row-chip="${i}" />
        <text x="856" y="${y + 16.5}" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="7.5" font-weight="600" letter-spacing="0.06em" fill="#78e5ad" data-df-row-chip-text="${i}">HIGH SIGNAL</text>
      </g>
    `;
  }).join('');

  // Collector fan hairlines from x=586..648
  const fanLines = DF_RECORDS.map((_, i) => {
    const ry = 62 + i * 32;
    const sy = 154 + (i / 7) * 40;
    return `<path d="M586 ${sy.toFixed(1)} C 618 ${sy.toFixed(1)}, 618 ${ry}, 648 ${ry}" fill="none" stroke="rgba(201,168,76,0.28)" stroke-width="1" data-df-fan="${i}" />`;
  }).join('');

  return `
    <svg class="olab__svg" viewBox="0 0 920 340" role="img" aria-labelledby="${prefix}-svg-title ${prefix}-svg-desc">
      <title id="${prefix}-svg-title">Namekart Domain Signal Funnel Schematic</title>
      <desc id="${prefix}-svg-desc">Interactive schematic showing 100,000+ daily expiring domain records passing through four toggleable filter gates (Brand Value, Buyer Signals, Comparable Demand, and QA Validation) into an illustrative shortlist of synthetic sample domains.</desc>

      <defs>
        <linearGradient id="${prefix}-stream-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="rgba(201,168,76,0.22)" />
          <stop offset="55%" stop-color="rgba(201,168,76,0.16)" />
          <stop offset="100%" stop-color="rgba(120,229,173,0.22)" />
        </linearGradient>
        <linearGradient id="${prefix}-stream-noise" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="rgba(236,231,220,0.09)" />
          <stop offset="100%" stop-color="rgba(230,57,38,0.10)" />
        </linearGradient>
      </defs>

      <!-- Top axis ledger ruler -->
      <g font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" letter-spacing="0.11em" fill="#aba495">
        <text x="82" y="25" text-anchor="middle">RAW FEED</text>
        <text x="230" y="25" text-anchor="middle">GATE 01</text>
        <text x="338" y="25" text-anchor="middle">GATE 02</text>
        <text x="446" y="25" text-anchor="middle">GATE 03</text>
        <text x="554" y="25" text-anchor="middle">GATE 04</text>
        <text x="776" y="25" text-anchor="middle" fill="#dfc26e">ILLUSTRATIVE SHORTLIST</text>
      </g>
      <line x1="18" y1="34" x2="904" y2="34" stroke="rgba(236,231,220,0.12)" stroke-width="1" />

      <!-- Center reference crosshair -->
      <line x1="146" y1="174" x2="646" y2="174" stroke="rgba(201,168,76,0.18)" stroke-width="1" stroke-dasharray="3 5" />

      <!-- Dynamic funnel flow stream bands (scaled via GPU transform) -->
      <rect class="df__stream-band" data-df-noise-band="0" x="146" y="88" width="84" height="172" fill="url(#${prefix}-stream-noise)" />
      <rect class="df__stream-band" data-df-noise-band="1" x="230" y="88" width="108" height="172" fill="url(#${prefix}-stream-noise)" />
      <rect class="df__stream-band" data-df-noise-band="2" x="338" y="88" width="108" height="172" fill="url(#${prefix}-stream-noise)" />
      <rect class="df__stream-band" data-df-noise-band="3" x="446" y="88" width="108" height="172" fill="url(#${prefix}-stream-noise)" />
      <rect class="df__stream-band" data-df-noise-band="4" x="554" y="88" width="32" height="172" fill="url(#${prefix}-stream-noise)" />

      <!-- Core laminar signal band -->
      <rect class="df__stream-band" data-df-core-band="0" x="146" y="138" width="84" height="72" fill="url(#${prefix}-stream-gold)" />
      <rect class="df__stream-band" data-df-core-band="1" x="230" y="138" width="108" height="72" fill="url(#${prefix}-stream-gold)" />
      <rect class="df__stream-band" data-df-core-band="2" x="338" y="138" width="108" height="72" fill="url(#${prefix}-stream-gold)" />
      <rect class="df__stream-band" data-df-core-band="3" x="446" y="138" width="108" height="72" fill="url(#${prefix}-stream-gold)" />
      <rect class="df__stream-band" data-df-core-band="4" x="554" y="138" width="32" height="72" fill="url(#${prefix}-stream-gold)" />

      <!-- Animated laminar threads (GPU stroke-dashoffset, pathLength=100) -->
      <g fill="none" stroke-linecap="round">
        <path class="df__flow-dash" pathLength="100" d="M146 156 C 210 156, 260 165, 338 166 C 416 167, 480 168, 586 168" stroke="rgba(223,194,110,0.68)" stroke-width="1.2" />
        <path class="df__flow-dash--slow" pathLength="100" d="M146 174 L 586 174" stroke="rgba(120,229,173,0.78)" stroke-width="1.5" />
        <path class="df__flow-dash" pathLength="100" d="M146 192 C 210 192, 260 183, 338 182 C 416 181, 480 180, 586 180" stroke="rgba(223,194,110,0.68)" stroke-width="1.2" />
        <path class="df__flow-dash--slow" pathLength="100" d="M146 122 C 210 122, 260 132, 338 142 C 416 152, 480 158, 586 162" stroke="rgba(236,231,220,0.22)" stroke-width="1" data-df-noise-thread="top" />
        <path class="df__flow-dash--slow" pathLength="100" d="M146 226 C 210 226, 260 216, 338 206 C 416 196, 480 190, 586 186" stroke="rgba(236,231,220,0.22)" stroke-width="1" data-df-noise-thread="bot" />
      </g>

      <!-- Collector fan lines into shortlist rows -->
      <g>${fanLines}</g>

      <!-- Left Feed Column: 100,000+ / DAY -->
      <g>
        <rect x="18" y="46" width="128" height="258" rx="4" fill="#14130f" stroke="rgba(201,168,76,0.45)" stroke-width="1" />
        <rect x="18" y="46" width="128" height="4" rx="2" fill="#c9a84c" />
        <text x="32" y="70" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" letter-spacing="0.1em" fill="#dfc26e">INPUT STREAM</text>
        <text x="32" y="106" font-family="JetBrains Mono, ui-monospace, monospace" font-size="22" font-weight="700" letter-spacing="-0.02em" fill="#ece7dc">100,000+</text>
        <text x="32" y="124" font-family="JetBrains Mono, ui-monospace, monospace" font-size="10" font-weight="600" letter-spacing="0.08em" fill="#c9a84c">/ DAY</text>
        <line x1="32" y1="136" x2="132" y2="136" stroke="rgba(236,231,220,0.12)" stroke-width="1" />
        <text x="32" y="152" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.6" fill="#aba495">EXPIRING &amp;</text>
        <text x="32" y="164" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.6" fill="#aba495">PENDING-DELETE</text>
        <g class="df__intake-pulse">${ticks.join('')}</g>
        <rect x="30" y="278" width="104" height="17" rx="2" fill="rgba(201,168,76,0.12)" stroke="rgba(201,168,76,0.34)" stroke-width="1" />
        <text x="82" y="289.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="7.6" font-weight="600" letter-spacing="0.08em" fill="#dfc26e">VERIFIED INPUT</text>
      </g>

      <!-- 4 Precision Aperture Gates -->
      ${gatesMarkup}

      <!-- Shortlist Rows -->
      ${rowsMarkup}

      <!-- Bottom Legend -->
      <line x1="18" y1="316" x2="904" y2="316" stroke="rgba(236,231,220,0.10)" stroke-width="1" />
      <g font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.4" letter-spacing="0.06em" fill="#aba495">
        <circle cx="24" cy="328" r="3" fill="#78e5ad" />
        <text x="33" y="331">HIGH SIGNAL</text>
        <circle cx="116" cy="328" r="3" fill="#dfc26e" />
        <text x="125" y="331">REVIEW</text>
        <circle cx="182" cy="328" r="3" fill="#e63926" />
        <text x="191" y="331">FILTERED OUT</text>
        <text x="904" y="331" text-anchor="end">CLICK ANY GATE OR ROW · SYNTHETIC SAMPLE RECORDS</text>
      </g>
    </svg>
  `;
}

export function initDomainFunnels() {
  for (const root of document.querySelectorAll('[data-domain-funnel]')) {
    if (root.dataset.dfReady === '1') continue;
    root.dataset.dfReady = '1';
    mountDomainFunnel(root);
  }
}

function mountDomainFunnel(root) {
  const prefix = uid('df');
  // Start with Brand Value + Buyer Signals ON so visitors immediately see progressive filtering.
  const state = {
    gates: {
      brand: true,
      buyer: true,
      demand: false,
      qa: false,
    },
    selectedIdx: 0,
  };

  root.classList.add('olab');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Namekart Domain Signal Funnel');

  const gateButtonsDesktop = DF_GATES.map((g) => `
    <button type="button" class="df__gate-btn" data-df-toggle="${g.id}" aria-pressed="${state.gates[g.id]}">
      <span class="df__gate-top">
        <span class="df__gate-title"><span class="olab__pip" aria-hidden="true"></span>${g.num} · ${escapeHtml(g.label)}</span>
        <span class="df__gate-state" data-df-btn-state="${g.id}">${state.gates[g.id] ? 'ON' : 'OFF'}</span>
      </span>
      <span class="df__gate-desc">${escapeHtml(g.criteria)}</span>
    </button>
  `).join('');

  const gateButtonsMobile = DF_GATES.map((g) => `
    <button type="button" class="df__m-gate-btn" data-df-toggle="${g.id}" aria-pressed="${state.gates[g.id]}">
      <span class="df__m-gate-row">
        <span class="df__m-gate-name">${g.num} · ${escapeHtml(g.label)}</span>
        <span class="df__m-gate-state" data-df-m-state="${g.id}">${state.gates[g.id] ? 'ON' : 'OFF'}</span>
      </span>
      <span class="df__m-gate-sub">${escapeHtml(g.criteria)}</span>
    </button>
  `).join('');

  root.innerHTML = `
    <div class="olab__head">
      <div class="olab__brand">
        <span class="olab__mark" aria-hidden="true">
          <span class="olab__mark-diamond"></span>
          <span class="olab__mark-bar"></span>
        </span>
        <span>Namekart · Domain Signal Funnel</span>
      </div>
      <div class="olab__banner">
        <span class="olab__banner-dot" aria-hidden="true"></span>
        <span>Interactive schematic · synthetic sample records</span>
      </div>
    </div>

    <div class="olab__toolbar">
      <span class="olab__metric-label">Toggle filter gates to narrow 100,000+ daily expiring records</span>
      <div class="olab__btn-group">
        <button type="button" class="olab__btn olab__btn--gold" data-df-preset="all">Enable All 4</button>
        <button type="button" class="olab__btn olab__btn--subtle" data-df-preset="raw">Open Raw Feed</button>
      </div>
    </div>

    <!-- Desktop View (>= 860px) -->
    <div class="olab__desktop">
      <div class="df__gates-bar" role="group" aria-label="Domain signal filter toggles">
        ${gateButtonsDesktop}
      </div>

      <div class="olab__stage">
        ${buildDomainFunnelSvg(prefix)}
      </div>

      <div class="df__detail" data-df-detail aria-live="polite"></div>
    </div>

    <!-- Mobile View (< 860px) -->
    <div class="olab__mobile">
      <div class="df__m-gates" role="group" aria-label="Domain signal filter toggles">
        ${gateButtonsMobile}
      </div>

      <div class="df__m-meter">
        <div class="df__m-meter-head">
          <span class="df__m-meter-title">Illustrative Narrowing</span>
          <span class="df__m-meter-val" data-df-m-pass></span>
        </div>
        <div class="df__m-track" aria-hidden="true">
          <div class="df__m-fill" data-df-m-fill></div>
        </div>
        <div class="df__m-meter-note">
          <span>100,000+ / day verified</span>
          <span>Synthetic scale</span>
        </div>
      </div>

      <div class="df__m-list" data-df-m-list></div>
    </div>

    <div class="olab__telemetry" role="status" aria-live="polite">
      <div class="olab__metric">
        <span class="olab__metric-label">Active Filters</span>
        <span class="olab__metric-val olab__metric-val--gold" data-df-tel-filters></span>
      </div>
      <div class="olab__metric">
        <span class="olab__metric-label">Illustrative Pass</span>
        <span class="olab__metric-val" data-df-tel-pass></span>
      </div>
      <div class="olab__metric">
        <span class="olab__metric-label">Shortlist Status</span>
        <span class="olab__metric-val olab__metric-val--emerald" data-df-tel-status></span>
      </div>
    </div>
  `;

  function renderDetailHtml(rec, status) {
    const chip = formatStatusChip(status);
    const checksHtml = DF_GATES.map((g) => {
      const pass = rec.checks[g.id];
      return `<span class="df__check ${pass ? 'df__check--pass' : 'df__check--fail'}">${pass ? '✓' : '×'} ${g.short}</span>`;
    }).join('');
    return `
      <div class="df__detail-head">
        <div class="df__detail-domain-row">
          <span class="df__detail-domain">${escapeHtml(rec.domain)}</span>
          <span class="olab__chip ${chip.cls}">${chip.label}</span>
        </div>
        <span class="df__detail-cat">${escapeHtml(rec.category)} · Synthetic record</span>
      </div>
      <div class="df__detail-range">
        <span class="df__detail-range-label">Illustrative Benchmarked Range</span>
        <span class="df__detail-range-val">${escapeHtml(rec.range)}</span>
        <span class="df__detail-range-note">Illustrative range · not a real quote</span>
      </div>
      <div class="df__detail-audit">
        <div class="df__checks">${checksHtml}</div>
        <p class="df__detail-note">${escapeHtml(rec.note)}</p>
      </div>
    `;
  }

  function renderMobileList(statuses) {
    const listEl = root.querySelector('[data-df-m-list]');
    if (!listEl) return;
    listEl.innerHTML = DF_RECORDS.map((rec, i) => {
      const status = statuses[i];
      const chip = formatStatusChip(status);
      const isSelected = state.selectedIdx === i;
      const checksHtml = DF_GATES.map((g) => {
        const pass = rec.checks[g.id];
        return `<span class="df__check ${pass ? 'df__check--pass' : 'df__check--fail'}">${pass ? '✓' : '×'} ${g.short}</span>`;
      }).join('');
      return `
        <div class="df__m-item ${isSelected ? 'is-selected' : ''}">
          <button type="button" class="df__m-row" data-df-m-select="${i}" aria-expanded="${isSelected}">
            <span class="df__m-row-main">
              <span class="df__m-domain">${escapeHtml(rec.domain)}</span>
              <span class="df__m-range">${escapeHtml(rec.range)} · illustrative</span>
            </span>
            <span class="olab__chip ${chip.cls}">${chip.label}</span>
          </button>
          ${isSelected ? `
            <div class="df__m-expand">
              <div class="df__checks">${checksHtml}</div>
              <p class="df__detail-note">${escapeHtml(rec.note)}</p>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function update() {
    const passInfo = computeIllustrativePass(state.gates);
    const statuses = DF_RECORDS.map((r) => computeRecordStatus(r, state.gates));
    const counts = { high: 0, review: 0, out: 0 };
    for (const s of statuses) counts[s] += 1;

    // Update toolbar toggle buttons (desktop + mobile)
    for (const g of DF_GATES) {
      const on = state.gates[g.id];
      for (const btn of root.querySelectorAll(`[data-df-toggle="${g.id}"]`)) {
        btn.setAttribute('aria-pressed', String(on));
      }
      for (const el of root.querySelectorAll(`[data-df-btn-state="${g.id}"], [data-df-m-state="${g.id}"]`)) {
        el.textContent = on ? 'ON' : 'OFF';
      }

      // Update SVG gate housing + jaws
      const svgGate = root.querySelector(`[data-df-svg-gate="${g.id}"]`);
      if (svgGate) {
        svgGate.setAttribute('aria-pressed', String(on));
        const housing = svgGate.querySelector('.df__gate-housing');
        if (housing) {
          housing.setAttribute('stroke', on ? '#c9a84c' : '#4c473b');
          housing.setAttribute('fill', on ? 'rgba(22,21,17,0.94)' : 'rgba(13,13,10,0.82)');
        }
      }
      const jawTop = root.querySelector(`[data-df-jaw-top="${g.id}"]`);
      const jawBot = root.querySelector(`[data-df-jaw-bot="${g.id}"]`);
      const edgeTop = root.querySelector(`[data-df-edge-top="${g.id}"]`);
      const edgeBot = root.querySelector(`[data-df-edge-bot="${g.id}"]`);
      const pip = root.querySelector(`[data-df-pip="${g.id}"]`);
      const pill = root.querySelector(`[data-df-pill="${g.id}"]`);
      const pillText = root.querySelector(`[data-df-pill-text="${g.id}"]`);

      if (jawTop) jawTop.style.transform = on ? 'translateY(14px)' : 'translateY(-4px)';
      if (jawBot) jawBot.style.transform = on ? 'translateY(-14px)' : 'translateY(4px)';
      if (jawTop) jawTop.style.opacity = on ? '1' : '0.45';
      if (jawBot) jawBot.style.opacity = on ? '1' : '0.45';
      if (edgeTop) edgeTop.setAttribute('fill', on ? '#c9a84c' : '#575245');
      if (edgeBot) edgeBot.setAttribute('fill', on ? '#c9a84c' : '#575245');
      if (pip) pip.setAttribute('fill', on ? '#78e5ad' : '#6c6658');
      if (pill) {
        pill.setAttribute('fill', on ? 'rgba(120,229,173,0.12)' : '#161511');
        pill.setAttribute('stroke', on ? 'rgba(120,229,173,0.45)' : '#4c473b');
      }
      if (pillText) {
        pillText.textContent = on ? 'ON' : 'OFF';
        pillText.setAttribute('fill', on ? '#78e5ad' : '#aba495');
      }
    }

    // Progressive stream narrowing across the 5 funnel segments
    const coreScales = [1.0];
    const noiseScales = [1.0];
    let coreRunning = 1.0;
    let noiseRunning = 1.0;
    for (const g of DF_GATES) {
      if (state.gates[g.id]) {
        coreRunning = Math.max(0.28, coreRunning * 0.78);
        noiseRunning = Math.max(0.08, noiseRunning * 0.48);
      }
      coreScales.push(coreRunning);
      noiseScales.push(noiseRunning);
    }
    for (let s = 0; s < 5; s += 1) {
      const cBand = root.querySelector(`[data-df-core-band="${s}"]`);
      const nBand = root.querySelector(`[data-df-noise-band="${s}"]`);
      if (cBand) {
        cBand.style.transform = `scaleY(${coreScales[s].toFixed(3)})`;
        cBand.style.opacity = passInfo.activeCount === 0 ? '0.6' : '1';
      }
      if (nBand) {
        nBand.style.transform = `scaleY(${noiseScales[s].toFixed(3)})`;
        nBand.style.opacity = passInfo.activeCount === 0 ? '0.95' : Math.max(0.18, noiseScales[s]).toFixed(2);
      }
    }
    const noiseOpacity = passInfo.activeCount === 0 ? '0.52' : passInfo.activeCount >= 3 ? '0.12' : '0.28';
    for (const t of root.querySelectorAll('[data-df-noise-thread]')) {
      t.style.opacity = noiseOpacity;
    }

    // Update SVG shortlist rows & fan lines
    DF_RECORDS.forEach((rec, i) => {
      const st = statuses[i];
      const chip = formatStatusChip(st);
      const rowG = root.querySelector(`[data-df-svg-row="${i}"]`);
      const dot = root.querySelector(`[data-df-row-dot="${i}"]`);
      const domEl = root.querySelector(`[data-df-row-domain="${i}"]`);
      const chipRect = root.querySelector(`[data-df-row-chip="${i}"]`);
      const chipText = root.querySelector(`[data-df-row-chip-text="${i}"]`);
      const fan = root.querySelector(`[data-df-fan="${i}"]`);
      const isSelected = state.selectedIdx === i;

      if (rowG) rowG.classList.toggle('is-selected', isSelected);
      if (dot) dot.setAttribute('fill', st === 'high' ? '#78e5ad' : st === 'review' ? '#dfc26e' : '#e63926');
      if (domEl) domEl.setAttribute('fill', st === 'out' ? '#aba495' : '#ece7dc');
      if (chipRect) {
        chipRect.setAttribute('fill', chip.bg);
        chipRect.setAttribute('stroke', chip.stroke);
      }
      if (chipText) {
        chipText.textContent = chip.label;
        chipText.setAttribute('fill', chip.color);
      }
      if (fan) {
        fan.setAttribute('stroke', st === 'high' ? 'rgba(120,229,173,0.46)' : st === 'review' ? 'rgba(201,168,76,0.34)' : 'rgba(230,57,38,0.16)');
        fan.setAttribute('stroke-width', isSelected ? '1.8' : '1');
      }
    });

    // Update desktop valuation detail bar
    const detailEl = root.querySelector('[data-df-detail]');
    if (detailEl) {
      const rec = DF_RECORDS[state.selectedIdx] || DF_RECORDS[0];
      detailEl.innerHTML = renderDetailHtml(rec, statuses[state.selectedIdx] || 'high');
    }

    // Update mobile meter & expandable list
    const mPass = root.querySelector('[data-df-m-pass]');
    const mFill = root.querySelector('[data-df-m-fill]');
    if (mPass) mPass.textContent = passInfo.text;
    if (mFill) mFill.style.transform = `scaleX(${passInfo.pct.toFixed(3)})`;
    renderMobileList(statuses);

    // Update telemetry strip
    const telFilters = root.querySelector('[data-df-tel-filters]');
    const telPass = root.querySelector('[data-df-tel-pass]');
    const telStatus = root.querySelector('[data-df-tel-status]');
    if (telFilters) telFilters.textContent = `${passInfo.activeCount} / 4 ON`;
    if (telPass) telPass.textContent = `${passInfo.text} / 100,000+`;
    if (telStatus) telStatus.textContent = `${counts.high} HIGH · ${counts.review} REVIEW · ${counts.out} OUT`;
  }

  // Event delegation
  root.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-df-toggle]');
    if (toggleBtn) {
      const id = toggleBtn.dataset.dfToggle;
      state.gates[id] = !state.gates[id];
      update();
      return;
    }

    const svgGate = e.target.closest('[data-df-svg-gate]');
    if (svgGate) {
      const id = svgGate.dataset.dfSvgGate;
      state.gates[id] = !state.gates[id];
      update();
      return;
    }

    const preset = e.target.closest('[data-df-preset]');
    if (preset) {
      const val = preset.dataset.dfPreset === 'all';
      for (const g of DF_GATES) state.gates[g.id] = val;
      update();
      return;
    }

    const svgRow = e.target.closest('[data-df-svg-row]');
    if (svgRow) {
      state.selectedIdx = Number(svgRow.dataset.dfSvgRow);
      update();
      return;
    }

    const mRow = e.target.closest('[data-df-m-select]');
    if (mRow) {
      state.selectedIdx = Number(mRow.dataset.dfMSelect);
      update();
    }
  });

  // Hover inspection on desktop SVG rows
  root.addEventListener('mouseover', (e) => {
    const svgRow = e.target.closest('[data-df-svg-row]');
    if (!svgRow) return;
    const idx = Number(svgRow.dataset.dfSvgRow);
    if (idx !== state.selectedIdx) {
      state.selectedIdx = idx;
      update();
    }
  });

  // Keyboard support for SVG role="button" elements
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const svgGate = e.target.closest('[data-df-svg-gate]');
    if (svgGate) {
      e.preventDefault();
      const id = svgGate.dataset.dfSvgGate;
      state.gates[id] = !state.gates[id];
      update();
      return;
    }
    const svgRow = e.target.closest('[data-df-svg-row]');
    if (svgRow) {
      e.preventDefault();
      state.selectedIdx = Number(svgRow.dataset.dfSvgRow);
      update();
    }
  });

  update();
}

// ═══════════════════════════════════════════════════════════════
// 2. RBP Finivis × MegoForex Outbound & CRM Pipeline ([data-growth-pipeline])
// ═══════════════════════════════════════════════════════════════

const GP_STAGES = [
  {
    id: 'find',
    num: '01',
    role: 'Find',
    name: 'PhantomBuster',
    subtitle: 'Zoho-ready B2B & fintech list collection',
    descLine1: 'Collects target B2B & fintech',
    descLine2: 'prospect lists',
    x: 20,
    cx: 117,
    tag: 'PROSPECTING',
    input: 'Target B2B and fintech account criteria set with the commercial team.',
    what: 'Collects structured prospect lists cleanly before outreach sequences begin.',
    output: 'Enriched prospect batch prepared for sequenced cold-email outreach.',
    teams: 'Marketing · Commercial Ops',
  },
  {
    id: 'reach',
    num: '02',
    role: 'Reach',
    name: 'Instantly.ai',
    subtitle: 'Sequenced cold-email outreach & replies',
    descLine1: 'Sequenced cold-email outreach',
    descLine2: '& reply tracking',
    x: 248,
    cx: 345,
    tag: 'OUTBOUND',
    input: 'Targeted prospect batches exported from PhantomBuster.',
    what: 'Runs sequenced cold-email campaigns and monitors incoming prospect replies.',
    output: 'Positive reply webhook event emitted to Zoho Flow for instant CRM routing.',
    teams: 'Marketing · Growth Ops',
  },
  {
    id: 'route',
    num: '03',
    role: 'Route',
    name: 'Zoho Flow',
    subAccent: '→ Zoho CRM',
    subtitle: 'Webhook sync, lead scoring & assignment',
    descLine1: 'Webhook sync, lead scoring &',
    descLine2: 'pipeline assignment',
    x: 476,
    cx: 573,
    tag: 'CRM ORCHESTRATION',
    input: 'Real-time reply webhooks and contact fields triggered by Instantly.ai.',
    what: 'Automates webhook sync into Zoho CRM, applies lead scoring, and assigns ownership.',
    output: 'Qualified CRM record ready for warm conversational follow-up.',
    teams: 'Growth Ops · Engineering · Sales',
  },
  {
    id: 'convert',
    num: '04',
    role: 'Convert',
    name: 'Interakt',
    subAccent: '(WhatsApp)',
    subtitle: 'Warm conversational handoff & follow-up',
    descLine1: 'Warm conversational handoff',
    descLine2: '& follow-up',
    x: 704,
    cx: 801,
    tag: 'ENGAGEMENT',
    input: 'Routed, scored lead records handed off from Zoho CRM.',
    what: 'Carries interested prospects from email into structured WhatsApp follow-up threads.',
    output: 'Direct two-way conversation maintained with full CRM context.',
    teams: 'Commercial Team · Marketing',
  },
];

const GP_SPECIAL = {
  reply: {
    id: 'reply',
    num: 'EVENT',
    role: 'Reply Trigger',
    name: 'Instantly.ai → Zoho Flow → Interakt',
    tag: 'REPLY ROUTED',
    input: 'Prospect replies positively to a sequenced email inside Instantly.ai.',
    what: 'Reply webhook bypasses manual spreadsheet exports, syncing contact context through Zoho Flow into Zoho CRM and flagging WhatsApp handoff.',
    output: 'Lead record assigned in Zoho CRM with follow-up queue triggered in Interakt (WhatsApp).',
    teams: 'Marketing · Growth Ops · Commercial Team',
  },
  coord: {
    id: 'coord',
    num: 'PARALLEL',
    role: 'Launch Delivery',
    name: '2 Website Launches Shipped on Schedule',
    tag: 'FFMC 0297-2023',
    input: 'Launch plans, compliance reviews, and technical milestones for RBP Finivis × MegoForex.',
    what: 'Coordinated engineering, cloud, risk, and marketing through planning and release for an RBI-licensed FFMC (licence 0297-2023).',
    output: 'Both websites shipped on schedule and in scope with fewer hand-off gaps between teams.',
    teams: 'Engineering · Cloud · Risk · Marketing',
  },
};

function buildPipelineSvg(prefix) {
  const nodesMarkup = GP_STAGES.map((st, idx) => `
    <g class="gp__node-svg" data-gp-node="${st.id}" role="button" tabindex="0" aria-label="${escapeHtml(`${st.num} ${st.role}: ${st.name}`)}">
      <rect class="gp__node-box" x="${st.x}" y="48" width="194" height="122" rx="4" fill="#161511" stroke="rgba(201,168,76,0.34)" stroke-width="1.1" />
      <rect x="${st.x}" y="48" width="194" height="3" rx="1.5" fill="${idx === 3 ? '#78e5ad' : '#c9a84c'}" />

      <text x="${st.x + 14}" y="70" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.2" font-weight="600" letter-spacing="0.1em" fill="#dfc26e">${st.num} · ${escapeHtml(st.role.toUpperCase())}</text>
      <circle cx="${st.x + 178}" cy="66.5" r="3.2" fill="${idx === 3 ? '#78e5ad' : '#c9a84c'}" />

      <text x="${st.x + 14}" y="97" font-family="Syne Variable, Syne, system-ui, sans-serif" font-size="16" font-weight="700" letter-spacing="-0.02em" fill="#ece7dc">${escapeHtml(st.name)}</text>
      ${st.subAccent ? `<text x="${st.x + 14}" y="113" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.8" font-weight="600" fill="#78e5ad">${escapeHtml(st.subAccent)}</text>` : `<line x1="${st.x + 14}" y1="108" x2="${st.x + 58}" y2="108" stroke="rgba(201,168,76,0.45)" stroke-width="1" />`}

      <text x="${st.x + 14}" y="135" font-family="Plus Jakarta Sans Variable, system-ui, sans-serif" font-size="11" fill="#c4beb0">${escapeHtml(st.descLine1)}</text>
      <text x="${st.x + 14}" y="150" font-family="Plus Jakarta Sans Variable, system-ui, sans-serif" font-size="11" fill="#c4beb0">${escapeHtml(st.descLine2)}</text>

      <!-- Left / Right Bus Ports -->
      ${idx > 0 ? `<circle cx="${st.x}" cy="109" r="3.5" fill="#0b0b09" stroke="#c9a84c" stroke-width="1.3" />` : ''}
      ${idx < 3 ? `<circle cx="${st.x + 194}" cy="109" r="3.5" fill="#0b0b09" stroke="#c9a84c" stroke-width="1.3" />` : ''}
    </g>
  `).join('');

  return `
    <svg class="olab__svg" viewBox="0 0 920 310" role="img" aria-labelledby="${prefix}-svg-title ${prefix}-svg-desc">
      <title id="${prefix}-svg-title">RBP Finivis and MegoForex Outbound and CRM Systems Diagram</title>
      <desc id="${prefix}-svg-desc">Interactive four-stage automated outbound pipeline connecting PhantomBuster, Instantly.ai, Zoho Flow to Zoho CRM, and Interakt WhatsApp, paired with a parallel coordination bus spanning Engineering, Cloud, Risk, and Marketing for two website launches shipped on schedule.</desc>

      <defs>
        <marker id="${prefix}-arrow-gold" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1 L7 4 L1 7" fill="none" stroke="#c9a84c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
        <marker id="${prefix}-arrow-emerald" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1 L7 4 L1 7" fill="none" stroke="#78e5ad" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </marker>
      </defs>

      <!-- Top axis strip -->
      <g font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" letter-spacing="0.11em" fill="#aba495">
        <text x="22" y="25">AUTOMATED OUTBOUND BUS</text>
        <text x="459" y="25" text-anchor="middle" fill="#dfc26e">SIGNAL ROUTING · RBI-LICENSED FFMC (0297-2023)</text>
        <text x="898" y="25" text-anchor="end">CONVERSATIONAL HANDOFF</text>
      </g>
      <line x1="20" y1="34" x2="898" y2="34" stroke="rgba(236,231,220,0.12)" stroke-width="1" />

      <!-- Dual Compliance / Ops Rail tying main bus to Parallel Coordination Bus -->
      <g stroke="rgba(201,168,76,0.22)" stroke-width="1" stroke-dasharray="3 4" fill="none">
        <path d="M117 170 L117 228" />
        <path d="M801 170 L801 228" />
      </g>

      <!-- Main Horizontal Flow Bus Path (used for animated packet) -->
      <path id="${prefix}-main-path" d="M214 109 L248 109 L442 109 L476 109 L670 109 L704 109" fill="none" stroke="none" />

      <!-- Visible Connector Segments between Nodes -->
      <g fill="none">
        <path class="gp__bus-trace" data-gp-trace="01" d="M214 109 L244 109" stroke="#c9a84c" stroke-width="1.8" marker-end="url(#${prefix}-arrow-gold)" />
        <path class="gp__bus-trace gp__bus-dash" pathLength="100" data-gp-dash d="M214 109 L244 109" stroke="#dfc26e" stroke-width="1.4" opacity="0.8" />

        <path class="gp__bus-trace" data-gp-trace="12" d="M442 109 L472 109" stroke="#c9a84c" stroke-width="1.8" marker-end="url(#${prefix}-arrow-gold)" />
        <path class="gp__bus-trace gp__bus-dash" pathLength="100" data-gp-dash d="M442 109 L472 109" stroke="#dfc26e" stroke-width="1.4" opacity="0.8" />

        <path class="gp__bus-trace" data-gp-trace="23" d="M670 109 L700 109" stroke="#78e5ad" stroke-width="1.8" marker-end="url(#${prefix}-arrow-emerald)" />
        <path class="gp__bus-trace gp__bus-dash" pathLength="100" data-gp-dash d="M670 109 L700 109" stroke="#78e5ad" stroke-width="1.4" opacity="0.8" />
      </g>

      <!-- Reply Webhook Return Trace (Node 02 -> Node 03 -> Node 04) -->
      <path id="${prefix}-reply-path" class="gp__bus-trace" data-gp-reply-trace d="M345 170 L345 198 C345 204, 349 206, 355 206 L563 206 C569 206, 573 204, 573 198 L573 174" fill="none" stroke="rgba(120,229,173,0.4)" stroke-width="1.5" stroke-dasharray="4 4" marker-end="url(#${prefix}-arrow-emerald)" />
      <rect x="383" y="196" width="152" height="18" rx="2" fill="#10100d" stroke="rgba(120,229,173,0.34)" stroke-width="1" data-gp-reply-pill />
      <text x="459" y="208" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.2" font-weight="600" letter-spacing="0.07em" fill="#78e5ad" data-gp-reply-label>REPLY WEBHOOK · AUTO SYNC</text>

      <!-- 4 Primary Stage Nodes -->
      ${nodesMarkup}

      <!-- Animated Signal Packet (compositor translate transform) -->
      <g pointer-events="none" data-gp-packet opacity="0" transform="translate(214, 109)">
        <circle r="8" fill="rgba(223,194,110,0.2)" data-gp-packet-halo />
        <circle r="3.8" fill="#dfc26e" data-gp-packet-core />
      </g>

      <!-- Parallel Coordination Bus -->
      <g class="gp__coord-bus" data-gp-coord role="button" tabindex="0" aria-label="Inspect Parallel Coordination Bus: Engineering, Cloud, Risk, Marketing to 2 Website Launches Shipped on Schedule">
        <rect class="gp__coord-frame" x="20" y="228" width="878" height="60" rx="4" fill="#13130f" stroke="rgba(201,168,76,0.34)" stroke-width="1.1" />
        <rect x="20" y="228" width="5" height="60" rx="2" fill="#78e5ad" />

        <text x="38" y="251" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" letter-spacing="0.1em" fill="#dfc26e">PARALLEL COORDINATION BUS</text>
        <text x="38" y="269" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" fill="#aba495">RBI-LICENSED FFMC · 0297-2023</text>

        <!-- Horizontal conduit -->
        <line x1="238" y1="258" x2="646" y2="258" stroke="rgba(120,229,173,0.42)" stroke-width="1.4" marker-end="url(#${prefix}-arrow-emerald)" />

        <!-- Team Pill Stations -->
        <g font-family="JetBrains Mono, ui-monospace, monospace" font-size="9" font-weight="600" letter-spacing="0.06em" text-anchor="middle">
          <rect x="242" y="244" width="98" height="28" rx="3" fill="#191813" stroke="rgba(236,231,220,0.22)" stroke-width="1" />
          <text x="291" y="261.5" fill="#ece7dc">ENGINEERING</text>

          <rect x="352" y="244" width="76" height="28" rx="3" fill="#191813" stroke="rgba(236,231,220,0.22)" stroke-width="1" />
          <text x="390" y="261.5" fill="#ece7dc">CLOUD</text>

          <rect x="440" y="244" width="72" height="28" rx="3" fill="#191813" stroke="rgba(236,231,220,0.22)" stroke-width="1" />
          <text x="476" y="261.5" fill="#ece7dc">RISK</text>

          <rect x="524" y="244" width="96" height="28" rx="3" fill="#191813" stroke="rgba(236,231,220,0.22)" stroke-width="1" />
          <text x="572" y="261.5" fill="#ece7dc">MARKETING</text>
        </g>

        <!-- Outcome Terminus -->
        <rect x="652" y="239" width="232" height="38" rx="3" fill="rgba(120,229,173,0.10)" stroke="rgba(120,229,173,0.48)" stroke-width="1" />
        <circle cx="668" cy="258" r="4" fill="#78e5ad" />
        <text x="680" y="254.5" font-family="JetBrains Mono, ui-monospace, monospace" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="#78e5ad">2 WEBSITE LAUNCHES</text>
        <text x="680" y="268" font-family="JetBrains Mono, ui-monospace, monospace" font-size="8.6" letter-spacing="0.06em" fill="#ece7dc">SHIPPED ON SCHEDULE</text>
      </g>
    </svg>
  `;
}

export function initGrowthPipelines() {
  for (const root of document.querySelectorAll('[data-growth-pipeline]')) {
    if (root.dataset.gpReady === '1') continue;
    root.dataset.gpReady = '1';
    mountGrowthPipeline(root);
  }
}

function mountGrowthPipeline(root) {
  const prefix = uid('gp');
  const reduced = prefersReducedMotion();

  const state = {
    activeId: 'find',   // 'find' | 'reach' | 'route' | 'convert' | 'reply' | 'coord'
    playing: !reduced,
    replyPulse: false,
  };

  let rafId = null;
  let packetStart = 0;
  let packetMode = 'main'; // 'main' | 'reply'
  let inView = !('IntersectionObserver' in window);

  root.classList.add('olab');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'RBP Finivis and MegoForex Outbound and CRM Systems Diagram');

  root.innerHTML = `
    <div class="olab__head">
      <div class="olab__brand">
        <span class="olab__mark" aria-hidden="true">
          <span class="olab__mark-bar"></span>
          <span class="olab__mark-bar olab__mark-bar--emerald"></span>
        </span>
        <span>RBP Finivis × MegoForex · Growth &amp; CRM Bus</span>
      </div>
      <div class="olab__banner">
        <span class="olab__banner-dot olab__banner-dot--emerald" aria-hidden="true"></span>
        <span>Automated B2B / fintech pipeline · RBI-licensed FFMC (0297-2023)</span>
      </div>
    </div>

    <div class="olab__toolbar" role="toolbar" aria-label="Pipeline controls">
      <div class="olab__btn-group">
        <button type="button" class="olab__btn olab__btn--gold" data-gp-action="toggle-play" aria-pressed="${state.playing}">
          <span data-gp-play-label>${state.playing ? 'Pause Signal Flow' : 'Play Signal Flow'}</span>
        </button>
        <button type="button" class="olab__btn olab__btn--emerald" data-gp-action="simulate-reply">
          Simulate Lead Reply
        </button>
        <button type="button" class="olab__btn olab__btn--subtle" data-gp-action="inspect-coord">
          Website Launches
        </button>
      </div>
      <span class="olab__metric-label">Select any node or bus to inspect handoffs</span>
    </div>

    <!-- Desktop View (>= 860px) -->
    <div class="olab__desktop">
      <div class="olab__stage">
        ${buildPipelineSvg(prefix)}
      </div>

      <div class="gp__inspector" data-gp-inspector aria-live="polite"></div>
    </div>

    <!-- Mobile View (< 860px) -->
    <div class="olab__mobile">
      <div class="gp__m-stack" data-gp-m-stack></div>
      <div class="gp__m-coord" data-gp-m-coord></div>
    </div>

    <div class="olab__telemetry" role="status" aria-live="polite">
      <div class="olab__metric">
        <span class="olab__metric-label">Selected Stage</span>
        <span class="olab__metric-val olab__metric-val--gold" data-gp-tel-stage></span>
      </div>
      <div class="olab__metric">
        <span class="olab__metric-label">Signal Mode</span>
        <span class="olab__metric-val" data-gp-tel-mode></span>
      </div>
      <div class="olab__metric">
        <span class="olab__metric-label">Launch Track</span>
        <span class="olab__metric-val olab__metric-val--emerald">2 Websites Shipped · FFMC 0297-2023</span>
      </div>
    </div>
  `;

  function getActiveInfo() {
    if (state.activeId === 'reply') return GP_SPECIAL.reply;
    if (state.activeId === 'coord') return GP_SPECIAL.coord;
    return GP_STAGES.find((s) => s.id === state.activeId) || GP_STAGES[0];
  }

  function renderInspector() {
    const el = root.querySelector('[data-gp-inspector]');
    if (!el) return;
    const info = getActiveInfo();
    const chipCls = info.id === 'reply' || info.id === 'coord' || info.id === 'convert' ? 'olab__chip--high' : 'olab__chip--review';
    el.innerHTML = `
      <div class="gp__insp-head">
        <div class="gp__insp-title-wrap">
          <span class="gp__insp-kicker">${escapeHtml(`${info.num} · ${info.role}`)}</span>
          <span class="gp__insp-title">${escapeHtml(info.name)}</span>
        </div>
        <span class="olab__chip ${chipCls}">${escapeHtml(info.tag)}</span>
      </div>
      <div class="gp__insp-grid">
        <div class="gp__insp-cell">
          <span class="gp__insp-label">Input</span>
          <p class="gp__insp-text">${escapeHtml(info.input)}</p>
        </div>
        <div class="gp__insp-cell">
          <span class="gp__insp-label">What Happens</span>
          <p class="gp__insp-text">${escapeHtml(info.what)}</p>
        </div>
        <div class="gp__insp-cell">
          <span class="gp__insp-label">Output / Trigger</span>
          <p class="gp__insp-text">${escapeHtml(info.output)}</p>
        </div>
        <div class="gp__insp-cell">
          <span class="gp__insp-label">Teams Aligned</span>
          <p class="gp__insp-text">${escapeHtml(info.teams)}</p>
        </div>
      </div>
    `;
  }

  function renderMobile() {
    const stackEl = root.querySelector('[data-gp-m-stack]');
    const coordEl = root.querySelector('[data-gp-m-coord]');
    if (stackEl) {
      stackEl.innerHTML = GP_STAGES.map((st) => {
        const isActive = state.activeId === st.id;
        const isReplyFocus = state.activeId === 'reply' && (st.id === 'reach' || st.id === 'route' || st.id === 'convert');
        return `
          <div class="gp__m-item ${isActive ? 'is-active' : ''} ${isReplyFocus ? 'is-reply' : ''}">
            <div class="gp__m-card ${isActive ? 'is-active' : ''} ${isReplyFocus ? 'is-reply' : ''}">
              <button type="button" class="gp__m-trigger" data-gp-m-select="${st.id}" aria-expanded="${isActive || isReplyFocus}">
                <span class="gp__m-trigger-main">
                  <span class="gp__m-step">${st.num} · ${escapeHtml(st.role)}</span>
                  <span class="gp__m-name">${escapeHtml(st.name)}${st.subAccent ? ` ${escapeHtml(st.subAccent)}` : ''}</span>
                  <span class="gp__m-sub">${escapeHtml(st.subtitle)}</span>
                </span>
                <span class="gp__m-chev" aria-hidden="true">›</span>
              </button>
              ${isActive || isReplyFocus ? `
                <div class="gp__m-body">
                  ${state.activeId === 'reply' && st.id === 'route' ? `<span class="olab__chip olab__chip--high">Reply Webhook Synced</span>` : ''}
                  <div class="gp__m-kv"><span class="gp__insp-label">Input</span><p class="gp__insp-text">${escapeHtml(st.input)}</p></div>
                  <div class="gp__m-kv"><span class="gp__insp-label">What Happens</span><p class="gp__insp-text">${escapeHtml(st.what)}</p></div>
                  <div class="gp__m-kv"><span class="gp__insp-label">Output / Trigger</span><p class="gp__insp-text">${escapeHtml(st.output)}</p></div>
                  <div class="gp__m-kv"><span class="gp__insp-label">Teams Aligned</span><p class="gp__insp-text">${escapeHtml(st.teams)}</p></div>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    if (coordEl) {
      const open = state.activeId === 'coord';
      coordEl.innerHTML = `
        <button type="button" class="gp__m-trigger" data-gp-m-select="coord" aria-expanded="${open}">
          <span class="gp__m-trigger-main">
            <span class="gp__m-step">Parallel Coordination Bus · FFMC 0297-2023</span>
            <span class="gp__m-name">2 Website Launches Shipped on Schedule</span>
            <span class="gp__m-coord-teams">
              <span class="gp__m-team-tag">Engineering</span>
              <span class="gp__m-team-tag">Cloud</span>
              <span class="gp__m-team-tag">Risk</span>
              <span class="gp__m-team-tag">Marketing</span>
            </span>
          </span>
          <span class="gp__m-chev" aria-hidden="true">›</span>
        </button>
        ${open ? `
          <div class="gp__m-body">
            <div class="gp__m-kv"><span class="gp__insp-label">Input</span><p class="gp__insp-text">${escapeHtml(GP_SPECIAL.coord.input)}</p></div>
            <div class="gp__m-kv"><span class="gp__insp-label">What Happens</span><p class="gp__insp-text">${escapeHtml(GP_SPECIAL.coord.what)}</p></div>
            <div class="gp__m-kv"><span class="gp__insp-label">Output / Trigger</span><p class="gp__insp-text">${escapeHtml(GP_SPECIAL.coord.output)}</p></div>
          </div>
        ` : ''}
      `;
    }
  }

  function updateVisuals() {
    // Nodes state
    for (const node of root.querySelectorAll('[data-gp-node]')) {
      const id = node.dataset.gpNode;
      const isAct = state.activeId === id;
      const isRep = state.activeId === 'reply' && (id === 'reach' || id === 'route' || id === 'convert');
      node.classList.toggle('is-active', isAct);
      node.classList.toggle('is-reply', isRep);
    }

    // Parallel coordination bus highlight
    const coordBus = root.querySelector('[data-gp-coord]');
    if (coordBus) coordBus.classList.toggle('is-active', state.activeId === 'coord');

    // Connector trace emphasis
    const traceMap = {
      find: ['01'],
      reach: ['01', '12'],
      route: ['12', '23'],
      convert: ['23'],
      reply: ['12', '23'],
      coord: [],
    };
    const lit = traceMap[state.activeId] || [];
    for (const seg of root.querySelectorAll('[data-gp-trace]')) {
      const key = seg.dataset.gpTrace;
      seg.style.opacity = lit.length === 0 ? '0.45' : lit.includes(key) ? '1' : '0.32';
    }
    for (const dash of root.querySelectorAll('[data-gp-dash]')) {
      dash.classList.toggle('gp__bus-dash--paused', !state.playing);
    }

    const replyTrace = root.querySelector('[data-gp-reply-trace]');
    const replyPill = root.querySelector('[data-gp-reply-pill]');
    const replyLit = state.activeId === 'reply' || state.activeId === 'reach' || state.activeId === 'route';
    if (replyTrace) {
      replyTrace.setAttribute('stroke', state.activeId === 'reply' ? '#78e5ad' : replyLit ? 'rgba(120,229,173,0.75)' : 'rgba(120,229,173,0.34)');
      replyTrace.setAttribute('stroke-width', state.activeId === 'reply' ? '2.2' : '1.5');
    }
    if (replyPill) {
      replyPill.setAttribute('stroke', state.activeId === 'reply' ? '#78e5ad' : 'rgba(120,229,173,0.34)');
    }

    // Play/Pause button
    const playBtn = root.querySelector('[data-gp-action="toggle-play"]');
    const playLbl = root.querySelector('[data-gp-play-label]');
    if (playBtn) playBtn.setAttribute('aria-pressed', String(state.playing));
    if (playLbl) playLbl.textContent = state.playing ? 'Pause Signal Flow' : 'Play Signal Flow';

    renderInspector();
    renderMobile();

    // Telemetry strip
    const info = getActiveInfo();
    const telStage = root.querySelector('[data-gp-tel-stage]');
    const telMode = root.querySelector('[data-gp-tel-mode]');
    if (telStage) telStage.textContent = `${info.num} · ${info.name}`;
    if (telMode) {
      telMode.textContent = reduced
        ? 'Reduced motion (static)'
        : state.activeId === 'reply'
          ? 'Reply webhook triggered'
          : state.playing
            ? 'Live flow active'
            : 'Paused';
    }
  }

  function stopPacket() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    const packet = root.querySelector('[data-gp-packet]');
    if (packet) packet.setAttribute('opacity', '0');
  }

  function stepPacket(ts) {
    const packet = root.querySelector('[data-gp-packet]');
    const halo = root.querySelector('[data-gp-packet-halo]');
    const core = root.querySelector('[data-gp-packet-core]');
    const pathEl = root.querySelector(packetMode === 'reply' ? `#${prefix}-reply-path` : `#${prefix}-main-path`);

    if (!packet || !pathEl || !root.isConnected) {
      stopPacket();
      return;
    }
    if (!state.playing && packetMode === 'main') {
      stopPacket();
      return;
    }

    if (!packetStart) packetStart = ts;
    const duration = packetMode === 'reply' ? 1400 : 3400;
    const elapsed = ts - packetStart;
    const t = packetMode === 'reply' ? Math.min(1, elapsed / duration) : (elapsed % duration) / duration;

    const len = pathEl.getTotalLength();
    const pt = pathEl.getPointAtLength(len * t);
    packet.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    packet.setAttribute('opacity', '1');

    const isReply = packetMode === 'reply';
    if (halo) halo.setAttribute('fill', isReply ? 'rgba(120,229,173,0.28)' : 'rgba(223,194,110,0.22)');
    if (core) core.setAttribute('fill', isReply ? '#78e5ad' : '#dfc26e');

    if (packetMode === 'reply' && elapsed >= duration) {
      packetMode = 'main';
      packetStart = 0;
      if (!state.playing) {
        stopPacket();
        return;
      }
    }

    rafId = window.requestAnimationFrame(stepPacket);
  }

  function startPacket(mode = 'main') {
    if (prefersReducedMotion() || !inView) {
      stopPacket();
      return;
    }
    packetMode = mode;
    packetStart = 0;
    if (rafId === null) {
      rafId = window.requestAnimationFrame(stepPacket);
    }
  }

  // Events
  root.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-gp-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.gpAction;
      if (action === 'toggle-play') {
        state.playing = !state.playing;
        if (state.playing) {
          startPacket('main');
        } else {
          stopPacket();
        }
        updateVisuals();
      } else if (action === 'simulate-reply') {
        state.activeId = 'reply';
        state.replyPulse = true;
        updateVisuals();
        startPacket('reply');
      } else if (action === 'inspect-coord') {
        state.activeId = 'coord';
        updateVisuals();
      }
      return;
    }

    const node = e.target.closest('[data-gp-node]');
    if (node) {
      state.activeId = node.dataset.gpNode;
      updateVisuals();
      return;
    }

    if (e.target.closest('[data-gp-coord]')) {
      state.activeId = 'coord';
      updateVisuals();
      return;
    }

    const mBtn = e.target.closest('[data-gp-m-select]');
    if (mBtn) {
      state.activeId = mBtn.dataset.gpMSelect;
      updateVisuals();
    }
  });

  // Hover inspection on desktop SVG nodes & coordination bus
  root.addEventListener('mouseover', (e) => {
    const node = e.target.closest('[data-gp-node]');
    if (node && node.dataset.gpNode !== state.activeId) {
      state.activeId = node.dataset.gpNode;
      updateVisuals();
      return;
    }
    if (e.target.closest('[data-gp-coord]') && state.activeId !== 'coord') {
      state.activeId = 'coord';
      updateVisuals();
    }
  });

  // Keyboard support for SVG role="button" elements
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const node = e.target.closest('[data-gp-node]');
    if (node) {
      e.preventDefault();
      state.activeId = node.dataset.gpNode;
      updateVisuals();
      return;
    }
    if (e.target.closest('[data-gp-coord]')) {
      e.preventDefault();
      state.activeId = 'coord';
      updateVisuals();
    }
  });

  updateVisuals();
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && state.playing) {
          startPacket(packetMode);
        } else if (!inView) {
          stopPacket();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(root);
  } else if (state.playing) {
    startPacket('main');
  }
}
