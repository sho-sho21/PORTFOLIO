// Bespoke chapter-specific interactive craft labs for Shaurya Thakur's Portfolio v6.
// Exports:
//   - initKilnOpsLabs()      mounts idempotently into every [data-kiln-ops]
//
// Zero external dependencies. GPU-only transforms, opacity, stroke-dashoffset.
// Full WCAG AA contrast and prefers-reduced-motion compliance.
// Grounded strictly in verified facts from src/content/site.js.

let craftSeq = 0;

function uid(prefix) {
  craftSeq += 1;
  return `${prefix}-${craftSeq}`;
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

// ═══════════════════════════════════════════════════════════════
// KILN OPS BLUEPRINT LAB ([data-kiln-ops])
//    Laxmi Eent Udyog, Pilani — Dark Industrial Blueprint Genre
// ═══════════════════════════════════════════════════════════════

const KO_STATIONS = [
  {
    id: 'intake',
    num: '01',
    name: 'Clay Intake',
    sub: 'Raw material',
    detail: 'Raw clay preparation & stock checks feeding the moulding beds.',
    x: 24,
    cx: 96,
    paperFlag: false,
  },
  {
    id: 'moulding',
    num: '02',
    name: 'Moulding Lines',
    sub: '70–80 workers',
    detail: 'Daily shift schedules, task assignments & floor output targets for 70–80 workers.',
    x: 204,
    cx: 276,
    paperFlag: false,
  },
  {
    id: 'drying',
    num: '03',
    name: 'Drying Yard',
    sub: '15,000+ units/day',
    detail: 'Green-brick drying volume staged across daily lines before kiln loading.',
    x: 384,
    cx: 456,
    paperFlag: true,
  },
  {
    id: 'kiln',
    num: '04',
    name: 'Kiln Firing',
    sub: 'Batch quality',
    detail: 'Fired batch count checked against yard intake to catch shrinkage or count gaps.',
    x: 564,
    cx: 636,
    paperFlag: true,
  },
  {
    id: 'dispatch',
    num: '05',
    name: 'Dispatch',
    sub: 'BITS Pilani B2B',
    detail: 'Truck loading & spec verification for BITS Pilani and institutional buyers.',
    x: 744,
    cx: 816,
    paperFlag: false,
  },
];

// Strictly illustrative sample rows — clearly disclosed inside UI.
const KO_SAMPLE_ROWS = [
  {
    date: '12 Jun',
    batch: 'B-14',
    units: '15,200',
    account: 'BITS Pilani',
    spec: 'Passed',
    specTone: 'ok',
    status: 'Dispatched',
    statusTone: 'ok',
    stationId: 'dispatch',
  },
  {
    date: '13 Jun',
    batch: 'B-15',
    units: '15,050',
    account: 'Institutional',
    spec: 'Passed',
    specTone: 'ok',
    status: 'Loading',
    statusTone: 'warn',
    stationId: 'dispatch',
  },
  {
    date: '14 Jun',
    batch: 'B-16',
    units: '15,400',
    account: 'BITS Pilani',
    spec: 'In Kiln',
    specTone: 'fire',
    status: 'Firing',
    statusTone: 'fire',
    stationId: 'kiln',
  },
  {
    date: '15 Jun',
    batch: 'B-17',
    units: '15,100',
    account: 'Local trade',
    spec: 'Checking',
    specTone: 'warn',
    status: 'Drying',
    statusTone: 'warn',
    stationId: 'drying',
  },
];

function renderStationGlyph(id) {
  switch (id) {
    case 'intake':
      // Clay hopper & mound profile
      return `
        <path d="M10 38 L24 20 L38 24 L52 38 Z" fill="none" stroke="#dfc26e" stroke-width="1.3"/>
        <path d="M18 38 L26 28 L34 38" fill="none" stroke="#e26b4a" stroke-width="1"/>
        <line x1="6" y1="38" x2="56" y2="38" stroke="#9ea5a8" stroke-width="1"/>
      `;
    case 'moulding':
      // Parallel brick moulding beds
      return `
        <rect x="8" y="18" width="14" height="7" fill="none" stroke="#e26b4a" stroke-width="1.2"/>
        <rect x="25" y="18" width="14" height="7" fill="none" stroke="#e26b4a" stroke-width="1.2"/>
        <rect x="42" y="18" width="12" height="7" fill="none" stroke="#dfc26e" stroke-width="1.2"/>
        <rect x="8" y="29" width="14" height="7" fill="none" stroke="#dfc26e" stroke-width="1.2"/>
        <rect x="25" y="29" width="14" height="7" fill="none" stroke="#e26b4a" stroke-width="1.2"/>
        <rect x="42" y="29" width="12" height="7" fill="none" stroke="#e26b4a" stroke-width="1.2"/>
      `;
    case 'drying':
      // Stacked drying yard rows
      return `
        <rect x="10" y="28" width="42" height="8" fill="none" stroke="#dfc26e" stroke-width="1.2"/>
        <rect x="14" y="20" width="34" height="8" fill="none" stroke="#e26b4a" stroke-width="1.2"/>
        <line x1="21" y1="28" x2="21" y2="36" stroke="#dfc26e" stroke-width="0.9"/>
        <line x1="31" y1="28" x2="31" y2="36" stroke="#dfc26e" stroke-width="0.9"/>
        <line x1="41" y1="28" x2="41" y2="36" stroke="#dfc26e" stroke-width="0.9"/>
      `;
    case 'kiln':
      // Bull's trench kiln chimney & arch chambers
      return `
        <path d="M10 38 L10 26 Q31 20 52 26 L52 38 Z" fill="none" stroke="#e26b4a" stroke-width="1.3"/>
        <polygon points="27,22 29,8 33,8 35,22" fill="none" stroke="#dfc26e" stroke-width="1.3"/>
        <path d="M18 38 L18 31 A4 4 0 0 1 26 31 L26 38 M36 38 L36 31 A4 4 0 0 1 44 31 L44 38" fill="none" stroke="#e26b4a" stroke-width="1.1"/>
      `;
    case 'dispatch':
    default:
      // Institutional loading truck silhouette
      return `
        <rect x="8" y="20" width="30" height="14" fill="none" stroke="#78e5ad" stroke-width="1.3"/>
        <path d="M38 24 L48 24 L52 30 L52 34 L38 34 Z" fill="none" stroke="#dfc26e" stroke-width="1.2"/>
        <circle cx="17" cy="36" r="3.4" fill="#0e1011" stroke="#ece7dc" stroke-width="1.2"/>
        <circle cx="44" cy="36" r="3.4" fill="#0e1011" stroke="#ece7dc" stroke-width="1.2"/>
      `;
  }
}

function renderTallySvg(groups) {
  let x = 2;
  const parts = [];
  groups.forEach((g) => {
    for (let i = 0; i < 4; i += 1) {
      parts.push(`<line x1="${x + i * 5}" y1="3" x2="${x + i * 5 + (i % 2 ? 0.8 : -0.6)}" y2="19" stroke="#2c3340" stroke-width="1.5" stroke-linecap="round"/>`);
    }
    if (g.crossed) {
      parts.push(`<line x1="${x - 2}" y1="16" x2="${x + 17}" y2="5" stroke="#9e2519" stroke-width="1.4" stroke-linecap="round"/>`);
    }
    x += 27;
  });
  return `<svg class="ko__tally-svg" viewBox="0 0 112 22" aria-hidden="true">${parts.join('')}</svg>`;
}

function buildKilnBlueprintSvg() {
  const stationsSvg = KO_STATIONS.map(
    (st, idx) => `
      <g
        class="ko__station"
        role="button"
        tabindex="0"
        data-ko-station="${st.id}"
        data-active="${idx === 4 ? 'true' : 'false'}"
        aria-label="Station ${st.num}: ${escapeHtml(st.name)} (${escapeHtml(st.sub)})"
      >
        <rect
          class="ko__station-box"
          x="${st.x}"
          y="38"
          width="144"
          height="118"
          rx="4"
          fill="#151a1d"
          stroke="${idx === 4 ? '#dfc26e' : 'rgba(236,231,220,0.24)'}"
          stroke-width="1.3"
        />
        <!-- Corner drafting ticks -->
        <path d="M${st.x} 48 L${st.x} 38 L${st.x + 10} 38 M${st.x + 134} 38 L${st.x + 144} 38 L${st.x + 144} 48" fill="none" stroke="#e26b4a" stroke-width="1.2" opacity="0.7"/>
        <text x="${st.x + 12}" y="58" font-family="monospace" font-size="10.5" font-weight="600" fill="#dfc26e">${st.num}</text>
        <g transform="translate(${st.x + 41}, 54)">${renderStationGlyph(st.id)}</g>
        <text x="${st.cx}" y="118" text-anchor="middle" font-family="sans-serif" font-size="12.5" font-weight="600" fill="#ece7dc">${escapeHtml(st.name)}</text>
        <text x="${st.cx}" y="136" text-anchor="middle" font-family="monospace" font-size="10" fill="#9ea5a8">${escapeHtml(st.sub)}</text>
      </g>
    `
  ).join('');

  return `
    <svg class="ko__svg" viewBox="0 0 920 220" role="group" aria-label="Kiln-to-BITS-Pilani blueprint supply flow with 5 stations">
      <!-- Architectural dimension line above stations -->
      <line x1="24" y1="20" x2="888" y2="20" stroke="rgba(223,194,110,0.34)" stroke-width="1"/>
      <line x1="24" y1="15" x2="24" y2="25" stroke="rgba(223,194,110,0.55)" stroke-width="1"/>
      <line x1="888" y1="15" x2="888" y2="25" stroke="rgba(223,194,110,0.55)" stroke-width="1"/>
      <rect x="318" y="10" width="276" height="19" fill="#0e1011"/>
      <text x="456" y="23" text-anchor="middle" font-family="monospace" font-size="9.8" letter-spacing="1.4" fill="#dfc26e">FLOOR FLOW · 15,000+ UNITS/DAY</text>

      <!-- Baseline dashed rail under stations -->
      <line x1="96" y1="184" x2="816" y2="184" stroke="rgba(236,231,220,0.16)" stroke-width="2"/>

      <!-- PAPER REGISTER MODE: broken amber-red flow + ? discrepancy flags -->
      <g class="ko__flow-broken">
        <line x1="96" y1="184" x2="456" y2="184" stroke="#e26b4a" stroke-width="2.2" stroke-dasharray="6 4"/>
        <!-- Break 1: Drying Yard -> Kiln Firing -->
        <line x1="484" y1="184" x2="520" y2="177" stroke="#ff8570" stroke-width="2.2" stroke-dasharray="4 4"/>
        <line x1="564" y1="191" x2="606" y2="184" stroke="#ff8570" stroke-width="2.2" stroke-dasharray="4 4"/>
        <!-- Break 2: Kiln Firing -> Dispatch -->
        <line x1="664" y1="184" x2="700" y2="191" stroke="#ff8570" stroke-width="2.2" stroke-dasharray="4 4"/>
        <line x1="744" y1="177" x2="786" y2="184" stroke="#ff8570" stroke-width="2.2" stroke-dasharray="4 4"/>

        <text x="546" y="209" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="600" fill="#ff8570">UNRECONCILED</text>
        <text x="726" y="209" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="600" fill="#ff8570">RECON. DELAY</text>
      </g>

      <!-- ? Discrepancy Beacon Flags (Paper mode) -->
      <g class="ko__flag">
        <circle cx="546" cy="184" r="12" fill="#e63926" stroke="#ece7dc" stroke-width="1.5"/>
        <text x="546" y="188.5" text-anchor="middle" font-family="monospace" font-size="13" font-weight="600" fill="#ece7dc">?</text>
      </g>
      <g class="ko__flag">
        <circle cx="726" cy="184" r="12" fill="#e63926" stroke="#ece7dc" stroke-width="1.5"/>
        <text x="726" y="188.5" text-anchor="middle" font-family="monospace" font-size="13" font-weight="600" fill="#ece7dc">?</text>
      </g>

      <!-- EXCEL OPS MODE: locked emerald straight rail + GPU flowing batch diamonds -->
      <path class="ko__flow-solid" pathLength="100" d="M 96 184 L 816 184" fill="none" stroke="#78e5ad" stroke-width="3" stroke-linecap="round"/>
      <g class="ko__tokens" aria-hidden="true">
        <g class="ko__token">
          <rect x="92" y="179" width="9" height="9" fill="#dfc26e" stroke="#0e1011" stroke-width="1" transform="rotate(45 96.5 183.5)"/>
        </g>
        <g class="ko__token ko__token--2">
          <rect x="92" y="179" width="9" height="9" fill="#78e5ad" stroke="#0e1011" stroke-width="1" transform="rotate(45 96.5 183.5)"/>
        </g>
        <g class="ko__token ko__token--3">
          <rect x="92" y="179" width="9" height="9" fill="#e26b4a" stroke="#0e1011" stroke-width="1" transform="rotate(45 96.5 183.5)"/>
        </g>
      </g>

      <!-- Station anchor ticks along rail -->
      ${KO_STATIONS.map(
        (st) => `
          <line x1="${st.cx}" y1="156" x2="${st.cx}" y2="184" stroke="rgba(223,194,110,0.45)" stroke-width="1.2"/>
          <circle cx="${st.cx}" cy="184" r="4" fill="#0e1011" stroke="#dfc26e" stroke-width="1.6"/>
        `
      ).join('')}

      <!-- 5 Industrial Drafting Station Nodes -->
      ${stationsSvg}
    </svg>
  `;
}

function mountKilnOpsLab(root) {
  if (root.dataset.koReady === '1') return;
  root.dataset.koReady = '1';

  const mobileStationsHtml = KO_STATIONS.map(
    (st, idx) => `
      <button
        type="button"
        class="ko__m-station"
        data-ko-mstation="${st.id}"
        data-active="${idx === 4 ? 'true' : 'false'}"
      >
        <span class="ko__m-num">${st.num}</span>
        <span class="ko__m-meta">
          <span class="ko__m-name">${escapeHtml(st.name)}</span>
          <span class="ko__m-sub">${escapeHtml(st.sub)}</span>
        </span>
        <span class="ko__m-badge ${st.paperFlag ? '' : 'ko__m-badge--ok'}" data-ko-mbadge="${st.id}">
          ${st.paperFlag ? '? Gap' : 'Logged'}
        </span>
      </button>
    `
  ).join('');

  const excelRowsHtml = KO_SAMPLE_ROWS.map(
    (row, idx) => `
      <tr
        class="ko__row"
        tabindex="0"
        role="button"
        data-ko-row="${idx}"
        data-station="${row.stationId}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
      >
        <td>${escapeHtml(row.date)}</td>
        <td class="ko__batch-code">${escapeHtml(row.batch)}</td>
        <td class="ko__units">${escapeHtml(row.units)}</td>
        <td>${escapeHtml(row.account)}</td>
        <td><span class="ko__chip ko__chip--${row.specTone}">${escapeHtml(row.spec)}</span></td>
        <td><span class="ko__chip ko__chip--${row.statusTone}">${escapeHtml(row.status)}</span></td>
      </tr>
    `
  ).join('');

  const mobileCardsHtml = KO_SAMPLE_ROWS.map(
    (row, idx) => `
      <button
        type="button"
        class="ko__card-row"
        data-ko-card="${idx}"
        data-station="${row.stationId}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
      >
        <div class="ko__card-top">
          <span class="ko__batch-code">${escapeHtml(row.batch)} · ${escapeHtml(row.date)}</span>
          <span class="ko__chip ko__chip--${row.statusTone}">${escapeHtml(row.status)}</span>
        </div>
        <div class="ko__card-mid">
          <span>${escapeHtml(row.units)} units · ${escapeHtml(row.account)}</span>
          <span class="ko__chip ko__chip--${row.specTone}">${escapeHtml(row.spec)}</span>
        </div>
      </button>
    `
  ).join('');

  root.classList.add('clab', 'ko');
  root.setAttribute('data-mode', 'paper');
  root.innerHTML = `
    <div class="ko__head">
      <div class="ko__brand-block">
        <div class="ko__eyebrow">
          <span class="ko__brick-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span>Laxmi Eent Udyog · Floor Ops Blueprint</span>
        </div>
        <div class="ko__honesty">Illustrative layout · sample rows · real floor scale: 15,000+ units/day · 70–80 workers</div>
      </div>

      <div class="ko__switch" role="group" aria-label="Operations tracking mode">
        <button type="button" class="ko__mode-btn" data-mode-btn="paper" aria-pressed="true">
          <span class="ko__mode-dot" aria-hidden="true"></span>
          <span>Paper Register</span>
        </button>
        <button type="button" class="ko__mode-btn" data-mode-btn="excel" aria-pressed="false">
          <span class="ko__mode-dot" aria-hidden="true"></span>
          <span>Excel Ops</span>
        </button>
      </div>
    </div>

    <div class="ko__flow-card">
      <div class="ko__flow-bar">
        <span class="ko__flow-title">Kiln-to-BITS-Pilani Supply Flow · 5 Stations</span>
        <span class="ko__status-pill" data-ko-status>UNRECONCILED · END-OF-WEEK LAG</span>
      </div>

      <div class="ko__svg-wrap">
        ${buildKilnBlueprintSvg()}
      </div>

      <div class="ko__flow-mobile" aria-label="Vertical kiln floor station flow">
        ${mobileStationsHtml}
      </div>

      <div class="ko__station-readout" aria-live="polite">
        <span data-ko-readout><strong>05 · Dispatch:</strong> Truck loading &amp; spec verification for BITS Pilani and institutional buyers.</span>
        <span data-ko-mode-hint>Toggle to Excel Ops to lock batch reconciliation</span>
      </div>
    </div>

    <div class="ko__panels">
      <!-- PAPER REGISTER VIEW -->
      <div class="ko__panel" data-ko-panel="paper">
        <div class="ko__paper-sheet">
          <div class="ko__paper-head">
            <span class="ko__paper-title">Loose Floor Dispatch Register · June (Sample)</span>
            <span class="ko__stamp">UNRECONCILED</span>
          </div>

          <div class="ko__paper-entries">
            <div class="ko__paper-row">
              <span class="ko__paper-date">12 Jun</span>
              <span><span class="ko__paper-strike">14,600</span> <strong>15,?00</strong></span>
              ${renderTallySvg([{ crossed: true }, { crossed: true }, { crossed: true }, { crossed: false }])}
              <span class="ko__paper-flag">VERIFY SLIP — BITS gate copy missing</span>
            </div>
            <div class="ko__paper-row">
              <span class="ko__paper-date">13 Jun</span>
              <span><span class="ko__paper-strike">15,100</span> <strong>??</strong></span>
              ${renderTallySvg([{ crossed: true }, { crossed: true }, { crossed: false }])}
              <span class="ko__paper-scrawl">“loader count written on back of receipt”</span>
            </div>
            <div class="ko__paper-row">
              <span class="ko__paper-date">14 Jun</span>
              <span>Kiln batch B-16 <strong>pending</strong></span>
              ${renderTallySvg([{ crossed: true }, { crossed: true }, { crossed: true }])}
              <span class="ko__paper-flag">END-OF-WEEK LAG — yard vs firing mismatch</span>
            </div>
          </div>

          <div class="ko__paper-foot">
            <span>Illustrative paper register · delays hidden between kiln floor and loading trucks</span>
            <span>Action: click <strong>Excel Ops</strong> above to digitise</span>
          </div>
        </div>
      </div>

      <!-- EXCEL OPS VIEW -->
      <div class="ko__panel" data-ko-panel="excel" hidden>
        <div class="ko__excel-wrap">
          <div class="ko__excel-head">
            <span class="ko__excel-title">Structured Batch-Tracking Sheet · Sample Rows</span>
            <span class="ko__excel-hint">Click any row to highlight its floor station</span>
          </div>

          <div class="ko__table-wrap">
            <table class="ko__table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Batch</th>
                  <th scope="col">Units</th>
                  <th scope="col">Account</th>
                  <th scope="col">Spec Check</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                ${excelRowsHtml}
              </tbody>
            </table>
          </div>

          <div class="ko__cards-mobile">
            ${mobileCardsHtml}
          </div>
        </div>
      </div>
    </div>

    <div class="ko__facts" aria-label="Before and after operational changes">
      <div class="ko__fact">
        <span class="ko__fact-k">Workflow</span>
        <span class="ko__fact-v">Paper registers <span class="ko__fact-arrow">→</span> <strong>Structured Excel sheets</strong></span>
      </div>
      <div class="ko__fact">
        <span class="ko__fact-k">Reconciliation</span>
        <span class="ko__fact-v">Slow manual cross-checks <span class="ko__fact-arrow">→</span> <strong>Faster, auditable tracking</strong></span>
      </div>
      <div class="ko__fact">
        <span class="ko__fact-k">SOP Discipline</span>
        <span class="ko__fact-v">Ad-hoc floor fixes <span class="ko__fact-arrow">→</span> <strong>Corrective SOPs with management</strong></span>
      </div>
    </div>
  `;

  const modeBtns = Array.from(root.querySelectorAll('[data-mode-btn]'));
  const paperPanel = root.querySelector('[data-ko-panel="paper"]');
  const excelPanel = root.querySelector('[data-ko-panel="excel"]');
  const statusPill = root.querySelector('[data-ko-status]');
  const readoutEl = root.querySelector('[data-ko-readout]');
  const modeHintEl = root.querySelector('[data-ko-mode-hint]');
  const svgStations = Array.from(root.querySelectorAll('[data-ko-station]'));
  const mobileStations = Array.from(root.querySelectorAll('[data-ko-mstation]'));
  const desktopRows = Array.from(root.querySelectorAll('[data-ko-row]'));
  const mobileCards = Array.from(root.querySelectorAll('[data-ko-card]'));

  function highlightStation(stationId, batchNote = '') {
    const station = KO_STATIONS.find((s) => s.id === stationId) || KO_STATIONS[4];
    svgStations.forEach((node) => {
      node.setAttribute('data-active', node.dataset.koStation === station.id ? 'true' : 'false');
    });
    mobileStations.forEach((node) => {
      node.setAttribute('data-active', node.dataset.koMstation === station.id ? 'true' : 'false');
    });
    if (readoutEl) {
      readoutEl.innerHTML = batchNote
        ? `<strong>${escapeHtml(station.num)} · ${escapeHtml(station.name)}</strong> (${escapeHtml(batchNote)}): ${escapeHtml(station.detail)}`
        : `<strong>${escapeHtml(station.num)} · ${escapeHtml(station.name)}:</strong> ${escapeHtml(station.detail)}`;
    }
  }

  function selectRow(idx) {
    const row = KO_SAMPLE_ROWS[idx];
    if (!row) return;
    desktopRows.forEach((tr, i) => {
      tr.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    mobileCards.forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });
    highlightStation(row.stationId, `${row.batch} · ${row.units} units`);
  }

  function setMode(mode) {
    const isExcel = mode === 'excel';
    root.setAttribute('data-mode', mode);
    modeBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.modeBtn === mode ? 'true' : 'false');
    });

    if (paperPanel) paperPanel.hidden = isExcel;
    if (excelPanel) excelPanel.hidden = !isExcel;

    if (statusPill) {
      statusPill.textContent = isExcel
        ? 'RECONCILED · AUDITABLE DAILY LOG'
        : 'UNRECONCILED · END-OF-WEEK LAG';
    }
    if (modeHintEl) {
      modeHintEl.textContent = isExcel
        ? 'Live illustrative flow · click batch rows below'
        : 'Toggle to Excel Ops to lock batch reconciliation';
    }

    mobileStations.forEach((btn) => {
      const badge = btn.querySelector('[data-ko-mbadge]');
      if (!badge) return;
      const st = KO_STATIONS.find((s) => s.id === btn.dataset.koMstation);
      if (isExcel) {
        badge.textContent = 'Synced';
        badge.classList.add('ko__m-badge--ok');
      } else if (st && st.paperFlag) {
        badge.textContent = '? Gap';
        badge.classList.remove('ko__m-badge--ok');
      } else {
        badge.textContent = 'Logged';
        badge.classList.add('ko__m-badge--ok');
      }
    });

    if (isExcel) {
      selectRow(0);
    } else {
      highlightStation('kiln', 'lag flagged');
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.modeBtn));
  });

  svgStations.forEach((node) => {
    const activate = () => highlightStation(node.dataset.koStation);
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  mobileStations.forEach((btn) => {
    btn.addEventListener('click', () => highlightStation(btn.dataset.koMstation));
  });

  desktopRows.forEach((tr, idx) => {
    tr.addEventListener('click', () => selectRow(idx));
    tr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRow(idx);
      }
    });
  });

  mobileCards.forEach((card, idx) => {
    card.addEventListener('click', () => selectRow(idx));
  });

  // Start on Paper Register so toggling to Excel Ops delivers the dramatic transformation
  setMode('paper');
}

export function initKilnOpsLabs() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-kiln-ops]').forEach(mountKilnOpsLab);
}
