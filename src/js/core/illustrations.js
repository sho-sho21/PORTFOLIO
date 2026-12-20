// Bespoke procedural 3D isometric & editorial SVG illustration engine.
// Four distinct artistic traditions across six factual project worlds.
// Zero external dependencies, zero SVG blur filters, GPU-only hover transforms.

const COS30 = 0.8660254;
const SIN30 = 0.5;

const n1 = (v) => (Math.round(v * 10) / 10).toString();
const pts = (list) => list.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' ');

// True 30-degree orthographic isometric projector.
function makeIso(ox, oy, s) {
  return (x, y, z = 0) => [
    ox + (x - y) * COS30 * s,
    oy + (x + y) * SIN30 * s - z * s,
  ];
}

// Faceted isometric box (left = +y front-left, right = +x front-right, top = +z).
function isoBox(P, x, y, z, w, d, h, o = {}) {
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
  const right = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
  const sc = o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1}" stroke-linejoin="round"` : '';
  const op = o.op != null ? ` fill-opacity="${o.op}"` : '';
  const cls = o.cls ? ` class="${o.cls}"` : '';
  return `<g${cls}>`
    + (o.left ? `<polygon points="${pts(left)}" fill="${o.left}"${op}${sc}/>` : '')
    + (o.right ? `<polygon points="${pts(right)}" fill="${o.right}"${op}${sc}/>` : '')
    + (o.top ? `<polygon points="${pts(top)}" fill="${o.top}"${op}${sc}/>` : '')
    + '</g>';
}

