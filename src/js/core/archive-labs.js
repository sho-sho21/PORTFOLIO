// Bespoke cultural-archive & 35mm cinema interactive exhibits for Shaurya Thakur's Portfolio v6.
// Major Change 7 of 10:
//   - initTotoArchives() — mounts idempotently into every [data-toto-archive] (data-ta-ready="1")
//   - initCinemaRigs()   — mounts idempotently into every [data-cinema-rig] (data-cr-ready="1")
//
// Zero external dependencies. GPU-only motion (transform, opacity, clip-path, stroke-dashoffset).
// Strictly grounded in verified facts from src/content/site.js.
// ZERO invented Toto vocabulary words, translations, or folk-song lyrics.
// ZERO fake TFPS production metrics, lenses, dates, or renamed films.

let archiveSeq = 0;

function uid(prefix) {
  archiveSeq += 1;
  return `${prefix}-${archiveSeq}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Generates a deterministic, envelope-windowed harmonic sine SVG path.
 * Representational acoustic motif only — encodes no synthetic speech or lyrics.
 */
function buildWavePath(w, h, freq, amp, phase, envPow, envFreq, steps = 96) {
  const cy = h / 2;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = t * w;
    const win = Math.pow(Math.sin(Math.PI * t), envPow);
    const mod = envFreq ? 0.56 + 0.44 * Math.sin(Math.PI * envFreq * t + 0.35) : 1;
    const y = cy + Math.sin(2 * Math.PI * freq * t + phase) * amp * win * mod;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

// ═══════════════════════════════════════════════════════════════
// 1. TOTO INFOTAINMENT ARCHIVE ([data-toto-archive])
//    Dignified Cultural Archive Genre · UNESCO Critically Endangered
//    No synthetic Toto vocabulary — illustrative architecture only.
// ═══════════════════════════════════════════════════════════════

const TA_PILLARS = [
  {
    id: 'stories',
    num: '01',
    label: 'Stories',
    cadence: 'Narrative cadence',
    waveNote: 'Envelope contour · prose pacing motif',
    role: 'Long-form cultural narratives designed for children in Totopara to browse in sequence.',
    cleaning: 'Consolidated scattered source notes, normalised document formatting, removed duplicate entries.',
    delivery: 'Web app + offline Android APK',
    y: 66,
    slips: [
      { id: 1, tag: 'FOL-01', x: 186, w: 62 },
      { id: 2, tag: 'FOL-02', x: 256, w: 62 },
    ],
    deskWaves: [
      [2.1, 44, 0.2, 1.3, 2.0],
      [4.2, 23, 1.15, 1.1, 2.0],
      [1.2, 14, 2.1, 0.9, 0],
    ],
    mobWaves: [
      [2.1, 25, 0.2, 1.3, 2.0],
      [4.2, 13, 1.15, 1.1, 2.0],
      [1.2, 8, 2.1, 0.9, 0],
    ],
  },
  {
    id: 'songs',
    num: '02',
    label: 'Songs',
    cadence: 'Melodic contour',
    waveNote: 'Harmonic motif · tonal variation only',
    role: 'Audio-led cultural lessons pairing oral tradition with structured browsing for young learners.',
    cleaning: 'Aligned metadata fields across contributors and standardised records before app import.',
    delivery: 'Web app + offline Android APK',
    y: 120,
    slips: [
      { id: 3, tag: 'AUD-01', x: 186, w: 62 },
      { id: 4, tag: 'AUD-02', x: 256, w: 62 },
    ],
    deskWaves: [
      [5.5, 48, 0.0, 1.0, 1.0],
      [8.2, 24, 1.5, 1.2, 3.0],
      [2.75, 18, 0.6, 1.0, 1.0],
    ],
    mobWaves: [
      [5.5, 27, 0.0, 1.0, 1.0],
      [8.2, 14, 1.5, 1.2, 3.0],
      [2.75, 10, 0.6, 1.0, 1.0],
    ],
  },
  {
    id: 'games',
    num: '03',
    label: 'Games',
    cadence: 'Call-response rhythm',
    waveNote: 'Interactive cadence · recall pacing motif',
    role: 'Interactive reinforcement loops informed by Duolingo benchmark teardowns for repeat practice.',
    cleaning: 'Verified prompt-to-source consistency across writers and designers prior to packaging.',
    delivery: 'Web app + offline Android APK',
    y: 174,
    slips: [
      { id: 5, tag: 'ACT-01', x: 186, w: 62 },
      { id: 6, tag: 'ACT-02', x: 256, w: 62 },
    ],
    deskWaves: [
      [3.8, 46, 0.4, 0.8, 4.0],
      [7.6, 19, 1.9, 0.7, 4.0],
      [1.9, 28, 0.0, 0.9, 2.0],
    ],
    mobWaves: [
      [3.8, 26, 0.4, 0.8, 4.0],
      [7.6, 11, 1.9, 0.7, 4.0],
      [1.9, 16, 0.0, 0.9, 2.0],
    ],
  },
  {
    id: 'index',
    num: '04',
    label: 'Structured Index',
    cadence: 'Catalogued index pulse',
    waveNote: 'Steady reference envelope · taxonomy order',
    role: 'Rebuilt content taxonomy giving writers, designers, and learners one expandable catalogue.',
    cleaning: 'Replaced ad-hoc folders with a unified schema approved after competitive benchmarking.',
    delivery: 'Web app + offline Android APK',
    y: 228,
    slips: [
      { id: 7, tag: 'IDX-01', x: 186, w: 62 },
      { id: 8, tag: 'IDX-02', x: 256, w: 62 },
    ],
    deskWaves: [
      [4.0, 26, 0.0, 0.6, 0.0],
      [8.0, 12, 1.57, 0.6, 0.0],
      [2.0, 36, 0.0, 1.6, 0.0],
    ],
    mobWaves: [
      [4.0, 15, 0.0, 0.6, 0.0],
      [8.0, 8, 1.57, 0.6, 0.0],
      [2.0, 20, 0.0, 1.6, 0.0],
    ],
  },
];

function renderWaveGroup(pillar, width, height, activeId) {
  const isActive = pillar.id === activeId;
  const waveArgs = width > 300 ? pillar.mobWaves : pillar.deskWaves;
  const strokes = ['#dfc07b', '#e38b6b', 'rgba(236, 231, 220, 0.42)'];
  const strokeWidths = [1.85, 1.25, 0.95];

  return `
    <g class="ta__wave-set${isActive ? ' is-active' : ''}" data-ta-wave="${pillar.id}">
      ${waveArgs
        .map((cfg, idx) => {
          const d = buildWavePath(width, height, ...cfg);
          return `<path class="ta__wave-trace" pathLength="100" d="${d}" stroke="${strokes[idx]}" stroke-width="${strokeWidths[idx]}" />`;
        })
        .join('')}
    </g>
  `;
}

function buildTotoDesktopSvg(svgId) {
  const graticuleCols = [0, 48, 96, 144, 192, 240, 288];
  const graticuleRows = [24, 52, 80, 108, 136];

  const pillarRows = TA_PILLARS.map((p, idx) => {
    const isActive = idx === 0;
    return `
      <g
        class="ta__pillar-node${isActive ? ' is-active' : ''}"
        data-ta-pillar="${p.id}"
        role="button"
        tabindex="0"
        aria-pressed="${isActive ? 'true' : 'false'}"
        aria-label="${escapeHtml(`${p.num} ${p.label}: inspect archive pillar and acoustic motif`)}"
      >
        <rect class="ta__pillar-bg" x="36" y="${p.y}" width="136" height="40" rx="4" />
        <rect class="ta__pillar-accent" x="46" y="${p.y + 11}" width="3" height="18" rx="1" />
        <text x="58" y="${p.y + 17}" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9.5" font-weight="600" letter-spacing="0.08em">${p.num}</text>
        <text x="58" y="${p.y + 31}" fill="#ece7dc" font-family="Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600">${escapeHtml(p.label)}</text>
      </g>
      <path
        class="ta__conduit${isActive ? ' ta__conduit--active ta__conduit--clay' : ''}"
        data-ta-conduit="${p.id}"
        pathLength="100"
        d="M324,${p.y + 20} C342,${p.y + 20} 342,167 360,167"
      />
      ${p.slips
        .map(
          (s) => `
          <g class="ta__slip ta__slip--${s.id}">
            <rect x="${s.x}" y="${p.y + 5}" width="${s.w}" height="30" rx="3" fill="#19232e" stroke="rgba(223,192,123,0.34)" stroke-width="0.9" />
            <text x="${s.x + 8}" y="${p.y + 17}" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8" letter-spacing="0.06em">${s.tag}</text>
            <rect x="${s.x + 8}" y="${p.y + 22}" width="${s.w - 22}" height="2.5" rx="1" fill="rgba(236,231,220,0.45)" />
            <rect x="${s.x + 8}" y="${p.y + 27}" width="${s.w - 34}" height="2" rx="1" fill="rgba(227,139,107,0.55)" />
          </g>
        `,
        )
        .join('')}
    `;
  }).join('');

  return `
    <svg
      id="${svgId}"
      class="ta__svg"
      viewBox="0 0 920 310"
      role="img"
      aria-label="Illustrative Toto Infotainment archive architecture showing scattered source records reorganised into four pillars (Stories, Songs, Games, Structured Index) feeding a free web app and offline Android APK, alongside a representational harmonic acoustic motif."
    >
      <defs>
        <pattern id="${svgId}-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.7" fill="rgba(236,231,220,0.06)" />
        </pattern>
      </defs>

      <!-- Recessed archival plate backdrop -->
      <rect x="0" y="0" width="920" height="310" fill="#0c1014" />
      <rect x="0" y="0" width="920" height="310" fill="url(#${svgId}-dots)" />

      <!-- Outer hairline museum plate frame & brass corner ticks -->
      <rect x="14" y="14" width="892" height="282" rx="3" fill="none" stroke="rgba(223,192,123,0.18)" stroke-width="1" />
      <path d="M14,32 L14,14 L32,14 M888,14 L906,14 L906,32 M906,278 L906,296 L888,296 M32,296 L14,296 L14,278" fill="none" stroke="#dfc07b" stroke-width="1.3" opacity="0.75" />

      <!-- Vertical divider separating Taxonomy & Acoustic Motif -->
      <line x1="566" y1="28" x2="566" y2="282" stroke="rgba(236,231,220,0.12)" stroke-width="1" />

      <!-- LEFT ZONE HEADER -->
      <text x="36" y="42" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.12em">ARCHIVE TAXONOMY</text>
      <g class="ta__mode-stamp ta__mode-stamp--rebuilt">
        <rect x="406" y="29" width="138" height="20" rx="3" fill="rgba(223,192,123,0.12)" stroke="rgba(223,192,123,0.4)" stroke-width="0.8" />
        <text x="475" y="42.5" text-anchor="middle" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" font-weight="600" letter-spacing="0.08em">REBUILT SCHEMA</text>
      </g>
      <g class="ta__mode-stamp ta__mode-stamp--scattered">
        <rect x="394" y="29" width="150" height="20" rx="3" fill="rgba(227,139,107,0.14)" stroke="rgba(227,139,107,0.5)" stroke-width="0.8" />
        <text x="469" y="42.5" text-anchor="middle" fill="#e38b6b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" font-weight="600" letter-spacing="0.08em">SCATTERED RECORDS</text>
      </g>

      <!-- Subtle column labels -->
      <text class="ta__slips-label" x="186" y="59" fill="#b9b3a6" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.08em">FOLIO RECORD SLIPS</text>

      <!-- Pillar Nodes, Record Slips & Conduit Lines -->
      ${pillarRows}

      <!-- Standardisation Gate -->
      <g class="ta__gate-group">
        <rect class="ta__gate-bg" x="360" y="128" width="66" height="78" rx="4" fill="#151d26" stroke="rgba(223,192,123,0.42)" stroke-width="1.1" />
        <line x1="370" y1="154" x2="416" y2="154" stroke="rgba(223,192,123,0.3)" stroke-width="0.9" />
        <line x1="370" y1="180" x2="416" y2="180" stroke="rgba(223,192,123,0.3)" stroke-width="0.9" />
        <text x="393" y="146" text-anchor="middle" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.08em">CLEAN</text>
        <text x="393" y="170" text-anchor="middle" fill="#ece7dc" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.06em">STD.</text>
        <text x="393" y="194" text-anchor="middle" fill="#e38b6b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8" letter-spacing="0.06em">GATE</text>
      </g>

      <!-- Dual Delivery Conduits & Endpoints -->
      <path class="ta__conduit ta__conduit--active" pathLength="100" d="M426,154 C440,154 440,124 452,124" />
      <path class="ta__conduit ta__conduit--active ta__conduit--clay" pathLength="100" d="M426,180 C440,180 440,210 452,210" />

      <g class="ta__deliv-group">
        <!-- Web App -->
        <rect class="ta__deliv-bg" x="452" y="96" width="96" height="56" rx="4" fill="#19232e" stroke="rgba(223,192,123,0.52)" stroke-width="1.1" />
        <circle cx="464" cy="112" r="3" fill="#dfc07b" />
        <text x="473" y="115" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.08em">DELIVERY 01</text>
        <text x="462" y="132" fill="#ece7dc" font-family="Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">Web App</text>
        <text x="462" y="144" fill="#b9b3a6" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5">Free · Browser</text>

        <!-- Offline APK -->
        <rect class="ta__deliv-bg" x="452" y="182" width="96" height="56" rx="4" fill="#19232e" stroke="rgba(227,139,107,0.52)" stroke-width="1.1" />
        <circle cx="464" cy="198" r="3" fill="#e38b6b" />
        <text x="473" y="201" fill="#e38b6b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.08em">DELIVERY 02</text>
        <text x="462" y="218" fill="#ece7dc" font-family="Plus Jakarta Sans Variable, Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">Offline APK</text>
        <text x="462" y="230" fill="#b9b3a6" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5">Android · Local</text>
      </g>

      <!-- Left Bottom Note -->
      <text x="36" y="282" fill="#b9b3a6" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.04em">Illustrative archive architecture · no synthetic Toto vocabulary</text>

      <!-- RIGHT ZONE: INTERACTIVE ACOUSTIC WAVE MOTIF -->
      <text x="590" y="42" fill="#dfc07b" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.12em">ACOUSTIC WAVE MOTIF</text>
      <circle class="ta__cadence-dot" cx="888" cy="38" r="3.5" fill="#e38b6b" />

      <!-- Chamber -->
      <g transform="translate(590, 58)">
        <rect x="0" y="0" width="288" height="160" rx="4" fill="#111820" stroke="rgba(223,192,123,0.28)" stroke-width="1" />
        ${graticuleCols
          .map(
            (gx) =>
              `<line x1="${gx}" y1="0" x2="${gx}" y2="160" stroke="rgba(236,231,220,0.05)" stroke-width="1" />`,
          )
          .join('')}
        ${graticuleRows
          .map(
            (gy) =>
              `<line x1="0" y1="${gy}" x2="288" y2="${gy}" stroke="rgba(236,231,220,0.05)" stroke-width="1" />`,
          )
          .join('')}
        <!-- Zero axis -->
        <line x1="0" y1="80" x2="288" y2="80" stroke="rgba(223,192,123,0.25)" stroke-width="1" stroke-dasharray="3 4" />
        <!-- Harmonic Wave Groups -->
        <g transform="translate(0, 6)">
          ${TA_PILLARS.map((p) => renderWaveGroup(p, 288, 148, 'stories')).join('')}
        </g>
        <!-- Top corner index markers -->
        <path d="M8,16 L8,8 L16,8 M272,8 L280,8 L280,16 M280,144 L280,152 L272,152 M16,152 L8,152 L8,144" fill="none" stroke="rgba(223,192,123,0.45)" stroke-width="1" />
      </g>

      <!-- Active cadence readout under chamber -->
      <text x="590" y="239" fill="#ece7dc" data-ta-cadence-label font-family="Instrument Serif, Georgia, serif" font-size="20">Narrative cadence</text>
      <text x="590" y="256" fill="#e38b6b" data-ta-wave-note font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.04em">Envelope contour · prose pacing motif</text>
      <line x1="590" y1="266" x2="888" y2="266" stroke="rgba(236,231,220,0.12)" stroke-width="1" />
      <text x="590" y="282" fill="#b9b3a6" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.04em">Harmonic motif · representational only</text>
    </svg>
  `;
}

function buildTotoMobileWaveSvg(svgId) {
  return `
    <svg
      id="${svgId}"
      class="ta__m-wave-svg"
      viewBox="0 0 328 86"
      role="img"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="328" height="86" rx="3" fill="#111820" />
      <line x1="0" y1="43" x2="328" y2="43" stroke="rgba(223,192,123,0.24)" stroke-width="1" stroke-dasharray="3 4" />
      <line x1="82" y1="0" x2="82" y2="86" stroke="rgba(236,231,220,0.06)" stroke-width="1" />
      <line x1="164" y1="0" x2="164" y2="86" stroke="rgba(236,231,220,0.06)" stroke-width="1" />
      <line x1="246" y1="0" x2="246" y2="86" stroke="rgba(236,231,220,0.06)" stroke-width="1" />
      ${TA_PILLARS.map((p) => renderWaveGroup(p, 328, 86, 'stories')).join('')}
    </svg>
  `;
}

function mountTotoArchive(root) {
  if (!root || root.dataset.taReady === '1') return;
  root.dataset.taReady = '1';

  const deskSvgId = uid('ta-desk');
  const mobSvgId = uid('ta-mob');

  root.classList.add('alab', 'ta');
  root.dataset.taMode = 'rebuilt';
  root.dataset.taPillar = 'stories';

  root.innerHTML = `
    <header class="ta__head">
      <div class="ta__eyebrow">
        <span class="ta__eyebrow-mark" aria-hidden="true"></span>
        <span>Cultural Archive · Toto Infotainment (BTP)</span>
      </div>
      <div class="ta__meta">Totopara, Jalpaiguri · UNESCO Critically Endangered</div>
    </header>

    <div class="ta__bar">
      <div class="ta__switch" role="group" aria-label="Archive taxonomy state">
        <button type="button" class="ta__mode-btn" data-ta-mode-btn="scattered" aria-pressed="false">Scattered Records</button>
        <button type="button" class="ta__mode-btn" data-ta-mode-btn="rebuilt" aria-pressed="true">Rebuilt Taxonomy</button>
      </div>
      <div class="ta__bar-note">Duolingo benchmark → taxonomy rebuild · click any pillar</div>
    </div>

    <div class="ta__stage">
      ${buildTotoDesktopSvg(deskSvgId)}
    </div>

    <div class="ta__mobile">
      <div class="ta__m-state">
        <span>Archive state</span>
        <span class="ta__m-state-tag" data-ta-m-state-tag>Rebuilt 4-pillar schema</span>
      </div>
      <div class="ta__m-grid" role="group" aria-label="Archive pillars">
        ${TA_PILLARS.map(
          (p, i) => `
          <button type="button" class="ta__m-pillar${i === 0 ? ' is-active' : ''}" data-ta-m-pillar="${p.id}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            <span class="ta__m-num">${p.num}</span>
            <span class="ta__m-name">${escapeHtml(p.label)}</span>
          </button>
        `,
        ).join('')}
      </div>
      <div class="ta__m-wave-box">
        <div class="ta__m-wave-head">
          <span data-ta-m-cadence>Narrative cadence</span>
          <span>Representational motif</span>
        </div>
        ${buildTotoMobileWaveSvg(mobSvgId)}
      </div>
    </div>

    <div class="ta__inspector" aria-live="polite">
      <div class="ta__cell">
        <span class="ta__cell-k">Pillar</span>
        <p class="ta__cell-v ta__cell-v--title" data-ta-out="label">Stories</p>
        <span class="ta__cell-sub" data-ta-out="cadence">01 · Narrative cadence</span>
      </div>
      <div class="ta__cell">
        <span class="ta__cell-k">Role in learning</span>
        <p class="ta__cell-v" data-ta-out="role">${escapeHtml(TA_PILLARS[0].role)}</p>
      </div>
      <div class="ta__cell">
        <span class="ta__cell-k">Data cleaning step</span>
        <p class="ta__cell-v" data-ta-out="cleaning">${escapeHtml(TA_PILLARS[0].cleaning)}</p>
      </div>
      <div class="ta__cell">
        <span class="ta__cell-k">Delivery format</span>
        <p class="ta__cell-v" data-ta-out="delivery">${escapeHtml(TA_PILLARS[0].delivery)}</p>
      </div>
    </div>

    <footer class="ta__foot">
      <span class="ta__foot-facts">~1,600 speakers · Free web app + offline Android APK</span>
      <span>Illustrative archive architecture · no synthetic Toto vocabulary</span>
    </footer>
  `;

  const modeBtns = root.querySelectorAll('[data-ta-mode-btn]');
  const svgPillars = root.querySelectorAll('[data-ta-pillar]');
  const mobPillars = root.querySelectorAll('[data-ta-m-pillar]');
  const conduits = root.querySelectorAll('[data-ta-conduit]');
  const waveSets = root.querySelectorAll('[data-ta-wave]');

  const outLabel = root.querySelector('[data-ta-out="label"]');
  const outCadence = root.querySelector('[data-ta-out="cadence"]');
  const outRole = root.querySelector('[data-ta-out="role"]');
  const outCleaning = root.querySelector('[data-ta-out="cleaning"]');
  const outDelivery = root.querySelector('[data-ta-out="delivery"]');
  const svgCadenceLabel = root.querySelector('[data-ta-cadence-label]');
  const svgWaveNote = root.querySelector('[data-ta-wave-note]');
  const mobCadence = root.querySelector('[data-ta-m-cadence]');
  const mobStateTag = root.querySelector('[data-ta-m-state-tag]');

  function setMode(mode) {
    const next = mode === 'scattered' ? 'scattered' : 'rebuilt';
    root.dataset.taMode = next;
    modeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.taModeBtn === next ? 'true' : 'false');
    });
    if (mobStateTag) {
      mobStateTag.textContent =
        next === 'scattered' ? 'Raw scattered slips' : 'Rebuilt 4-pillar schema';
    }
  }

  function setPillar(pillarId) {
    const p = TA_PILLARS.find((item) => item.id === pillarId) || TA_PILLARS[0];
    root.dataset.taPillar = p.id;

    svgPillars.forEach((el) => {
      const active = el.dataset.taPillar === p.id;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    mobPillars.forEach((btn) => {
      const active = btn.dataset.taMPillar === p.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    conduits.forEach((path) => {
      const active = path.dataset.taConduit === p.id;
      path.classList.toggle('ta__conduit--active', active);
      path.classList.toggle('ta__conduit--clay', active);
    });

    waveSets.forEach((wg) => {
      wg.classList.toggle('is-active', wg.dataset.taWave === p.id);
    });

    if (outLabel) outLabel.textContent = p.label;
    if (outCadence) outCadence.textContent = `${p.num} · ${p.cadence}`;
    if (outRole) outRole.textContent = p.role;
    if (outCleaning) outCleaning.textContent = p.cleaning;
    if (outDelivery) outDelivery.textContent = p.delivery;
    if (svgCadenceLabel) svgCadenceLabel.textContent = p.cadence;
    if (svgWaveNote) svgWaveNote.textContent = p.waveNote;
    if (mobCadence) mobCadence.textContent = p.cadence;
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.taModeBtn));
  });

  svgPillars.forEach((node) => {
    const activate = () => setPillar(node.dataset.taPillar);
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  mobPillars.forEach((btn) => {
    btn.addEventListener('click', () => setPillar(btn.dataset.taMPillar));
  });
}

export function initTotoArchives() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-toto-archive]').forEach(mountTotoArchive);
}

// ═══════════════════════════════════════════════════════════════
// 2. TFPS CINEMA RIG ([data-cinema-rig])
//    35mm Optical Gate, Aspect Matte Blades & Production Slate
//    Verified TFPS facts only — zero invented film metadata.
// ═══════════════════════════════════════════════════════════════

const CR_RATIOS = [
  { id: '1.37', label: '1.37:1 Academy', short: '1.37:1', x: 262.5, y: 16, w: 395, h: 288, cls: '137' },
  { id: '1.85', label: '1.85:1 Theatrical', short: '1.85:1', x: 193.5, y: 16, w: 533, h: 288, cls: '185' },
  { id: '2.39', label: '2.39:1 Anamorphic', short: '2.39:1', x: 166, y: 37, w: 588, h: 246, cls: '239' },
];

const CR_GRIDS = [
  { id: 'thirds', label: 'Rule of Thirds' },
  { id: 'clean', label: 'Clean Gate' },
  { id: 'safe', label: 'Crosshair + Safe' },
];

const CR_TAKES = [
  {
    take: 'TAKE 01',
    frameNo: '01',
    category: 'Team',
    stat: '100+ Members',
    desc: 'Led filmmakers, editors, cinematographers, and designers as Governor & Head of TFPS, IIT Kharagpur.',
    scope: 'Society-wide crew',
    unit: 'TFPS · KGP',
    ratio: '1.85',
  },
  {
    take: 'TAKE 02',
    frameNo: '02',
    category: 'Budget',
    stat: '₹2L+ Secured',
    desc: 'Secured annual operating budget at Gymkhana pitches, supplemented by alumni outreach.',
    scope: 'Annual Gymkhana pitch',
    unit: '₹2L+ Operating',
    ratio: '1.37',
  },
  {
    take: 'TAKE 03',
    frameNo: '03',
    category: 'Productions',
    stat: '4+ Shoots',
    desc: 'Negotiated vendor rates and managed locations, schedules, and gear across Inter-IIT & independent shoots.',
    scope: 'Inter-IIT & independent',
    unit: 'Gear & Vendors',
    ratio: '2.39',
  },
  {
    take: 'TAKE 04',
    frameNo: '04',
    category: 'Audience',
    stat: '5,700+ IG',
    desc: 'Grew @tfps.iitkgp organically through teaser drops, timed releases, and a steady publishing calendar.',
    scope: '@tfps.iitkgp',
    unit: 'Organic reach',
    ratio: '2.39',
  },
];

function renderFrameGuides(r) {
  const x1 = r.x + r.w / 3;
  const x2 = r.x + (r.w * 2) / 3;
  const y1 = r.y + r.h / 3;
  const y2 = r.y + (r.h * 2) / 3;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;

  const actX = r.x + r.w * 0.05;
  const actY = r.y + r.h * 0.05;
  const actW = r.w * 0.9;
  const actH = r.h * 0.9;

  const ttlX = r.x + r.w * 0.1;
  const ttlY = r.y + r.h * 0.1;
  const ttlW = r.w * 0.8;
  const ttlH = r.h * 0.8;

  const L = 16;

  return `
    <g class="cr__frame-border cr__frame-border--${r.cls}">
      <!-- Outer hairline frame -->
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="rgba(227,197,111,0.48)" stroke-width="1" />
      <!-- Precision corner L-brackets -->
      <path
        d="M${r.x},${r.y + L} L${r.x},${r.y} L${r.x + L},${r.y}
           M${r.x + r.w - L},${r.y} L${r.x + r.w},${r.y} L${r.x + r.w},${r.y + L}
           M${r.x + r.w},${r.y + r.h - L} L${r.x + r.w},${r.y + r.h} L${r.x + r.w - L},${r.y + r.h}
           M${r.x + L},${r.y + r.h} L${r.x},${r.y + r.h} L${r.x},${r.y + r.h - L}"
        fill="none"
        stroke="#e3c56f"
        stroke-width="1.6"
      />

      <!-- Rule of Thirds overlay -->
      <g class="cr__overlay-set cr__overlay-set--thirds">
        <line x1="${x1.toFixed(1)}" y1="${r.y}" x2="${x1.toFixed(1)}" y2="${r.y + r.h}" stroke="rgba(236,231,220,0.42)" stroke-width="0.9" />
        <line x1="${x2.toFixed(1)}" y1="${r.y}" x2="${x2.toFixed(1)}" y2="${r.y + r.h}" stroke="rgba(236,231,220,0.42)" stroke-width="0.9" />
        <line x1="${r.x}" y1="${y1.toFixed(1)}" x2="${r.x + r.w}" y2="${y1.toFixed(1)}" stroke="rgba(236,231,220,0.42)" stroke-width="0.9" />
        <line x1="${r.x}" y1="${y2.toFixed(1)}" x2="${r.x + r.w}" y2="${y2.toFixed(1)}" stroke="rgba(236,231,220,0.42)" stroke-width="0.9" />
        <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.2" fill="#e3c56f" />
        <circle cx="${x2.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.2" fill="#e3c56f" />
        <circle cx="${x1.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.2" fill="#e3c56f" />
        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.2" fill="#e3c56f" />
      </g>

      <!-- Crosshair + Action/Title Safe overlay -->
      <g class="cr__overlay-set cr__overlay-set--safe">
        <rect x="${actX.toFixed(1)}" y="${actY.toFixed(1)}" width="${actW.toFixed(1)}" height="${actH.toFixed(1)}" fill="none" stroke="rgba(227,197,111,0.52)" stroke-width="0.9" stroke-dasharray="5 4" />
        <rect x="${ttlX.toFixed(1)}" y="${ttlY.toFixed(1)}" width="${ttlW.toFixed(1)}" height="${ttlH.toFixed(1)}" fill="none" stroke="rgba(232,146,82,0.55)" stroke-width="0.9" stroke-dasharray="3 4" />
        <line x1="${cx - 18}" y1="${cy}" x2="${cx + 18}" y2="${cy}" stroke="#e3c56f" stroke-width="1" />
        <line x1="${cx}" y1="${cy - 18}" x2="${cx}" y2="${cy + 18}" stroke="#e3c56f" stroke-width="1" />
        <circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#e3c56f" stroke-width="0.9" />
        <text x="${(actX + 6).toFixed(1)}" y="${(actY + 12).toFixed(1)}" fill="#e3c56f" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.06em">90% ACT</text>
        <text x="${(ttlX + 6).toFixed(1)}" y="${(ttlY + 12).toFixed(1)}" fill="#e89252" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.06em">80% TTL</text>
      </g>
    </g>
  `;
}

function buildViewfinderSvg(svgId) {
  const leftTicks = [];
  for (let y = 32; y <= 288; y += 16) {
    const major = y % 64 === 32;
    leftTicks.push(
      `<line x1="${major ? 140 : 148}" y1="${y}" x2="156" y2="${y}" stroke="${major ? 'rgba(227,197,111,0.55)' : 'rgba(236,231,220,0.2)'}" stroke-width="1" />`,
    );
  }
  const rightTicks = [];
  for (let y = 32; y <= 288; y += 16) {
    const major = y % 64 === 32;
    rightTicks.push(
      `<line x1="764" y1="${y}" x2="${major ? 780 : 772}" y2="${y}" stroke="${major ? 'rgba(227,197,111,0.55)' : 'rgba(236,231,220,0.2)'}" stroke-width="1" />`,
    );
  }

  return `
    <svg
      id="${svgId}"
      class="cr__svg"
      viewBox="0 0 920 320"
      role="img"
      aria-label="Interactive 35mm director's viewfinder with adjustable aspect ratio matte blades (1.37:1 Academy, 1.85:1 Theatrical, 2.39:1 Anamorphic) and optical framing overlays."
    >
      <defs>
        <radialGradient id="${svgId}-glass" cx="50%" cy="48%" r="62%">
          <stop offset="0%" stop-color="#2b251c" />
          <stop offset="56%" stop-color="#171511" />
          <stop offset="100%" stop-color="#0b0a08" />
        </radialGradient>
        <linearGradient id="${svgId}-beam" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="rgba(227,197,111,0)" />
          <stop offset="50%" stop-color="rgba(227,197,111,0.12)" />
          <stop offset="100%" stop-color="rgba(227,197,111,0)" />
        </linearGradient>
        <clipPath id="${svgId}-gate">
          <rect x="166" y="16" width="588" height="288" />
        </clipPath>
      </defs>

      <!-- Darkroom Chassis -->
      <rect x="0" y="0" width="920" height="320" fill="#0b0a08" />
      <rect x="165" y="15" width="590" height="290" fill="none" stroke="rgba(201,168,76,0.3)" stroke-width="1" />

      <!-- Left Optical Telemetry Flank -->
      <text x="28" y="42" fill="#e3c56f" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.12em">GATE 35MM</text>
      <text x="28" y="64" fill="#ece7dc" data-cr-svg-ratio font-family="Syne Variable, Syne, Arial Black, sans-serif" font-size="22" font-weight="700">1.85:1</text>
      <text x="28" y="82" fill="#bdb6a8" data-cr-svg-ratio-name font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9.5" letter-spacing="0.06em">THEATRICAL</text>
      <line x1="28" y1="100" x2="124" y2="100" stroke="rgba(236,231,220,0.14)" stroke-width="1" />
      <text x="28" y="122" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">RATE</text>
      <text x="28" y="138" fill="#ece7dc" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="11.5" font-weight="600">24.000 FPS</text>
      <text x="28" y="166" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">SHUTTER</text>
      <text x="28" y="182" fill="#ece7dc" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="11.5" font-weight="600">180°</text>
      <text x="28" y="210" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">SOCIETY</text>
      <text x="28" y="226" fill="#e89252" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10.5" font-weight="600">TFPS · KGP</text>
      <text x="28" y="282" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.06em">OPTICAL GATE</text>
      ${leftTicks.join('')}

      <!-- Right Optical Telemetry Flank -->
      <text x="892" y="42" text-anchor="end" fill="#e89252" data-cr-svg-take font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.12em">TAKE 01</text>
      <text x="892" y="64" text-anchor="end" fill="#ece7dc" data-cr-svg-stat font-family="Syne Variable, Syne, Arial Black, sans-serif" font-size="15" font-weight="700">100+</text>
      <text x="892" y="80" text-anchor="end" fill="#bdb6a8" data-cr-svg-cat font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9.5" letter-spacing="0.06em">MEMBERS</text>
      <line x1="796" y1="100" x2="892" y2="100" stroke="rgba(236,231,220,0.14)" stroke-width="1" />
      <text x="892" y="122" text-anchor="end" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">OVERLAY</text>
      <text x="892" y="138" text-anchor="end" fill="#e3c56f" data-cr-svg-grid font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10.5" font-weight="600">THIRDS</text>
      <text x="892" y="166" text-anchor="end" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">SAFE ZONES</text>
      <text x="892" y="182" text-anchor="end" fill="#ece7dc" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10.5">90% / 80%</text>
      <text x="892" y="210" text-anchor="end" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.08em">FORMAT</text>
      <text x="892" y="226" text-anchor="end" fill="#ece7dc" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="10.5">35mm / 4-PERF</text>
      <text x="892" y="282" text-anchor="end" fill="#bdb6a8" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="9" letter-spacing="0.06em">DIRECTOR VIEW</text>
      ${rightTicks.join('')}

      <!-- Optical Ground-Glass Window (588 × 288) -->
      <g clip-path="url(#${svgId}-gate)">
        <rect x="166" y="16" width="588" height="288" fill="url(#${svgId}-glass)" />

        <!-- Subtle precision optical axis & aperture geometry (no clipart) -->
        <line x1="166" y1="160" x2="754" y2="160" stroke="rgba(236,231,220,0.06)" stroke-width="1" />
        <line x1="460" y1="16" x2="460" y2="304" stroke="rgba(236,231,220,0.06)" stroke-width="1" />
        <circle cx="460" cy="160" r="96" fill="none" stroke="rgba(227,197,111,0.08)" stroke-width="1" />
        <circle cx="460" cy="160" r="56" fill="none" stroke="rgba(227,197,111,0.07)" stroke-width="1" stroke-dasharray="2 5" />
        <!-- Soft geometric projector/anamorphic flare band -->
        <rect x="166" y="156" width="588" height="8" fill="url(#${svgId}-beam)" />
        <!-- Subtle ground-glass depth lines -->
        <path d="M166,16 L460,160 L754,16 M166,304 L460,160 L754,304" fill="none" stroke="rgba(227,197,111,0.055)" stroke-width="1" />

        <!-- Pointer-responsive Focus Reticle (GPU translate3d) -->
        <g class="cr__reticle" data-cr-reticle transform="translate(0 0)">
          <circle cx="460" cy="160" r="22" fill="none" stroke="rgba(227,197,111,0.52)" stroke-width="1" />
          <circle cx="460" cy="160" r="2.2" fill="#e89252" />
          <line x1="430" y1="160" x2="442" y2="160" stroke="rgba(227,197,111,0.68)" stroke-width="1" />
          <line x1="478" y1="160" x2="490" y2="160" stroke="rgba(227,197,111,0.68)" stroke-width="1" />
          <line x1="460" y1="130" x2="460" y2="142" stroke="rgba(227,197,111,0.68)" stroke-width="1" />
          <line x1="460" y1="178" x2="460" y2="190" stroke="rgba(227,197,111,0.68)" stroke-width="1" />
        </g>

        <!-- Center minimal ground-glass readout -->
        <text x="460" y="294" text-anchor="middle" fill="rgba(236,231,220,0.42)" data-cr-ground-label font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" letter-spacing="0.14em">TFPS · IIT KHARAGPUR · 1.85:1 GATE</text>

        <!-- Physical Matte Shutter Blades (GPU scaleX / scaleY) -->
        <rect class="cr__blade cr__blade--left" x="166" y="16" width="294" height="288" />
        <rect class="cr__blade cr__blade--right" x="460" y="16" width="294" height="288" />
        <rect class="cr__blade cr__blade--top" x="166" y="16" width="588" height="144" />
        <rect class="cr__blade cr__blade--bottom" x="166" y="160" width="588" height="144" />

        <!-- Slate flash pulse layer -->
        <rect class="cr__slate-flash" x="166" y="16" width="588" height="288" fill="#ece7dc" />

        <!-- Active Aspect Ratio Borders & Overlays -->
        ${CR_RATIOS.map(renderFrameGuides).join('')}
      </g>
    </svg>
  `;
}

function buildClapperSvg() {
  const stripes = [0, 44, 88, 132, 176, 220];
  return `
    <svg class="cr__clap-svg" viewBox="0 -42 280 118" aria-hidden="true">
      <!-- Hinged Upper Clapperstick -->
      <g class="cr__clap-arm">
        <rect x="14" y="14" width="252" height="20" rx="2" fill="#0d0c0a" stroke="#c9a84c" stroke-width="1" />
        ${stripes
          .map(
            (sx) =>
              `<polygon points="${sx + 18},15 ${sx + 38},15 ${sx + 26},33 ${sx + 6},33" fill="#ece7dc" />`,
          )
          .join('')}
        <circle cx="18" cy="24" r="3" fill="#e89252" />
      </g>
      <!-- Lower Fixed Slate Stick & Body -->
      <rect x="14" y="34" width="252" height="16" rx="1" fill="#0d0c0a" stroke="#c9a84c" stroke-width="1" />
      ${stripes
        .map(
          (sx) =>
            `<polygon points="${sx + 6},35 ${sx + 26},35 ${sx + 38},49 ${sx + 18},49" fill="#ece7dc" />`,
        )
        .join('')}
      <rect x="14" y="50" width="252" height="22" rx="2" fill="#13110e" stroke="rgba(201,168,76,0.45)" stroke-width="1" />
      <text x="24" y="64" fill="#e3c56f" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.09em">PROD: TFPS IIT KGP</text>
      <text x="256" y="64" text-anchor="end" data-cr-clap-take fill="#e89252" font-family="JetBrains Mono Variable, JetBrains Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.09em">TAKE 01</text>
    </svg>
  `;
}

function buildSprocketRowSvg() {
  const holes = [];
  for (let x = 12; x < 900; x += 36) {
    holes.push(
      `<rect x="${x}" y="2" width="16" height="8" rx="2" fill="#1f1d18" stroke="rgba(236,231,220,0.16)" stroke-width="0.7" />`,
    );
  }
  return `
    <svg class="cr__sprockets" viewBox="0 0 900 12" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${holes.join('')}
    </svg>
  `;
}

function mountCinemaRig(root) {
  if (!root || root.dataset.crReady === '1') return;
  root.dataset.crReady = '1';

  const svgId = uid('cr-vf');
  let takeIndex = 0;
  let snapTimer = null;

  root.classList.add('alab', 'cr');
  root.dataset.crRatio = '1.85';
  root.dataset.crGrid = 'thirds';

  root.innerHTML = `
    <header class="cr__head">
      <div class="cr__eyebrow">
        <span class="cr__rec-dot" aria-hidden="true"></span>
        <span>35mm Director's Viewfinder · TFPS, IIT Kharagpur</span>
      </div>
      <div class="cr__telemetry" data-cr-telemetry>1.85:1 THEATRICAL · RULE OF THIRDS · TAKE 01</div>
    </header>

    <div class="cr__controls">
      <div class="cr__group" role="group" aria-label="Aspect ratio matte selector">
        ${CR_RATIOS.map(
          (r) => `
          <button type="button" class="cr__pill" data-cr-ratio-btn="${r.id}" aria-pressed="${r.id === '1.85' ? 'true' : 'false'}">${escapeHtml(r.label)}</button>
        `,
        ).join('')}
      </div>
      <div class="cr__group" role="group" aria-label="Framing overlay selector">
        ${CR_GRIDS.map(
          (g) => `
          <button type="button" class="cr__pill" data-cr-grid-btn="${g.id}" aria-pressed="${g.id === 'thirds' ? 'true' : 'false'}">${escapeHtml(g.label)}</button>
        `,
        ).join('')}
      </div>
    </div>

    <div class="cr__viewer" data-cr-viewer>
      ${buildViewfinderSvg(svgId)}
    </div>

    <div class="cr__deck">
      <div class="cr__clapper">
        <div class="cr__clap-svg-wrap">
          ${buildClapperSvg()}
        </div>
        <button type="button" class="cr__snap-btn" data-cr-snap aria-label="Snap production slate to cycle verified TFPS milestones">
          <span>Snap Slate</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div class="cr__readout" aria-live="polite">
        <div class="cr__readout-top">
          <span class="cr__take-tag" data-cr-out="take">TAKE 01</span>
          <span class="cr__take-cat" data-cr-out="category">TEAM</span>
        </div>
        <div class="cr__readout-main">
          <p class="cr__take-stat" data-cr-out="stat">${escapeHtml(CR_TAKES[0].stat)}</p>
          <p class="cr__take-desc" data-cr-out="desc">${escapeHtml(CR_TAKES[0].desc)}</p>
        </div>
        <div class="cr__take-meta">
          <div>
            <span class="cr__meta-k">Scope</span>
            <span class="cr__meta-v" data-cr-out="scope">${escapeHtml(CR_TAKES[0].scope)}</span>
          </div>
          <div>
            <span class="cr__meta-k">Unit</span>
            <span class="cr__meta-v" data-cr-out="unit">${escapeHtml(CR_TAKES[0].unit)}</span>
          </div>
          <div>
            <span class="cr__meta-k">Matte Preset</span>
            <span class="cr__meta-v" data-cr-out="ratio">${escapeHtml(CR_TAKES[0].ratio)}:1</span>
          </div>
        </div>
      </div>
    </div>

    <div class="cr__strip" role="group" aria-label="35mm sprocket film strip — four verified TFPS takes">
      ${buildSprocketRowSvg()}
      <div class="cr__frames">
        ${CR_TAKES.map(
          (t, i) => `
          <button type="button" class="cr__frame${i === 0 ? ' is-active' : ''}" data-cr-frame="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
            <span class="cr__frame-head">
              <span>${t.frameNo} · ${escapeHtml(t.category.toUpperCase())}</span>
              <span class="cr__frame-ratio">${t.ratio}:1</span>
            </span>
            <span class="cr__frame-title">${escapeHtml(t.stat)}</span>
          </button>
        `,
        ).join('')}
      </div>
      ${buildSprocketRowSvg()}
    </div>

    <footer class="cr__foot">
      <span>100+ members · ₹2L+ Gymkhana budget · 4+ shoots · 5,700+ IG (@tfps.iitkgp)</span>
      <span>Move cursor inside gate to drift focus reticle</span>
    </footer>
  `;

  const ratioBtns = root.querySelectorAll('[data-cr-ratio-btn]');
  const gridBtns = root.querySelectorAll('[data-cr-grid-btn]');
  const snapBtn = root.querySelector('[data-cr-snap]');
  const frameBtns = root.querySelectorAll('[data-cr-frame]');
  const viewer = root.querySelector('[data-cr-viewer]');
  const reticle = root.querySelector('[data-cr-reticle]');

  const telemetry = root.querySelector('[data-cr-telemetry]');
  const svgRatio = root.querySelector('[data-cr-svg-ratio]');
  const svgRatioName = root.querySelector('[data-cr-svg-ratio-name]');
  const svgGrid = root.querySelector('[data-cr-svg-grid]');
  const svgTake = root.querySelector('[data-cr-svg-take]');
  const svgStat = root.querySelector('[data-cr-svg-stat]');
  const svgCat = root.querySelector('[data-cr-svg-cat]');
  const groundLabel = root.querySelector('[data-cr-ground-label]');
  const clapTake = root.querySelector('[data-cr-clap-take]');

  const outTake = root.querySelector('[data-cr-out="take"]');
  const outCat = root.querySelector('[data-cr-out="category"]');
  const outStat = root.querySelector('[data-cr-out="stat"]');
  const outDesc = root.querySelector('[data-cr-out="desc"]');
  const outScope = root.querySelector('[data-cr-out="scope"]');
  const outUnit = root.querySelector('[data-cr-out="unit"]');
  const outRatio = root.querySelector('[data-cr-out="ratio"]');

  function updateTelemetry() {
    const r = CR_RATIOS.find((item) => item.id === root.dataset.crRatio) || CR_RATIOS[1];
    const g = CR_GRIDS.find((item) => item.id === root.dataset.crGrid) || CR_GRIDS[0];
    const t = CR_TAKES[takeIndex];
    if (telemetry) {
      telemetry.textContent = `${r.label.toUpperCase()} · ${g.label.toUpperCase()} · ${t.take}`;
    }
    if (svgRatio) svgRatio.textContent = r.short;
    if (svgRatioName) {
      svgRatioName.textContent = r.label.replace(`${r.short} `, '').toUpperCase();
    }
    if (svgGrid) {
      svgGrid.textContent =
        g.id === 'thirds' ? 'THIRDS' : g.id === 'safe' ? 'SAFE + X' : 'CLEAN';
    }
    if (groundLabel) {
      groundLabel.textContent = `TFPS · IIT KHARAGPUR · ${r.short} GATE`;
    }
  }

  function setRatio(ratioId) {
    const r = CR_RATIOS.find((item) => item.id === ratioId) || CR_RATIOS[1];
    root.dataset.crRatio = r.id;
    ratioBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.crRatioBtn === r.id ? 'true' : 'false');
    });
    updateTelemetry();
  }

  function setGrid(gridId) {
    const g = CR_GRIDS.find((item) => item.id === gridId) || CR_GRIDS[0];
    root.dataset.crGrid = g.id;
    gridBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.crGridBtn === g.id ? 'true' : 'false');
    });
    updateTelemetry();
  }

  function triggerSnapPulse() {
    if (prefersReducedMotion()) return;
    if (snapTimer) window.clearTimeout(snapTimer);
    root.classList.remove('is-snapping', 'is-flashing');
    // Reflow once so rapid consecutive clicks cleanly restart the snap
    void root.offsetWidth;
    root.classList.add('is-snapping', 'is-flashing');
    snapTimer = window.setTimeout(() => {
      root.classList.remove('is-snapping', 'is-flashing');
    }, 240);
  }

  function selectTake(idx, syncRatio = true) {
    takeIndex = ((idx % CR_TAKES.length) + CR_TAKES.length) % CR_TAKES.length;
    const t = CR_TAKES[takeIndex];

    if (outTake) outTake.textContent = t.take;
    if (outCat) outCat.textContent = t.category.toUpperCase();
    if (outStat) outStat.textContent = t.stat;
    if (outDesc) outDesc.textContent = t.desc;
    if (outScope) outScope.textContent = t.scope;
    if (outUnit) outUnit.textContent = t.unit;
    if (outRatio) outRatio.textContent = `${t.ratio}:1`;

    if (clapTake) clapTake.textContent = t.take;
    if (svgTake) svgTake.textContent = t.take;
    if (svgStat) svgStat.textContent = t.stat.split(' ')[0];
    if (svgCat) svgCat.textContent = t.category.toUpperCase();

    frameBtns.forEach((btn, i) => {
      const active = i === takeIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (syncRatio) {
      setRatio(t.ratio);
    } else {
      updateTelemetry();
    }
    triggerSnapPulse();
  }

  ratioBtns.forEach((btn) => {
    btn.addEventListener('click', () => setRatio(btn.dataset.crRatioBtn));
  });

  gridBtns.forEach((btn) => {
    btn.addEventListener('click', () => setGrid(btn.dataset.crGridBtn));
  });

  if (snapBtn) {
    snapBtn.addEventListener('click', () => selectTake(takeIndex + 1, true));
  }

  frameBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number.parseInt(btn.dataset.crFrame || '0', 10);
      selectTake(idx, true);
    });
  });

  // Subtle GPU-only focus reticle pointer drift inside the viewfinder
  if (viewer && reticle) {
    viewer.addEventListener('pointermove', (e) => {
      if (prefersReducedMotion()) return;
      const rect = viewer.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const dx = Math.max(-72, Math.min(72, nx * 165));
      const dy = Math.max(-42, Math.min(42, ny * 98));
      reticle.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });

    viewer.addEventListener('pointerleave', () => {
      reticle.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  updateTelemetry();
}

export function initCinemaRigs() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-cinema-rig]').forEach(mountCinemaRig);
}
