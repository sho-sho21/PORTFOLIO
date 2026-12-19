// Bespoke chapter-specific interactive craft labs for Shaurya Thakur's Portfolio v6.
// Exports:
//   - initHospitalityMaps()  mounts idempotently into every [data-hospitality-map]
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
// 1. HOSPITALITY EDITORIAL MAP ([data-hospitality-map])
//    Amarys & Hygge Home, Manali — Warm Archival Paper Genre
// ═══════════════════════════════════════════════════════════════

const HM_TOUCHPOINTS = [
  {
    id: 'identity',
    num: '01',
    short: 'Identity',
    title: 'Visual identity & brand system',
    touchpoint: 'Logo lockup, palette, typography & tone guide across Amarys & Hygge Home.',
    changed: 'Replaced fragmented, unbranded listings with one cohesive visual system built for boutique Himalayan stays.',
    impact: 'Both properties immediately read as intentional boutique stays rather than generic regional listings.',
    caption: 'Plate 01 · Monogram grid & archival palette',
    x: 118,
    y: 256,
    mx: 50,
    my: 118,
    labelDx: 0,
    labelDy: 30,
  },
  {
    id: 'website',
    num: '02',
    short: 'Website',
    title: 'The brand website',
    touchpoint: 'Direct discovery website presenting rooms, atmosphere & Manali–Kullu location.',
    changed: 'Built a clear, consistent web presence so guests could explore the stays outside crowded OTA feeds.',
    impact: 'Turned first-time search impressions into informed travellers arriving with trust already built.',
    caption: 'Plate 02 · Web layout & stay architecture',
    x: 236,
    y: 186,
    mx: 108,
    my: 88,
    labelDx: 0,
    labelDy: -27,
  },
  {
    id: 'menus',
    num: '03',
    short: 'Menus',
    title: 'In-house café menus',
    touchpoint: 'Printed in-house café & dining menus matching the property typography.',
    changed: 'Redesigned menus into the same archival paper grammar as the brand identity and website.',
    impact: 'Every table interaction reinforced the boutique craft guests noticed before booking.',
    caption: 'Plate 03 · Tri-fold dining menu spread',
    x: 344,
    y: 294,
    mx: 164,
    my: 132,
    labelDx: 0,
    labelDy: 30,
  },
  {
    id: 'brochure',
    num: '04',
    short: 'B2B brochure',
    title: 'Trade brochure for partners',
    touchpoint: 'Partner-ready B2B trade brochure for travel agents & group coordinators.',
    changed: 'Packaged rooms, experiences & property standards into one crisp, shareable leave-behind.',
    impact: 'Equipped trade partners to pitch Amarys & Hygge Home cleanly alongside established resorts.',
    caption: 'Plate 04 · Bi-fold partner trade dossier',
    x: 468,
    y: 212,
    mx: 222,
    my: 96,
    labelDx: 0,
    labelDy: -27,
  },
  {
    id: 'print',
    num: '05',
    short: 'Print',
    title: 'Printed guest materials',
    touchpoint: 'Keycard sleeves, welcome notes, room tags & physical stay collateral.',
    changed: 'Standardised concept-to-print production so every physical handout stayed on-brand.',
    impact: 'Created a cohesive tactile arrival and checkout memory inside the room.',
    caption: 'Plate 05 · Keycard sleeve & welcome stationery',
    x: 582,
    y: 312,
    mx: 278,
    my: 136,
    labelDx: 0,
    labelDy: 30,
  },
  {
    id: 'seo',
    num: '06',
    short: 'Local SEO',
    title: 'Google Business Profile',
    touchpoint: 'Local search profile, category alignment, photos & property information.',
    changed: 'Managed Google Business Profile local SEO actively to keep details accurate and discoverable.',
    impact: 'Put both properties clearly in front of travellers researching Manali & Kullu stays.',
    caption: 'Plate 06 · Local listing & map-pin anatomy',
    x: 696,
    y: 204,
    mx: 332,
    my: 92,
    labelDx: 0,
    labelDy: -27,
  },
  {
    id: 'loop',
    num: '07',
    short: 'Guest loop',
    title: 'Referrals, repeat stays & OTA reviews',
    touchpoint: 'Post-stay follow-up habits across direct guests and booking platforms.',
    changed: 'Built steady follow-up habits that invited honest reviews, referrals & return visits.',
    impact: 'Helped earn MakeMyTrip’s Hidden Gem of the Year, ahead of larger regional resorts.',
    caption: 'Plate 07 · Stay-to-review orbital cycle',
    x: 804,
    y: 278,
    mx: 382,
    my: 124,
    labelDx: -6,
    labelDy: 30,
  },
];

// Progressive SVG route connecting 01 -> 07 across the valley spread
const HM_ROUTE_D =
  'M 118 256 C 166 244, 184 196, 236 186 C 292 175, 294 282, 344 294 C 398 307, 412 224, 468 212 C 522 200, 534 306, 582 312 C 634 318, 646 212, 696 204 C 742 196, 756 268, 804 278';