function isoRectPath(P, x, y, z, w, d) {
  const a = P(x, y, z);
  const b = P(x + w, y, z);
  const c = P(x + w, y + d, z);
  const e = P(x, y + d, z);
  return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}L${n1(c[0])},${n1(c[1])}L${n1(e[0])},${n1(e[1])}Z`;
}

// Single compound <path> for isometric drafting grid (minimal DOM nodes).
function isoGridPath(P, x0, y0, z, nx, ny, step) {
  let d = '';
  for (let i = 0; i <= nx; i += 1) {
    const a = P(x0 + i * step, y0, z);
    const b = P(x0 + i * step, y0 + ny * step, z);
    d += `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }
  for (let j = 0; j <= ny; j += 1) {
    const a = P(x0, y0 + j * step, z);
    const b = P(x0 + nx * step, y0 + j * step, z);
    d += `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }
  return d;
}

function cropMarks(x, y, w, h, len = 18) {
  const x1 = x + w;
  const y1 = y + h;
  return `M${x},${y + len}V${y}H${x + len}`
    + `M${x1 - len},${y}H${x1}V${y + len}`
    + `M${x},${y1 - len}V${y1}H${x + len}`
    + `M${x1 - len},${y1}H${x1}V${y1 - len}`;
}

function pineTree(cx, baseY, h, w, light, dark, trunk = '#422B1E') {
  const hw = w * 0.5;
  const t1 = baseY - h * 0.22;
  const t2 = baseY - h * 0.54;
  const tip = baseY - h;
  return '<g>'
    + `<rect x="${n1(cx - w * 0.06)}" y="${n1(t1)}" width="${n1(w * 0.12)}" height="${n1(baseY - t1)}" fill="${trunk}"/>`
    + `<polygon points="${n1(cx)},${n1(tip + h * 0.34)} ${n1(cx - hw)},${n1(t1)} ${n1(cx)},${n1(t1 + 3)}" fill="${light}"/>`
    + `<polygon points="${n1(cx)},${n1(tip + h * 0.34)} ${n1(cx + hw)},${n1(t1)} ${n1(cx)},${n1(t1 + 3)}" fill="${dark}"/>`
    + `<polygon points="${n1(cx)},${n1(tip + h * 0.15)} ${n1(cx - hw * 0.8)},${n1(t2)} ${n1(cx)},${n1(t2 + 3)}" fill="${light}"/>`
    + `<polygon points="${n1(cx)},${n1(tip + h * 0.15)} ${n1(cx + hw * 0.8)},${n1(t2)} ${n1(cx)},${n1(t2 + 3)}" fill="${dark}"/>`
    + `<polygon points="${n1(cx)},${n1(tip)} ${n1(cx - hw * 0.56)},${n1(tip + h * 0.38)} ${n1(cx)},${n1(tip + h * 0.41)}" fill="${light}"/>`
    + `<polygon points="${n1(cx)},${n1(tip)} ${n1(cx + hw * 0.56)},${n1(tip + h * 0.38)} ${n1(cx)},${n1(tip + h * 0.41)}" fill="${dark}"/>`
    + '</g>';
}

// ── 0. Asoterik 6-petal geometric flower lockup ─────────────────────────
export const ASOTERIK_FLOWER_SVG = `<svg class="asoterik-flower" viewBox="-60 -60 120 120" fill="none" role="img" aria-label="Asoterik geometric flower mark">
  <g fill="#D6FFFD">
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z"/>
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z" transform="rotate(60)"/>
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z" transform="rotate(120)"/>
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z" transform="rotate(180)"/>
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z" transform="rotate(240)"/>
    <path d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z" transform="rotate(300)"/>
  </g>
  <circle cx="0" cy="0" r="8.8" fill="#CC0074"/>
</svg>`;

// ── 1. SHOSHO & ASU — Architectural Blueprint + Isometric Phosphor Tower ─
function renderShoshoAsu(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const cx = hero ? 592 : 418;
  const cy = hero ? 392 : 400;
  const s = hero ? 27 : 26;
  const P = makeIso(cx, cy, s);
  const p = (k) => `${idPrefix}-${k}`;

  const plinth = isoBox(P, -3.4, -3.4, -0.35, 6.8, 6.8, 0.45, {
    top: '#2C3126', left: '#191C16', right: '#23271E', stroke: '#D6FFFD', sw: 0.7,
  });

  // 3 stepped glass workspace tiers: Intake -> Approval Gate -> CRM
  const t1 = isoBox(P, -2.55, -2.55, 0.15, 5.1, 5.1, 1.35, {
    top: '#32423C', left: '#1E2824', right: '#2A3731', stroke: '#D6FFFD', sw: 0.85, op: 0.94,
  });
  const t2 = isoBox(P, -1.95, -1.95, 2.55, 3.9, 3.9, 1.25, {
    top: '#3C4E47', left: '#232E2A', right: '#31403A', stroke: '#D6FFFD', sw: 0.95, op: 0.92,
  });
  const t3 = isoBox(P, -1.35, -1.35, 4.9, 2.7, 2.7, 1.05, {
    top: '#475D54', left: '#273530', right: '#374A42', stroke: '#D6FFFD', sw: 1.05, op: 0.94,
  });

  const struts = [
    [-1.85, -1.85, 1.5, 2.55], [1.85, -1.85, 1.5, 2.55],
    [1.85, 1.85, 1.5, 2.55], [-1.85, 1.85, 1.5, 2.55],
    [-1.25, -1.25, 3.8, 4.9], [1.25, -1.25, 3.8, 4.9],
    [1.25, 1.25, 3.8, 4.9], [-1.25, 1.25, 3.8, 4.9],
  ].map(([x, y, z0, z1]) => {
    const a = P(x, y, z0);
    const b = P(x, y, z1);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }).join('');

  // Etched verification rows on Tier 1 + architectural mullion ticks on glass fronts
  const t1Rows = [0, 1, 2, 3].map((i) => {
    const y = -1.6 + i * 0.95;
    const a = P(-1.85, y, 1.52);
    const b = P(i === 3 ? 0.45 : 1.75, y, 1.52);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }).join('');

  const frontLines = [-1.4, -0.45, 0.5, 1.45].map((x) => {
    const a = P(x, 2.55, 0.25);
    const b = P(x, 2.55, 1.4);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }).join('');

  const gateBand = isoRectPath(P, -1.55, -1.55, 3.82, 3.1, 3.1);

  const crmCards = [
    isoBox(P, -0.95, -0.9, 5.95, 0.55, 1.8, 0.14, { top: '#D6FFFD', left: '#6C9E9A', right: '#95CFCB', op: 0.92 }),
    isoBox(P, -0.25, -0.9, 5.95, 0.55, 1.45, 0.14, { top: '#B6D9A5', left: '#5C7D4C', right: '#789E65', op: 0.94 }),
    isoBox(P, 0.45, -0.9, 5.95, 0.55, 1.1, 0.14, { top: '#F25AA8', left: '#A42B6A', right: '#CC418A', op: 0.96 }),
  ].join('');

  // Isolated ASU internal AI operator sandbox cube
  const asuP = makeIso(hero ? 356 : 178, hero ? 414 : 420, hero ? 21 : 19);
  const asuCube = isoBox(asuP, -1.4, -1.4, 0, 2.8, 2.8, 0.3, {
    top: '#2C3427', left: '#181C15', right: '#22281E', stroke: '#8BB06B', sw: 0.85,
  }) + isoBox(asuP, -0.9, -0.9, 0.45, 1.8, 1.8, 1.8, {
    top: '#3D4C37', left: '#232C20', right: '#2F3B2B', stroke: '#D6FFFD', sw: 0.95,
  }) + `<polygon points="${pts([asuP(-0.45, -0.45, 2.26), asuP(0.45, -0.45, 2.26), asuP(0.45, 0.45, 2.26), asuP(-0.45, 0.45, 2.26)])}" fill="#8BB06B" fill-opacity="0.88"/>`;

  // Floating isometric Hot Rose approval prism
  const prismP = makeIso(hero ? 760 : 576, hero ? 236 : 238, hero ? 28 : 26);
  const pTop = prismP(0, 0, 2.1);
  const pBot = prismP(0, 0, -1.35);
  const pN = prismP(0, -1.05, 0.35);
  const pE = prismP(1.05, 0, 0.35);
  const pS = prismP(0, 1.05, 0.35);
  const pW = prismP(-1.05, 0, 0.35);

  const stemStart = asuP(0.95, 0.1, 1.35);
  const stemMid1 = [hero ? 434 : 262, hero ? 344 : 352];
  const stemMid2 = P(-1.85, 1.2, 3.15);
  const stemEnd = [pW[0] + 6, pS[1] - 6];

  const heroFlanks = hero ? `
    <g opacity="0.78" stroke="#D6FFFD" fill="none">
      <line x1="176" y1="126" x2="176" y2="438" stroke-opacity="0.34" stroke-width="1"/>
      <path d="M168,154H184M168,226H184M168,300H184M168,382H184" stroke-opacity="0.6" stroke-width="1"/>
      <text x="194" y="158" class="illo__tick" fill="#D6FFFD" stroke="none">T3</text>
      <text x="194" y="230" class="illo__tick" fill="#D6FFFD" stroke="none">T2</text>
      <text x="194" y="304" class="illo__tick" fill="#D6FFFD" stroke="none">T1</text>
      <text x="194" y="386" class="illo__tick" fill="#92B36B" stroke="none">Z0</text>
      <rect x="900" y="146" width="136" height="232" rx="2" stroke-opacity="0.26" stroke-dasharray="3 4"/>
      <path d="M930,196H1006V226H930ZM920,250H1016V284H920ZM910,308H1026V348H910Z" stroke-opacity="0.5" stroke-width="1"/>
      <circle cx="968" cy="174" r="9" stroke="#F25AA8" stroke-opacity="0.92" stroke-width="1.3"/>
      <line x1="968" y1="183" x2="968" y2="196" stroke="#F25AA8" stroke-width="1.1"/>
      <text x="968" y="368" text-anchor="middle" class="illo__tick" fill="#D6FFFD" stroke="none">ELEVATION</text>
    </g>` : '';

  const leadX = hero ? 592 : 418;
  const edgePad = hero ? 162 : 62;

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Isometric blueprint of SHOSHO three-tier AI workspace tower, floating approval prism, and isolated ASU sandbox">
    <defs>
      <radialGradient id="${p('bg')}" cx="52%" cy="44%" r="72%">
        <stop offset="0%" stop-color="#2B2E24"/>
        <stop offset="68%" stop-color="#20221B"/>
        <stop offset="100%" stop-color="#171913"/>
      </radialGradient>
      <linearGradient id="${p('prism-l')}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFD0E8"/>
        <stop offset="100%" stop-color="#F25AA8"/>
      </linearGradient>
      <linearGradient id="${p('stem')}" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#6D8B4E"/>
        <stop offset="65%" stop-color="#92B36B"/>
        <stop offset="100%" stop-color="#F25AA8"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#${p('bg')})"/>

    <!-- Blueprint axes & isometric drafting field -->
    <path d="${isoGridPath(P, -5, -5, -0.35, 10, 10, 1)}" stroke="#D6FFFD" stroke-opacity="0.13" stroke-width="0.9" fill="none"/>
    <path d="M0,${cy}H${W}M${cx},0V${H}" stroke="#D6FFFD" stroke-opacity="0.13" stroke-width="0.9" stroke-dasharray="5 7"/>
    <path d="${cropMarks(hero ? 56 : 30, 28, W - (hero ? 112 : 60), H - 56, 20)}" stroke="#D6FFFD" stroke-opacity="0.38" stroke-width="1.2" fill="none"/>
    <circle cx="${cx}" cy="${cy - 92}" r="185" stroke="#D6FFFD" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="3 6" fill="none"/>

    ${heroFlanks}

    <g class="illo__layer-base">
      ${plinth}
      <path d="${isoRectPath(P, -2.95, -2.95, 0.12, 5.9, 5.9)}" fill="none" stroke="#92B36B" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 4"/>
    </g>

    <g class="illo__float-soft">
      ${asuCube}
      <text x="${n1(asuP(0, 0, -0.45)[0])}" y="${n1(asuP(0, 0, -0.45)[1] + 54)}" text-anchor="middle" class="illo__label" fill="#D6FFFD">ASU</text>
      <text x="${n1(asuP(0, 0, -0.45)[0])}" y="${n1(asuP(0, 0, -0.45)[1] + 70)}" text-anchor="middle" class="illo__tick" fill="#92B36B">SANDBOX</text>
    </g>

    <!-- Moss-green organic stem linking ASU, approval gate, and prism -->
    <path d="M${n1(stemStart[0])},${n1(stemStart[1])} C${n1(stemMid1[0])},${n1(stemMid1[1])} ${n1(stemMid2[0] - 48)},${n1(stemMid2[1] + 24)} ${n1(stemMid2[0])},${n1(stemMid2[1])} C${n1(stemMid2[0] + 54)},${n1(stemMid2[1] - 26)} ${n1(stemEnd[0] - 60)},${n1(stemEnd[1] + 18)} ${n1(stemEnd[0])},${n1(stemEnd[1])}" stroke="url(#${p('stem')})" stroke-width="2.3" fill="none" stroke-linecap="round"/>
    <circle cx="${n1(stemStart[0])}" cy="${n1(stemStart[1])}" r="3.6" fill="#92B36B"/>
    <circle cx="${n1(stemMid2[0])}" cy="${n1(stemMid2[1])}" r="4.2" fill="#20221B" stroke="#92B36B" stroke-width="1.8"/>

    <!-- Three-tier stepped glass AI tower -->
    <g class="illo__layer-mid">
      ${t1}
      <path d="${t1Rows}" stroke="#D6FFFD" stroke-opacity="0.55" stroke-width="1.5" stroke-linecap="round"/>
      <path d="${frontLines}" stroke="#D6FFFD" stroke-opacity="0.18" stroke-width="1"/>
      <path d="${struts}" stroke="#D6FFFD" stroke-opacity="0.54" stroke-width="1.05"/>
      ${t2}
      <path d="${gateBand}" fill="none" stroke="#F25AA8" stroke-width="1.5" stroke-opacity="0.9"/>
      ${t3}
      ${crmCards}
    </g>

    <!-- Floating isometric Hot Rose Approval Prism -->
    <g class="illo__float">
      <line x1="${n1(pBot[0])}" y1="${n1(pBot[1] + 6)}" x2="${n1(pBot[0])}" y2="${n1(pBot[1] + 44)}" stroke="#F25AA8" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="3 4"/>
      <polygon points="${pts([pTop, pW, pS])}" fill="url(#${p('prism-l')})" stroke="#D6FFFD" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="${pts([pTop, pS, pE])}" fill="#D6368B" stroke="#D6FFFD" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="${pts([pTop, pE, pN])}" fill="#FFA4D3" stroke="#D6FFFD" stroke-width="0.75" stroke-linejoin="round"/>
      <polygon points="${pts([pTop, pN, pW])}" fill="#FFD5EB" stroke="#D6FFFD" stroke-width="0.75" stroke-linejoin="round"/>
      <polygon points="${pts([pBot, pW, pS])}" fill="#B1226E" stroke="#D6FFFD" stroke-width="0.85" stroke-linejoin="round"/>
      <polygon points="${pts([pBot, pS, pE])}" fill="#7C144C" stroke="#D6FFFD" stroke-width="0.85" stroke-linejoin="round"/>
      <circle cx="${n1(pTop[0])}" cy="${n1(pTop[1])}" r="2.6" fill="#D6FFFD"/>
      <text x="${n1(pE[0] + 14)}" y="${n1(pTop[1] + 20)}" class="illo__tick" fill="#F25AA8">APPROVAL</text>
      <text x="${n1(pE[0] + 14)}" y="${n1(pTop[1] + 35)}" class="illo__tick" fill="#D6FFFD" fill-opacity="0.76">GATE</text>
    </g>

    <!-- Safe-zone architectural callout annotations -->
    <g fill="#D6FFFD">
      <line x1="${leadX}" y1="${hero ? 116 : 108}" x2="${leadX}" y2="${n1(P(0, 0, 6.25)[1])}" stroke="#D6FFFD" stroke-opacity="0.48" stroke-width="1"/>
      <circle cx="${leadX}" cy="${n1(P(0, 0, 6.25)[1])}" r="2.5" fill="#D6FFFD"/>
      <text x="${leadX}" y="${hero ? 94 : 86}" text-anchor="middle" class="illo__label">SHOSHO</text>
      <text x="${leadX}" y="${hero ? 109 : 101}" text-anchor="middle" class="illo__tick" fill="#D6FFFD" fill-opacity="0.68">3-TIER WORKSPACE</text>
      <text x="${edgePad}" y="62" class="illo__tick" fill="#D6FFFD" fill-opacity="0.68">FIG. 01 · ASOTERIK</text>
      <text x="${W - edgePad}" y="${H - 46}" text-anchor="end" class="illo__tick" fill="#92B36B">INTAKE · GATE · CRM</text>
    </g>
  </svg>`;
}

