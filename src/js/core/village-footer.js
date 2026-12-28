// Ecosystem Village Footer — Pure layered inline SVG + minimal semantic HTML/JS.
// Zero WebGL, zero raster images, zero blur filters, zero expensive per-frame JS loops.
// Plain ESM (no Vite-only APIs) so both Node build scripts and the browser can import it.

const DEFAULT_BASE = '/PORTFOLIO/';
const GITHUB_URL = 'https://github.com/sho-sho21';

const LANDMARK_META = {
  'shosho-asu': {
    shortLabel: 'Asoterik HQ',
    accent: '#f25aa8',
    accentAlt: '#d6fffd',
    badgeX: 720,
    badgeY: 298,
    badgeW: 110,
    ring: { cx: 720, cy: 278, rx: 56, ry: 15 },
    hit: { x: 668, y: 126, w: 104, h: 178 },
  },
  'rbp-megoforex': {
    shortLabel: 'Exchange',
    accent: '#4f8ee8',
    accentAlt: '#c48a2c',
    badgeX: 508,
    badgeY: 317,
    badgeW: 88,
    ring: { cx: 508, cy: 296, rx: 62, ry: 15 },
    hit: { x: 450, y: 192, w: 116, h: 132 },
  },
  'amarys-hygge': {
    shortLabel: 'Alpine Lodge',
    accent: '#d86f48',
    accentAlt: '#f3c46b',
    badgeX: 158,
    badgeY: 348,
    badgeW: 114,
    ring: { cx: 158, cy: 326, rx: 58, ry: 15 },
    hit: { x: 102, y: 226, w: 112, h: 128 },
  },
  'laxmi-eent': {
    shortLabel: 'Brick Kiln',
    accent: '#e0643d',
    accentAlt: '#f59a3b',
    badgeX: 974,
    badgeY: 334,
    badgeW: 88,
    ring: { cx: 974, cy: 312, rx: 68, ry: 16 },
    hit: { x: 906, y: 172, w: 138, h: 168 },
  },
  'toto-infotainment': {
    shortLabel: 'Library',
    accent: '#4d91cc',
    accentAlt: '#dfb85c',
    badgeX: 344,
    badgeY: 398,
    badgeW: 76,
    ring: { cx: 344, cy: 376, rx: 62, ry: 15 },
    hit: { x: 278, y: 262, w: 132, h: 142 },
  },
  tfps: {
    shortLabel: 'Cinema Hall',
    accent: '#e8b85a',
    accentAlt: '#c94545',
    badgeX: 1234,
    badgeY: 371,
    badgeW: 108,
    ring: { cx: 1234, cy: 348, rx: 66, ry: 16 },
    hit: { x: 1176, y: 232, w: 124, h: 146 },
  },
};

const LANDMARK_ORDER = [
  'amarys-hygge',
  'toto-infotainment',
  'rbp-megoforex',
  'shosho-asu',
  'laxmi-eent',
  'tfps',
];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const normBase = (b = DEFAULT_BASE) => {
  const s = String(b || DEFAULT_BASE);
  return s.endsWith('/') ? s : `${s}/`;
};