function renderArtifactSvg(id) {
  switch (id) {
    case 'identity':
      return `
        <rect x="6" y="6" width="248" height="164" fill="#fbf8f1" stroke="#b5a68a" stroke-width="1"/>
        <line x1="6" y1="54" x2="254" y2="54" stroke="#d9d0be" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="6" y1="122" x2="254" y2="122" stroke="#d9d0be" stroke-width="0.7" stroke-dasharray="3 3"/>
        <line x1="130" y1="6" x2="130" y2="170" stroke="#d9d0be" stroke-width="0.7" stroke-dasharray="3 3"/>
        <rect x="26" y="24" width="88" height="84" fill="#ece7dc" stroke="#253c2f" stroke-width="1.2"/>
        <circle cx="70" cy="66" r="28" fill="none" stroke="#8f6b20" stroke-width="0.9" stroke-dasharray="2 2"/>
        <text x="70" y="75" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#253c2f" font-style="italic">A·H</text>
        <text x="70" y="100" text-anchor="middle" font-family="monospace" font-size="6.5" letter-spacing="1.4" fill="#6d5014">EST. MANALI</text>
        <rect x="138" y="26" width="96" height="20" fill="#253c2f"/>
        <text x="186" y="39" text-anchor="middle" font-family="monospace" font-size="7" letter-spacing="1.2" fill="#f4f0e6">PINE #253C2F</text>
        <rect x="138" y="52" width="46" height="18" fill="#ece7dc" stroke="#8f6b20" stroke-width="0.8"/>
        <rect x="188" y="52" width="46" height="18" fill="#b8281a"/>
        <rect x="138" y="76" width="96" height="18" fill="#8f6b20"/>
        <text x="186" y="88" text-anchor="middle" font-family="monospace" font-size="7" letter-spacing="1" fill="#fbf8f1">BRASS ACCENT</text>
        <text x="26" y="142" font-family="Georgia, serif" font-size="14" fill="#090908" font-style="italic">Amarys &amp; Hygge Home</text>
        <text x="26" y="156" font-family="monospace" font-size="7" letter-spacing="1.3" fill="#564e41">SERIF DISPLAY · MONO INDEX · ARCHIVAL GRID</text>
      `;

    case 'website':
      return `
        <rect x="14" y="14" width="232" height="148" rx="4" fill="#fbf8f1" stroke="#253c2f" stroke-width="1.3"/>
        <rect x="14" y="14" width="232" height="20" rx="4" fill="#ece7dc" stroke="#253c2f" stroke-width="1"/>
        <circle cx="26" cy="24" r="2.6" fill="#b8281a"/>
        <circle cx="36" cy="24" r="2.6" fill="#8f6b20"/>
        <circle cx="46" cy="24" r="2.6" fill="#253c2f"/>
        <rect x="64" y="19" width="120" height="10" rx="2" fill="#fbf8f1" stroke="#b5a68a" stroke-width="0.7"/>
        <text x="124" y="26.5" text-anchor="middle" font-family="monospace" font-size="6.2" fill="#564e41">amarys-hygge · manali</text>
        <rect x="24" y="42" width="212" height="62" fill="#dfe6df" stroke="#253c2f" stroke-width="0.8"/>
        <path d="M24 104 L62 66 L94 86 L138 56 L178 82 L212 64 L236 86 L236 104 Z" fill="#4f6e59" opacity="0.55"/>
        <path d="M24 104 L74 78 L116 92 L164 70 L204 88 L236 78 L236 104 Z" fill="#253c2f" opacity="0.78"/>
        <text x="36" y="64" font-family="Georgia, serif" font-size="14" fill="#18271f" font-style="italic">Stay quiet in the pines.</text>
        <rect x="24" y="112" width="212" height="18" rx="2" fill="#253c2f"/>
        <text x="34" y="123.5" font-family="monospace" font-size="6.5" letter-spacing="0.8" fill="#f4f0e6">CHECK-IN  ·  ROOMS  ·  CAFE  ·  LOCATION</text>
        <rect x="24" y="138" width="66" height="14" fill="#ece7dc" stroke="#b5a68a" stroke-width="0.7"/>
        <rect x="97" y="138" width="66" height="14" fill="#ece7dc" stroke="#b5a68a" stroke-width="0.7"/>
        <rect x="170" y="138" width="66" height="14" fill="#ece7dc" stroke="#b5a68a" stroke-width="0.7"/>
      `;

    case 'menus':
      return `
        <g transform="translate(18, 18)">
          <polygon points="0,8 74,0 74,136 0,144" fill="#ece7dc" stroke="#253c2f" stroke-width="1.1"/>
          <polygon points="74,0 150,8 150,144 74,136" fill="#fbf8f1" stroke="#253c2f" stroke-width="1.1"/>
          <polygon points="150,8 224,0 224,136 150,144" fill="#e6dfd0" stroke="#253c2f" stroke-width="1.1"/>
          <path d="M37 38 C32 48, 32 62, 37 76 M37 46 L27 40 M37 52 L48 45 M37 62 L26 58 M37 68 L47 62" fill="none" stroke="#253c2f" stroke-width="1.1" stroke-linecap="round"/>
          <text x="37" y="96" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#253c2f" font-style="italic">Café Menu</text>
          <line x1="20" y1="106" x2="54" y2="106" stroke="#8f6b20" stroke-width="0.8"/>
          <text x="37" y="118" text-anchor="middle" font-family="monospace" font-size="6" letter-spacing="1" fill="#6d5014">HYGGE HOME</text>
          <text x="112" y="24" text-anchor="middle" font-family="monospace" font-size="6.8" letter-spacing="1" fill="#b8281a">MORNING</text>
          <line x1="86" y1="36" x2="138" y2="36" stroke="#8f6b20" stroke-width="0.7" stroke-dasharray="1 2.5"/>
          <line x1="86" y1="50" x2="138" y2="50" stroke="#3b352c" stroke-width="1.2" opacity="0.5"/>
          <line x1="86" y1="62" x2="130" y2="62" stroke="#3b352c" stroke-width="1.2" opacity="0.35"/>
          <line x1="86" y1="74" x2="138" y2="74" stroke="#3b352c" stroke-width="1.2" opacity="0.5"/>
          <line x1="86" y1="90" x2="138" y2="90" stroke="#8f6b20" stroke-width="0.7"/>
          <text x="112" y="106" text-anchor="middle" font-family="monospace" font-size="6.8" letter-spacing="1" fill="#253c2f">HOT BREWS</text>
          <line x1="86" y1="118" x2="136" y2="118" stroke="#3b352c" stroke-width="1.1" opacity="0.45"/>
          <line x1="86" y1="129" x2="124" y2="129" stroke="#3b352c" stroke-width="1.1" opacity="0.35"/>
          <text x="187" y="28" text-anchor="middle" font-family="monospace" font-size="6.6" letter-spacing="1" fill="#253c2f">EVENING</text>
          <line x1="164" y1="42" x2="210" y2="42" stroke="#3b352c" stroke-width="1.1" opacity="0.45"/>
          <line x1="164" y1="54" x2="204" y2="54" stroke="#3b352c" stroke-width="1.1" opacity="0.35"/>
          <line x1="164" y1="66" x2="210" y2="66" stroke="#3b352c" stroke-width="1.1" opacity="0.45"/>
          <rect x="166" y="88" width="42" height="32" fill="none" stroke="#8f6b20" stroke-width="0.9"/>
          <text x="187" y="107" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" fill="#6d5014" font-style="italic">local</text>
        </g>
      `;

    case 'brochure':
      return `
        <g transform="translate(18, 22)">
          <polygon points="0,12 112,0 112,130 0,142" fill="#253c2f" stroke="#18271f" stroke-width="1.1"/>
          <polygon points="112,0 224,12 224,142 112,130" fill="#fbf8f1" stroke="#253c2f" stroke-width="1.1"/>
          <rect x="18" y="28" width="76" height="80" fill="none" stroke="#b08938" stroke-width="0.9"/>
          <text x="56" y="54" text-anchor="middle" font-family="monospace" font-size="6.8" letter-spacing="1.4" fill="#e8cf86">B2B TRADE</text>
          <text x="56" y="72" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#f4f0e6" font-style="italic">Partner</text>
          <text x="56" y="88" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#f4f0e6" font-style="italic">Dossier</text>
          <line x1="36" y1="98" x2="76" y2="98" stroke="#b08938" stroke-width="0.8"/>
          <rect x="128" y="22" width="80" height="44" fill="#dfe6df" stroke="#253c2f" stroke-width="0.8"/>
          <path d="M128 66 L154 42 L176 54 L208 32 L208 66 Z" fill="#4f6e59" opacity="0.65"/>
          <circle cx="174" cy="40" r="3" fill="#b8281a"/>
          <text x="128" y="82" font-family="monospace" font-size="6.5" letter-spacing="1" fill="#6d5014">TWO PROPERTIES · MANALI</text>
          <line x1="128" y1="92" x2="206" y2="92" stroke="#3b352c" stroke-width="1.1" opacity="0.45"/>
          <line x1="128" y1="102" x2="196" y2="102" stroke="#3b352c" stroke-width="1.1" opacity="0.35"/>
          <rect x="128" y="112" width="38" height="10" fill="#ece7dc" stroke="#8f6b20" stroke-width="0.7"/>
          <rect x="170" y="112" width="38" height="10" fill="#ece7dc" stroke="#8f6b20" stroke-width="0.7"/>
        </g>
      `;

    case 'print':
      return `
        <rect x="18" y="34" width="118" height="114" rx="2" fill="#253c2f" stroke="#18271f" stroke-width="1.2"/>
        <path d="M18 82 L136 82 L136 148 L18 148 Z" fill="#1e3126" stroke="#b08938" stroke-width="0.9"/>
        <rect x="34" y="54" width="86" height="44" rx="3" fill="#f4f0e6" stroke="#b08938" stroke-width="1"/>
        <text x="77" y="75" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#253c2f" font-style="italic">Welcome Home</text>
        <text x="77" y="87" text-anchor="middle" font-family="monospace" font-size="6" letter-spacing="1" fill="#6d5014">SUITE KEY</text>
        <g transform="translate(154, 18) rotate(8)">
          <polygon points="10,0 56,0 66,18 66,126 0,126 0,18" fill="#ece7dc" stroke="#253c2f" stroke-width="1.1"/>
          <circle cx="33" cy="14" r="5" fill="#fbf8f1" stroke="#8f6b20" stroke-width="1.2"/>
          <line x1="33" y1="9" x2="33" y2="-10" stroke="#8f6b20" stroke-width="1" stroke-dasharray="2 2"/>
          <text x="33" y="56" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="#253c2f" font-style="italic">A · H</text>
          <line x1="14" y1="68" x2="52" y2="68" stroke="#b8281a" stroke-width="0.9"/>
          <text x="33" y="82" text-anchor="middle" font-family="monospace" font-size="5.8" letter-spacing="0.9" fill="#564e41">MANALI</text>
          <text x="33" y="106" text-anchor="middle" font-family="monospace" font-size="5.5" letter-spacing="0.7" fill="#6d5014">ROOM TAG</text>
        </g>
      `;

    case 'seo':
      return `
        <rect x="20" y="16" width="220" height="144" rx="5" fill="#fbf8f1" stroke="#253c2f" stroke-width="1.2"/>
        <rect x="20" y="16" width="220" height="44" rx="5" fill="#dfe6df"/>
        <path d="M20 56 Q72 34, 126 48 T240 40" fill="none" stroke="#6c8b91" stroke-width="3" opacity="0.65"/>
        <circle cx="192" cy="36" r="10" fill="#b8281a" stroke="#f4f0e6" stroke-width="2"/>
        <circle cx="192" cy="36" r="3" fill="#f4f0e6"/>
        <text x="34" y="80" font-family="Georgia, serif" font-size="13" fill="#090908" font-style="italic">Amarys &amp; Hygge Home</text>
        <circle cx="179" cy="76" r="5" fill="#253c2f"/>
        <path d="M176.5 76 L178.3 77.8 L181.8 74.2" fill="none" stroke="#f4f0e6" stroke-width="1.3" stroke-linecap="round"/>
        <text x="34" y="94" font-family="monospace" font-size="6.4" letter-spacing="0.9" fill="#6d5014">GOOGLE BUSINESS · KULLU–MANALI</text>
        <rect x="34" y="104" width="58" height="16" rx="8" fill="#253c2f"/>
        <text x="63" y="114.5" text-anchor="middle" font-family="monospace" font-size="6.2" fill="#f4f0e6">DIRECTIONS</text>
        <rect x="98" y="104" width="52" height="16" rx="8" fill="#ece7dc" stroke="#8f6b20" stroke-width="0.8"/>
        <text x="124" y="114.5" text-anchor="middle" font-family="monospace" font-size="6.2" fill="#253c2f">WEBSITE</text>
        <rect x="156" y="104" width="70" height="16" rx="8" fill="#ece7dc" stroke="#b8281a" stroke-width="0.8"/>
        <text x="191" y="114.5" text-anchor="middle" font-family="monospace" font-size="6.2" fill="#b8281a">LOCAL SEO</text>
        <line x1="34" y1="134" x2="184" y2="134" stroke="#3b352c" stroke-width="1.4" opacity="0.32"/>
        <line x1="34" y1="145" x2="144" y2="145" stroke="#3b352c" stroke-width="1.4" opacity="0.24"/>
      `;

    case 'loop':
    default:
      return `
        <circle cx="130" cy="88" r="56" fill="none" stroke="#8f6b20" stroke-width="1.1" stroke-dasharray="4 3"/>
        <path d="M130 32 A56 56 0 0 1 186 88" fill="none" stroke="#253c2f" stroke-width="2"/>
        <path d="M186 88 A56 56 0 0 1 130 144" fill="none" stroke="#b8281a" stroke-width="2"/>
        <path d="M130 144 A56 56 0 0 1 74 88" fill="none" stroke="#253c2f" stroke-width="2"/>
        <g fill="#b8281a" transform="translate(88, 72)">
          <polygon points="8,0 10.2,5.6 16,6 11.6,9.8 13,15.5 8,12.4 3,15.5 4.4,9.8 0,6 5.8,5.6"/>
          <polygon points="25,0 27.2,5.6 33,6 28.6,9.8 30,15.5 25,12.4 20,15.5 21.4,9.8 17,6 22.8,5.6"/>
          <polygon points="42,0 44.2,5.6 50,6 45.6,9.8 47,15.5 42,12.4 37,15.5 38.4,9.8 34,6 39.8,5.6"/>
          <polygon points="59,0 61.2,5.6 67,6 62.6,9.8 64,15.5 59,12.4 54,15.5 55.4,9.8 51,6 56.8,5.6"/>
          <polygon points="76,0 78.2,5.6 84,6 79.6,9.8 81,15.5 76,12.4 71,15.5 72.4,9.8 68,6 73.8,5.6"/>
        </g>
        <text x="130" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#253c2f" font-style="italic">Hidden Gem Loop</text>
        <rect x="98" y="20" width="64" height="16" rx="8" fill="#253c2f"/>
        <text x="130" y="30.5" text-anchor="middle" font-family="monospace" font-size="6.4" letter-spacing="0.9" fill="#f4f0e6">STAY</text>
        <rect x="176" y="80" width="64" height="16" rx="8" fill="#b8281a"/>
        <text x="208" y="90.5" text-anchor="middle" font-family="monospace" font-size="6.4" letter-spacing="0.9" fill="#fbf8f1">REVIEW</text>
        <rect x="92" y="140" width="76" height="16" rx="8" fill="#ece7dc" stroke="#8f6b20" stroke-width="1"/>
        <text x="130" y="150.5" text-anchor="middle" font-family="monospace" font-size="6.2" letter-spacing="0.8" fill="#253c2f">REFERRAL</text>
        <rect x="18" y="80" width="64" height="16" rx="8" fill="#253c2f"/>
        <text x="50" y="90.5" text-anchor="middle" font-family="monospace" font-size="6.4" letter-spacing="0.9" fill="#f4f0e6">REPEAT</text>
      `;
  }
}