// ── 2. Namekart × RBP Finivis — Swiss Risograph & Copperplate Engraving ─
function renderRbpMegoforex(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const ox = hero ? 600 : 400;
  const p = (k) => `${idPrefix}-${k}`;

  // Stacked data sheets (100K+ daily records) on left side
  const sheetP = makeIso(ox - 208, 382, 22);
  const sheets = [0, 1, 2, 3, 4, 5].map((i) => isoBox(
    sheetP, -2.1, -1.6, i * 0.42, 4.2, 3.2, 0.16, {
      top: i === 5 ? '#FAF5E9' : '#ECE3CF',
      left: i % 2 === 0 ? '#1D4B8F' : '#2C5EA8',
      right: '#C48A2C',
      stroke: '#1B1C19',
      sw: 0.75,
    },
  )).join('');

  // Central isometric mechanical domain-sorting press
  const pressP = makeIso(ox - 10, 358, 24);
  const pressBody = isoBox(pressP, -2.4, -2.1, 0, 4.8, 4.2, 0.55, {
    top: '#D49B3E', left: '#9F6B1E', right: '#C48A2C', stroke: '#1B1C19', sw: 1,
  });
  const pressColL = isoBox(pressP, -2.1, -1.85, 0.55, 0.8, 3.7, 3.35, {
    top: '#E0A94B', left: '#1D4B8F', right: '#8E5E16', stroke: '#1B1C19', sw: 0.9,
  });
  const pressColR = isoBox(pressP, 1.3, -1.85, 0.55, 0.8, 3.7, 3.35, {
    top: '#E0A94B', left: '#8E5E16', right: '#C48A2C', stroke: '#1B1C19', sw: 0.9,
  });
  const pressCap = isoBox(pressP, -2.35, -2.05, 3.9, 4.7, 4.1, 0.65, {
    top: '#E7B458', left: '#9C691C', right: '#C48A2C', stroke: '#1B1C19', sw: 1,
  });

  // Ranked gold tokens stack emerging on right
  const tokP = makeIso(ox + 188, 344, 21.5);
  const tokenHeights = [2.5, 1.85, 1.3, 0.85];
  const tokens = tokenHeights.map((h, i) => isoBox(
    tokP, -1.1 + i * 0.95, -0.5 + i * 0.12, 0, 0.72, 1.35, h, {
      top: i === 0 ? '#E8B654' : '#D49B3E',
      left: i === 0 ? '#C83B2B' : '#96651A',
      right: '#1D4B8F',
      stroke: '#1B1C19',
      sw: 0.8,
    },
  )).join('');

  // Converging optical funnel rays (rendered cleanly in front of left press frame!)
  const rayStartX = ox - 150;
  const lensX = ox - 14;
  const slitX = ox + 60;
  const rays = [-54, -27, 0, 27, 54].map((dy, i) => (
    `<path d="M${rayStartX},${284 + dy} C${ox - 92},${284 + dy} ${lensX - 42},${284 + dy * 0.24} ${slitX},${284 + (i - 2) * 8}" stroke="${i === 2 ? '#C83B2B' : '#1D4B8F'}" stroke-width="${i === 2 ? 2.2 : 1.35}" fill="none"/>`
  )).join('');

  const compX = ox + 220;
  const compY = 434;

  const heroBands = hero ? `
    <rect x="64" y="54" width="1072" height="36" fill="url(#${p('hatch')})" fill-opacity="0.22" stroke="#1D4B8F" stroke-opacity="0.45" stroke-width="0.9"/>
    <text x="160" y="77" class="illo__label-ink" fill="#1B1C19">SWISS PRESS · PLATE 02</text>
    <text x="1040" y="77" text-anchor="end" class="illo__tick-ink" fill="#C83B2B">NAMEKART · RBP FINIVIS</text>
    <g stroke="#1D4B8F" stroke-opacity="0.35" stroke-width="1">
      <line x1="138" y1="126" x2="138" y2="472"/>
      <line x1="1062" y1="126" x2="1062" y2="472"/>
    </g>
    <text x="160" y="494" class="illo__tick-ink" fill="#1D4B8F">01 FILTER · 02 SCORE · 03 PRICE · 04 VERIFY</text>` : '';

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Swiss risograph and copperplate engraving illustration of 100K+ daily domain records funneling through a mechanical sorting press into ranked gold tokens and an outbound compass node">
    <defs>
      <pattern id="${p('hatch')}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#1D4B8F" stroke-width="1.35" stroke-opacity="0.52"/>
      </pattern>
      <pattern id="${p('xhatch')}" width="9" height="9" patternUnits="userSpaceOnUse">
        <path d="M0,9L9,0M0,0L9,9" stroke="#1D4B8F" stroke-width="0.85" stroke-opacity="0.32"/>
      </pattern>
      <linearGradient id="${p('paper')}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F7F2E7"/>
        <stop offset="100%" stop-color="#ECE4D2"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#${p('paper')})"/>
    <rect x="${hero ? 44 : 24}" y="24" width="${W - (hero ? 88 : 48)}" height="${H - 48}" fill="none" stroke="#1D4B8F" stroke-opacity="0.28" stroke-width="1"/>

    <rect x="${ox - 310}" y="128" width="160" height="334" fill="url(#${p('hatch')})" opacity="0.45"/>
    <rect x="${ox + 150}" y="136" width="155" height="230" fill="url(#${p('xhatch')})" opacity="0.42"/>
    <line x1="${hero ? 64 : 44}" y1="454" x2="${W - (hero ? 64 : 44)}" y2="454" stroke="#1D4B8F" stroke-width="1.1" stroke-opacity="0.45"/>
    ${heroBands}

    <path d="${cropMarks(hero ? 56 : 36, 36, W - (hero ? 112 : 72), H - 72, 22)}" stroke="#C83B2B" stroke-width="2" fill="none"/>
    <g stroke="#C83B2B" stroke-width="1.2" fill="none">
      <circle cx="${ox}" cy="58" r="6"/><path d="M${ox - 12},58H${ox + 12}M${ox},46V70"/>
      <circle cx="${ox}" cy="${H - 58}" r="6"/><path d="M${ox - 12},${H - 58}H${ox + 12}M${ox},${H - 70}V${H - 46}"/>
    </g>

    <g class="illo__layer-base">
      ${sheets}
      <line x1="${n1(sheetP(0, -1.6, 2.5)[0])}" y1="${n1(sheetP(0, -1.6, 2.5)[1])}" x2="${n1(sheetP(0, -1.6, 2.5)[0])}" y2="190" stroke="#1B1C19" stroke-width="0.9" stroke-dasharray="3 3"/>
      <rect x="${ox - 270}" y="152" width="112" height="36" fill="#C48A2C" stroke="#1B1C19" stroke-width="1.2"/>
      <text x="${ox - 214}" y="176" text-anchor="middle" class="illo__label-ink" fill="#F4EFE2">100K+</text>
      <text x="${ox - 214}" y="142" text-anchor="middle" class="illo__tick-ink" fill="#1D4B8F">DAILY RECORDS</text>
    </g>

    <g class="illo__layer-mid">
      ${pressBody}
      ${pressColL}
      ${pressColR}
      ${pressCap}
      ${rays}

      <!-- 4 precision aperture slits -->
      <g fill="#F4EFE2" stroke="#1B1C19" stroke-width="1.1">
        <rect x="${slitX - 3}" y="250" width="6" height="22"/>
        <rect x="${slitX - 3}" y="278" width="6" height="22"/>
        <rect x="${slitX - 3}" y="306" width="6" height="22"/>
        <rect x="${slitX + 10}" y="264" width="6" height="38" fill="#C83B2B"/>
      </g>

      <g class="illo__float">
        <ellipse cx="${lensX}" cy="284" rx="28" ry="56" fill="#F4EFE2" fill-opacity="0.82" stroke="#1D4B8F" stroke-width="2.4"/>
        <ellipse cx="${lensX}" cy="284" rx="18" ry="38" fill="none" stroke="#C48A2C" stroke-width="1.8"/>
        <ellipse cx="${lensX}" cy="284" rx="8" ry="17" fill="#1D4B8F" fill-opacity="0.22" stroke="#C83B2B" stroke-width="1.6"/>
      </g>
    </g>

    <g class="illo__float-soft">
      ${tokens}
      <text x="${ox + 216}" y="216" text-anchor="middle" class="illo__tick-ink" fill="#1B1C19">RANKED</text>
      <text x="${ox + 216}" y="232" text-anchor="middle" class="illo__tick-ink" fill="#C83B2B">SHORTLIST</text>
    </g>

    <g transform="translate(${compX},${compY})">
      <circle r="34" fill="#F4EFE2" stroke="#1D4B8F" stroke-width="1.6"/>
      <circle r="24" fill="none" stroke="#1D4B8F" stroke-width="0.9" stroke-dasharray="3 3"/>
      <path d="M-38,0H38M0,-38V38" stroke="#1D4B8F" stroke-width="0.9"/>
      <polygon points="0,-24 6,0 0,-5 -6,0" fill="#C83B2B" transform="rotate(38)"/>
      <polygon points="0,24 6,0 0,5 -6,0" fill="#1D4B8F" transform="rotate(38)"/>
      <circle r="3.4" fill="#1B1C19"/>
    </g>
    <path d="M${ox + 88},286 L${compX - 36},${compY}" stroke="#C83B2B" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>

    <text x="${hero ? 1040 : 744}" y="${H - 44}" text-anchor="end" class="illo__tick-ink" fill="#1D4B8F">FIND · REACH · ROUTE · CONVERT</text>
    <text x="${hero ? 160 : 56}" y="114" class="illo__tick-ink" fill="#C83B2B">FIG. 02 · RISOGRAPH</text>
  </svg>`;
}

// ── 3A. Amarys & Hygge Home, Manali — Alpine Woodblock Sanctuary ────────
function renderAmarysHygge(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const ox = hero ? 600 : 400;
  const p = (k) => `${idPrefix}-${k}`;

  const L = makeIso(ox + 18, 396, 25);
  const stoneBase = isoBox(L, -2.5, -1.9, -0.35, 5.0, 3.8, 0.72, {
    top: '#D7CEBC', left: '#9A8E7A', right: '#B8AC97', stroke: '#232420', sw: 0.9,
  });
  const walls = isoBox(L, -2.15, -1.55, 0.37, 4.3, 3.1, 1.95, {
    top: '#B6774B', left: '#6D3E21', right: '#955832', stroke: '#232420', sw: 0.9,
  });

  const woodLines = [0.85, 1.32, 1.8].map((z) => {
    const a = L(-2.15, 1.55, z);
    const b = L(2.15, 1.55, z);
    const c = L(2.15, -1.55, z);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}L${n1(c[0])},${n1(c[1])}`;
  }).join('');

  const eFL = L(-2.55, 1.95, 2.25);
  const eFR = L(2.55, 1.95, 2.25);
  const eBR = L(2.55, -1.95, 2.25);
  const eBL = L(-2.55, -1.95, 2.25);
  const rFront = L(0, 1.95, 3.92);
  const rBack = L(0, -1.95, 3.92);
  const gLeft = L(-2.15, 1.55, 2.32);
  const gRight = L(2.15, 1.55, 2.32);
  const gPeak = L(0, 1.55, 3.74);

  const win1 = [L(2.16, -0.95, 1.65), L(2.16, -0.2, 1.65), L(2.16, -0.2, 0.9), L(2.16, -0.95, 0.9)];
  const win2 = [L(2.16, 0.25, 1.65), L(2.16, 1.0, 1.65), L(2.16, 1.0, 0.9), L(2.16, 0.25, 0.9)];
  const winL = [L(-1.15, 1.56, 1.62), L(-0.25, 1.56, 1.62), L(-0.25, 1.56, 0.92), L(-1.15, 1.56, 0.92)];
  const door = [L(0.45, 1.56, 1.48), L(1.22, 1.56, 1.48), L(1.22, 1.56, 0.37), L(0.45, 1.56, 0.37)];
  const muntin = (a, b, c, d) => {
    const m1 = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
    const m2 = [(c[0] + d[0]) * 0.5, (c[1] + d[1]) * 0.5];
    const m3 = [(a[0] + d[0]) * 0.5, (a[1] + d[1]) * 0.5];
    const m4 = [(b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5];
    return `M${n1(m1[0])},${n1(m1[1])}L${n1(m2[0])},${n1(m2[1])}M${n1(m3[0])},${n1(m3[1])}L${n1(m4[0])},${n1(m4[1])}`;
  };
  const winMuntins = muntin(...win1) + muntin(...win2) + muntin(...winL);

  const contours = [0, 1, 2, 3, 4].map((i) => {
    const y = 398 + i * 26;
    return `M0,${y} C${W * 0.24},${y - 24 + i * 5} ${W * 0.44},${y + 18} ${W * 0.62},${y - 12} S${W * 0.86},${y + 20} ${W},${y - 8}`;
  }).map((d, i) => `<path d="${d}" fill="none" stroke="#3F5C4A" stroke-opacity="${(0.3 - i * 0.03).toFixed(2)}" stroke-width="1.15"/>`).join('');

  const pines = [
    pineTree(ox - 208, 412, 118, 54, '#2E5442', '#1A3529'),
    pineTree(ox - 160, 424, 96, 44, '#4B715C', '#29493A'),
    pineTree(ox - 122, 408, 72, 34, '#284B3B', '#162C22'),
    pineTree(ox + 188, 418, 128, 58, '#2C5140', '#1A3529'),
    pineTree(ox + 236, 434, 88, 40, '#4B715C', '#29493A'),
    pineTree(ox + 148, 396, 68, 32, '#345D49', '#1B362A'),
    ...(hero ? [
      pineTree(198, 438, 134, 62, '#2C5140', '#1A3529'),
      pineTree(256, 452, 92, 42, '#4B715C', '#29493A'),
      pineTree(954, 440, 122, 56, '#284B3B', '#162C22'),
      pineTree(1012, 456, 86, 38, '#4D735E', '#2A4A3B'),
    ] : []),
  ].join('');

  const chim = isoBox(L, -1.65, -0.75, 3.05, 0.56, 0.56, 1.32, {
    top: '#D7CEBC', left: '#827764', right: '#A89C87', stroke: '#232420', sw: 0.85,
  });

  const badgeX = hero ? 972 : 668;
  const badgeY = 128;
  const edgePad = hero ? 160 : 44;

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Alpine woodblock paper-cut sanctuary depicting Himalayan peaks, topographic contours, pine canopy, and the isometric cedar mountain lodge of Amarys and Hygge Home in Manali">
    <defs>
      <linearGradient id="${p('sky')}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F5EEE1"/>
        <stop offset="56%" stop-color="#F2DFC5"/>
        <stop offset="100%" stop-color="#EBD0B3"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#${p('sky')})"/>
    <circle cx="${ox - 135}" cy="136" r="54" fill="#E69A6B" fill-opacity="0.34"/>
    <circle cx="${ox - 135}" cy="136" r="34" fill="#F7C78C" fill-opacity="0.82"/>

    <g>
      <polygon points="0,338 ${ox - 260},168 ${ox - 108},276 ${ox + 64},142 ${ox + 265},294 ${W},198 ${W},420 0,420" fill="#5B788E"/>
      <polygon points="${ox - 260},168 ${ox - 210},232 ${ox - 108},276" fill="#435E72"/>
      <polygon points="${ox + 64},142 ${ox + 108},224 ${ox + 265},294" fill="#435E72"/>
      <polygon points="${ox + 64},142 ${ox + 4},196 ${ox + 58},194" fill="#F5EEE1" fill-opacity="0.92"/>
      <polygon points="${ox - 260},168 ${ox - 306},212 ${ox - 252},208" fill="#F5EEE1" fill-opacity="0.85"/>

      <polygon points="0,368 ${ox - 310},242 ${ox - 78},314 ${ox + 168},232 ${ox + 390},326 ${W},268 ${W},460 0,460" fill="#6F8F79"/>
      <polygon points="${ox - 310},242 ${ox - 208},310 ${ox - 78},314" fill="#54725E"/>
      <polygon points="${ox + 168},232 ${ox + 278},302 ${ox + 390},326" fill="#54725E"/>

      <path d="M0,382 C${W * 0.25},348 ${W * 0.55},374 ${W},356 L${W},${H} L0,${H} Z" fill="#EFE6D5"/>
      ${contours}
    </g>

    <path d="M${ox - 108},${H + 8} C${ox - 68},504 ${ox - 28},484 ${ox - 6},468 C${ox + 14},452 ${ox + 44},446 ${ox + 48},434" stroke="#C9BFA9" stroke-width="26" stroke-linecap="round" fill="none"/>
    <path d="M${ox - 108},${H + 8} C${ox - 68},504 ${ox - 28},484 ${ox - 6},468 C${ox + 14},452 ${ox + 44},446 ${ox + 48},434" stroke="#F5EEE1" stroke-width="18" stroke-dasharray="12 10" stroke-linecap="round" fill="none"/>

    <g class="illo__layer-base">${pines}</g>

    <g class="illo__float-soft">
      ${stoneBase}
      ${walls}
      <path d="${woodLines}" stroke="#3F2414" stroke-opacity="0.48" stroke-width="0.9" fill="none"/>
      <polygon points="${pts([gLeft, gRight, gPeak])}" fill="#824A28" stroke="#232420" stroke-width="0.9"/>
      ${chim}
      <path d="M${n1(L(-1.35, -0.45, 4.45)[0])},${n1(L(-1.35, -0.45, 4.45)[1] - 4)} C${n1(L(-1.35, -0.45, 4.45)[0] + 10)},${n1(L(-1.35, -0.45, 4.45)[1] - 24)} ${n1(L(-1.35, -0.45, 4.45)[0] - 8)},${n1(L(-1.35, -0.45, 4.45)[1] - 40)} ${n1(L(-1.35, -0.45, 4.45)[0] + 12)},${n1(L(-1.35, -0.45, 4.45)[1] - 58)}" stroke="#F5EEE1" stroke-width="5" stroke-opacity="0.76" stroke-linecap="round" fill="none"/>
      <polygon points="${pts([eFL, rFront, rBack, eBL])}" fill="#C45D3A" stroke="#232420" stroke-width="1"/>
      <polygon points="${pts([rFront, eFR, eBR, rBack])}" fill="#9B4326" stroke="#232420" stroke-width="1"/>
      <line x1="${n1(rFront[0])}" y1="${n1(rFront[1])}" x2="${n1(rBack[0])}" y2="${n1(rBack[1])}" stroke="#F5EEE1" stroke-width="2" stroke-opacity="0.7"/>
      <polygon points="${pts(win1)}" fill="#F6C45D" stroke="#232420" stroke-width="1"/>
      <polygon points="${pts(win2)}" fill="#F6C45D" stroke="#232420" stroke-width="1"/>
      <polygon points="${pts(winL)}" fill="#FFD980" stroke="#232420" stroke-width="1"/>
      <path d="${winMuntins}" stroke="#4D2915" stroke-width="1.15" stroke-opacity="0.82"/>
      <polygon points="${pts(door)}" fill="#4D2915" stroke="#232420" stroke-width="1"/>
      <circle cx="${n1(L(1.06, 1.57, 0.88)[0])}" cy="${n1(L(1.06, 1.57, 0.88)[1])}" r="2.2" fill="#F6C45D"/>
    </g>

    <!-- Crisp static emblem: MakeMyTrip Hidden Gem of the Year -->
    <g transform="translate(${badgeX},${badgeY})">
      <polygon points="0,-52 52,0 0,52 -52,0" fill="#1A3529" stroke="#C45D3A" stroke-width="2.2"/>
      <polygon points="0,-43 43,0 0,43 -43,0" fill="none" stroke="#F5EEE1" stroke-opacity="0.58" stroke-width="1"/>
      <path d="M0,-22 L4,-8 L16,-12 L6,-2 L16,7 L4,3 L0,15 L-4,3 L-16,7 L-6,-2 L-16,-12 L-4,-8 Z" fill="#F6C45D" transform="scale(0.68) translate(0,-14)"/>
      <text y="12" text-anchor="middle" class="illo__tick-ink" fill="#F5EEE1" style="font-size:10px;letter-spacing:.08em">HIDDEN</text>
      <text y="25" text-anchor="middle" class="illo__tick-ink" fill="#F6C45D" style="font-size:10px;letter-spacing:.12em">GEM</text>
    </g>

    <rect x="${hero ? 42 : 22}" y="22" width="${W - (hero ? 84 : 44)}" height="${H - 44}" fill="none" stroke="#1A3529" stroke-opacity="0.4" stroke-width="1.2"/>
    <text x="${edgePad}" y="58" class="illo__label-ink" fill="#1A3529">AMARYS &amp; HYGGE</text>
    <text x="${edgePad}" y="75" class="illo__tick-ink" fill="#C45D3A">KULLU – MANALI · HP</text>
    <text x="${W - edgePad}" y="${H - 42}" text-anchor="end" class="illo__tick-ink" fill="#1A3529">MAKEMYTRIP · HIDDEN GEM OF THE YEAR</text>
  </svg>`;
}

// ── 3B. Laxmi Eent Udyog, Pilani — Terracotta Industrial Blueprint ──────
function renderLaxmiEent(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const ox = hero ? 536 : 362;
  const P = makeIso(ox, 378, hero ? 24 : 23);
  const p = (k) => `${idPrefix}-${k}`;

  // Tapered brick kiln chimney positioned left-of-center
  const plinth = isoBox(P, -4.4, -2.5, 0, 3.0, 3.0, 0.8, {
    top: '#C95A33', left: '#6F2A14', right: '#9E3E1F', stroke: '#F4E7D8', sw: 0.75,
  });
  const chB = (x, y) => P(-2.9 + x, -1.0 + y, 0.8);
  const chT = (x, y) => P(-2.9 + x * 0.56, -1.0 + y * 0.56, 9.2);

  const chLeft = [chB(-1.05, 1.05), chB(1.05, 1.05), chT(1.05, 1.05), chT(-1.05, 1.05)];
  const chRight = [chB(1.05, -1.05), chB(1.05, 1.05), chT(1.05, 1.05), chT(1.05, -1.05)];
  const chBandPaths = [0.18, 0.36, 0.54, 0.72, 0.88].map((t) => {
    const k = 1 - t * 0.44;
    const z = 0.8 + t * 8.4;
    const a = P(-2.9 - 1.05 * k, -1.0 + 1.05 * k, z);
    const b = P(-2.9 + 1.05 * k, -1.0 + 1.05 * k, z);
    const c = P(-2.9 + 1.05 * k, -1.0 - 1.05 * k, z);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}L${n1(c[0])},${n1(c[1])}`;
  }).join('');
  const chCrownTop = P(-2.9, -1.0, 9.2);

  // Drying shed canopy spanning midground
  const r0 = P(0.15, -3.1, 3.05);
  const r1 = P(4.25, -3.1, 3.05);
  const r2 = P(4.25, -0.5, 2.2);
  const r3 = P(0.15, -0.5, 2.2);
  const shedPosts = [
    [P(0.4, -2.85, 0), P(0.4, -2.85, 2.95)], [P(4.0, -2.85, 0), P(4.0, -2.85, 2.95)],
    [P(4.0, -0.75, 0), P(4.0, -0.75, 2.25)], [P(0.4, -0.75, 0), P(0.4, -0.75, 2.25)],
  ].map(([a, b]) => `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`).join('');

  // Coursed isometric brick stacks clearly spaced along the yard
  let stacks = '';
  const stackOrigins = [
    [-0.1, 0.9, 4],
    [2.1, 0.75, 3],
    [0.5, 2.65, 2],
  ];
  stackOrigins.forEach(([sx, sy, rows]) => {
    for (let r = 0; r < rows; r += 1) {
      stacks += isoBox(P, sx, sy, r * 0.44, 1.7, 1.15, 0.37, {
        top: r === rows - 1 ? '#E36A3E' : '#C9542C',
        left: r % 2 === 0 ? '#782B13' : '#8E351A',
        right: r % 2 === 0 ? '#9E3E1F' : '#B84B28',
        stroke: '#F4E7D8',
        sw: 0.48,
      });
    }
  });

  // Loading ramp & clean dispatch track arrow extending right into open margin
  const rampA = P(3.9, 0.55, 0.6);
  const rampB = P(3.9, 1.85, 0.6);
  const rampC = P(6.5, 1.85, 0);
  const rampD = P(6.5, 0.55, 0);
  const rampF = P(3.9, 1.85, 0);
  const arrowTail = P(4.2, 1.2, 0.58);
  const arrowTip = P(7.1, 1.2, 0.05);

  const labelX = hero ? 878 : 614;
  const labelY = hero ? 278 : 264;
  const edgePad = hero ? 160 : 52;

  const heroTitleBlock = hero ? `
    <g stroke="#5C8FA8" fill="none">
      <rect x="814" y="388" width="236" height="104" stroke-opacity="0.68" stroke-width="1"/>
      <line x1="814" y1="424" x2="1050" y2="424" stroke-opacity="0.48"/>
      <text x="832" y="412" class="illo__label" fill="#F4E7D8" stroke="none">LAXMI EENT</text>
      <text x="832" y="450" class="illo__tick" fill="#E36A3E" stroke="none">15,000+ / DAY</text>
      <text x="832" y="472" class="illo__tick" fill="#7BA8BF" stroke="none">70–80 FLOOR · PILANI</text>
    </g>
    <g transform="translate(216,196)" stroke="#5C8FA8" fill="none" stroke-opacity="0.62">
      <circle r="44" stroke-dasharray="4 4"/>
      <rect x="-24" y="-24" width="48" height="48"/>
      <circle r="14" stroke="#E36A3E" stroke-opacity="0.92"/>
      <text y="64" text-anchor="middle" class="illo__tick" fill="#7BA8BF" stroke="none">PLAN · FLUE</text>
    </g>` : '';

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Terracotta isometric industrial drafting blueprint of Laxmi Eent Udyog brick kiln chimney, drying shed, coursed brick stacks, and 15,000+ per day dispatch ramp">
    <defs>
      <linearGradient id="${p('board')}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#281A16"/>
        <stop offset="100%" stop-color="#1B100D"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#${p('board')})"/>

    <!-- Enhanced slate-blue orthographic drafting grid -->
    <path d="${isoGridPath(P, -5.5, -4, 0, 13, 9, 1)}" stroke="#5C8FA8" stroke-opacity="0.28" stroke-width="0.9" fill="none"/>
    <path d="${cropMarks(hero ? 52 : 28, 28, W - (hero ? 104 : 56), H - 56, 20)}" stroke="#5C8FA8" stroke-opacity="0.62" stroke-width="1.25" fill="none"/>
    ${heroTitleBlock}

    <g class="illo__layer-base">
      <path d="${shedPosts}" stroke="#7BA8BF" stroke-width="2.2"/>
      <polygon points="${pts([r0, r1, r2, r3])}" fill="#9E3E1F" stroke="#F4E7D8" stroke-width="1"/>
      <polygon points="${pts([r3, r2, P(4.25, -0.5, 2.06), P(0.15, -0.5, 2.06)])}" fill="#692714" stroke="#F4E7D8" stroke-width="0.6"/>
      <path d="${[0.8, 1.6, 2.4, 3.2, 3.9].map((x) => `M${n1(P(x, -3.1, 3.05)[0])},${n1(P(x, -3.1, 3.05)[1])}L${n1(P(x, -0.5, 2.2)[0])},${n1(P(x, -0.5, 2.2)[1])}`).join('')}" stroke="#F4E7D8" stroke-opacity="0.38" stroke-width="0.95"/>
    </g>

    <g class="illo__layer-mid">
      ${plinth}
      <polygon points="${pts(chLeft)}" fill="#9E3E1F" stroke="#F4E7D8" stroke-width="0.95" stroke-linejoin="round"/>
      <polygon points="${pts(chRight)}" fill="#E36A3E" stroke="#F4E7D8" stroke-width="0.95" stroke-linejoin="round"/>
      <path d="${chBandPaths}" stroke="#F4E7D8" stroke-opacity="0.72" stroke-width="1.15" fill="none"/>
      <ellipse cx="${n1(chCrownTop[0])}" cy="${n1(chCrownTop[1])}" rx="15" ry="7.5" fill="#2A1A15" stroke="#F4E7D8" stroke-width="1.35"/>
      <ellipse cx="${n1(chCrownTop[0])}" cy="${n1(chCrownTop[1] - 20)}" rx="22" ry="9" fill="none" stroke="#F4E7D8" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="3 4"/>
      <ellipse cx="${n1(chCrownTop[0])}" cy="${n1(chCrownTop[1] - 40)}" rx="32" ry="12" fill="none" stroke="#5C8FA8" stroke-opacity="0.52" stroke-width="1" stroke-dasharray="4 5"/>
      <path d="M${n1(chB(-1.05, 1.05)[0] - 22)},${n1(chB(-1.05, 1.05)[1])}V${n1(chCrownTop[1])}" stroke="#5C8FA8" stroke-width="1.1"/>
      <path d="M${n1(chB(-1.05, 1.05)[0] - 30)},${n1(chB(-1.05, 1.05)[1])}H${n1(chB(-1.05, 1.05)[0] - 14)}M${n1(chB(-1.05, 1.05)[0] - 30)},${n1(chCrownTop[1])}H${n1(chB(-1.05, 1.05)[0] - 14)}" stroke="#5C8FA8" stroke-width="1.1"/>
    </g>

    <g class="illo__float-soft">${stacks}</g>

    <!-- Loading ramp & dispatch arrow (clear unobstructed foreground right) -->
    <g class="illo__float">
      <polygon points="${pts([rampA, rampB, rampC, rampD])}" fill="#E36A3E" fill-opacity="0.34" stroke="#F4E7D8" stroke-width="1.05"/>
      <polygon points="${pts([rampB, rampC, rampF])}" fill="#692714" stroke="#F4E7D8" stroke-width="0.9"/>
      <line x1="${n1(arrowTail[0])}" y1="${n1(arrowTail[1])}" x2="${n1(arrowTip[0])}" y2="${n1(arrowTip[1])}" stroke="#F4E7D8" stroke-width="2.4" stroke-linecap="square"/>
      <polyline points="${n1(arrowTip[0] - 12)},${n1(arrowTip[1] - 10)} ${n1(arrowTip[0])},${n1(arrowTip[1])} ${n1(arrowTip[0] - 13)},${n1(arrowTip[1] + 5)}" fill="none" stroke="#F4E7D8" stroke-width="2.4"/>
    </g>

    <!-- Clean unobstructed callout linked to dispatch tip with leader rule -->
    <line x1="${n1(arrowTip[0] - 6)}" y1="${n1(arrowTip[1] - 8)}" x2="${labelX}" y2="${labelY + 14}" stroke="#E36A3E" stroke-opacity="0.72" stroke-width="1" stroke-dasharray="3 4"/>
    <circle cx="${n1(arrowTip[0] - 6)}" cy="${n1(arrowTip[1] - 8)}" r="2.8" fill="#E36A3E"/>
    <text x="${labelX}" y="${labelY - 12}" text-anchor="middle" class="illo__label" fill="#F4E7D8">15,000+</text>
    <text x="${labelX}" y="${labelY + 4}" text-anchor="middle" class="illo__tick" fill="#E36A3E">BRICKS / DAY</text>

    <text x="${edgePad}" y="60" class="illo__tick" fill="#7BA8BF">FIG. 04 · KILN DRAFTING</text>
    ${!hero ? `<text x="${W - 52}" y="${H - 44}" text-anchor="end" class="illo__tick" fill="#7BA8BF">PILANI · 70–80 FLOOR</text>` : ''}
  </svg>`;
}

// ── 4A. Toto Infotainment — Prussian Cyanotype & Botanical Manuscript ───
function fernFrond(ox, oy, flip = 1) {
  const s = flip;
  const d = `M${ox},${oy} Q${ox + 26 * s},${oy - 110} ${ox + 12 * s},${oy - 232}`;
  const leaflets = [];
  for (let i = 1; i <= 8; i += 1) {
    const t = i / 9;
    const x = ox + (26 * 2 * (1 - t) * t + 12 * t * t) * s;
    const y = oy - t * 232;
    const len = (1 - t * 0.56) * 38;
    leaflets.push(
      `M${n1(x)},${n1(y)} Q${n1(x - len * 0.55 * s)},${n1(y - 11)} ${n1(x - len * s)},${n1(y - 22)} Q${n1(x - len * 0.4 * s)},${n1(y - 3)} ${n1(x)},${n1(y)}`,
      `M${n1(x)},${n1(y)} Q${n1(x + len * 0.52 * s)},${n1(y - 12)} ${n1(x + len * 0.9 * s)},${n1(y - 24)} Q${n1(x + len * 0.36 * s)},${n1(y - 4)} ${n1(x)},${n1(y)}`,
    );
  }
  return `<path d="${d}" stroke="#DFB85C" stroke-width="1.35" fill="none" stroke-opacity="0.9"/>`
    + `<path d="${leaflets.join('')}" fill="#F3ECDD" fill-opacity="0.18" stroke="#F3ECDD" stroke-width="1" stroke-opacity="0.88"/>`;
}

function renderTotoInfotainment(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const ox = hero ? 574 : 388;
  const P = makeIso(ox, 384, 27);
  const p = (k) => `${idPrefix}-${k}`;

  const coverBot = isoBox(P, -3.2, -2.1, -0.25, 6.4, 4.2, 0.36, {
    top: '#1E3F63', left: '#0A1A2B', right: '#152F4B', stroke: '#DFB85C', sw: 1,
  });
  const pages = isoBox(P, -3.0, -1.9, 0.11, 6.0, 3.8, 0.92, {
    top: '#F3ECDD', left: '#C9C0AD', right: '#E4DAC5', stroke: '#0E2238', sw: 0.72,
  });
  // Crisp brass clasps along front codex edge
  const clasps = [-1.4, 0.8].map((x) => {
    const a = P(x, 1.92, 0.18);
    const b = P(x + 0.48, 1.92, 0.18);
    const c = P(x + 0.48, 1.92, 0.95);
    const d = P(x, 1.92, 0.95);
    return `<polygon points="${pts([a, b, c, d])}" fill="#DFB85C" stroke="#0E2238" stroke-width="0.6"/>`;
  }).join('');

  const pageLeftRules = [-1.9, -1.1, -0.3, 0.5, 1.3].map((y) => {
    const a = P(-2.45, y * 0.72, 1.04);
    const b = P(-0.42, y * 0.72, 1.04);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }).join('');
  const pageRightRules = [-1.6, -0.8, 0.0, 0.8].map((y) => {
    const a = P(0.55, y * 0.72, 1.04);
    const b = P(2.45, y * 0.72, 1.04);
    return `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`;
  }).join('');
  const spineLine = `M${n1(P(0, -1.9, 1.04)[0])},${n1(P(0, -1.9, 1.04)[1])}L${n1(P(0, 1.9, 1.04)[0])},${n1(P(0, 1.9, 1.04)[1])}`;

  // Abstract modular lesson cards (strictly zero fake script!)
  const card1 = `<g transform="translate(${ox - 124},158) rotate(-11)">
    <rect width="78" height="100" rx="3" fill="#173452" stroke="#F3ECDD" stroke-width="1.4"/>
    <circle cx="39" cy="36" r="16" fill="none" stroke="#DFB85C" stroke-width="1.4"/>
    <path d="M18,68H60M18,78H50" stroke="#F3ECDD" stroke-width="2" stroke-opacity="0.72"/>
  </g>`;
  const card2 = `<g transform="translate(${ox - 40},118)">
    <rect width="82" height="108" rx="3" fill="#F3ECDD" stroke="#DFB85C" stroke-width="1.7"/>
    <polygon points="41,22 57,42 41,62 25,42" fill="#1C426A" stroke="#0E2238" stroke-width="1"/>
    <path d="M18,76H64M18,86H52" stroke="#0E2238" stroke-width="2.1" stroke-opacity="0.72"/>
  </g>`;
  const card3 = `<g transform="translate(${ox + 56},154) rotate(11)">
    <rect width="78" height="100" rx="3" fill="#173452" stroke="#F3ECDD" stroke-width="1.4"/>
    <path d="M18,48L29,29L41,41L54,22L61,38" fill="none" stroke="#DFB85C" stroke-width="1.85"/>
    <path d="M18,68H60M18,78H46" stroke="#F3ECDD" stroke-width="2" stroke-opacity="0.72"/>
  </g>`;

  // Offline handheld device slab with abstract tile UI
  const devP = makeIso(hero ? ox + 224 : ox + 186, 376, 22);
  const device = isoBox(devP, -1.0, -1.7, 0, 2.0, 3.4, 0.36, {
    top: '#1E436B', left: '#0A1A2B', right: '#152E4A', stroke: '#DFB85C', sw: 1.3,
  }) + `<polygon points="${pts([devP(-0.75, -1.25, 0.37), devP(0.75, -1.25, 0.37), devP(0.75, 1.05, 0.37), devP(-0.75, 1.05, 0.37)])}" fill="#0E2238" stroke="#F3ECDD" stroke-width="0.95"/>`
    + `<polygon points="${pts([devP(-0.45, -0.75, 0.38), devP(0.45, -0.75, 0.38), devP(0.45, -0.15, 0.38), devP(-0.45, -0.15, 0.38)])}" fill="#DFB85C" fill-opacity="0.78"/>`
    + `<polygon points="${pts([devP(-0.45, 0.15, 0.38), devP(0.45, 0.15, 0.38), devP(0.45, 0.65, 0.38), devP(-0.45, 0.65, 0.38)])}" fill="#F3ECDD" fill-opacity="0.4"/>`
    + `<circle cx="${n1(devP(0, 1.38, 0.37)[0])}" cy="${n1(devP(0, 1.38, 0.37)[1])}" r="3" fill="#DFB85C"/>`;

  const heroTaxonomy = hero ? `
    <g transform="translate(888,150)" stroke="#F3ECDD" fill="none" stroke-opacity="0.66">
      <circle cx="52" cy="18" r="10" stroke="#DFB85C" stroke-width="1.5"/>
      <path d="M52,28V66M14,66H90M14,66V94M52,66V94M90,66V94" stroke-width="1.15"/>
      <rect x="2" y="94" width="24" height="32" rx="2"/><rect x="40" y="94" width="24" height="32" rx="2"/><rect x="78" y="94" width="24" height="32" rx="2"/>
      <text x="52" y="152" text-anchor="middle" class="illo__tick" fill="#DFB85C" stroke="none">TAXONOMY</text>
    </g>` : '';

  const edgePad = hero ? 160 : 52;

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Prussian cyanotype botanical manuscript plate showing fern engravings flanking an isometric archival codex unfolding into modular lesson cards and an offline handheld device">
    <defs>
      <radialGradient id="${p('wash')}" cx="50%" cy="46%" r="65%">
        <stop offset="0%" stop-color="#193C63"/>
        <stop offset="68%" stop-color="#0E2238"/>
        <stop offset="100%" stop-color="#081524"/>
      </radialGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="url(#${p('wash')})"/>

    <rect x="${hero ? 42 : 24}" y="24" width="${W - (hero ? 84 : 48)}" height="${H - 48}" fill="none" stroke="#F3ECDD" stroke-opacity="0.58" stroke-width="1.2"/>
    <rect x="${hero ? 52 : 34}" y="34" width="${W - (hero ? 104 : 68)}" height="${H - 68}" fill="none" stroke="#F3ECDD" stroke-opacity="0.24" stroke-width="0.9"/>
    <path d="${cropMarks(hero ? 36 : 18, 18, W - (hero ? 72 : 36), H - 36, 20)}" stroke="#DFB85C" stroke-width="1.8" fill="none"/>

    ${fernFrond(hero ? 174 : 104, 444, 1)}
    ${fernFrond(hero ? W - 174 : W - 104, 444, -1)}
    ${heroTaxonomy}

    <circle cx="${ox}" cy="296" r="176" fill="none" stroke="#F3ECDD" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="2 5"/>

    <g class="illo__layer-base">
      ${coverBot}
      ${pages}
      ${clasps}
      <path d="${spineLine}" stroke="#DFB85C" stroke-width="1.6"/>
      <path d="${pageLeftRules}" stroke="#0E2238" stroke-opacity="0.48" stroke-width="1.6" stroke-linecap="round"/>
      <path d="${pageRightRules}" stroke="#1D4B8F" stroke-opacity="0.48" stroke-width="1.6" stroke-linecap="round"/>
    </g>

    <g class="illo__float">
      ${card1}
      ${card3}
      ${card2}
    </g>

    <path d="M${ox + 88},288 C${ox + 142},264 ${ox + 162},290 ${hero ? ox + 212 : ox + 174},336" stroke="#DFB85C" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>
    <g class="illo__float-soft">${device}</g>

    <text x="${ox}" y="68" text-anchor="middle" class="illo__label" fill="#F3ECDD">TOTO INFOTAINMENT</text>
    <text x="${edgePad}" y="${H - 46}" class="illo__tick" fill="#DFB85C">TOTOPARA · BTP</text>
    <text x="${W - edgePad}" y="${H - 46}" text-anchor="end" class="illo__tick" fill="#F3ECDD">WEB + APK · OFFLINE</text>
  </svg>`;
}