const isSafeHref = (url) => /^(?:\/(?!\/)|\.\/|\.\.\/|#|https?:\/\/|mailto:|tel:)/i.test(String(url || '').trim());

const arrowIcon = (kind = 'ne') => {
  if (kind === 'up') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true" focusable="false"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  }
  if (kind === 'copy') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" aria-hidden="true" focusable="false"><rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8"/></svg>';
};

/* ── Environment builders (clean geometric primitives) ─────────── */
function pineTree(x, y, s = 1, tint = 0) {
  const dark = tint === 1 ? '#172721' : '#1b2e26';
  const lit = tint === 1 ? '#294537' : '#315140';
  const trunk = '#3b2b22';
  const h1 = Math.round(16 * s);
  const w1 = Math.round(9 * s);
  const h2 = Math.round(13 * s);
  const w2 = Math.round(6.5 * s);
  const ty = Math.round(y - 10 * s);
  return `<g>
    <rect x="${(x - 1.3 * s).toFixed(1)}" y="${(y - 5 * s).toFixed(1)}" width="${(2.6 * s).toFixed(1)}" height="${(6.5 * s).toFixed(1)}" fill="${trunk}"/>
    <polygon points="${x},${y - 4 * s - h1} ${x - w1},${y - 4 * s} ${x + w1},${y - 4 * s}" fill="${dark}"/>
    <polygon points="${x},${ty - h2} ${x - w2},${ty + 2 * s} ${x + w2},${ty + 2 * s}" fill="${lit}"/>
  </g>`;
}

function streetLamp(x, y) {
  return `<g>
    <circle cx="${x}" cy="${y - 17}" r="15" fill="url(#vf-lamp-glow)"/>
    <rect x="${x - 0.9}" y="${y - 16}" width="1.8" height="16.5" fill="#1e2536"/>
    <path d="M${x - 3} ${y - 15} L${x + 3} ${y - 15} L${x + 1.8} ${y - 18.5} L${x - 1.8} ${y - 18.5} Z" fill="#2c364c"/>
    <circle cx="${x}" cy="${y - 15.5}" r="2.1" fill="#ffe5a3"/>
  </g>`;
}

function landmarkBadge(project, meta) {
  const { badgeX, badgeY, badgeW } = meta;
  const x0 = badgeX - badgeW / 2;
  return `<g class="vf-landmark__badge" transform="translate(0,0)">
    <g class="vf-landmark__badge-text">
      <rect class="vf-landmark__badge-bg" x="${x0.toFixed(1)}" y="${badgeY - 10}" width="${badgeW}" height="20" rx="10"/>
      <circle cx="${(x0 + 10).toFixed(1)}" cy="${badgeY}" r="3" fill="${meta.accent}"/>
      <text class="vf-landmark__badge-num" x="${(x0 + 17).toFixed(1)}" y="${badgeY + 3.2}">${esc(project.no)}</text>
      <text class="vf-landmark__badge-name" x="${(x0 + 33).toFixed(1)}" y="${badgeY + 3.4}">${esc(meta.shortLabel)}</text>
    </g>
    <circle class="vf-landmark__badge-pin" cx="${badgeX}" cy="${badgeY - 8}" r="4.5" fill="${meta.accent}" stroke="#101626" stroke-width="1.5"/>
  </g>`;
}

/* ── 6 Distinct Miniature Architectural Landmarks ─────────────── */
function drawAsoterikTower() {
  // Center (720, 278) — Observatory spire with frozen-cyan #D6FFFD band & hot-rose #F25AA8 beacon
  return `<g class="vf-landmark__body">
    <ellipse cx="720" cy="279" rx="50" ry="12.5" fill="#293634"/>
    <ellipse cx="720" cy="277" rx="44" ry="10" fill="#3a4c49"/>
    <path d="M686 276 L720 286 L754 276 L754 268 L720 278 L686 268 Z" fill="#1b2423"/>
    <!-- Left & right low glass wings -->
    <polygon points="688,269 704,264 704,244 688,249" fill="#222d2a"/>
    <polygon points="736,264 752,269 752,249 736,244" fill="#17201e"/>
    <rect x="692" y="252" width="8" height="4" fill="#d6fffd" fill-opacity="0.7"/>
    <rect x="740" y="252" width="8" height="4" fill="#f25aa8" fill-opacity="0.65"/>
    <!-- Main olive-glass tower shaft -->
    <polygon points="700,272 720,278 720,192 700,197" fill="#23302c"/>
    <polygon points="720,278 740,272 740,197 720,192" fill="#182220"/>
    <!-- Frozen-cyan luminous observation band -->
    <polygon points="696,204 720,210 720,198 696,193" fill="#d6fffd"/>
    <polygon points="720,210 744,204 744,193 720,198" fill="#a6f0ee"/>
    <!-- Warm studio windows & glass mullions -->
    <rect x="705" y="218" width="4.5" height="9" rx="0.8" fill="#f6cf7f"/>
    <rect x="712" y="219" width="4.5" height="9" rx="0.8" fill="#d6fffd" fill-opacity="0.85"/>
    <rect x="723.5" y="219" width="4.5" height="9" rx="0.8" fill="#d6fffd" fill-opacity="0.6"/>
    <rect x="730.5" y="218" width="4.5" height="9" rx="0.8" fill="#f6cf7f" fill-opacity="0.78"/>
    <rect x="705" y="234" width="4.5" height="10" rx="0.8" fill="#f6cf7f" fill-opacity="0.72"/>
    <rect x="712" y="235" width="4.5" height="10" rx="0.8" fill="#f6cf7f"/>
    <rect x="723.5" y="235" width="4.5" height="10" rx="0.8" fill="#f6cf7f" fill-opacity="0.55"/>
    <rect x="730.5" y="234" width="4.5" height="10" rx="0.8" fill="#d6fffd" fill-opacity="0.65"/>
    <!-- Illuminated front portal -->
    <path d="M715 276 L715 260 A5 5 0 0 1 725 260 L725 276 Z" fill="#d6fffd" fill-opacity="0.88"/>
    <!-- Upper observatory neck + hot-rose beacon dome -->
    <rect x="704" y="182" width="32" height="12" rx="2" fill="#2d3b37"/>
    <path d="M703 183 A17 16 0 0 1 737 183 Z" fill="#f25aa8"/>
    <path d="M720 167 A17 16 0 0 1 737 183 L720 183 Z" fill="#c93f88"/>
    <!-- Soft beacon aura (compositor-only pulse, zero blur filter) -->
    <!-- Placed in ambient layer outside <a> so landmark bbox stays rock-solid -->
    <!-- Spire mast & 6-petal vane -->
    <line x1="720" y1="167" x2="720" y2="128" stroke="#e8e2d4" stroke-width="2"/>
    <g fill="#d6fffd" transform="translate(720,144)">
      <ellipse cx="0" cy="-7" rx="2.2" ry="5"/>
      <ellipse cx="0" cy="7" rx="2.2" ry="5"/>
      <ellipse cx="6.1" cy="-3.5" rx="2.2" ry="5" transform="rotate(60 6.1 -3.5)"/>
      <ellipse cx="-6.1" cy="-3.5" rx="2.2" ry="5" transform="rotate(-60 -6.1 -3.5)"/>
      <ellipse cx="6.1" cy="3.5" rx="2.2" ry="5" transform="rotate(120 6.1 3.5)"/>
      <ellipse cx="-6.1" cy="3.5" rx="2.2" ry="5" transform="rotate(-120 -6.1 3.5)"/>
      <circle cx="0" cy="0" r="2.8" fill="#f25aa8"/>
    </g>
    <circle cx="720" cy="127" r="3" fill="#f25aa8"/>
  </g>`;
}

function drawExchangeHouse() {
  // Center (508, 296) — Namekart x RBP Finivis cobalt-roofed #1D4B8F neoclassical ledger hall
  return `<g class="vf-landmark__body">
    <ellipse cx="508" cy="297" rx="58" ry="12.5" fill="#2c3a32"/>
    <rect x="458" y="287" width="100" height="9" rx="1.5" fill="#b4aa97"/>
    <rect x="454" y="292" width="108" height="4" rx="1" fill="#8b8272"/>
    <!-- Cream neoclassical main hall & shaded wing -->
    <rect x="462" y="246" width="66" height="42" fill="#e8dfc8"/>
    <rect x="528" y="246" width="28" height="42" fill="#c9bca0"/>
    <!-- Cobalt mansard roof -->
    <polygon points="456,248 470,224 522,224 532,248" fill="#1d4b8f"/>
    <polygon points="522,224 532,248 560,248 548,224" fill="#15376b"/>
    <rect x="468" y="222" width="80" height="3.5" fill="#c48a2c"/>
    <!-- Classical triangular pediment -->
    <polygon points="462,248 495,230 528,248" fill="#f1e9d6"/>
    <polygon points="471,246 495,234 519,246" fill="#1d4b8f"/>
    <circle cx="495" cy="242" r="2.6" fill="#c48a2c"/>
    <!-- 4 cream colonnade pillars + warm amber ledger windows -->
    <rect x="467" y="252" width="52" height="33" fill="#2c3442"/>
    <rect x="470" y="255" width="9" height="12" rx="1" fill="#f6c96c"/>
    <rect x="484" y="255" width="9" height="12" rx="1" fill="#f6c96c" fill-opacity="0.88"/>
    <rect x="498" y="255" width="9" height="12" rx="1" fill="#f6c96c"/>
    <rect x="512" y="255" width="5" height="12" rx="1" fill="#f6c96c" fill-opacity="0.72"/>
    <rect x="486" y="272" width="14" height="15" rx="1" fill="#f5b952"/>
    <g fill="#f2ead6">
      <rect x="464" y="248" width="5" height="39"/>
      <rect x="479" y="248" width="5" height="39"/>
      <rect x="502" y="248" width="5" height="39"/>
      <rect x="520" y="248" width="5" height="39"/>
    </g>
    <!-- Side wing windows -->
    <rect x="534" y="256" width="6.5" height="11" rx="0.8" fill="#f6c96c" fill-opacity="0.78"/>
    <rect x="544" y="256" width="6.5" height="11" rx="0.8" fill="#f6c96c" fill-opacity="0.58"/>
    <rect x="534" y="272" width="6.5" height="11" rx="0.8" fill="#f6c96c" fill-opacity="0.68"/>
    <!-- Ochre cupola #C48A2C + signal mast/dish -->
    <rect x="485" y="210" width="20" height="13" fill="#e8dfc8"/>
    <rect x="490" y="214" width="4" height="7" fill="#f6c96c"/>
    <rect x="496" y="214" width="4" height="7" fill="#f6c96c" fill-opacity="0.8"/>
    <path d="M483 211 A12 11 0 0 1 507 211 Z" fill="#c48a2c"/>
    <line x1="495" y1="200" x2="495" y2="192" stroke="#f0d18d" stroke-width="1.6"/>
    <!-- Signal dish on eastern roof ridge -->
    <line x1="540" y1="222" x2="540" y2="207" stroke="#d8d2c5" stroke-width="1.5"/>
    <path d="M535 204 Q544 202 548 212" fill="none" stroke="#e8dfc8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="545" cy="204" r="1.8" fill="#d6fffd"/>
  </g>`;
}

function drawAlpineLodge() {
  // Center (158, 326) — Amarys & Hygge cedar chalet with pitched terracotta #C45D3A roof
  return `<g class="vf-landmark__body">
    <ellipse cx="158" cy="327" rx="54" ry="12" fill="#213128"/>
    <!-- Stone foundation terrace -->
    <polygon points="116,326 168,332 204,321 204,312 168,322 116,317" fill="#77746c"/>
    <!-- Warm cedar chalet body -->
    <polygon points="120,318 168,323 168,274 120,271" fill="#8b5a3c"/>
    <polygon points="168,323 200,314 200,270 168,274" fill="#5e3b28"/>
    <!-- Timber gable wall -->
    <polygon points="120,272 145,244 168,275" fill="#9c6745"/>
    <!-- Stone chimney -->
    <rect x="176" y="229" width="10" height="24" fill="#7a7169"/>
    <rect x="174" y="227" width="14" height="4" rx="1" fill="#9c948b"/>
    <!-- Steep pitched terracotta-red roof #C45D3A -->
    <polygon points="110,276 146,238 176,277 166,279 145,249 119,278" fill="#c45d3a"/>
    <polygon points="146,238 190,235 210,270 175,276" fill="#c45d3a"/>
    <polygon points="146,238 190,235 210,270 175,276" fill="#181214" fill-opacity="0.22"/>
    <line x1="146" y1="238" x2="190" y2="235" stroke="#e48763" stroke-width="2.2"/>
    <!-- Cozy glowing amber balcony windows & railing -->
    <rect x="132" y="264" width="22" height="14" rx="1" fill="#f7c562"/>
    <line x1="143" y1="264" x2="143" y2="278" stroke="#613e2a" stroke-width="1.5"/>
    <rect x="126" y="278" width="34" height="7" fill="none" stroke="#4f3121" stroke-width="1.6"/>
    <line x1="133" y1="278" x2="133" y2="285" stroke="#4f3121" stroke-width="1.2"/>
    <line x1="143" y1="278" x2="143" y2="285" stroke="#4f3121" stroke-width="1.2"/>
    <line x1="153" y1="278" x2="153" y2="285" stroke="#4f3121" stroke-width="1.2"/>
    <!-- Ground floor hearth door + warm windows -->
    <rect x="128" y="294" width="11" height="11" rx="1" fill="#f7c562" fill-opacity="0.9"/>
    <path d="M145 319 L145 299 A6 6 0 0 1 157 299 L157 320 Z" fill="#f5b349"/>
    <rect x="176" y="286" width="8.5" height="9.5" rx="1" fill="#f7c562" fill-opacity="0.72"/>
    <rect x="188" y="284" width="7.5" height="9" rx="1" fill="#f7c562" fill-opacity="0.54"/>
    <!-- Garden stone lantern -->
    <circle cx="111" cy="312" r="10" fill="url(#vf-lamp-glow)"/>
    <rect x="109" y="315" width="4" height="9" fill="#8b877d"/>
    <rect x="108" y="310" width="6" height="5" fill="#ffe3a0"/>
    <polygon points="105,311 111,305 117,311" fill="#68665f"/>
  </g>`;
}

function drawBrickKiln() {
  // Center (974, 312) — Laxmi Eent Udyog tapered terracotta chimney #C84D28, kiln shed & brick pallets
  return `<g class="vf-landmark__body">
    <ellipse cx="974" cy="314" rx="64" ry="13.5" fill="#4e3528"/>
    <ellipse cx="974" cy="312" rx="56" ry="10.5" fill="#694635"/>
    <!-- Iconic tall tapered terracotta chimney #C84D28 -->
    <polygon points="935,296 942,175 954,175 961,296" fill="#c84d28"/>
    <polygon points="948,175 954,175 961,296 948,296" fill="#9a371b"/>
    <rect x="940" y="172" width="16" height="5" rx="1" fill="#7d2b15"/>
    <line x1="940.5" y1="196" x2="955.5" y2="196" stroke="#e8c3a5" stroke-width="1.6"/>
    <line x1="939" y1="226" x2="957" y2="226" stroke="#5e2415" stroke-width="1.6"/>
    <line x1="937.5" y1="258" x2="958.5" y2="258" stroke="#e8c3a5" stroke-width="1.4"/>
    <!-- Arched brick firing kiln shed -->
    <polygon points="914,310 914,274 962,262 1004,276 1004,312" fill="#9e4b30"/>
    <polygon points="962,262 1004,276 1004,312 962,312" fill="#733522"/>
    <polygon points="910,276 962,258 1008,277 1004,282 962,266 914,282" fill="#5e2d1e"/>
    <!-- Glowing arched kiln fire mouth (solid layered amber, zero blur) -->
    <path d="M926 310 L926 290 A13 13 0 0 1 952 290 L952 310 Z" fill="#3a1911"/>
    <path d="M930 310 L930 293 A9 9 0 0 1 948 293 L948 310 Z" fill="#d96728"/>
    <path d="M934 310 L934 297 A5 5 0 0 1 944 297 L944 310 Z" fill="#ffcf6b"/>
    <!-- Secondary firing vent -->
    <path d="M972 311 L972 296 A6 6 0 0 1 984 296 L984 311 Z" fill="#3a1911"/>
    <rect x="975" y="297" width="6" height="14" fill="#f59a3b" fill-opacity="0.72"/>
    <!-- Tiny stacked red brick pallets in yard -->
    <g>
      <rect x="1008" y="302" width="18" height="9" fill="#c95738"/>
      <rect x="1008" y="294" width="15" height="8" fill="#df6a45"/>
      <rect x="1026" y="305" width="14" height="7" fill="#a64227"/>
      <rect x="1010" y="298" width="12" height="1" fill="#7d2b15"/>
      <rect x="1010" y="306" width="14" height="1" fill="#7d2b15"/>
    </g>
  </g>`;
}

function drawArchiveLibrary() {
  // Center (344, 376) — Toto Infotainment Prussian blue #1D4F7A domed pavilion, ivory #F3ECDD colonnade, brass #DFB85C finial
  return `<g class="vf-landmark__body">
    <ellipse cx="344" cy="377" rx="58" ry="13" fill="#21312a"/>
    <rect x="294" y="366" width="100" height="10" rx="1.5" fill="#c8bfaa"/>
    <rect x="290" y="372" width="108" height="4" rx="1" fill="#9a9280"/>
    <!-- Warm ivory colonnade body #F3ECDD -->
    <rect x="300" y="330" width="68" height="37" fill="#f3ecdd"/>
    <rect x="368" y="330" width="22" height="37" fill="#d4cbb8"/>
    <rect x="296" y="326" width="98" height="5" rx="1" fill="#dfd5be"/>
    <!-- Reading pavilion glowing arched windows -->
    <path d="M308 362 L308 345 A5.5 5.5 0 0 1 319 345 L319 362 Z" fill="#f6c96c"/>
    <path d="M327 362 L327 343 A6.5 6.5 0 0 1 340 343 L340 362 Z" fill="#f5b84b"/>
    <path d="M348 362 L348 345 A5.5 5.5 0 0 1 359 345 L359 362 Z" fill="#f6c96c" fill-opacity="0.88"/>
    <rect x="374" y="340" width="9" height="14" rx="4" fill="#f6c96c" fill-opacity="0.68"/>
    <!-- Ivory portico columns -->
    <g fill="#faf5e9">
      <rect x="302" y="331" width="4" height="36"/>
      <rect x="321" y="331" width="4" height="36"/>
      <rect x="342" y="331" width="4" height="36"/>
      <rect x="361" y="331" width="4" height="36"/>
    </g>
    <!-- Drum base & Prussian cyanotype blue ribbed dome #1D4F7A -->
    <rect x="314" y="314" width="60" height="13" fill="#e8e0ce"/>
    <rect x="312" y="312" width="64" height="3" fill="#dfb85c"/>
    <path d="M312 313 A32 30 0 0 1 376 313 Z" fill="#1d4f7a"/>
    <path d="M344 283 A32 30 0 0 1 376 313 L344 313 Z" fill="#143959"/>
    <!-- Subtle cyanotype dome ribs -->
    <path d="M344 283 Q328 296 326 313" fill="none" stroke="#3e7eb3" stroke-width="1.3"/>
    <path d="M344 283 L344 313" fill="none" stroke="#5393c7" stroke-width="1.2"/>
    <path d="M344 283 Q360 296 362 313" fill="none" stroke="#285f8f" stroke-width="1.1"/>
    <!-- Gleaming brass finial #DFB85C -->
    <circle cx="344" cy="281" r="3.6" fill="#dfb85c"/>
    <line x1="344" y1="278" x2="344" y2="266" stroke="#dfb85c" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="344" cy="265" r="2.2" fill="#ffe296"/>
    <!-- Miniature open-book stone plaque by steps -->
    <rect x="281" y="362" width="8" height="10" rx="1" fill="#d8d0bc"/>
    <path d="M282 365 L285 366 L288 365" fill="none" stroke="#1d4f7a" stroke-width="1.3"/>
  </g>`;
}

function drawScreeningHall() {
  // Center (1234, 348) — TFPS IIT Kharagpur crimson #9E2E2E & gold #E8B85A curved-marquee cinema pavilion + reel tower
  return `<g class="vf-landmark__body">
    <ellipse cx="1234" cy="350" rx="62" ry="13.5" fill="#232c29"/>
    <rect x="1182" y="340" width="104" height="9" rx="1.5" fill="#463735"/>
    <!-- Soft angled golden projection beam cone (translucent flat polygon, zero blur) -->
    <polygon points="1202,272 1126,336 1170,342 1205,277" fill="url(#vf-proj-beam)"/>
    <!-- Reel tower rising on left corner -->
    <rect x="1186" y="252" width="28" height="90" fill="#7c2323"/>
    <rect x="1184" y="248" width="32" height="5" fill="#e8b85a"/>
    <!-- Twin film-reel circular emblems on reel tower -->
    <circle cx="1194" cy="240" r="8" fill="#1e222e" stroke="#e8b85a" stroke-width="2"/>
    <circle cx="1208" cy="242" r="6" fill="#1e222e" stroke="#e8b85a" stroke-width="1.8"/>
    <circle cx="1194" cy="240" r="2.2" fill="#e8b85a"/>
    <!-- Angled golden projection window slit -->
    <rect x="1192" y="269" width="12" height="5" rx="1" fill="#ffe28e"/>
    <!-- Main crimson screening hall #9E2E2E -->
    <rect x="1212" y="284" width="60" height="57" fill="#9e2e2e"/>
    <rect x="1272" y="284" width="14" height="57" fill="#6f1f1f"/>
    <rect x="1210" y="279" width="78" height="6" rx="1" fill="#e8b85a"/>
    <!-- Curved gold marquee canopy #E8B85A -->
    <path d="M1208 312 Q1242 296 1278 312 L1278 320 Q1242 305 1208 320 Z" fill="#e8b85a"/>
    <path d="M1210 315 Q1242 302 1276 315" fill="none" stroke="#9e2e2e" stroke-width="1.5"/>
    <!-- Marquee bulbs -->
    <circle cx="1218" cy="316" r="1.7" fill="#fff2be"/>
    <circle cx="1230" cy="312" r="1.7" fill="#fff2be"/>
    <circle cx="1243" cy="310" r="1.7" fill="#fff2be"/>
    <circle cx="1256" cy="312" r="1.7" fill="#fff2be"/>
    <circle cx="1268" cy="316" r="1.7" fill="#fff2be"/>
    <!-- Warm amber cinema lobby doors -->
    <rect x="1222" y="320" width="14" height="21" rx="1" fill="#f7c768"/>
    <rect x="1242" y="320" width="14" height="21" rx="1" fill="#f7c768" fill-opacity="0.86"/>
    <!-- Upper screening hall vents / art-deco pilasters -->
    <rect x="1226" y="291" width="5" height="10" rx="0.8" fill="#6f1f1f"/>
    <rect x="1238" y="291" width="5" height="10" rx="0.8" fill="#6f1f1f"/>
    <rect x="1250" y="291" width="5" height="10" rx="0.8" fill="#6f1f1f"/>
    <rect x="1262" y="291" width="5" height="10" rx="0.8" fill="#6f1f1f"/>
    <!-- Miniature poster board easel flanking entrance -->
    <rect x="1282" y="326" width="12" height="16" rx="1" fill="#2c2426" stroke="#e8b85a" stroke-width="1.2"/>
    <rect x="1284" y="328" width="8" height="10" fill="#f2b866"/>
  </g>`;
}

const LANDMARK_DRAWERS = {
  'shosho-asu': drawAsoterikTower,
  'rbp-megoforex': drawExchangeHouse,
  'amarys-hygge': drawAlpineLodge,
  'laxmi-eent': drawBrickKiln,
  'toto-infotainment': drawArchiveLibrary,
  tfps: drawScreeningHall,
};

function orderProjects(projects = []) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const ordered = LANDMARK_ORDER.map((id) => byId.get(id)).filter(Boolean);
  for (const p of projects) {
    if (!ordered.includes(p) && LANDMARK_DRAWERS[p.id]) ordered.push(p);
  }
  return ordered;
}