function buildHospitalityDesktopSvg(sealPathId, riverId) {
  const pinsSvg = HM_TOUCHPOINTS.map((tp, idx) => {
    const labelY = tp.labelDy > 0 ? tp.y + tp.labelDy : tp.y + tp.labelDy;
    const pillW = tp.short.length > 9 ? 98 : tp.short.length > 6 ? 82 : 68;
    const pillX = tp.x + tp.labelDx - pillW / 2;
    const isActive = idx === 0;
    return `
      <g
        class="hm__pin"
        role="button"
        tabindex="0"
        data-hm-pin="${idx}"
        aria-pressed="${isActive ? 'true' : 'false'}"
        aria-label="Touchpoint ${tp.num}: ${escapeHtml(tp.title)}"
      >
        <circle class="hm__pin-focus" cx="${tp.x}" cy="${tp.y}" r="22" fill="none" stroke="#b8281a" stroke-width="1.5" stroke-dasharray="3 2"/>
        <circle class="hm__pin-pulse" cx="${tp.x}" cy="${tp.y}" r="14" fill="none" stroke="#b8281a" stroke-width="1.6"/>
        <circle
          class="hm__pin-outer"
          cx="${tp.x}"
          cy="${tp.y}"
          r="13"
          fill="${isActive ? '#b8281a' : '#253c2f'}"
          stroke="${isActive ? '#f4f0e6' : '#c9a84c'}"
          stroke-width="2"
        />
        <text class="hm__pin-num" x="${tp.x}" y="${tp.y + 3.5}" text-anchor="middle" fill="#f4f0e6">${tp.num}</text>
        <g transform="translate(${pillX}, ${labelY - 10})">
          <rect
            class="hm__pin-label-bg"
            width="${pillW}"
            height="19"
            rx="3"
            fill="${isActive ? '#253c2f' : '#fbf8f1'}"
            stroke="${isActive ? '#253c2f' : '#8f6b20'}"
            stroke-width="1"
          />
          <text
            class="hm__pin-label-text"
            x="${pillW / 2}"
            y="13"
            text-anchor="middle"
            fill="${isActive ? '#f4f0e6' : '#1f2d25'}"
          >${escapeHtml(tp.short.toUpperCase())}</text>
        </g>
      </g>
    `;
  }).join('');

  // Pine conifer silhouettes drawn subtly across foreground ridge
  const conifers = [
    [54, 342, 0.9], [72, 348, 0.72], [186, 366, 0.85], [202, 370, 0.68],
    [408, 372, 0.78], [424, 366, 0.92], [656, 368, 0.8], [674, 364, 0.68],
    [846, 344, 0.86], [866, 350, 0.7],
  ]
    .map(
      ([cx, cy, s]) =>
        `<path d="M${cx} ${cy - 18 * s} L${cx - 6 * s} ${cy - 6 * s} L${cx - 2 * s} ${cy - 6 * s} L${cx - 8 * s} ${cy + 5 * s} L${cx + 8 * s} ${cy + 5 * s} L${cx + 2 * s} ${cy - 6 * s} L${cx + 6 * s} ${cy - 6 * s} Z" fill="#1e3126" opacity="0.72"/>`
    )
    .join('');

  return `
    <svg class="hm__svg hm__svg--desktop" viewBox="0 0 920 420" role="group" aria-label="Interactive topographic Himalayan valley map for Amarys and Hygge Home, Manali">
      <defs>
        <linearGradient id="hmSky-${sealPathId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f3ea"/>
          <stop offset="65%" stop-color="#eee8da"/>
          <stop offset="100%" stop-color="#e3dccb"/>
        </linearGradient>
        <path id="${sealPathId}" d="M 806 86 m -46, 0 a 46,46 0 1,1 92,0 a 46,46 0 1,1 -92,0"/>
        <path id="${riverId}" d="M 286 150 C 316 196, 362 214, 386 254 C 414 300, 444 338, 526 364 C 608 390, 672 396, 760 420"/>
      </defs>

      <!-- Archival Sky Ground -->
      <rect width="920" height="420" fill="url(#hmSky-${sealPathId})"/>

      <!-- Fine Lat/Long Graticule Grid -->
      <g stroke="#253c2f" stroke-opacity="0.08" stroke-width="0.75">
        <line x1="150" y1="0" x2="150" y2="420"/>
        <line x1="305" y1="0" x2="305" y2="420"/>
        <line x1="460" y1="0" x2="460" y2="420"/>
        <line x1="615" y1="0" x2="615" y2="420"/>
        <line x1="770" y1="0" x2="770" y2="420"/>
        <line x1="0" y1="105" x2="920" y2="105"/>
        <line x1="0" y1="210" x2="920" y2="210"/>
        <line x1="0" y1="315" x2="920" y2="315"/>
      </g>

      <!-- Fine Topographic Elevation Contour Rings -->
      <g fill="none" stroke="#8f6b20" stroke-opacity="0.22" stroke-width="0.9">
        <ellipse cx="220" cy="212" rx="142" ry="62" transform="rotate(-9 220 212)"/>
        <ellipse cx="220" cy="212" rx="112" ry="46" transform="rotate(-9 220 212)"/>
        <ellipse cx="220" cy="212" rx="80" ry="31" transform="rotate(-9 220 212)"/>
        <ellipse cx="668" cy="236" rx="164" ry="70" transform="rotate(7 668 236)"/>
        <ellipse cx="668" cy="236" rx="126" ry="50" transform="rotate(7 668 236)"/>
        <ellipse cx="668" cy="236" rx="88" ry="33" transform="rotate(7 668 236)"/>
      </g>

      <!-- Parallax Layer 1: Distant Dhauladhar Glacial Peaks -->
      <g class="hm__layer" data-parallax-depth="0.18">
        <path d="M0 212 L84 140 L148 168 L228 96 L302 152 L378 112 L448 160 L534 86 L618 144 L700 108 L792 162 L862 126 L920 172 L920 420 L0 420 Z" fill="#d7dbcf" opacity="0.72"/>
        <!-- Snowline ridge highlights -->
        <path d="M228 96 L248 134 L224 128 L206 146 Z M534 86 L556 126 L532 118 L512 140 Z M700 108 L718 138 L698 132 L682 148 Z" fill="#fbf8f1" opacity="0.86"/>
      </g>

      <!-- Parallax Layer 2: Mid Pir Panjal Mist Ridge -->
      <g class="hm__layer" data-parallax-depth="0.38">
        <path d="M0 258 L66 196 L154 232 L252 166 L342 222 L446 172 L552 228 L644 178 L750 226 L838 188 L920 232 L920 420 L0 420 Z" fill="#c0cab9" opacity="0.78"/>
        <path d="M0 258 L66 196 L154 232 L252 166 L342 222 L446 172 L552 228 L644 178 L750 226 L838 188 L920 232" fill="none" stroke="#6c806e" stroke-width="0.9" opacity="0.65"/>
      </g>

      <!-- Parallax Layer 3: Valley Pine Shoulder -->
      <g class="hm__layer" data-parallax-depth="0.6">
        <path d="M0 302 C92 264, 178 292, 274 260 C370 228, 466 286, 566 258 C668 228, 764 268, 920 248 L920 420 L0 420 Z" fill="#9fb09b" opacity="0.54"/>
        <!-- Fine ridge contours -->
        <path d="M0 318 C98 286, 194 312, 286 282 C384 252, 476 306, 578 278 C678 250, 770 288, 920 268" fill="none" stroke="#253c2f" stroke-opacity="0.2" stroke-width="0.9" stroke-dasharray="6 4"/>
      </g>

      <!-- Stylized Beas River Ribbon -->
      <g>
        <use href="#${riverId}" fill="none" stroke="#5c7e85" stroke-width="18" stroke-linecap="round" opacity="0.28"/>
        <use href="#${riverId}" fill="none" stroke="#4f7279" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
        <use href="#${riverId}" fill="none" stroke="#eef4f2" stroke-width="1.4" stroke-dasharray="8 10" stroke-linecap="round" opacity="0.72"/>
        <text x="412" y="346" font-family="Georgia, serif" font-style="italic" font-size="11.5" fill="#253c2f" opacity="0.82" transform="rotate(24 412 346)">Beas River</text>
      </g>

      <!-- Parallax Layer 4: Foreground Forest Floor -->
      <g class="hm__layer" data-parallax-depth="0.88">
        <path d="M0 356 C120 330, 224 378, 356 364 C490 350, 616 382, 748 360 C826 346, 874 342, 920 352 L920 420 L0 420 Z" fill="#253c2f" opacity="0.16"/>
        ${conifers}
      </g>

      <!-- Warm Engraved Compass Rose (Upper Left) -->
      <g transform="translate(82, 78)" aria-hidden="true">
        <circle r="34" fill="none" stroke="#8f6b20" stroke-width="0.9" opacity="0.65"/>
        <circle r="27" fill="none" stroke="#253c2f" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.55"/>
        <polygon points="0,-24 4,-4 0,0 -4,-4" fill="#b8281a"/>
        <polygon points="0,24 4,4 0,0 -4,4" fill="#253c2f" opacity="0.7"/>
        <polygon points="24,0 4,4 0,0 4,-4" fill="#253c2f" opacity="0.5"/>
        <polygon points="-24,0 -4,4 0,0 -4,-4" fill="#253c2f" opacity="0.5"/>
        <circle r="3" fill="#c9a84c" stroke="#253c2f" stroke-width="0.8"/>
        <text x="0" y="-39" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="#253c2f">N</text>
        <text x="41" y="3" text-anchor="middle" font-family="monospace" font-size="8" fill="#564e41">E</text>
        <text x="0" y="45" text-anchor="middle" font-family="monospace" font-size="8" fill="#564e41">S</text>
        <text x="-41" y="3" text-anchor="middle" font-family="monospace" font-size="8" fill="#564e41">W</text>
      </g>

      <!-- Rotating Embossed MakeMyTrip Hidden Gem Seal (Upper Right) -->
      <g aria-label="MakeMyTrip Hidden Gem of the Year seal">
        <circle cx="806" cy="86" r="59" fill="#f4f0e6" opacity="0.92" stroke="#8f6b20" stroke-width="1.2"/>
        <circle cx="806" cy="86" r="55" fill="none" stroke="#b8281a" stroke-width="1.1" stroke-dasharray="3 2.5"/>
        <g class="hm__seal-ring">
          <text font-family="monospace" font-size="8.6" font-weight="700" letter-spacing="1.65" fill="#b8281a">
            <textPath href="#${sealPathId}" startOffset="0%">MAKEMYTRIP · HIDDEN GEM OF THE YEAR · </textPath>
          </text>
        </g>
        <circle cx="806" cy="86" r="32" fill="#b8281a"/>
        <circle cx="806" cy="86" r="28" fill="none" stroke="#e8cf86" stroke-width="0.9"/>
        <polygon points="806,66 814,76 806,86 798,76" fill="#e8cf86"/>
        <text x="806" y="101" text-anchor="middle" font-family="monospace" font-size="8" font-weight="700" letter-spacing="1.4" fill="#fbf8f1">AWARD</text>
      </g>

      <!-- Editorial Valley Labels -->
      <text x="460" y="34" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#253c2f" opacity="0.88">Kullu – Manali Valley Spread · Dhauladhar Range</text>
      <text x="460" y="50" text-anchor="middle" font-family="monospace" font-size="9.5" letter-spacing="1.8" fill="#6d5014">32.24° N · 77.19° E · 2,050 M ELEV.</text>

      <!-- Route Path (Base Dashed + Active Progress) -->
      <path d="${HM_ROUTE_D}" fill="none" stroke="#8f6b20" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.65"/>
      <path class="hm__route-progress" pathLength="100" d="${HM_ROUTE_D}" fill="none" stroke="#b8281a" stroke-width="2.4" stroke-linecap="round"/>

      <!-- 7 Interactive Brass Pin Nodes -->
      <g>${pinsSvg}</g>

      <!-- Scale Bar (Bottom Left) -->
      <g transform="translate(26, 392)" aria-hidden="true">
        <line x1="0" y1="6" x2="96" y2="6" stroke="#253c2f" stroke-width="1.4"/>
        <line x1="0" y1="2" x2="0" y2="10" stroke="#253c2f" stroke-width="1.4"/>
        <line x1="48" y1="3" x2="48" y2="9" stroke="#253c2f" stroke-width="1.2"/>
        <line x1="96" y1="2" x2="96" y2="10" stroke="#253c2f" stroke-width="1.4"/>
        <text x="0" y="-2" font-family="monospace" font-size="8.5" font-weight="600" fill="#253c2f">0</text>
        <text x="48" y="-2" text-anchor="middle" font-family="monospace" font-size="8.5" fill="#564e41">2</text>
        <text x="96" y="-2" text-anchor="end" font-family="monospace" font-size="8.5" fill="#564e41">4 KM</text>
      </g>
    </svg>
  `;
}