// ── 4B. TFPS, IIT Kharagpur — 35mm Amber Cinema Projection Room ─────────
function renderTfps(mode, idPrefix) {
  const hero = mode === 'hero';
  const W = hero ? 1200 : 800;
  const H = 560;
  const p = (k) => `${idPrefix}-${k}`;

  const cw = hero ? 142 : 84;
  const curtainL = `<path d="M0,0H${cw}C${cw - 18},136 ${cw - 34},288 ${cw - 10},560H0Z" fill="#7D2020"/>`
    + `<path d="M0,0H${cw * 0.66}C${cw * 0.56},150 ${cw * 0.44},300 ${cw * 0.6},560H0Z" fill="#A83232"/>`
    + `<path d="M18,0C28,150 20,330 30,560M${cw * 0.42},0C${cw * 0.34},170 ${cw * 0.4},340 ${cw * 0.32},560M${cw * 0.78},0C${cw * 0.68},150 ${cw * 0.76},330 ${cw * 0.66},560" stroke="#E8B85A" stroke-opacity="0.22" stroke-width="1" fill="none"/>`;
  const curtainR = `<g transform="translate(${W},0) scale(-1,1)">${curtainL}</g>`;

  const projX = hero ? 290 : 186;
  const projY = 398;
  const PP = makeIso(projX, projY, 21);
  const stand = isoBox(PP, -1.25, -0.8, -2.5, 2.5, 1.6, 2.5, {
    top: '#3B2F28', left: '#1E1612', right: '#2D231E', stroke: '#E8B85A', sw: 0.7,
  });
  const body = isoBox(PP, -1.55, -0.95, 0, 3.1, 1.9, 1.75, {
    top: '#524238', left: '#271E19', right: '#3A2E27', stroke: '#E8B85A', sw: 0.9,
  });
  const lensX = projX + 46;
  const lensY = projY - 36;

  const scr = hero
    ? [[694, 108], [998, 152], [998, 344], [694, 376]]
    : [[456, 114], [690, 148], [690, 314], [456, 346]];

  // Projected landscape silhouette inside screen frame (pure woodcut craft)
  const scrCx = (scr[0][0] + scr[1][0]) * 0.5;
  const scrHorizonL = scr[3][1] - 48;
  const scrHorizonR = scr[2][1] - 48;
  const scrPeak = [scrCx + 24, scr[0][1] + 92];

  const irisX = hero ? 534 : 374;
  const irisY = 148;
  const blades = Array.from({ length: 8 }, (_, i) => (
    `<path d="M0,-32 L18,-10 L-8,-14 Z" fill="#2A1F18" stroke="#E8B85A" stroke-width="1.15" transform="rotate(${i * 45})"/>`
  )).join('');

  // Exact quadratic Bezier midpoint formula so sprockets & dividers hug the rail
  const filmY0 = 472;
  const filmCy = filmY0 - 60;
  const filmY2 = filmY0 + 8;
  const filmH = 54;
  const qy = (t) => (1 - t) * (1 - t) * filmY0 + 2 * (1 - t) * t * filmCy + t * t * filmY2;
  const perfCount = hero ? 22 : 15;
  const perfs = Array.from({ length: perfCount }, (_, i) => {
    const t = (i + 0.5) / perfCount;
    const x = t * W - 5.5;
    const yTop = qy(t);
    return `<rect x="${n1(x)}" y="${n1(yTop + 5)}" width="11" height="7" rx="1" fill="#19120E" stroke="#E8B85A" stroke-opacity="0.48" stroke-width="0.6"/>`
      + `<rect x="${n1(x)}" y="${n1(yTop + filmH - 12)}" width="11" height="7" rx="1" fill="#19120E" stroke="#E8B85A" stroke-opacity="0.48" stroke-width="0.6"/>`;
  }).join('');
  const divBars = Array.from({ length: hero ? 10 : 7 }, (_, i) => {
    const t = (i + 1) / (hero ? 11 : 8);
    const x = n1(t * W);
    const yTop = qy(t);
    return `M${x},${n1(yTop + 14)}V${n1(yTop + filmH - 14)}`;
  }).join('');

  const filmPathTop = `M0,${filmY0} Q${W * 0.5},${filmCy} ${W},${filmY2}`;
  const filmPathBot = `M0,${filmY0 + filmH} Q${W * 0.5},${filmCy + filmH} ${W},${filmY2 + filmH}`;
  const filmBand = `${filmPathTop} L${W},${filmY2 + filmH} Q${W * 0.5},${filmCy + filmH} 0,${filmY0 + filmH}Z`;

  const reel1 = PP(-0.75, 0, 2.75);
  const reel2 = PP(0.65, -0.35, 3.0);
  const spokes = (cx, cy, r) => [0, 60, 120].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `M${n1(cx - Math.cos(rad) * r)},${n1(cy - Math.sin(rad) * r)}L${n1(cx + Math.cos(rad) * r)},${n1(cy + Math.sin(rad) * r)}`;
  }).join('');

  const textPad = hero ? 166 : cw + 26;

  return `<svg class="illo__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Warm 35mm amber cinema woodcut screening room featuring crimson side curtains, isometric vintage projector, volumetric amber light cone, mechanical iris aperture, and sweeping filmstrip">
    <defs>
      <linearGradient id="${p('beam')}" x1="0" y1="1" x2="1" y2="0.2">
        <stop offset="0%" stop-color="#F6D78F" stop-opacity="0.58"/>
        <stop offset="55%" stop-color="#E8B85A" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="#E8B85A" stop-opacity="0.06"/>
      </linearGradient>
    </defs>

    <rect width="${W}" height="${H}" fill="#19120E"/>
    <rect x="${cw}" y="22" width="${W - cw * 2}" height="${H - 44}" fill="#140E0B" stroke="#E8B85A" stroke-opacity="0.22" stroke-width="1"/>

    <g transform="translate(${irisX},${irisY})">
      <g class="illo__iris">
        <circle r="38" fill="none" stroke="#E8B85A" stroke-opacity="0.48" stroke-width="1.2"/>
        ${blades}
        <circle r="11" fill="#E8B85A" fill-opacity="0.2" stroke="#E8B85A" stroke-width="1.2"/>
      </g>
    </g>

    <polygon points="${lensX},${lensY - 9} ${scr[0][0]},${scr[0][1]} ${scr[3][0]},${scr[3][1]} ${lensX},${lensY + 9}" fill="url(#${p('beam')})"/>
    <polygon points="${lensX},${lensY - 4} ${scr[0][0]},${scr[0][1] + 54} ${scr[3][0]},${scr[3][1] - 54} ${lensX},${lensY + 4}" fill="#F6D78F" fill-opacity="0.12"/>
    <line x1="${lensX}" y1="${lensY}" x2="${scr[0][0]}" y2="${(scr[0][1] + scr[3][1]) * 0.5}" stroke="#F6D78F" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="6 8"/>

    <g class="illo__float">
      <polygon points="${pts(scr)}" fill="#261A12" stroke="#E8B85A" stroke-width="2"/>
      <polygon points="${pts(scr)}" fill="#E8B85A" fill-opacity="0.12"/>
      <circle cx="${n1(scrCx - 28)}" cy="${n1((scr[0][1] + scr[3][1]) * 0.42)}" r="22" fill="#E8B85A" fill-opacity="0.82"/>
      <polygon points="${scr[0][0]},${scrHorizonL} ${n1(scrPeak[0] - 54)},${n1(scrPeak[1] + 24)} ${n1(scrPeak[0])},${n1(scrPeak[1])} ${scr[1][0]},${scrHorizonR} ${scr[2][0]},${scr[2][1]} ${scr[3][0]},${scr[3][1]}" fill="#1B120C" fill-opacity="0.72"/>
      <path d="M${scr[0][0] + 14},${scr[0][1] + 18}H${scr[0][0] + 34}M${scr[0][0] + 14},${scr[0][1] + 18}V${scr[0][1] + 34}" stroke="#F0E4CC" stroke-opacity="0.45" stroke-width="1"/>
    </g>

    <g class="illo__layer-mid">
      ${stand}
      ${body}
      <circle cx="${n1(reel1[0])}" cy="${n1(reel1[1])}" r="26" fill="#2A1F18" stroke="#E8B85A" stroke-width="2"/>
      <path d="${spokes(reel1[0], reel1[1], 21)}" stroke="#E8B85A" stroke-opacity="0.42" stroke-width="1.4"/>
      <circle cx="${n1(reel1[0])}" cy="${n1(reel1[1])}" r="6.5" fill="#E8B85A"/>
      <circle cx="${n1(reel2[0])}" cy="${n1(reel2[1])}" r="21" fill="#2A1F18" stroke="#E8B85A" stroke-width="1.8"/>
      <path d="${spokes(reel2[0], reel2[1], 16)}" stroke="#E8B85A" stroke-opacity="0.42" stroke-width="1.3"/>
      <circle cx="${n1(reel2[0])}" cy="${n1(reel2[1])}" r="5.5" fill="#E8B85A"/>
      <polygon points="${lensX - 18},${lensY - 11} ${lensX + 4},${lensY - 9} ${lensX + 4},${lensY + 9} ${lensX - 18},${lensY + 11}" fill="#C8933B" stroke="#19120E" stroke-width="1"/>
      <circle cx="${lensX + 4}" cy="${lensY}" r="7" fill="#F6D78F"/>
    </g>

    ${curtainL}
    ${curtainR}

    <g>
      <path d="${filmBand}" fill="#261B14"/>
      <path d="${filmPathTop}" stroke="#E8B85A" stroke-width="1.4" fill="none"/>
      <path d="${filmPathBot}" stroke="#E8B85A" stroke-width="1.4" fill="none"/>
      <path d="${divBars}" stroke="#E8B85A" stroke-opacity="0.28" stroke-width="1.2"/>
      ${perfs}
    </g>

    <text x="${textPad}" y="58" class="illo__label" fill="#F0E4CC">TFPS · IIT KGP</text>
    <text x="${W - textPad}" y="58" text-anchor="end" class="illo__tick" fill="#E8B85A">35MM · SCREENING</text>
    <text x="${W - textPad}" y="76" text-anchor="end" class="illo__tick" fill="#F0E4CC" fill-opacity="0.72">100+ · ₹2L+</text>
  </svg>`;
}