/* ── Main SVG Scene ───────────────────────────────────────────── */
function buildVillageSvg(ordered, base) {
  const stars = [
    [52, 26, 1.0, 0.55], [118, 54, 1.2, 0.7], [194, 22, 0.9, 0.5], [272, 46, 1.3, 0.72],
    [356, 20, 0.9, 0.45], [430, 62, 1.1, 0.6], [516, 28, 1.4, 0.8], [588, 58, 0.9, 0.48],
    [654, 24, 1.2, 0.72], [748, 34, 1.0, 0.62], [824, 18, 1.3, 0.78], [892, 52, 1.0, 0.55],
    [958, 28, 1.4, 0.82], [1036, 46, 1.0, 0.62], [1096, 22, 1.1, 0.65], [1238, 30, 1.3, 0.78],
    [1318, 52, 1.0, 0.58], [1392, 26, 1.2, 0.7], [1416, 78, 0.9, 0.45], [76, 94, 0.9, 0.38],
    [474, 98, 0.85, 0.36], [696, 78, 1.1, 0.52], [924, 88, 0.9, 0.4], [1072, 92, 0.95, 0.42],
  ]
    .map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f7f1e1" fill-opacity="${o}"/>`)
    .join('');

  const pines = [
    // Western Manali cedar grove framing Amarys & Hygge
    [18, 344, 1.45, 1], [48, 326, 1.55, 0], [74, 336, 1.2, 1], [94, 314, 1.38, 0],
    [222, 316, 1.3, 1], [244, 308, 1.48, 0], [270, 324, 1.05, 1], [34, 360, 1.35, 1],
    // Behind Toto & Namekart ridge
    [282, 376, 1.05, 0], [414, 304, 1.28, 1], [438, 294, 1.15, 0], [586, 292, 1.26, 1],
    [612, 286, 1.06, 0], [566, 366, 0.92, 1],
    // Valley saddle flanking Asoterik HQ
    [648, 272, 1.12, 1], [796, 272, 1.16, 0], [824, 284, 1.3, 1], [856, 294, 1.08, 0],
    // Behind Laxmi kiln yard & bridge east bank
    [884, 306, 1.22, 1], [742, 364, 0.9, 1], [1056, 310, 1.2, 0], [1082, 318, 1.38, 1],
    [1112, 314, 1.08, 0],
    // Eastern knoll framing TFPS Screening Hall
    [1144, 342, 1.22, 1], [1316, 344, 1.42, 0], [1346, 354, 1.24, 1], [1376, 340, 1.5, 0],
    [1408, 358, 1.55, 1], [1432, 372, 1.35, 0],
  ]
    .map(([x, y, s, t]) => pineTree(x, y, s, t))
    .join('');

  const landmarksMarkup = ordered
    .map((p) => {
      const meta = LANDMARK_META[p.id];
      const drawer = LANDMARK_DRAWERS[p.id];
      if (!meta || !drawer) return '';
      const rawHref = `${base}${p.slug}`;
      const safeHref = isSafeHref(rawHref) ? rawHref : '#';
      const metricText = p.metric ? `${p.metric.value} ${p.metric.label}` : '';
      const aria = `${p.no} · ${p.title} — ${p.roleShort}, ${p.period}.${metricText ? ` ${metricText}.` : ''} Open case study.`;
      return `<a class="vf-landmark" href="${esc(safeHref)}" style="--vf-node-accent:${meta.accent}" data-village-node="${esc(p.id)}" data-vf-no="${esc(p.no)}" data-vf-title="${esc(p.title)}" data-vf-role="${esc(p.roleShort)}" data-vf-period="${esc(p.period)}" data-vf-metric-val="${esc(p.metric?.value || '')}" data-vf-metric-label="${esc(p.metric?.label || '')}" data-vf-accent="${esc(meta.accent)}" aria-label="${esc(aria)}">
        <rect class="vf-landmark__hit" x="${meta.hit.x}" y="${meta.hit.y}" width="${meta.hit.w}" height="${meta.hit.h}" fill="transparent" pointer-events="all"/>
        <ellipse class="vf-landmark__ring" cx="${meta.ring.cx}" cy="${meta.ring.cy}" rx="${meta.ring.rx}" ry="${meta.ring.ry}" fill="${meta.accent}" fill-opacity="0.16" stroke="${meta.accent}" stroke-width="1.6"/>
        ${drawer()}
        ${landmarkBadge(p, meta)}
      </a>`;
    })
    .join('');

  return `<svg class="vf-svg" viewBox="0 0 1440 440" preserveAspectRatio="xMidYMax meet" role="group" aria-label="Illustrated twilight village connecting six ventures and institutions built by Shaurya Thakur">
    <defs>
      <linearGradient id="vf-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d1220"/>
        <stop offset="18%" stop-color="#19243d"/>
        <stop offset="40%" stop-color="#45395c"/>
        <stop offset="60%" stop-color="#a65f65"/>
        <stop offset="74%" stop-color="#ebb075"/>
        <stop offset="100%" stop-color="#ebb075"/>
      </linearGradient>
      <radialGradient id="vf-horizon-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f7cf9c" stop-opacity="0.46"/>
        <stop offset="55%" stop-color="#ebb075" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#ebb075" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vf-moon-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f7eed5" stop-opacity="0.34"/>
        <stop offset="48%" stop-color="#f7eed5" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#f7eed5" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vf-lamp-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffd98a" stop-opacity="0.52"/>
        <stop offset="52%" stop-color="#f5b85b" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#f5b85b" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vf-rose-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f25aa8" stop-opacity="0.45"/>
        <stop offset="60%" stop-color="#d6fffd" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#f25aa8" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="vf-proj-beam" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffe28e" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#ffe28e" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="vf-hill-1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#485d5a"/>
        <stop offset="100%" stop-color="#30413f"/>
      </linearGradient>
      <linearGradient id="vf-hill-2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4e654f"/>
        <stop offset="100%" stop-color="#34483a"/>
      </linearGradient>
      <linearGradient id="vf-hill-3" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334839"/>
        <stop offset="100%" stop-color="#213127"/>
      </linearGradient>
      <linearGradient id="vf-earth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1e2d27"/>
        <stop offset="52%" stop-color="#18222e"/>
        <stop offset="100%" stop-color="#161d2e"/>
      </linearGradient>
      <linearGradient id="vf-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#57b2c4"/>
        <stop offset="46%" stop-color="#347b96"/>
        <stop offset="100%" stop-color="#1c445c"/>
      </linearGradient>
      <linearGradient id="vf-valley-haze" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ebb075" stop-opacity="0"/>
        <stop offset="55%" stop-color="#ebb075" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#485d5a" stop-opacity="0.48"/>
      </linearGradient>
    </defs>

    <!-- Sky backdrop -->
    <rect x="0" y="0" width="1440" height="440" fill="url(#vf-sky)"/>
    <ellipse cx="720" cy="256" rx="580" ry="96" fill="url(#vf-horizon-glow)"/>
    <g aria-hidden="true">${stars}</g>

    <!-- Crescent moon -->
    <g aria-hidden="true">
      <circle cx="1168" cy="70" r="46" fill="url(#vf-moon-glow)"/>
      <path d="M1176 48 A24 24 0 1 0 1190 88 A19 19 0 1 1 1176 48 Z" fill="#f7eed5"/>
    </g>

    <!-- Soft layered cloud bands (flat vector, zero blur) -->
    <g aria-hidden="true">
      <path d="M210 132 Q272 118 338 128 Q386 112 438 130 Q478 132 490 140 L186 140 Q192 134 210 132 Z" fill="#c77876" fill-opacity="0.34"/>
      <path d="M896 118 Q946 106 998 116 Q1048 104 1094 120 L868 124 Q878 119 896 118 Z" fill="#df9b84" fill-opacity="0.28"/>
      <path d="M1226 154 Q1278 140 1336 150 Q1382 142 1426 158 L1200 162 Q1210 156 1226 154 Z" fill="#ebb075" fill-opacity="0.36"/>
    </g>

    <!-- Distant misty Himalayan ridge (Manali / Pir Panjal tribute — varied organic silhouettes) -->
    <g aria-hidden="true">
      <path d="M0 246 L68 214 L124 228 L206 188 L286 220 L368 176 L456 218 L552 192 L646 222 L720 208 L804 182 L902 224 L998 174 L1098 216 L1188 188 L1284 214 L1382 178 L1440 204 L1440 296 L0 296 Z" fill="#444b70" fill-opacity="0.54"/>

      <!-- Asymmetric faceted snow-capped peaks (left slate shadow plane, right peach-lit plane) -->
      <!-- Far-west massif -->
      <polygon points="-24,274 86,182 118,274" fill="#394466"/>
      <polygon points="86,182 162,216 238,274 118,274" fill="#bc7f73"/>
      <polygon points="86,182 54,210 74,206 94,212" fill="#cbd3e4"/>
      <polygon points="86,182 122,202 104,206 94,212" fill="#f7e2cb"/>

      <!-- Tall Pir Panjal western spire -->
      <polygon points="154,276 286,144 316,276" fill="#313c5b"/>
      <polygon points="286,144 358,198 446,276 316,276" fill="#cd8b79"/>
      <polygon points="286,144 242,190 268,184 282,196 294,186" fill="#d2dae9"/>
      <polygon points="286,144 334,182 310,178 294,186" fill="#fae8d4"/>

      <!-- Mid-west shoulder ridge -->
      <polygon points="392,276 472,184 522,276" fill="#3c4767"/>
      <polygon points="472,184 584,276 522,276" fill="#c78879"/>
      <polygon points="472,184 446,214 468,208 486,216" fill="#cbd3e4"/>
      <polygon points="472,184 504,210 486,216" fill="#f5dbc0"/>

      <!-- Central pass left crest framing Asoterik -->
      <polygon points="518,278 608,162 632,278" fill="#333e5d"/>
      <polygon points="608,162 668,208 726,278 632,278" fill="#da9880"/>
      <polygon points="608,162 578,198 602,192 618,200" fill="#d2dae9"/>
      <polygon points="608,162 646,192 624,190 618,200" fill="#fae8d4"/>

      <!-- Central pass towering eastern twin -->
      <polygon points="736,278 846,134 868,278" fill="#354160"/>
      <polygon points="846,134 912,186 984,278 868,278" fill="#db9a81"/>
      <polygon points="846,134 804,178 830,172 848,184 858,174" fill="#d2dae9"/>
      <polygon points="846,134 892,172 868,168 858,174" fill="#fbead7"/>

      <!-- Mid-east lower ridge -->
      <polygon points="942,276 1054,170 1076,276" fill="#3b4564"/>
      <polygon points="1054,170 1126,216 1196,276 1076,276" fill="#c48374"/>
      <polygon points="1054,170 1020,204 1046,198 1062,208" fill="#cbd3e4"/>
      <polygon points="1054,170 1094,198 1070,198 1062,208" fill="#f5dbc0"/>

      <!-- Far-east broad Himalayan peak -->
      <polygon points="1162,274 1304,152 1330,274" fill="#343f5e"/>
      <polygon points="1304,152 1398,214 1468,274 1330,274" fill="#c48374"/>
      <polygon points="1304,152 1258,194 1288,188 1314,198" fill="#d2dae9"/>
      <polygon points="1304,152 1352,188 1326,186 1314,198" fill="#f8e1c8"/>

      <!-- Soft valley-floor atmospheric veil (gradient only, zero blur filter) -->
      <rect x="0" y="218" width="1440" height="62" fill="url(#vf-valley-haze)"/>
    </g>

    <!-- Terraced sage / olive / moss rolling hills -->
    <g aria-hidden="true">
      <path d="M0 264 Q180 238 360 260 T720 258 T1080 252 T1440 268 L1440 340 L0 340 Z" fill="url(#vf-hill-1)"/>
      <path d="M0 296 Q170 264 360 282 T698 272 T1048 286 T1440 278 L1440 385 L0 385 Z" fill="url(#vf-hill-2)"/>
      <!-- Subtle terrace contour lines -->
      <path d="M398 294 Q508 274 636 286" fill="none" stroke="#647c64" stroke-opacity="0.45" stroke-width="2"/>
      <path d="M846 296 Q974 282 1112 298" fill="none" stroke="#647c64" stroke-opacity="0.42" stroke-width="2"/>
      <path d="M0 318 Q186 298 370 332 T768 326 T1168 320 T1440 334 L1440 440 L0 440 Z" fill="url(#vf-hill-3)"/>
    </g>

    <!-- Cerulean / teal reflective mountain stream -->
    <g aria-hidden="true">
      <path d="M768 292 C740 310, 704 326, 650 348 C590 374, 492 388, 514 414 C530 432, 560 440, 568 440 L792 440 C730 426, 626 416, 608 400 C590 384, 646 374, 694 352 C740 330, 766 310, 782 292 Z" fill="url(#vf-water)"/>
      <!-- Soft twilight water reflection dashes -->
      <rect class="vf-ripple" x="560" y="402" width="38" height="2.4" rx="1.2" fill="#ebb075" fill-opacity="0.48"/>
      <rect class="vf-ripple vf-ripple--alt" x="626" y="416" width="54" height="2.6" rx="1.3" fill="#f3ecdd" fill-opacity="0.42"/>
      <rect class="vf-ripple" x="698" y="428" width="40" height="2.2" rx="1.1" fill="#9ed9e8" fill-opacity="0.5"/>
      <rect class="vf-ripple vf-ripple--alt" x="668" y="346" width="22" height="2" rx="1" fill="#f3ecdd" fill-opacity="0.46"/>
      <rect class="vf-ripple" x="720" y="318" width="18" height="1.8" rx="0.9" fill="#ebb075" fill-opacity="0.42"/>
    </g>

    <!-- Foreground dark slate-moss riverbank (blends flush into #161d2e below) -->
    <path d="M0 404 Q210 388 430 412 T556 440 L0 440 Z" fill="url(#vf-earth)" aria-hidden="true"/>
    <path d="M792 440 Q940 408 1180 414 T1440 402 L1440 440 Z" fill="url(#vf-earth)" aria-hidden="true"/>
    <rect x="0" y="436" width="1440" height="4" fill="#161d2e" aria-hidden="true"/>

    <!-- Winding cobblestone / dirt valley road linking all 6 landmarks (bleeds cleanly off both edges) -->
    <g aria-hidden="true">
      <path d="M-20 338 Q76 348 158 356 Q242 362 292 372 Q338 386 382 392 Q434 396 462 366 Q492 334 514 316 Q560 294 720 290" fill="none" stroke="#6e5640" stroke-width="17" stroke-linecap="round"/>
      <path d="M-20 338 Q76 348 158 356 Q242 362 292 372 Q338 386 382 392 Q434 396 462 366 Q492 334 514 316 Q560 294 720 290" fill="none" stroke="#b59470" stroke-width="12" stroke-linecap="round"/>
      <path d="M-20 338 Q76 348 158 356 Q242 362 292 372 Q338 386 382 392 Q434 396 462 366 Q492 334 514 316 Q560 294 720 290" fill="none" stroke="#d8c0a0" stroke-opacity="0.72" stroke-width="2.4" stroke-dasharray="5 9" stroke-linecap="round"/>

      <path d="M514 316 Q586 340 634 352 Q668 356 716 344 Q824 322 962 328 Q1100 334 1236 362 Q1348 378 1464 388" fill="none" stroke="#6e5640" stroke-width="18" stroke-linecap="round"/>
      <path d="M514 316 Q586 340 634 352 Q668 356 716 344 Q824 322 962 328 Q1100 334 1236 362 Q1348 378 1464 388" fill="none" stroke="#b59470" stroke-width="12.5" stroke-linecap="round"/>
      <path d="M514 316 Q586 340 634 352 Q668 356 716 344 Q824 322 962 328 Q1100 334 1236 362 Q1348 378 1464 388" fill="none" stroke="#d8c0a0" stroke-opacity="0.72" stroke-width="2.4" stroke-dasharray="5 9" stroke-linecap="round"/>

      <!-- Stone stepping path from Toto Library toward stream bank -->
      <ellipse cx="424" cy="382" rx="6" ry="2.6" fill="#c7bcab"/>
      <ellipse cx="440" cy="387" rx="5.5" ry="2.4" fill="#c7bcab"/>
      <ellipse cx="456" cy="390" rx="5" ry="2.2" fill="#b4aa98"/>
    </g>

    <!-- Arched stone bridge over the mountain stream -->
    <g aria-hidden="true">
      <path d="M626 364 Q662 332 700 364 L700 348 Q662 320 626 348 Z" fill="#a8987e"/>
      <path d="M628 351 Q662 326 698 351" fill="none" stroke="#d2c3aa" stroke-width="2.8"/>
      <path d="M642 363 A20 14 0 0 1 684 363 Z" fill="#1d2c3a"/>
      <line x1="636" y1="344" x2="636" y2="352" stroke="#7c6e5b" stroke-width="2"/>
      <line x1="662" y1="334" x2="662" y2="342" stroke="#7c6e5b" stroke-width="2"/>
      <line x1="688" y1="344" x2="688" y2="352" stroke="#7c6e5b" stroke-width="2"/>
    </g>

    <!-- Layered geometric pine / cedar groves -->
    <g aria-hidden="true">${pines}</g>

    <!-- 5 Warm Streetlamps along the valley road -->
    <g aria-hidden="true">
      ${streetLamp(254, 354)}
      ${streetLamp(434, 382)}
      ${streetLamp(618, 344)}
      ${streetLamp(826, 326)}
      ${streetLamp(1118, 342)}
    </g>

    <!-- Ambient atmospheric motion layer (non-interactive, rock-solid landmark hitboxes) -->
    <g aria-hidden="true" pointer-events="none">
      <circle class="vf-beacon-ring" cx="720" cy="144" r="19" fill="url(#vf-rose-glow)"/>
      <g class="vf-smoke">
        <ellipse class="vf-smoke__puff vf-smoke__puff--1" cx="950" cy="166" rx="9" ry="5.5" fill="#ebd9cc" fill-opacity="0.34"/>
        <ellipse class="vf-smoke__puff vf-smoke__puff--2" cx="956" cy="156" rx="12" ry="6.5" fill="#ebd9cc" fill-opacity="0.28"/>
        <ellipse class="vf-smoke__puff vf-smoke__puff--3" cx="964" cy="146" rx="14" ry="7" fill="#ebd9cc" fill-opacity="0.22"/>
      </g>
    </g>

    <!-- 6 Clickable Isometric / Storybook Landmarks -->
    ${landmarksMarkup}
  </svg>`;
}