function buildHospitalityMobileSvg(sealId) {
  const dots = HM_TOUCHPOINTS.map((tp, idx) => {
    const active = idx === 0;
    return `
      <g data-hm-mpin="${idx}" class="hm__pin">
        <circle cx="${tp.mx}" cy="${tp.my}" r="${active ? 9 : 6.5}" fill="${active ? '#b8281a' : '#253c2f'}" stroke="#f4f0e6" stroke-width="1.6"/>
        <text x="${tp.mx}" y="${tp.my + 3}" text-anchor="middle" font-family="monospace" font-size="7.5" font-weight="700" fill="#f4f0e6">${tp.num}</text>
      </g>
    `;
  }).join('');

  return `
    <svg class="hm__svg hm__svg--mobile" viewBox="0 0 420 180" role="img" aria-label="Compact Himalayan ridge spread for Amarys and Hygge Home with 7 touchpoints">
      <defs>
        <linearGradient id="hmmSky-${sealId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f3ea"/>
          <stop offset="100%" stop-color="#e5dece"/>
        </linearGradient>
      </defs>
      <rect width="420" height="180" fill="url(#hmmSky-${sealId})"/>
      <text x="16" y="24" font-family="Georgia, serif" font-style="italic" font-size="14" fill="#253c2f">Kullu – Manali Valley</text>
      <text x="16" y="39" font-family="monospace" font-size="9.5" letter-spacing="1.2" fill="#6d5014">32.24° N · 77.19° E</text>

      <!-- Compact embossed seal -->
      <g transform="translate(362, 34)">
        <circle r="24" fill="#b8281a" stroke="#8f6b20" stroke-width="1.5"/>
        <circle r="20" fill="none" stroke="#e8cf86" stroke-width="0.9" stroke-dasharray="2 2"/>
        <text x="0" y="-2" text-anchor="middle" font-family="monospace" font-size="6.8" font-weight="700" fill="#fbf8f1">HIDDEN</text>
        <text x="0" y="7" text-anchor="middle" font-family="monospace" font-size="6.8" font-weight="700" fill="#e8cf86">GEM</text>
      </g>

      <!-- Layered ridges -->
      <path d="M0 108 L54 68 L112 92 L176 58 L244 92 L308 66 L364 96 L420 76 L420 180 L0 180 Z" fill="#d1d7ca"/>
      <path d="M0 128 L66 94 L138 118 L218 82 L292 114 L360 92 L420 116 L420 180 L0 180 Z" fill="#aebda9"/>
      <path d="M0 148 C96 124, 192 152, 294 134 C350 124, 388 134, 420 138 L420 180 L0 180 Z" fill="#253c2f" opacity="0.22"/>
      <path d="M168 104 C188 128, 226 146, 286 180" fill="none" stroke="#4f7279" stroke-width="5" opacity="0.45"/>

      <!-- Connecting route -->
      <path d="M50 118 L108 88 L164 132 L222 96 L278 136 L332 92 L382 124" fill="none" stroke="#8f6b20" stroke-width="1.4" stroke-dasharray="4 3"/>
      ${dots}
    </svg>
  `;
}