// ── Public API: renderIllustration ──────────────────────────────────────
const RENDERERS = {
  'shosho-asu': renderShoshoAsu,
  'rbp-megoforex': renderRbpMegoforex,
  'amarys-hygge': renderAmarysHygge,
  'laxmi-eent': renderLaxmiEent,
  'toto-infotainment': renderTotoInfotainment,
  tfps: renderTfps,
};

export function renderIllustration(projectId, { mode = 'card', idPrefix } = {}) {
  const safeMode = mode === 'hero' ? 'hero' : 'card';
  const key = RENDERERS[projectId] ? projectId : 'shosho-asu';
  const prefix = idPrefix || `illo-${key}-${safeMode}`;
  return `<div class="illo illo--${key} illo--${safeMode}">${RENDERERS[key](safeMode, prefix)}</div>`;
}

// ── Public API: renderLedgerEmblem (indices 0–4 matching STATS) ─────────
export function renderLedgerEmblem(index) {
  switch (index) {
    case 0: // 100,000+ Daily domain records — isometric domain funnel prism
      return `<svg class="ledger-emblem" viewBox="0 0 112 64" fill="none" aria-hidden="true" focusable="false">
        <path d="M10,12H24L54,32L24,52H10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.1"/>
        <path d="M10,14C32,14 40,32 76,32M10,23C34,23 42,32 76,32M10,32H76M10,41C34,41 42,32 76,32M10,50C32,50 40,32 76,32" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.2"/>
        <line x1="38" y1="10" x2="38" y2="24" stroke="currentColor" stroke-width="1.3"/>
        <line x1="38" y1="40" x2="38" y2="54" stroke="currentColor" stroke-width="1.3"/>
        <polygon points="88,18 102,32 88,46 74,32" fill="var(--accent)" fill-opacity="0.16" stroke="var(--accent)" stroke-width="1.5"/>
        <polygon points="88,24 96,32 88,40 80,32" fill="var(--accent)"/>
      </svg>`;
    case 1: { // 15,000+ Units a day — isometric brick pallet
      const P = makeIso(42, 42, 11.5);
      return `<svg class="ledger-emblem" viewBox="0 0 112 64" fill="none" aria-hidden="true" focusable="false">
        ${isoBox(P, -1.6, -1.2, 0, 3.2, 2.4, 0.35, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.16, stroke: 'currentColor', sw: 0.9 })}
        ${isoBox(P, -1.3, -0.95, 0.42, 1.25, 0.95, 0.65, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.34, stroke: 'currentColor', sw: 0.85 })}
        ${isoBox(P, 0.05, -0.95, 0.42, 1.25, 0.95, 0.65, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.48, stroke: 'currentColor', sw: 0.85 })}
        ${isoBox(P, -0.65, -0.45, 1.12, 1.4, 1.0, 0.68, { top: 'var(--accent)', left: 'var(--accent)', right: 'var(--accent)', op: 0.88, stroke: 'currentColor', sw: 0.6 })}
        <path d="M68,42H100M92,34L100,42L92,50" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="square"/>
      </svg>`;
    }
    case 2: { // 100+ People led — isometric crew formation grid
      const P = makeIso(56, 36, 9.5);
      let dots = '';
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          const [x, y] = P(c, r, 0);
          const lead = r === 0 && c === 0;
          dots += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${lead ? 4.4 : 2.1}" fill="${lead ? 'var(--accent)' : 'currentColor'}" fill-opacity="${lead ? 1 : Math.abs(r) + Math.abs(c) < 3 ? 0.82 : 0.38}"/>`;
        }
      }
      return `<svg class="ledger-emblem" viewBox="0 0 112 64" fill="none" aria-hidden="true" focusable="false">
        <path d="${isoRectPath(P, -2.6, -2.6, 0, 5.2, 5.2)}" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
        ${dots}
      </svg>`;
    }
    case 3: { // ₹2L+ Annual budget — stepped isometric monolith bars
      const P = makeIso(56, 52, 8.8);
      return `<svg class="ledger-emblem" viewBox="0 0 112 64" fill="none" aria-hidden="true" focusable="false">
        <line x1="12" y1="54" x2="100" y2="54" stroke="currentColor" stroke-opacity="0.32" stroke-width="1"/>
        ${isoBox(P, -3.4, -0.8, 0, 1.2, 1.2, 1.15, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.25, stroke: 'currentColor', sw: 0.6 })}
        ${isoBox(P, -1.6, -0.8, 0, 1.2, 1.2, 2.05, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.42, stroke: 'currentColor', sw: 0.6 })}
        ${isoBox(P, 0.2, -0.8, 0, 1.2, 1.2, 3.05, { top: 'currentColor', left: 'currentColor', right: 'currentColor', op: 0.62, stroke: 'currentColor', sw: 0.6 })}
        ${isoBox(P, 2.0, -0.8, 0, 1.25, 1.25, 4.35, { top: 'var(--accent)', left: 'var(--accent)', right: 'var(--accent)', op: 0.9, stroke: 'currentColor', sw: 0.5 })}
      </svg>`;
    }
    case 4: // 5.7K+ Organic audience built — ascending curve beacon
    default:
      return `<svg class="ledger-emblem" viewBox="0 0 112 64" fill="none" aria-hidden="true" focusable="false">
        <path d="M12,52H100M12,38H100M12,24H100" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>
        <path d="M14,50 C34,48 48,40 62,31 C74,23 82,16 90,14 L90,52 L14,52 Z" fill="currentColor" fill-opacity="0.09"/>
        <path d="M14,50 C34,48 48,40 62,31 C74,23 82,16 90,14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="90" cy="14" r="10" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1"/>
        <polygon points="90,7 97,14 90,21 83,14" fill="var(--accent)"/>
      </svg>`;
  }
}