/**
 * Render the complete Ecosystem Village footer markup (pure HTML + inline SVG).
 */
export function renderVillageFooter({
  projects = [],
  profile = {},
  asoterik = {},
  base = DEFAULT_BASE,
  year = 2026,
  cta = true,
} = {}) {
  const b = normBase(base);
  const ordered = orderProjects(projects);
  const defaultProject = ordered.find((p) => p.id === 'shosho-asu') || ordered[0];
  const email = profile.email || '21shauryathakur@gmail.com';
  const phoneDisplay = profile.phoneDisplay || '+91 82190 27417';
  const phoneHref = profile.phoneHref || 'tel:+918219027417';
  const waHref = `https://wa.me/${profile.whatsapp || '918219027417'}`;
  const asoterikUrl = asoterik.url || 'https://asoterik.pages.dev';
  const asoterikDisplay = asoterik.display || 'asoterik.pages.dev';
  const name = profile.name || 'Shaurya Thakur';
  const eduShort = profile.education?.short || "IIT Kharagpur '27";
  const eduDegree = profile.education?.degree || 'B.Tech, Biotechnology & Biochemical Engineering';
  const based = profile.based || 'Kharagpur · Himachal Pradesh · Remote';

  const ctaStrip = cta
    ? `<div class="vf-cta" id="contact">
        <div class="vf-cta__inner">
          <div>
            <p class="mono vf-cta__kicker">Next step</p>
            <h2 class="vf-cta__title"><a href="mailto:${esc(email)}?subject=${encodeURIComponent('Hello from your portfolio')}">Let's build something <em>real</em></a></h2>
          </div>
          <div class="vf-cta__aside">
            <div class="vf-cta__direct">
              <div class="vf-cta__row">
                <span class="mono vf-cta__key">Email</span>
                <a class="vf-cta__val" href="mailto:${esc(email)}">${esc(email)}</a>
                <button class="vf-cta__copy" type="button" data-copy="${esc(email)}" aria-label="Copy email address">${arrowIcon('copy')}<span>Copy</span></button>
              </div>
              <div class="vf-cta__row">
                <span class="mono vf-cta__key">WhatsApp</span>
                <a class="vf-cta__val" href="${esc(phoneHref)}">${esc(phoneDisplay)}</a>
                <button class="vf-cta__copy" type="button" data-copy="${esc(phoneDisplay)}" aria-label="Copy phone number">${arrowIcon('copy')}<span>Copy</span></button>
              </div>
            </div>
            <div class="vf-cta__actions">
              <a class="vf-btn vf-btn--primary" href="mailto:${esc(email)}?subject=${encodeURIComponent('Hello from your portfolio')}"><span>Write to me</span>${arrowIcon('ne')}</a>
              <a class="vf-btn vf-btn--ghost" href="${esc(waHref)}" target="_blank" rel="noopener noreferrer"><span>WhatsApp</span>${arrowIcon('ne')}</a>
            </div>
          </div>
        </div>
      </div>`
    : '';

  const defaultMeta = defaultProject ? LANDMARK_META[defaultProject.id] || {} : {};
  const defaultHref = defaultProject ? `${b}${defaultProject.slug}` : `${b}work.html`;

  const directoryCards = ordered
    .map((p) => {
      const meta = LANDMARK_META[p.id] || { accent: '#ebb075' };
      const rawHref = `${b}${p.slug}`;
      const safeHref = isSafeHref(rawHref) ? rawHref : '#';
      return `<a class="vf-dir-card" href="${esc(safeHref)}" style="--vf-node-accent:${meta.accent}" data-village-dir="${esc(p.id)}" data-vf-no="${esc(p.no)}" data-vf-title="${esc(p.title)}" data-vf-role="${esc(p.roleShort)}" data-vf-period="${esc(p.period)}" data-vf-metric-val="${esc(p.metric?.value || '')}" data-vf-metric-label="${esc(p.metric?.label || '')}" data-vf-accent="${esc(meta.accent)}">
        <span class="vf-dir-card__top">
          <span class="vf-dir-card__idx"><i class="vf-dir-card__dot" aria-hidden="true"></i>${esc(p.no)} · ${esc(p.discipline)}</span>
          <span class="vf-dir-card__arrow">${arrowIcon('ne')}</span>
        </span>
        <span class="vf-dir-card__title">${esc(p.cardTitle || p.title)}</span>
        <span class="vf-dir-card__meta">${esc(p.roleShort)} · ${esc(p.period)}</span>
        <span class="vf-dir-card__metric"><strong>${esc(p.metric?.value || '')}</strong>${esc(p.metric?.label || '')}</span>
      </a>`;
    })
    .join('');

  return `<footer class="village-footer" data-village-footer>
    ${ctaStrip}
    <div class="vf-sky-bridge" aria-hidden="true"></div>

    <div class="vf-panorama">
      <div class="vf-svg-frame">
        ${buildVillageSvg(ordered, b)}
      </div>

      <a class="vf-signpost" href="${esc(isSafeHref(defaultHref) ? defaultHref : '#')}" style="--vf-accent:${defaultMeta.accent || '#f25aa8'}" data-vf-signpost>
        <span class="vf-signpost__head">
          <span class="vf-signpost__tag"><i class="vf-signpost__dot" aria-hidden="true"></i><span data-vf-sp-tag>Landmark ${esc(defaultProject?.no || '01')}</span></span>
          <span class="vf-signpost__period" data-vf-sp-period>${esc(defaultProject?.period || '2026 – now')}</span>
        </span>
        <span class="vf-signpost__title" data-vf-sp-title>${esc(defaultProject?.title || 'SHOSHO & ASU')}</span>
        <span class="vf-signpost__role" data-vf-sp-role>${esc(defaultProject?.roleShort || 'Co-founder & MD')}</span>
        <span class="vf-signpost__foot">
          <span class="vf-signpost__metric"><strong data-vf-sp-val>${esc(defaultProject?.metric?.value || '')}</strong><span data-vf-sp-label>${esc(defaultProject?.metric?.label || '')}</span></span>
          <span class="vf-signpost__cta">Open case study →</span>
        </span>
      </a>
    </div>

    <div class="vf-ground">
      <div class="vf-container">
        <div class="vf-dir-head">
          <span class="vf-dir-head__k">Ecosystem Directory · 6 Landmarks</span>
          <span class="vf-dir-head__hint">Select any landmark above or below to inspect its case study.</span>
        </div>

        <nav class="vf-dir-grid" aria-label="Ventures and institutions directory">
          ${directoryCards}
        </nav>

        <div class="vf-cols">
          <nav class="vf-col" aria-label="Footer navigation">
            <h3 class="vf-col__h">Navigate</h3>
            <ul class="vf-col__list">
              <li><a href="${esc(b)}">Home</a></li>
              <li><a href="${esc(b)}work.html">Selected Work</a></li>
              <li><a href="${esc(b)}dossier.html">Dossier &amp; Press Kit</a></li>
              <li><a href="#contact" data-scroll>Contact</a></li>
            </ul>
          </nav>

          <nav class="vf-col" aria-label="Direct contact and profiles">
            <h3 class="vf-col__h">Connect</h3>
            <ul class="vf-col__list">
              <li><a href="mailto:${esc(email)}">${esc(email)}</a></li>
              <li><a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp · ${esc(phoneDisplay)}${arrowIcon('ne')}</a></li>
              <li><a href="${esc(GITHUB_URL)}" target="_blank" rel="noopener noreferrer">github.com/sho-sho21${arrowIcon('ne')}</a></li>
              <li><a href="${esc(asoterikUrl)}" target="_blank" rel="noopener noreferrer">${esc(asoterikDisplay)}${arrowIcon('ne')}</a></li>
            </ul>
          </nav>

          <div class="vf-col">
            <h3 class="vf-col__h">Record</h3>
            <p class="vf-col__fact">${esc(eduShort)}</p>
            <p class="vf-col__fact-sub">${esc(eduDegree)}</p>
            <p class="vf-col__fact-sub">${esc(based)}</p>
            <a href="#top" data-scroll class="vf-top-link" aria-label="Back to top">
              <span>Back to top</span>${arrowIcon('up')}
            </a>
          </div>
        </div>

        <div class="vf-bar">
          <span>© ${esc(year)} ${esc(name)}</span>
          <span class="vf-bar__links">
            <a href="${esc(asoterikUrl)}" target="_blank" rel="noopener noreferrer">Asoterik${arrowIcon('ne')}</a>
            <a href="${esc(GITHUB_URL)}" target="_blank" rel="noopener noreferrer">GitHub${arrowIcon('ne')}</a>
          </span>
        </div>
      </div>
    </div>
  </footer>`;
}