function mountHospitalityMap(root) {
  if (root.dataset.hmReady === '1') return;
  root.dataset.hmReady = '1';

  const sealPathId = uid('hm-seal');
  const riverId = uid('hm-river');
  const mSealId = uid('hm-mseal');

  const pillsHtml = HM_TOUCHPOINTS.map(
    (tp, idx) => `
      <button
        type="button"
        class="hm__pill"
        data-hm-pill="${idx}"
        aria-pressed="${idx === 0 ? 'true' : 'false'}"
      >
        <span class="hm__pill-num">${tp.num}</span>
        <span>${escapeHtml(tp.short)}</span>
      </button>
    `
  ).join('');

  root.classList.add('clab', 'hm');
  root.setAttribute('data-theme', 'light');
  root.innerHTML = `
    <div class="hm__head">
      <div class="hm__eyebrow">
        <span class="hm__eyebrow-mark" aria-hidden="true"></span>
        <span>Amarys &amp; Hygge Home · Turnaround Atlas</span>
      </div>
      <div class="hm__coords">Manali · Kullu · 32.24° N · 77.19° E</div>
    </div>

    <div class="hm__stage">
      ${buildHospitalityDesktopSvg(sealPathId, riverId)}
      ${buildHospitalityMobileSvg(mSealId)}
      <div class="hm__stage-legend">
        <span><strong>7 touchpoints</strong> · concept to print &amp; local search</span>
        <span>Hover or click any brass pin · arrow keys navigate</span>
      </div>
    </div>

    <div class="hm__pills" role="group" aria-label="Amarys and Hygge Home brand touchpoints">
      ${pillsHtml}
    </div>

    <div class="hm__inspector" aria-live="polite" aria-atomic="true">
      <div class="hm__artifact-pane">
        <div class="hm__artifact-label">
          <span>Tactile Specimen</span>
          <span data-hm-plate>01 / 07</span>
        </div>
        <div class="hm__artifact-frame">
          <svg class="hm__artifact-svg" viewBox="0 0 260 176" aria-hidden="true" data-hm-artifact>
            ${renderArtifactSvg(HM_TOUCHPOINTS[0].id)}
          </svg>
        </div>
        <div class="hm__artifact-caption" data-hm-caption>${escapeHtml(HM_TOUCHPOINTS[0].caption)}</div>
      </div>

      <div class="hm__detail-pane">
        <div>
          <div class="hm__detail-head">
            <div>
              <div class="hm__step-kicker" data-hm-kicker>Touchpoint 01 of 07 · Identity</div>
              <h3 class="hm__detail-title" data-hm-title>${escapeHtml(HM_TOUCHPOINTS[0].title)}</h3>
            </div>
            <span class="hm__seal-chip">Hidden Gem · MakeMyTrip</span>
          </div>

          <dl class="hm__spec-grid" style="margin-top:14px">
            <div class="hm__spec">
              <dt>Touchpoint</dt>
              <dd data-hm-touchpoint>${escapeHtml(HM_TOUCHPOINTS[0].touchpoint)}</dd>
            </div>
            <div class="hm__spec">
              <dt>What changed</dt>
              <dd data-hm-changed>${escapeHtml(HM_TOUCHPOINTS[0].changed)}</dd>
            </div>
            <div class="hm__spec">
              <dt>Guest impact</dt>
              <dd data-hm-impact>${escapeHtml(HM_TOUCHPOINTS[0].impact)}</dd>
            </div>
          </dl>
        </div>

        <div class="hm__detail-foot">
          <div class="hm__nav">
            <button type="button" class="hm__nav-btn" data-hm-prev aria-label="Previous touchpoint">← Prev</button>
            <button type="button" class="hm__nav-btn" data-hm-next aria-label="Next touchpoint">Next →</button>
          </div>
          <span class="hm__note">Illustrative valley spread · verified deliverables</span>
        </div>
      </div>
    </div>
  `;

  const desktopPins = Array.from(root.querySelectorAll('[data-hm-pin]'));
  const mobilePins = Array.from(root.querySelectorAll('[data-hm-mpin]'));
  const pills = Array.from(root.querySelectorAll('[data-hm-pill]'));
  const routeProgress = root.querySelector('.hm__route-progress');
  const artifactSvg = root.querySelector('[data-hm-artifact]');
  const plateEl = root.querySelector('[data-hm-plate]');
  const captionEl = root.querySelector('[data-hm-caption]');
  const kickerEl = root.querySelector('[data-hm-kicker]');
  const titleEl = root.querySelector('[data-hm-title]');
  const tpEl = root.querySelector('[data-hm-touchpoint]');
  const changedEl = root.querySelector('[data-hm-changed]');
  const impactEl = root.querySelector('[data-hm-impact]');
  const prevBtn = root.querySelector('[data-hm-prev]');
  const nextBtn = root.querySelector('[data-hm-next]');
  const stage = root.querySelector('.hm__stage');
  const parallaxLayers = Array.from(root.querySelectorAll('[data-parallax-depth]'));

  let activeIdx = 0;

  function selectStep(nextIdx, { focus = false } = {}) {
    const count = HM_TOUCHPOINTS.length;
    activeIdx = ((nextIdx % count) + count) % count;
    const tp = HM_TOUCHPOINTS[activeIdx];

    desktopPins.forEach((pin, idx) => {
      const on = idx === activeIdx;
      pin.setAttribute('aria-pressed', on ? 'true' : 'false');
      const outer = pin.querySelector('.hm__pin-outer');
      const bg = pin.querySelector('.hm__pin-label-bg');
      const label = pin.querySelector('.hm__pin-label-text');
      if (outer) {
        outer.setAttribute('fill', on ? '#b8281a' : '#253c2f');
        outer.setAttribute('stroke', on ? '#f4f0e6' : '#c9a84c');
      }
      if (bg) {
        bg.setAttribute('fill', on ? '#253c2f' : '#fbf8f1');
        bg.setAttribute('stroke', on ? '#253c2f' : '#8f6b20');
      }
      if (label) {
        label.setAttribute('fill', on ? '#f4f0e6' : '#1f2d25');
      }
      if (focus && on) pin.focus();
    });

    mobilePins.forEach((mpin, idx) => {
      const on = idx === activeIdx;
      const circle = mpin.querySelector('circle');
      if (circle) {
        circle.setAttribute('r', on ? '9' : '6.5');
        circle.setAttribute('fill', on ? '#b8281a' : '#253c2f');
      }
    });

    pills.forEach((pill, idx) => {
      pill.setAttribute('aria-pressed', idx === activeIdx ? 'true' : 'false');
    });

    if (routeProgress) {
      const pct = (activeIdx / (count - 1)) * 100;
      routeProgress.style.strokeDashoffset = String(100 - pct);
    }

    if (artifactSvg) {
      if (prefersReducedMotion()) {
        artifactSvg.innerHTML = renderArtifactSvg(tp.id);
      } else {
        artifactSvg.classList.add('is-swapping');
        window.setTimeout(() => {
          artifactSvg.innerHTML = renderArtifactSvg(tp.id);
          artifactSvg.classList.remove('is-swapping');
        }, 120);
      }
    }

    if (plateEl) plateEl.textContent = `${tp.num} / 07`;
    if (captionEl) captionEl.textContent = tp.caption;
    if (kickerEl) kickerEl.textContent = `Touchpoint ${tp.num} of 07 · ${tp.short}`;
    if (titleEl) titleEl.textContent = tp.title;
    if (tpEl) tpEl.textContent = tp.touchpoint;
    if (changedEl) changedEl.textContent = tp.changed;
    if (impactEl) impactEl.textContent = tp.impact;
  }

  desktopPins.forEach((pin, idx) => {
    pin.addEventListener('click', () => selectStep(idx));
    pin.addEventListener('mouseenter', () => selectStep(idx));
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectStep(idx);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        selectStep(idx + 1, { focus: true });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        selectStep(idx - 1, { focus: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        selectStep(0, { focus: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        selectStep(HM_TOUCHPOINTS.length - 1, { focus: true });
      }
    });
  });

  mobilePins.forEach((mpin, idx) => {
    mpin.addEventListener('click', () => selectStep(idx));
  });

  pills.forEach((pill, idx) => {
    pill.addEventListener('click', () => selectStep(idx));
    pill.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (idx + 1) % pills.length;
        selectStep(next);
        pills[next].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + pills.length) % pills.length;
        selectStep(prev);
        pills[prev].focus();
      }
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => selectStep(activeIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => selectStep(activeIdx + 1));

  // Subtle GPU-only pointer parallax on the 4 mountain ridgelines
  if (stage && parallaxLayers.length && !prefersReducedMotion()) {
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyParallax = () => {
      rafId = 0;
      parallaxLayers.forEach((layer) => {
        const depth = parseFloat(layer.getAttribute('data-parallax-depth') || '0');
        const tx = (targetX * depth * 14).toFixed(2);
        const ty = (targetY * depth * 5).toFixed(2);
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
    };

    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth < 860) return;
      const rect = stage.getBoundingClientRect();
      targetX = (e.clientX - rect.left) / rect.width - 0.5;
      targetY = (e.clientY - rect.top) / rect.height - 0.5;
      if (!rafId) rafId = window.requestAnimationFrame(applyParallax);
    });

    stage.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(applyParallax);
    });
  }

  selectStep(0);
}