// ── Public API: renderHeroPrismFallback (compact non-canvas fallback) ───
export function renderHeroPrismFallback() {
  const P = makeIso(120, 166, 22);
  return `<div class="hero-prism-fallback" role="img" aria-label="Isometric prism mark">
    <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="120" cy="120" r="96" stroke="#D6FFFD" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="3 6"/>
      ${isoBox(P, -2.5, -2.5, 0, 5.0, 5.0, 0.55, { top: '#2B322A', left: '#181C17', right: '#232821', stroke: '#D6FFFD', sw: 0.9 })}
      ${isoBox(P, -1.75, -1.75, 0.75, 3.5, 3.5, 1.35, { top: '#3B4B44', left: '#1F2824', right: '#2C3833', stroke: '#D6FFFD', sw: 1 })}
      <polygon points="${pts([P(0, 0, 5.15), P(-1.25, 0, 3.3), P(0, 1.25, 3.3)])}" fill="#F25AA8" stroke="#D6FFFD" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="${pts([P(0, 0, 5.15), P(0, 1.25, 3.3), P(1.25, 0, 3.3)])}" fill="#CC2D7A" stroke="#D6FFFD" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="${pts([P(0, 0, 5.15), P(1.25, 0, 3.3), P(0, -1.25, 3.3)])}" fill="#FFC9E5" stroke="#D6FFFD" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="${pts([P(0, 0, 2.2), P(-1.25, 0, 3.3), P(0, 1.25, 3.3)])}" fill="#8F1956" stroke="#D6FFFD" stroke-width="0.9" stroke-linejoin="round"/>
      <polygon points="${pts([P(0, 0, 2.2), P(0, 1.25, 3.3), P(1.25, 0, 3.3)])}" fill="#61103A" stroke="#D6FFFD" stroke-width="0.9" stroke-linejoin="round"/>
    </svg>
  </div>`;
}