/**
 * Hydrate interactivity for every [data-village-footer] on the page.
 * Safe textContent updates only (zero innerHTML). Pauses ambient CSS off-screen.
 */
export function initVillageFooter() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const footers = document.querySelectorAll('[data-village-footer]');
  if (!footers.length) return;

  const reducedMotion =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  footers.forEach((footer) => {
    if (footer.dataset.vfReady === '1') return;
    footer.dataset.vfReady = '1';

    const svgNodes = Array.from(footer.querySelectorAll('[data-village-node]'));
    const dirNodes = Array.from(footer.querySelectorAll('[data-village-dir]'));
    const signpost = footer.querySelector('[data-vf-signpost]');
    const spTag = footer.querySelector('[data-vf-sp-tag]');
    const spPeriod = footer.querySelector('[data-vf-sp-period]');
    const spTitle = footer.querySelector('[data-vf-sp-title]');
    const spRole = footer.querySelector('[data-vf-sp-role]');
    const spVal = footer.querySelector('[data-vf-sp-val]');
    const spLabel = footer.querySelector('[data-vf-sp-label]');

    const allTriggers = [...svgNodes, ...dirNodes];

    const activate = (id, sourceEl) => {
      if (!id) return;
      svgNodes.forEach((el) => el.classList.toggle('is-active', el.dataset.villageNode === id));
      dirNodes.forEach((el) => el.classList.toggle('is-active', el.dataset.villageDir === id));

      const data = sourceEl?.dataset;
      if (!signpost || !data) return;

      const hrefVal = sourceEl.getAttribute('href');
      if (hrefVal && isSafeHref(hrefVal)) {
        signpost.setAttribute('href', hrefVal);
      }
      if (data.vfAccent) {
        signpost.style.setProperty('--vf-accent', data.vfAccent);
      }
      if (spTag) spTag.textContent = `Landmark ${data.vfNo || ''}`.trim();
      if (spPeriod) spPeriod.textContent = data.vfPeriod || '';
      if (spTitle) spTitle.textContent = data.vfTitle || '';
      if (spRole) spRole.textContent = data.vfRole || '';
      if (spVal) spVal.textContent = data.vfMetricVal || '';
      if (spLabel) spLabel.textContent = data.vfMetricLabel || '';
    };

    const clearHighlight = () => {
      svgNodes.forEach((el) => el.classList.remove('is-active'));
      dirNodes.forEach((el) => el.classList.remove('is-active'));
    };

    // Highlight initial signpost node softly? Keep scene clean until hovered/focused.
    allTriggers.forEach((el) => {
      const id = el.dataset.villageNode || el.dataset.villageDir;
      el.addEventListener('pointerenter', () => activate(id, el));
      el.addEventListener('focus', () => activate(id, el));
    });

    footer.addEventListener('pointerleave', clearHighlight);
    footer.addEventListener('focusout', (e) => {
      if (!footer.contains(e.relatedTarget)) clearHighlight();
    });

    // Pause subtle ambient CSS loops (kiln wisps, beacon breath, stream ripples) off-screen.
    if (reducedMotion) {
      footer.classList.add('is-paused');
      return;
    }

    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            footer.classList.toggle('is-paused', !entry.isIntersecting);
          }
        },
        { rootMargin: '80px 0px', threshold: 0.01 },
      );
      io.observe(footer);
    }
  });
}