export function initHospitalityMaps() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-hospitality-map]').forEach(mountHospitalityMap);
}

// ═══════════════════════════════════════════════════════════════
// 2. KILN OPS BLUEPRINT LAB ([data-kiln-ops])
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
        <text x="${st.x + 12}" y="58" font-family="monospace" font-size="10.5" font-weight="700" fill="#dfc26e">${st.num}</text>
        <g transform="translate(${st.x + 41}, 54)">${renderStationGlyph(st.id)}</g>
        <text x="${st.cx}" y="118" text-anchor="middle" font-family="sans-serif" font-size="12.5" font-weight="700" fill="#ece7dc">${escapeHtml(st.name)}</text>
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

        <text x="546" y="209" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="#ff8570">UNRECONCILED</text>
        <text x="726" y="209" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="#ff8570">WEEK-END LAG</text>
      </g>

      <!-- ? Discrepancy Beacon Flags (Paper mode) -->
      <g class="ko__flag">
        <circle cx="546" cy="184" r="12" fill="#e63926" stroke="#ece7dc" stroke-width="1.5"/>
        <text x="546" y="188.5" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#ece7dc">?</text>
      </g>
      <g class="ko__flag">
        <circle cx="726" cy="184" r="12" fill="#e63926" stroke="#ece7dc" stroke-width="1.5"/>
        <text x="726" y="188.5" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#ece7dc">?</text>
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
