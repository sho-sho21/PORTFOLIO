// Build-time HTML renderers. vite.config.js calls renderPage() for every entry
// and injects the result, so each page ships as real, crawlable HTML.
import IMAGES from './images.json';
import {
  SITE, PROFILE, ASOTERIK, WALKTHROUGH_CHAPTERS, SHOSHO_FLOW, SHOSHO_STACK, SHOSHO_SHOTS, LENSES, PROJECTS, FILMS,
  STATS, MANIFESTO, TIMELINE, LAB, CONTACT_INTENTS, PAGES, projectById, nextProject,
} from './site.js';
import { PROJECT_GENRES, ledgerMark, DISCIPLINES } from '../js/core/ledger-marks.js';

const B = SITE.base;
const YEAR = 2026;

/* ───────────────────────── helpers ───────────────────────── */
export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const href = (path) => (/^(https?:|mailto:|tel:|#)/.test(path) ? path : B + path);
const ext = 'target="_blank" rel="noopener"';

const ICONS = {
  ne: '<path d="M7 17 17 7M9 7h8v8"/>',
  r: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  d: '<path d="M12 4v15M6 13l6 6 6-6"/>',
  up: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
export const icon = (name, cls = '') =>
  `<svg class="icon icon--${name} ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

const SHOSHO_MARK = `<svg class="shosho-mark" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><path fill="currentColor" d="M101.31,60.21C95.07,42.85 76.45,29.59 55.33,33.67C62.37,53.99 83.15,63.49 101.31,60.21ZM101.31,67.79C83.15,64.51 62.37,74.01 55.33,94.33C76.45,98.41 95.07,85.15 101.31,67.79ZM57.97,60.21C51.73,42.85 33.12,29.59 12,33.67C19.03,53.99 39.82,63.49 57.97,60.21ZM57.97,67.79C39.82,64.51 19.03,74.01 12,94.33C33.12,98.41 51.73,85.15 57.97,67.79Z"/><circle class="shosho-mark__dot" cx="107.87" cy="64" r="8.13"/></svg>`;

/** Responsive <picture>: WebP srcset + JPEG fallback, intrinsic size to prevent layout shift. */
export function pic(name, { alt = '', sizes = '100vw', cls = '', eager = false, low = false, pos = '' } = {}) {
  const m = IMAGES[name];
  if (!m) throw new Error(`Unknown image "${name}" (run npm run images)`);
  const srcset = m.widths.map((w) => `${B}img/${name}-${w}.webp ${w}w`).join(', ');
  const style = `--tone:${m.tone}${pos ? `;--pos:${pos}` : ''}`;
  // eager: hero images. low: below the fold but must be ready before it is seen (swipe tracks, hover previews).
  const load = eager ? 'fetchpriority="high" loading="eager"' : low ? 'fetchpriority="low" loading="eager"' : 'loading="lazy"';
  return `<picture class="pic ${cls}" style="${style}"><source type="image/webp" srcset="${srcset}" sizes="${sizes}"><img src="${B}img/${name}.jpg" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${load} decoding="async"></picture>`;
}

const btn = (label, url, { kind = 'primary', icon: ic = 'r', external = false, attrs = '' } = {}) =>
  `<a class="btn btn--${kind}" href="${href(url)}" ${external ? ext : ''} ${attrs}><span class="btn__label">${label}</span>${ic ? icon(ic, 'btn__icon') : ''}</a>`;

/** Art-directed graphic posters for work that has no honest photography. */
export function poster(kind) {
  if (kind === 'shosho') {
    return `<div class="poster poster--shosho" role="img" aria-label="SHOSHO by Asoterik">
      <div class="poster__grid" aria-hidden="true"></div>
      <div class="poster__glow" aria-hidden="true"></div>
      ${SHOSHO_MARK}
      <div class="poster__top mono"><span>SHOSHO</span><span>by Asoterik</span></div>
      <div class="poster__bottom"><span class="poster__line">Practical AI for growing businesses.</span><span class="mono">Reel 01 · 2026</span></div>
    </div>`;
  }
  if (kind === 'rbp') {
    return `<div class="poster poster--rbp" role="img" aria-label="Namekart domain data operations and RBP Finivis × MegoForex outbound growth">
      <div class="poster__grid-gold" aria-hidden="true"></div>
      <svg class="poster__art" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="rbp-ray" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#c9a84c" stop-opacity="0.12"/>
            <stop offset="55%" stop-color="#c9a84c" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#78e5ad" stop-opacity="0.92"/>
          </linearGradient>
          <linearGradient id="rbp-bus" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#c9a84c" stop-opacity="0.35"/>
            <stop offset="72%" stop-color="#c9a84c" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#e63926" stop-opacity="1"/>
          </linearGradient>
        </defs>
        <!-- Upper track: Domain Signal Funnel (100k+ -> filtered high-signal) -->
        <g opacity="0.9">
          <path d="M90 92 C210 92, 260 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.14" stroke-width="1"/>
          <path d="M90 108 C210 108, 265 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.2" stroke-width="1"/>
          <path d="M90 124 C215 124, 270 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.28" stroke-width="1.2"/>
          <path d="M90 140 C220 140, 275 156, 510 156" fill="none" stroke="url(#rbp-ray)" stroke-width="1.8"/>
          <path d="M90 156 L510 156" fill="none" stroke="url(#rbp-ray)" stroke-width="2.2"/>
          <path d="M90 172 C220 172, 275 156, 510 156" fill="none" stroke="url(#rbp-ray)" stroke-width="1.8"/>
          <path d="M90 188 C215 188, 270 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.28" stroke-width="1.2"/>
          <path d="M90 204 C210 204, 265 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.2" stroke-width="1"/>
          <path d="M90 220 C210 220, 260 156, 510 156" fill="none" stroke="#c9a84c" stroke-opacity="0.14" stroke-width="1"/>
          <!-- 4 precision aperture gates -->
          <line x1="185" y1="88" x2="185" y2="122" stroke="#c9a84c" stroke-opacity="0.55" stroke-width="1.5"/>
          <line x1="185" y1="190" x2="185" y2="224" stroke="#c9a84c" stroke-opacity="0.55" stroke-width="1.5"/>
          <line x1="275" y1="106" x2="275" y2="136" stroke="#c9a84c" stroke-opacity="0.7" stroke-width="1.5"/>
          <line x1="275" y1="176" x2="275" y2="206" stroke="#c9a84c" stroke-opacity="0.7" stroke-width="1.5"/>
          <line x1="365" y1="122" x2="365" y2="144" stroke="#c9a84c" stroke-opacity="0.85" stroke-width="1.5"/>
          <line x1="365" y1="168" x2="365" y2="190" stroke="#c9a84c" stroke-opacity="0.85" stroke-width="1.5"/>
          <circle cx="510" cy="156" r="11" fill="#0c0b09" stroke="#78e5ad" stroke-width="2"/>
          <circle cx="510" cy="156" r="4" fill="#78e5ad"/>
          <circle cx="90" cy="108" r="2.2" fill="#c9a84c" fill-opacity="0.55"/>
          <circle cx="90" cy="140" r="2.2" fill="#c9a84c" fill-opacity="0.75"/>
          <circle cx="90" cy="156" r="2.8" fill="#ece7dc"/>
          <circle cx="90" cy="172" r="2.2" fill="#c9a84c" fill-opacity="0.75"/>
          <circle cx="90" cy="204" r="2.2" fill="#c9a84c" fill-opacity="0.55"/>
        </g>
        <!-- Lower track: 4-Node Outbound & CRM Signal Bus -->
        <g>
          <line x1="120" y1="264" x2="480" y2="264" stroke="#c9a84c" stroke-opacity="0.2" stroke-width="1" stroke-dasharray="4 6"/>
          <line x1="120" y1="264" x2="480" y2="264" stroke="url(#rbp-bus)" stroke-width="2"/>
          <circle cx="120" cy="264" r="9" fill="#0c0b09" stroke="#c9a84c" stroke-width="1.8"/>
          <circle cx="120" cy="264" r="2.8" fill="#c9a84c"/>
          <circle cx="240" cy="264" r="9" fill="#0c0b09" stroke="#c9a84c" stroke-width="1.8"/>
          <circle cx="240" cy="264" r="2.8" fill="#c9a84c"/>
          <circle cx="360" cy="264" r="9" fill="#0c0b09" stroke="#c9a84c" stroke-width="1.8"/>
          <circle cx="360" cy="264" r="2.8" fill="#c9a84c"/>
          <circle cx="480" cy="264" r="11" fill="#0c0b09" stroke="#e63926" stroke-width="2"/>
          <circle cx="480" cy="264" r="4" fill="#e63926"/>
        </g>
      </svg>
      <div class="poster__fx poster__fx--subtle" aria-hidden="true">OPS</div>
      <div class="poster__top mono"><span>Namekart · RBP Finivis × MegoForex</span><span>Data &amp; Commercial Ops</span></div>
      <div class="poster__bottom"><span class="poster__line">Two ops tracks, built to run.</span><span class="mono">Reel 02 · 2025–26</span></div>
    </div>`;
  }
  if (kind === 'amarys') {
    return `<div class="poster poster--amarys" role="img" aria-label="Amarys and Hygge Home, Manali: MakeMyTrip Hidden Gem of the Year">
      <div class="poster__top mono"><span>Manali · Himachal Pradesh</span><span>Reel 03</span></div>
      <svg class="poster__ridge" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 110 L46 62 L70 80 L118 22 L150 58 L176 40 L214 86 L252 30 L290 70 L318 52 L360 92 L400 64"/><path class="poster__ridge-2" d="M0 118 L60 88 L104 104 L160 70 L212 100 L268 76 L330 106 L400 90"/></svg>
      <div class="poster__word">Amarys<span>&amp; Hygge Home</span></div>
      <div class="poster__seal" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="seal-arc" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs><text textLength="264" lengthAdjust="spacing"><textPath href="#seal-arc">HIDDEN GEM OF THE YEAR · MAKEMYTRIP ·</textPath></text></svg><span>★</span></div>
      <div class="poster__bottom"><span class="poster__line">A brand turnaround, from menu to map.</span></div>
    </div>`;
  }
  throw new Error(`Unknown poster ${kind}`);
}

const media = (p, opts = {}) =>
  p.poster ? poster(p.poster) : pic(p.hero, { alt: opts.alt ?? '', sizes: opts.sizes ?? '100vw', eager: opts.eager, low: opts.low, cls: opts.cls ?? '' });

// Advance widths (em) of Syne 800 at letter-spacing -0.045em, measured in the
// browser. Used to cap a display title so its longest word always fits its
// column (CSS: font-size ≤ 100cqi / --word), e.g. "Infotainment" on a phone.
const SYNE_800 = {"0":1.021,"1":0.484,"2":0.958,"3":1.01,"4":1.049,"5":0.97,"6":1.088,"7":1.108,"8":1.036,"9":1.113,"A":1.115,"B":1.095,"C":1.271,"D":1.257,"E":1.095,"F":1.083,"G":1.295,"H":1.235,"I":0.375,"J":0.959,"K":1.17,"L":0.898,"M":1.535,"N":1.255,"O":1.285,"P":1.132,"Q":1.285,"R":1.187,"S":1.011,"T":1.055,"U":1.244,"V":1.115,"W":1.837,"X":1.095,"Y":1.025,"Z":1.155,"a":1.018,"b":1.053,"c":0.949,"d":1.053,"e":0.949,"f":0.629,"g":0.924,"h":0.963,"i":0.319,"j":0.319,"k":0.897,"l":0.315,"m":1.609,"n":0.953,"o":0.971,"p":1.018,"q":1.053,"r":0.518,"s":0.797,"t":0.583,"u":0.953,"v":0.873,"w":1.417,"x":0.935,"y":0.885,"z":0.851,"&":1.175,",":0.258,".":0.309,"×":0.666,"'":0.255,"-":0.545};
const longestWordEm = (text) =>
  Math.max(...text.split(/\s+/).map((w) => [...w].reduce((sum, c) => sum + (SYNE_800[c] ?? 1.1), 0))).toFixed(2);

// Tabular advance widths (em) for .ledger__num (Syne 800 at -0.055em tracking)
// so multi-digit stats (e.g. 100,000+ / 15,000+) cap cleanly to their grid column width.
const statWidthEm = (s) => {
  const dec = s.decimals || 0;
  const text = `${s.prefix}${s.value.toLocaleString(s.locale || 'en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${s.suffix}`;
  const w = { ',': 0.26, '.': 0.31, '+': 0.96, '₹': 0.58, K: 1.07, L: 0.80 };
  return [...text].reduce((sum, c) => sum + (/\d/.test(c) ? 0.96 : (w[c] ?? (SYNE_800[c] ?? 1.05))), 0.12).toFixed(2);
};

/* ───────────────────────── head ───────────────────────── */
export function renderHead(key) {
  const page = PAGES[key];
  if (!page) throw new Error(`No head data for ${key}`);
  const ld =
    key === 'index.html'
      ? `<script type="application/ld+json">${JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: PROFILE.name,
          url: SITE.url,
          jobTitle: 'Co-founder & Managing Director',
          worksFor: { '@type': 'Organization', name: ASOTERIK.name, url: ASOTERIK.url },
          alumniOf: { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Technology Kharagpur' },
          image: SITE.ogImage,
        })}</script>`
      : '';
  return `
    <title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}">
    <link rel="canonical" href="${page.url}">
    <meta name="theme-color" content="#070706">
    <meta name="color-scheme" content="dark light">
    <meta name="author" content="${PROFILE.name}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${PROFILE.name}">
    <meta property="og:title" content="${esc(page.title)}">
    <meta property="og:description" content="${esc(page.description)}">
    <meta property="og:url" content="${page.url}">
    <meta property="og:image" content="${SITE.ogImage}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Shaurya Thakur, co-founder of Asoterik">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(page.title)}">
    <meta name="twitter:description" content="${esc(page.description)}">
    <meta name="twitter:image" content="${SITE.ogImage}">
    <meta name="twitter:image:alt" content="Shaurya Thakur, co-founder of Asoterik">
    <link rel="icon" href="${B}favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="${B}apple-touch-icon.png">
    <script>(function(d){var h=d.documentElement;h.classList.add('js');try{if(sessionStorage.getItem('st-nav')){h.classList.add('is-arriving')}}catch(e){}setTimeout(function(){if(!h.classList.contains('is-booted')){h.classList.add('is-failsafe')}},3800)})(document)</script>
    ${ld}`;
}

/* ───────────────────────── chrome ───────────────────────── */
function header(current) {
  const link = (key, label, url) =>
    `<a class="nav__link${current === key ? ' is-current' : ''}" href="${href(url)}"${current === key ? ' aria-current="page"' : ''}><span class="nav__text"><span class="nav__roll" data-text="${label}">${label}</span></span></a>`;
  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="progress" aria-hidden="true"><span class="progress__bar"></span></div>
  <header class="site-header" data-header>
    <a class="brand" href="${B}" aria-label="Shaurya Thakur, home"><span class="brand__dot" aria-hidden="true"></span><span class="brand__name">Shaurya Thakur</span></a>
    <nav class="nav" aria-label="Primary">
      ${link('work', 'Work', 'work.html')}
      <a class="nav__link nav__link--ext" href="${ASOTERIK.url}" ${ext}><span class="nav__text"><span class="nav__roll" data-text="Asoterik">Asoterik</span></span>${icon('ne', 'nav__icon')}<span class="sr-only"> (opens in a new tab)</span></a>
      ${link('dossier', 'Dossier', 'dossier.html')}
      <a class="nav__link" href="#contact" data-scroll><span class="nav__text"><span class="nav__roll" data-text="Contact">Contact</span></span></a>
    </nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span class="menu-btn__label">Menu</span><span class="menu-btn__lines" aria-hidden="true"><i></i><i></i></span></button>
  </header>
  <div class="menu" id="menu" data-menu inert>
    <nav class="menu__nav" aria-label="Menu">
      <a class="menu__link" href="${B}work.html"><span class="menu__no mono">01</span><span class="menu__label">Work</span></a>
      <a class="menu__link" href="${ASOTERIK.url}" ${ext}><span class="menu__no mono">02</span><span class="menu__label">Asoterik ${icon('ne')}</span></a>
      <a class="menu__link" href="${B}dossier.html"><span class="menu__no mono">03</span><span class="menu__label">Dossier</span></a>
      <a class="menu__link" href="#contact" data-scroll data-menu-close><span class="menu__no mono">04</span><span class="menu__label">Contact</span></a>
    </nav>
    <div class="menu__foot mono">
      <a href="mailto:${PROFILE.email}">${PROFILE.email}</a>
      <a href="${PROFILE.phoneHref}">${PROFILE.phoneDisplay}</a>
      <span>${PROFILE.education.short}</span>
    </div>
  </div>
  <div class="curtain" aria-hidden="true"><div class="curtain__panel"></div><div class="curtain__label mono"><span class="curtain__dot"></span><span data-curtain-label>Shaurya Thakur</span></div></div>
  <div class="cursor" aria-hidden="true"><span class="cursor__label" data-cursor-label></span></div>
  <div class="toast mono" role="status" aria-live="polite" data-toast></div>`;
}

function contactLines() {
  return `
    <div class="contact-line">
      <span class="mono contact-line__k">Email</span>
      <a class="contact-line__v" href="mailto:${PROFILE.email}">${PROFILE.email}</a>
      <button class="copy" type="button" data-copy="${PROFILE.email}" aria-label="Copy email address">${icon('copy')}<span>Copy</span></button>
    </div>
    <div class="contact-line">
      <span class="mono contact-line__k">Phone · WhatsApp</span>
      <a class="contact-line__v" href="${PROFILE.phoneHref}">${PROFILE.phoneDisplay}</a>
      <button class="copy" type="button" data-copy="${PROFILE.phoneDisplay}" aria-label="Copy phone number">${icon('copy')}<span>Copy</span></button>
    </div>
    <div class="contact-line">
      <span class="mono contact-line__k">Company</span>
      <a class="contact-line__v" href="${ASOTERIK.url}" ${ext}>${ASOTERIK.display} ${icon('ne')}</a>
    </div>`;
}

function footer({ cta = true } = {}) {
  const ctaBlock = cta
    ? `<div class="footer-cta container" id="contact">
        <p class="mono footer-cta__k">(→) Next step</p>
        <h2 class="footer-cta__title display" data-split><a href="mailto:${PROFILE.email}?subject=${encodeURIComponent('Hello from your portfolio')}">Let's build something <em>real.</em></a></h2>
        <div class="footer-cta__grid">
          <div class="contact-lines">${contactLines()}</div>
          <div class="footer-cta__actions">
            ${btn('Write to me', `mailto:${PROFILE.email}?subject=${encodeURIComponent('Hello from your portfolio')}`, { icon: 'ne' })}
            ${btn('WhatsApp', `https://wa.me/${PROFILE.whatsapp}`, { kind: 'ghost', icon: 'ne', external: true })}
          </div>
        </div>
      </div>`
    : '';
  return `
  <footer class="site-footer" data-footer>
    ${ctaBlock}
    <div class="footer-arch container">
      <div class="footer-arch__brand">
        <div class="footer-mono" data-footer-monogram aria-hidden="true">
          <svg viewBox="0 0 180 180" fill="none" focusable="false">
            <rect x="8" y="8" width="164" height="164" rx="14" stroke="rgba(236,231,220,0.14)" stroke-width="1"/>
            <line x1="8" y1="90" x2="172" y2="90" stroke="rgba(236,231,220,0.06)" stroke-width="1"/>
            <line x1="90" y1="8" x2="90" y2="172" stroke="rgba(236,231,220,0.06)" stroke-width="1"/>
            <g class="fm-ring" data-fm-layer="0.18">
              <circle cx="90" cy="90" r="64" stroke="rgba(236,231,220,0.16)" stroke-width="1" stroke-dasharray="3 5"/>
            </g>
            <g class="fm-ring" data-fm-layer="0.34">
              <circle cx="90" cy="90" r="46" stroke="rgba(230,57,38,0.32)" stroke-width="1"/>
            </g>
            <g class="fm-glyph" data-fm-layer="0.5">
              <path d="M77 67 C68 63, 52 64, 51 76 C50 86, 62 89, 71 91 C80 93, 84 99, 82 108 C79 118, 60 119, 49 112" stroke="#ece7dc" stroke-width="5.2" stroke-linecap="square"/>
              <path d="M98 65 H132 M115 65 V116" stroke="#ece7dc" stroke-width="5.2" stroke-linecap="square"/>
            </g>
            <g class="fm-dot" data-fm-layer="0.9">
              <circle cx="132" cy="112" r="5.5" fill="#e63926"/>
              <circle cx="132" cy="112" r="11" stroke="rgba(230,57,38,0.45)" stroke-width="1"/>
            </g>
          </svg>
        </div>
        <div class="footer-arch__meta">
          <p class="footer-arch__name">Shaurya Thakur</p>
          <p class="footer-arch__bio">Co-founder &amp; MD at Asoterik. 0→1 across AI systems, commercial data ops, and brand.</p>
        </div>
      </div>

      <nav class="footer-col" aria-label="Footer navigation">
        <h3 class="mono footer-col__h">Navigation</h3>
        <ul class="footer-col__list">
          <li><a href="${B}">Home</a></li>
          <li><a href="${B}work.html">Selected Work</a></li>
          <li><a href="${B}dossier.html">Dossier / Press Kit</a></li>
          <li><a href="#contact" data-scroll>Contact</a></li>
        </ul>
      </nav>

      <nav class="footer-col" aria-label="Selected case studies">
        <h3 class="mono footer-col__h">Case Studies</h3>
        <ul class="footer-col__list">
          ${PROJECTS.map((p) => `<li><a href="${B}${p.slug}"><span class="mono footer-col__no">${p.no}</span>${esc(p.cardTitle)}</a></li>`).join('')}
        </ul>
      </nav>

      <nav class="footer-col" aria-label="Ventures and links">
        <h3 class="mono footer-col__h">Ventures &amp; Links</h3>
        <ul class="footer-col__list">
          <li><a href="${ASOTERIK.url}" ${ext}>${ASOTERIK.display} ${icon('ne')}</a></li>
          <li><a href="https://github.com/sho-sho21" ${ext}>github.com/sho-sho21 ${icon('ne')}</a></li>
          <li><a href="${B}work/shosho-asu.html#walkthrough">SHOSHO Walkthrough</a></li>
          <li><a href="mailto:${PROFILE.email}">Email ${icon('ne')}</a></li>
          <li><a href="https://wa.me/${PROFILE.whatsapp}" ${ext}>WhatsApp ${icon('ne')}</a></li>
        </ul>
      </nav>

      <div class="footer-col footer-telemetry">
        <h3 class="mono footer-col__h">Live Telemetry</h3>
        <div class="footer-telemetry__rows">
          <div class="footer-telemetry__row">
            <span class="mono">Local Time</span>
            <strong class="mono footer-telemetry__clock" data-clock>IST --:--</strong>
          </div>
          <div class="footer-telemetry__row">
            <span class="mono">Status</span>
            <span class="footer-telemetry__status"><i class="brand__dot" aria-hidden="true"></i>Open to select chats</span>
          </div>
          <div class="footer-telemetry__row">
            <span class="mono">Coordinates</span>
            <span class="mono footer-telemetry__dim">22.31° N · 87.31° E</span>
          </div>
        </div>
        <a href="#top" data-scroll class="footer-top-btn magnetic-el" aria-label="Back to top">
          <span>Back to Top</span>${icon('up')}
        </a>
      </div>
    </div>

    <div class="footer-bar container">
      <span class="mono">© ${YEAR} ${PROFILE.name}</span>
      <span class="mono footer-bar__mid">Designed &amp; engineered from scratch · Kharagpur, India</span>
      <span class="mono footer-bar__links"><a href="${ASOTERIK.url}" ${ext}>Asoterik ${icon('ne')}</a><a href="https://github.com/sho-sho21" ${ext}>GitHub ${icon('ne')}</a></span>
    </div>
  </footer>`;
}

const secHead = (left, right = '') =>
  `<div class="sec-head" data-reveal="fade"><span class="mono">${left}</span>${right ? `<span class="mono sec-head__r">${right}</span>` : ''}</div>`;

/* ───────────────────────── shared blocks ───────────────────────── */
function player() {
  const first = WALKTHROUGH_CHAPTERS[0];
  return `
  <section class="wt" data-walkthrough data-wt-view="desktop" aria-label="Interactive high-resolution SHOSHO OS product walkthrough">
    <div class="wt__top">
      <span class="wt__brand mono"><span class="wt__dot" aria-hidden="true"></span><span>SHOSHO OS · Live UI Tour (<span data-wt-res>2880×1800</span>)</span></span>
      <div class="wt__controls">
        <div class="wt__toggle" role="group" aria-label="Preview viewport">
          <button type="button" class="wt__mode is-active" aria-pressed="true" data-wt-mode="desktop">Desktop</button>
          <button type="button" class="wt__mode" aria-pressed="false" data-wt-mode="mobile">Phone</button>
        </div>
        <button type="button" class="wt__icon-btn is-playing" aria-pressed="true" aria-label="Pause walkthrough tour" data-wt-play><span data-wt-play-label>Pause</span></button>
        <button type="button" class="wt__icon-btn" aria-label="Open full-resolution screenshot" data-wt-zoom>Inspect ↗</button>
      </div>
    </div>
    <div class="wt__stage" data-wt-stage>
      ${WALKTHROUGH_CHAPTERS.map(
        (ch, i) => `<div class="wt__slide${i === 0 ? ' is-active' : ''}" data-wt-slide="${ch.id}" data-wt-title="${esc(ch.title)}" data-wt-line="${esc(ch.line)}" data-wt-alt="${esc(`SHOSHO OS ${ch.title} screen (synthetic Pinewood Retreat demo data)`)}" data-wt-desktop-full="${B}img/${ch.desktop}-1920.webp" data-wt-mobile-full="${B}img/${ch.mobile}.jpg" aria-hidden="${i !== 0}">
          <div class="wt__media--desktop">${pic(ch.desktop, { alt: `SHOSHO OS ${ch.title} desktop UI (synthetic demo data)`, sizes: '(max-width: 900px) 100vw, 72vw', low: true, pos: '50% 0%' })}</div>
          <div class="wt__media--mobile"><div class="wt__phone-shell">${pic(ch.mobile, { alt: `SHOSHO OS ${ch.title} mobile UI (synthetic demo data)`, sizes: '(max-width: 900px) 62vw, 240px', low: true, pos: '50% 0%' })}</div></div>
          <div class="wt__pins" aria-label="${esc(ch.title)} interface callouts">
            ${ch.pins
              .map(
                (pin, k) => `<button type="button" class="wt__pin${k === 0 ? ' is-active' : ''}" style="--x:${pin.x};--y:${pin.y}" aria-pressed="${k === 0}" aria-label="${esc(`${pin.label}: ${pin.text}`)}" data-wt-pin data-wt-pin-label="${esc(pin.label)}" data-wt-pin-text="${esc(pin.text)}">${pin.n}</button>`,
              )
              .join('')}
          </div>
        </div>`,
      ).join('')}
    </div>
    <div class="wt__progress" aria-hidden="true"><i data-wt-progress></i></div>
    <div class="wt__meta">
      <div class="wt__copy">
        <div class="wt__title-row"><h3 class="wt__title" data-wt-title>${esc(first.title)}</h3><span class="wt__counter mono" data-wt-counter>01 / 0${WALKTHROUGH_CHAPTERS.length}</span></div>
        <p class="wt__line" data-wt-line>${esc(first.line)}</p>
        <p class="wt__hotspot" data-wt-hotspot-text aria-live="polite">${esc(`${first.pins[0].label}: ${first.pins[0].text}`)}</p>
      </div>
      <div class="wt__arrows">
        <button type="button" class="wt__arrow" aria-label="Previous screen" data-wt-prev>${icon('r', 'flip')}</button>
        <button type="button" class="wt__arrow" aria-label="Next screen" data-wt-next>${icon('r')}</button>
      </div>
    </div>
    <div class="wt__tabs" role="tablist" aria-label="SHOSHO OS walkthrough chapters">
      ${WALKTHROUGH_CHAPTERS.map(
        (ch, i) => `<button type="button" role="tab" class="wt__tab${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-wt-tab="${ch.id}"><span class="wt__tab-n mono">${ch.n}</span><span class="wt__tab-t">${esc(ch.short)}</span></button>`,
      ).join('')}
    </div>
    <div class="wt__foot mono">
      <span>Actual release-build captures · synthetic demo data (Pinewood Retreat)</span>
      <span>Click numbered pins to inspect UI · Inspect ↗ for full resolution</span>
    </div>
  </section>`;
}

function routingLab() {
  return `<div class="routing-lab-wrap" data-routing-lab>
    <p class="mono">Interactive SHOSHO routing schematic · ${SHOSHO_FLOW.map((s) => s.title).join(' → ')}</p>
  </div>`;
}

function flow() {
  const contacts = [
    ['Meera R.', 'Coastline Stays', 'ok'],
    ['Arjun K.', 'Northwind Tiles', 'ok'],
    ['info@', 'expired-domain.in', 'bad'],
    ['Sana P.', 'Bloom Dental', 'ok'],
  ];
  return `
  <div class="flow" data-flow>
    <div class="flow__head">
      <span class="mono">How SHOSHO works</span>
      <span class="mono flow__note">Illustrative demo · sample data</span>
    </div>
    <div class="flow__steps" role="tablist" aria-label="SHOSHO workflow stages">
      ${SHOSHO_FLOW.map(
        (s, i) => `<button class="flow__step" role="tab" type="button" id="flow-tab-${i}" aria-controls="flow-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-step="${i}">
          <span class="flow__n mono">${s.n}</span><span class="flow__t">${s.title}</span><span class="flow__bar" aria-hidden="true"><i></i></span>
        </button>`,
      ).join('')}
    </div>
    <div class="flow__stage">
      <div class="flow__panel is-active" role="tabpanel" id="flow-panel-0" aria-labelledby="flow-tab-0" data-panel="0">
        <p class="flow__line">${SHOSHO_FLOW[0].line}</p>
        <div class="ui ui--contacts" aria-hidden="true">
          <div class="ui__bar mono"><span>Import · 4 contacts</span><span>Verifying</span></div>
          ${contacts
            .map(
              ([n, c, st]) => `<div class="ui__row" data-state="${st}"><span class="ui__avatar">${n[0]}</span><span class="ui__name">${n}<small>${c}</small></span><span class="ui__chip"><i class="ui__spin"></i><b class="ui__ok">Verified</b><b class="ui__bad">Set aside</b></span></div>`,
            )
            .join('')}
        </div>
      </div>
      <div class="flow__panel" role="tabpanel" id="flow-panel-1" aria-labelledby="flow-tab-1" data-panel="1">
        <p class="flow__line">${SHOSHO_FLOW[1].line}</p>
        <div class="ui ui--draft" aria-hidden="true">
          <div class="ui__bar mono"><span>Draft · Meera R., Coastline Stays</span><span>Self-hosted model</span></div>
          <div class="ui__mail">
            <span class="ui__type" style="--w:62%"></span><span class="ui__type" style="--w:94%"></span><span class="ui__type" style="--w:88%"></span><span class="ui__type" style="--w:71%"></span><span class="ui__type" style="--w:40%"></span>
          </div>
          <div class="ui__approve"><span class="ui__btn">Approve &amp; schedule</span><span class="ui__stamp mono">Approved</span></div>
        </div>
      </div>
      <div class="flow__panel" role="tabpanel" id="flow-panel-2" aria-labelledby="flow-tab-2" data-panel="2">
        <p class="flow__line">${SHOSHO_FLOW[2].line}</p>
        <div class="ui ui--reply" aria-hidden="true">
          <div class="ui__bar mono"><span>Sequence · Coastline Stays</span><span class="ui__status">Stopped: replied</span></div>
          <div class="ui__bubble">“Sounds useful. Can we talk on Thursday?”</div>
          <div class="ui__board">
            <div class="ui__col"><span class="mono">Contacted</span><span class="ui__card ui__card--ghost"></span></div>
            <div class="ui__col"><span class="mono">Replied</span><span class="ui__card ui__card--move">Coastline Stays</span></div>
            <div class="ui__col"><span class="mono">Proposal</span><span class="ui__card ui__card--ghost"></span></div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

const stack = () =>
  `<div class="marquee" aria-label="Built with: ${SHOSHO_STACK.join(', ')}"><div class="marquee__track" aria-hidden="true">${[0, 1]
    .map(() => `<span class="marquee__set">${SHOSHO_STACK.map((s) => `<span>${s}</span><i>✦</i>`).join('')}</span>`)
    .join('')}</div></div>`;

const CASE_GENRE = {
  'shosho-asu': 'ai',
  'rbp-megoforex': 'ops',
  'amarys-hygge': 'hospitality',
  'laxmi-eent': 'industrial',
  'toto-infotainment': 'archive',
  tfps: 'cinema',
};

function reelCard(p) {
  const g = PROJECT_GENRES[p.id] || { label: p.discipline, color: '#e63926', text: '#ece7dc' };
  const cg = CASE_GENRE[p.id] || 'default';
  return `
  <a class="card" href="${B}${p.slug}" data-cursor="View case" data-theme-card="${p.theme}" data-card-genre="${cg}" style="--genre:${g.color};--genre-text:${g.text}">
    <span class="card__media"><span class="card__inner" data-card-inner>${media(p, { sizes: '(max-width: 900px) 82vw, 34vw', alt: '', low: true })}</span><span class="card__scrim" aria-hidden="true"></span></span>
    <span class="card__no" aria-hidden="true">${p.no}</span>
    <span class="card__genre mono" aria-hidden="true"><i class="card__genre-dot"></i>${g.label}</span>
    <span class="card__body">
      <span class="mono card__kicker">${p.discipline} · ${p.period}</span>
      <span class="card__title">${p.cardTitle}</span>
      <span class="card__sub">${p.kicker}${p.id === 'shosho-asu' ? ' · by Asoterik' : ''}</span>
      <span class="card__metric"><b>${p.metric.value}</b> ${p.metric.label}</span>
    </span>
  </a>`;
}

/* ───────────────────────── home ───────────────────────── */
function home() {
  return `
  <main id="main" class="home">
    <section class="hero" id="top" data-act="I" data-act-name="Opening" data-hero>
      <h1 class="sr-only">Shaurya Thakur: co-founder &amp; managing director of Asoterik, builder of SHOSHO &amp; ASU, IIT Kharagpur '27.</h1>
      <div class="hero__stage" data-hero-stage>
        <div class="hero__meta mono" data-intro>
          <span>(01) Portfolio · ${YEAR}</span>
          <span class="hero__meta-mid">0→1 · AI systems · Ground ops · Brand</span>
          <span><span data-clock>IST</span> · Kharagpur</span>
        </div>
        <div class="hero__word hero__word--first" aria-hidden="true" data-word="first"><span class="hero__word-in" data-fit>${PROFILE.first}</span></div>
        <div class="hero__band">
          <div class="hero__copy" data-hero-copy>
            <p class="hero__lede" data-intro>Co-founder &amp; MD of <a href="${ASOTERIK.url}" ${ext} class="u-link">Asoterik</a>, building <em>SHOSHO</em>: practical AI for growing businesses.</p>
            <p class="hero__sub" data-intro>IIT Kharagpur '27. I take ideas from zero to one across AI systems, ground operations and brand strategy.</p>
            <div class="hero__ctas" data-intro>
              ${btn('Watch SHOSHO demo', '#walkthrough', { icon: 'd', attrs: 'data-scroll' })}
              ${btn('Visit Asoterik', ASOTERIK.url, { kind: 'ghost', icon: 'ne', external: true })}
              ${btn('Get in touch', '#contact', { kind: 'text', icon: 'r', attrs: 'data-scroll' })}
            </div>
          </div>
          <div class="hero__slot" data-hero-slot>
            <div class="hero__plate" data-hero-plate data-cursor="Focus" role="button" tabindex="0" aria-label="Plate 01: Shaurya Thakur portrait — click to trigger shutter">
              <div class="hero__plate-img" data-hero-img>${pic('portrait-hero', { alt: 'Shaurya Thakur in silhouette at golden hour', sizes: '(max-width: 900px) 210vw, 100vw', eager: true, pos: '72% 30%' })}</div>
              <span class="hero__lens-glow" data-hero-glow aria-hidden="true"></span>
              <span class="hero__reticle" data-hero-reticle aria-hidden="true"><i></i></span>
              <span class="hero__shutter" data-hero-shutter aria-hidden="true"></span>
              <span class="hero__plate-shade" data-hero-shade aria-hidden="true"></span>
            </div>
            <span class="hero__corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="hero__slate mono" aria-hidden="true"><span data-hero-slate-a>Plate 01 · 35mm</span><span data-hero-slate-b>22.31° N · 87.31° E</span></span>
          </div>
        </div>
        <div class="hero__word hero__word--last" aria-hidden="true" data-word="last"><span class="hero__word-in" data-fit-follow>${PROFILE.last}</span></div>
        <div class="hero__caption" data-hero-caption aria-hidden="true">
          <span class="mono hero__caption-k">Co-founder · Asoterik</span>
          <span class="hero__caption-line"><span><span>I take ideas</span></span><span><span>from <em>zero</em> to <em>one.</em></span></span></span>
        </div>
        <a class="hero__cue mono" href="#asoterik" data-scroll data-intro><span class="hero__cue-line" aria-hidden="true"></span>Scroll</a>
      </div>
    </section>

    <section class="venture section" id="asoterik" data-act="II" data-act-name="The Company" data-genre="ai">
      <div class="container">
        ${secHead('(02) The company', `<a href="${ASOTERIK.url}" ${ext} class="u-link">${ASOTERIK.display} ${icon('ne')}</a>`)}
        <h2 class="display-l venture__title" data-split>Practical AI for <em>growing</em> businesses.</h2>
        <div class="venture__grid">
          <div class="venture__copy">
            <p class="lead" data-reveal>I co-founded <strong>Asoterik</strong> to build applied AI that does the busywork and leaves the decisions to people. Our flagship, <strong>SHOSHO</strong>, puts customer acquisition and delivery in one AI-first workspace. <strong>ASU</strong>, our internal AI operator, tests and improves it.</p>
            <dl class="facts" data-reveal>
              <div><dt class="mono">Role</dt><dd>Co-founder &amp; Managing Director</dd></div>
              <div><dt class="mono">Flagship</dt><dd>SHOSHO</dd></div>
              <div><dt class="mono">Operator</dt><dd>ASU (internal)</dd></div>
              <div><dt class="mono">Status</dt><dd>Opening to first clients</dd></div>
            </dl>
            <div class="venture__ctas" data-reveal>
              ${btn('Explore Asoterik', ASOTERIK.url, { icon: 'ne', external: true })}
              ${btn('Read the case study', 'work/shosho-asu.html', { kind: 'ghost' })}
            </div>
          </div>
          <div class="venture__screen" id="walkthrough" data-reveal="screen">${player()}</div>
        </div>
        ${routingLab()}
      </div>
      ${stack()}
    </section>

    <section class="reel" id="work" data-act="III" data-act-name="Selected Work" data-genre="ops" data-reel>
      <div class="reel__pin" data-reel-pin>
        <div class="reel__head container">
          <div>
            <span class="mono" data-reveal="fade">(03) Selected work</span>
            <h2 class="display-m reel__title" data-split>Six productions. <em>One habit.</em></h2>
          </div>
          <div class="reel__meta" data-reveal="fade">
            <span class="mono reel__count"><b data-reel-count>01</b> / 06</span>
            <span class="reel__progress" aria-hidden="true"><i data-reel-progress></i></span>
            <a class="link-arrow mono" href="${B}work.html">Full archive ${icon('r')}</a>
          </div>
        </div>
        <div class="reel__viewport" data-reel-viewport>
          <div class="reel__track" data-reel-track>
            ${PROJECTS.map(reelCard).join('')}
            <a class="reel-end" href="${B}work.html" data-cursor="Archive">
              <span class="mono">End of reel</span>
              <span class="reel-end__title">See the full<br><em>archive</em> ${icon('r')}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="ledger section" data-theme="light" data-act="IV" data-act-name="The Ledger" data-genre="hospitality">
      <div class="container">
        ${secHead('(04) The ledger', 'From the record · 2022 – 2026')}
        <h2 class="display-l ledger__title" data-split>Numbers I can <em>stand behind.</em></h2>
        <ol class="ledger__rows">
          ${STATS.map(
            (s, i) => `<li class="ledger__row" data-stat>
              <span class="mono ledger__i">${String(i + 1).padStart(2, '0')}</span>
              <span class="ledger__num"><span data-count="${s.value}" data-prefix="${s.prefix}" data-suffix="${s.suffix}" data-decimals="${s.decimals || 0}" data-locale="${s.locale || 'en-IN'}" style="--num-em:${statWidthEm(s)}">${s.prefix}${s.value.toLocaleString(s.locale || 'en-IN')}${s.suffix}</span></span>
              <span class="ledger__label">
                ${ledgerMark(i)}
                <b>${s.label}</b><span>${s.where}</span>
              </span>
              <span class="ledger__rule" aria-hidden="true"></span>
            </li>`,
          ).join('')}
        </ol>
        <div class="ledger__award" data-reveal>
          <span class="ledger__seal" aria-hidden="true">★</span>
          <p><span class="mono">Recognition</span><b>Hidden Gem of the Year</b> MakeMyTrip · for Amarys &amp; Hygge Home, Manali</p>
        </div>
        <div class="manifesto">
          <span class="mono manifesto__k" data-reveal="fade">Manifesto</span>
          <p class="manifesto__text" data-words>${MANIFESTO}</p>
          <span class="manifesto__sig" data-reveal="fade">Shaurya</span>
        </div>
      </div>
    </section>

    <section class="closing section" id="contact" data-act="V" data-act-name="Contact" data-genre="default">
      <div class="container">
        ${secHead('(05) Contact', 'Replies within a day')}
        <h2 class="closing__title" data-split-lines><span>Let's build</span><span>something <em>real.</em></span></h2>
        <div class="composer" data-composer>
          <div class="composer__main" data-reveal>
            <p class="mono composer__k" id="intent-label">I'm reaching out about</p>
            <div class="chips" role="radiogroup" aria-labelledby="intent-label">
              ${CONTACT_INTENTS.map(
                (c, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-intent="${c.id}">${c.label}</button>`,
              ).join('')}
            </div>
            <label class="composer__field">
              <span class="mono">Your message <small>(edit freely)</small></span>
              <textarea rows="9" data-composer-body spellcheck="true">${esc(CONTACT_INTENTS[0].body)}</textarea>
            </label>
            <div class="composer__actions">
              ${btn('Send by email', `mailto:${PROFILE.email}`, { icon: 'ne', attrs: 'data-send="email"' })}
              ${btn('Send on WhatsApp', `https://wa.me/${PROFILE.whatsapp}`, { kind: 'ghost', icon: 'ne', external: true, attrs: 'data-send="wa"' })}
            </div>
          </div>
          <div class="composer__side contact-lines" data-reveal>
            ${contactLines()}
            <div class="contact-line"><span class="mono contact-line__k">Based</span><span class="contact-line__v">${PROFILE.based}</span></div>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${footer({ cta: false })}
  <div class="stage-pill mono" aria-hidden="true" data-pill><span class="stage-pill__dot"></span><span class="stage-pill__act" data-pill-act>Act I</span><span class="stage-pill__name" data-pill-name>Opening</span></div>`;
}

/* ───────────────────────── work index ───────────────────────── */
function work() {
  return `
  <main id="main" class="work-index">
    <section class="index-hero container" id="top">
      <p class="mono" data-reveal="fade">(Archive) 2022 – 2026 · ${PROJECTS.length} productions</p>
      <h1 class="display-xl index-hero__title" data-split>Selected <em>work.</em></h1>
      <div class="index-hero__row">
        <p class="lead" data-reveal>Ventures, operations, growth and leadership. Each one started at zero. Hover a title for a preview, or filter by discipline.</p>
        <div class="filters" role="group" aria-label="Filter projects" data-reveal="fade">
          ${LENSES.map((l, i) => {
            const n = l.id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.lenses.includes(l.id)).length;
            return `<button type="button" class="filter${i === 0 ? ' is-active' : ''}" aria-pressed="${i === 0}" data-filter="${l.id}">${l.label}<sup>${n}</sup></button>`;
          }).join('')}
        </div>
      </div>
    </section>
    <section class="index container" aria-label="Projects">
      <div class="index__status mono" aria-live="polite"><span data-index-count>Showing ${PROJECTS.length} of ${PROJECTS.length} productions</span></div>
      <div class="index__head mono" aria-hidden="true"><span>No.</span><span>Project</span><span>Discipline</span><span>Role</span><span>Year</span></div>
      <ul class="index__list" data-index-list>
        ${PROJECTS.map((p, i) => {
          const g = PROJECT_GENRES[p.id] || { label: p.discipline, dot: '#e63926' };
          return `<li class="index__item" data-lenses="${p.lenses.join(' ')}" data-index="${i}" style="--genre:${g.dot}">
            <a class="index__row" href="${B}${p.slug}" data-cursor="View case" data-reveal>
              <span class="index__no mono">${p.no}</span>
              <span class="index__title">
                <span class="index__title-in">${p.title}</span>
                <span class="index__subline mono"><i class="index__dot" aria-hidden="true"></i>${g.label} · ${p.metric.value} ${p.metric.label}</span>
              </span>
              <span class="index__disc">${p.discipline}</span>
              <span class="index__role">${p.roleShort}</span>
              <span class="index__year mono">${p.year}</span>
              <span class="index__thumb" aria-hidden="true">${media(p, { sizes: '96px' })}</span>
              ${icon('r', 'index__arrow')}
            </a>
          </li>`;
        }).join('')}
      </ul>
      <p class="index__empty mono" data-index-empty hidden>Nothing here yet.</p>
    </section>
    <div class="preview" aria-hidden="true" data-preview>
      <div class="preview__frame">${PROJECTS.map((p, i) => {
        const g = PROJECT_GENRES[p.id] || { label: p.discipline, dot: '#e63926' };
        return `<div class="preview__item" data-preview-item="${i}" style="--genre:${g.dot}">${media(p, { sizes: '420px' })}<div class="preview__cap mono"><span>${p.no} · ${g.label}</span><b>${p.metric.value}</b></div></div>`;
      }).join('')}</div>
    </div>
    <section class="index-more container" data-reveal>
      <div><span class="mono">Also</span><p class="lead">A local multi-model AI lab, a credits roll and a press kit live in the dossier.</p></div>
      ${btn('Open the dossier', 'dossier.html', { kind: 'ghost' })}
    </section>
  </main>
  ${footer()}`;
}

function shots() {
  const S = SHOSHO_SHOTS;
  const fig = (x, sizes, cls = '') =>
    `<figure class="shot ${cls}" data-reveal>${pic(x.name, { alt: `SHOSHO ${x.title} screen (synthetic demo data)`, sizes })}<figcaption><b>${x.title}</b><span>${x.line}</span></figcaption></figure>`;
  return `<div class="shots">
    <p class="shots__label mono">Inside the product · synthetic demo data</p>
    ${fig(S.lead, '(max-width: 900px) 100vw, 80vw', 'shot--lead')}
    <div class="shots__grid">${S.grid.map((x) => fig(x, '(max-width: 900px) 100vw, 40vw')).join('')}</div>
    <div class="shots__phones" aria-label="The same screens on a phone">${S.phone
      .map((n) => `<figure class="shot shot--phone" data-reveal>${pic(n, { alt: 'SHOSHO on a phone (synthetic demo data)', sizes: '(max-width: 900px) 45vw, 18vw' })}</figure>`)
      .join('')}</div>
  </div>`;
}

/* ───────────────────────── case studies ───────────────────────── */
function caseFeature(p) {
  switch (p.id) {
    case 'shosho-asu':
      return `
      <section class="feature feature--shosho section" id="walkthrough">
        <div class="container">
          ${secHead('(04) Screening', 'Product walkthrough')}
          <h2 class="display-m" data-split>See it <em>work.</em></h2>
          <div class="feature__screen" data-reveal="screen">${player()}</div>
          ${routingLab()}
          ${shots()}
          <div class="principles">
            ${ASOTERIK.principles
              .map(
                (r, i) => `<div class="principle" data-reveal><span class="mono">Rule ${String(i + 1).padStart(2, '0')}</span><h3>${r.k}</h3><p>${r.v}</p></div>`,
              )
              .join('')}
          </div>
          <div class="asu asu--interactive" data-reveal>
            <div class="asu__top">
              <div class="asu__copy">
                <div class="asu__mark mono" aria-hidden="true">ASU</div>
                <span class="mono">Behind the scenes</span>
                <h3>ASU, the operator that never touches production.</h3>
                <p>ASU is Asoterik's internal AI operator. It watches how SHOSHO behaves, tests changes in its own isolated workspace and proposes fixes. It is not customer-facing, it never works inside a client's workspace, and nothing it builds ships without an independent check and a founder's approval.</p>
              </div>
              <figure class="asu__mascot">${pic('mood-shosho-mascot', { alt: "SHOSHO's desktop mascot: a meditating wolf in a red robe above a mountain ridge", sizes: '(max-width: 900px) 80vw, 30vw' })}<figcaption class="mono">The desktop app's mascot</figcaption></figure>
            </div>
            <div class="asu__sandbox" data-asu-sandbox>
              <p class="mono">Interactive ASU isolation blueprint · isolated sandbox vs. production boundary</p>
            </div>
          </div>
        </div>
        ${stack()}
      </section>`;
    case 'rbp-megoforex':
      return `
      <section class="feature feature--pipeline section">
        <div class="container">
          ${secHead('(04A) Namekart Private Limited', 'Sep 2025 – Jun 2026 · Remote')}
          <h2 class="display-m" data-split>100,000+ daily records, <em>ranked.</em></h2>
          <div class="olab-wrap" data-domain-funnel>
            <ol class="domain-stages">
              ${p.domainStages
                .map(
                  (d) => `<li class="domain-stage" data-reveal><span class="mono">${d.k}</span><h3>${d.name}</h3><p>${d.line}</p></li>`,
                )
                .join('')}
            </ol>
          </div>
          <div class="feature__divider"></div>
          ${secHead('(04B) RBP Finivis × MegoForex', 'Four tools, one flow · Sep – Oct 2026')}
          <h2 class="display-m" data-split>From a cold list to a <em>warm chat.</em></h2>
          <div class="olab-wrap" data-growth-pipeline>
            <ol class="pipeline__nodes">
              ${p.pipeline
                .map(
                  (n, i) => `<li class="pipeline__node" data-node><span class="pipeline__dot" aria-hidden="true"></span><span class="mono">${String(i + 1).padStart(2, '0')} · ${n.role}</span><h3>${n.name}</h3><p>${n.line}</p></li>`,
                )
                .join('')}
            </ol>
          </div>
          <div class="feature__note" data-reveal><span class="mono">The company</span><p>RBI-licensed FFMC (licence 0297-2023) building white-label forex and remittance infrastructure for Indian banks.</p>${btn('rbpfinivis.com', 'https://rbpfinivis.com', { kind: 'ghost', icon: 'ne', external: true })}</div>
        </div>
      </section>`;
    case 'amarys-hygge':
      return `
      <section class="feature feature--hospitality section">
        <div class="container">
          ${secHead('(04) The spread', 'Every touchpoint, one voice')}
          <h2 class="display-m" data-split>From the menu <em>to the map.</em></h2>
          <div class="clab-wrap" data-hospitality-map>
            <div class="spread">
              <div class="spread__award" data-reveal>
                <div class="seal" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><path id="seal-big" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"/></defs><text><textPath href="#seal-big">HIDDEN GEM OF THE YEAR · MAKEMYTRIP · HIDDEN GEM OF THE YEAR · </textPath></text></svg><span>★</span></div>
                <p class="spread__award-k mono">Recognition</p>
                <p class="spread__award-v">Hidden Gem <em>of the Year</em></p>
                <p class="spread__award-by">MakeMyTrip</p>
              </div>
              <ol class="touchpoints">
                ${p.touchpoints
                  .map((t, i) => `<li data-reveal><span class="mono">${String(i + 1).padStart(2, '0')}</span><b>${t.k}</b><span>${t.v}</span></li>`)
                  .join('')}
              </ol>
            </div>
          </div>
        </div>
      </section>`;
    case 'laxmi-eent':
      return `
      <section class="feature feature--ops section">
        <div class="container">
          ${secHead('(04) Before / after', 'Paper register vs. Excel ops')}
          <h2 class="display-m" data-split>The same floor, <em>two systems.</em></h2>
          <div class="clab-wrap" data-kiln-ops>
            <p class="mono">Interactive kiln-to-BITS-Pilani supply blueprint · Paper register vs. Excel ops · 15,000+ units/day</p>
          </div>
        </div>
      </section>`;
    case 'toto-infotainment':
      return `
      <section class="feature feature--app section">
        <div class="container">
          ${secHead('(04) The app', 'hometotoinfotainment.netlify.app')}
          <h2 class="display-m" data-split>Stories, songs <em>and games.</em></h2>
          <div class="browser" data-reveal="screen">
            <div class="browser__bar" aria-hidden="true"><i></i><i></i><i></i><span class="mono">hometotoinfotainment.netlify.app</span></div>
            <div class="browser__view" data-parallax-wrap><div data-parallax="-8">${pic('toto-infotainment', { alt: 'The Toto Infotainment home screen: learn the Toto language through stories, songs and games', sizes: '(max-width: 900px) 92vw, 70vw' })}</div></div>
          </div>
          <div class="app-facts">
            <div data-reveal><span class="mono">Speakers</span><b>~1,600</b><p>people speak Toto today, per the project's research.</p></div>
            <div data-reveal><span class="mono">Status</span><b>Critically endangered</b><p>in UNESCO's atlas of endangered languages.</p></div>
            <div data-reveal><span class="mono">Access</span><b>Free · offline</b><p>a web app for any device and an Android app that works without internet.</p></div>
          </div>
          <div class="alab-wrap" data-toto-archive>
            <p class="mono">Interactive cultural archive &amp; taxonomy structure · illustrative architecture (no synthetic Toto vocabulary)</p>
          </div>
          <div class="feature__ctas" data-reveal>
            ${btn('Open the live app', 'https://hometotoinfotainment.netlify.app/', { icon: 'ne', external: true })}
            ${btn('Project overview (PDF)', 'assets/toto-report.pdf', { kind: 'ghost', icon: 'ne', external: true })}
          </div>
        </div>
      </section>`;
    case 'tfps':
      return `
      <section class="feature feature--films section">
        <div class="container">
          ${secHead('(04) The screening room', 'TFPS on YouTube')}
          <h2 class="display-m" data-split>Now <em>showing.</em></h2>
          <p class="lead feature__intro" data-reveal>Films from the society's slate, as published on the TFPS channel. Press play to watch here.</p>
          <div class="alab-wrap" data-cinema-rig>
            <p class="mono">Interactive 35mm director's viewfinder &amp; production slate · 100+ members · ₹2L+ budget</p>
          </div>
          <ul class="films">
            ${FILMS.map(
              (f, i) => `<li class="film" data-reveal>
                <button type="button" class="film__btn" data-film="${f.id}" data-film-title="${esc(f.title)}" data-cursor="Play" aria-label="Play ${esc(f.title)}">
                  <span class="film__media">${pic(f.img, { alt: '', sizes: '(max-width: 900px) 92vw, 45vw' })}<span class="film__play" aria-hidden="true">${icon('play')}</span></span>
                  <span class="film__meta"><span class="mono">Reel ${String(i + 1).padStart(2, '0')}</span><span class="film__title">${f.title}</span><span class="film__note">${f.note}</span></span>
                </button>
              </li>`,
            ).join('')}
          </ul>
        </div>
      </section>
      <div class="lightbox" data-lightbox role="dialog" aria-modal="true" aria-label="Film player" hidden>
        <div class="lightbox__backdrop" data-lightbox-close></div>
        <div class="lightbox__box">
          <div class="lightbox__bar mono"><span data-lightbox-title>Now showing</span><button type="button" class="lightbox__close" data-lightbox-close aria-label="Close player">${icon('close')}<span>Close</span></button></div>
          <div class="lightbox__frame" data-lightbox-frame></div>
        </div>
      </div>`;
    default:
      return '';
  }
}

function gallery(p) {
  if (!p.gallery) return '';
  const label = p.id === 'laxmi-eent' ? 'Field notes · contact sheet' : 'Crew & stills';
  return `
  <section class="gallery section gallery--${p.id}">
    <div class="container">
      ${secHead('(05) ' + label, `${p.gallery.length} frames`)}
      <div class="sheet">
        ${p.gallery
          .map(
            (g, i) => `<figure class="sheet__frame${g.wide ? ' sheet__frame--wide' : ''}${IMAGES[g.img].h > IMAGES[g.img].w ? ' sheet__frame--tall' : ''}" data-curtain>
              <div class="sheet__img">${pic(g.img, { alt: g.cap, sizes: g.wide ? '(max-width: 900px) 92vw, 90vw' : '(max-width: 900px) 92vw, 44vw' })}</div>
              <figcaption class="mono"><span>${String(i + 1).padStart(2, '0')}A</span><span>${g.cap}</span></figcaption>
            </figure>`,
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function caseStudy(id) {
  const p = projectById(id);
  const n = nextProject(id);
  const heroMedia = p.poster
    ? poster(p.poster)
    : pic(p.hero, { alt: p.gallery?.[0]?.cap || p.title, sizes: '100vw', eager: true });
  const cg = CASE_GENRE[p.id] || 'default';
  return `
  <main id="main" class="case case--${p.id}" data-case-theme="${p.theme}" data-genre-page="${cg}" data-genre="${cg}">
    <header class="case-hero" id="top">
      <div class="case-hero__top container">
        <a class="mono link-back" href="${B}work.html">${icon('r', 'flip')} All work</a>
        <span class="mono">Feature ${p.no} / 0${PROJECTS.length}</span>
        <span class="mono case-hero__disc">${p.discipline}</span>
      </div>
      <div class="container">
        <h1 class="case-hero__title${p.title.length > 26 ? ' case-hero__title--long' : ''}" data-split-lines style="--word:${longestWordEm(p.title)}">${p.title}</h1>
        <p class="case-hero__logline" data-reveal>${p.logline}</p>
      </div>
      <div class="case-hero__media" data-curtain data-hero-media>
        <div class="case-hero__media-in" data-parallax="12">${heroMedia}</div>
      </div>
      <div class="container">
        <dl class="case-facts" data-reveal>
          <div><dt class="mono">Role</dt><dd>${p.role}</dd></div>
          <div><dt class="mono">When</dt><dd>${p.period}</dd></div>
          <div><dt class="mono">Where</dt><dd>${p.location}</dd></div>
          <div><dt class="mono">Key result</dt><dd><b>${p.metric.value}</b> ${p.metric.label}</dd></div>
        </dl>
      </div>
    </header>

    <section class="case-summary section container">
      <span class="mono" data-reveal="fade">Logline</span>
      <p class="case-summary__text" data-words>${p.summary}</p>
    </section>

    <section class="case-acts section container">
      <div class="act" data-reveal>
        <span class="act__no mono">(01)</span><h2 class="act__h">The brief</h2>
        <p class="act__p">${p.context}</p>
      </div>
      <div class="act" data-reveal>
        <span class="act__no mono">(02)</span><h2 class="act__h">What I did</h2>
        ${p.chapters
          ? `<div class="act__chapters">${p.chapters
              .map(
                (ch) => `<div class="act__chapter">
                  <div class="act__chapter-head">
                    <h3>${ch.org}</h3>
                    <span class="act__chapter-role">${ch.role}</span>
                    <span class="mono">${ch.meta}</span>
                  </div>
                  <ol class="act__list">${ch.items.map((e, i) => `<li><span class="mono">${String(i + 1).padStart(2, '0')}</span><span>${e}</span></li>`).join('')}</ol>
                </div>`,
              )
              .join('')}</div>`
          : `<ol class="act__list">${p.execution.map((e, i) => `<li><span class="mono">${String(i + 1).padStart(2, '0')}</span><span>${e}</span></li>`).join('')}</ol>`}
      </div>
      <div class="act act--outcome" data-reveal>
        <span class="act__no mono">(03)</span><h2 class="act__h">The outcome</h2>
        <p class="act__p act__p--big">${p.outcome}</p>
      </div>
    </section>

    ${caseFeature(p)}
    ${gallery(p)}

    <section class="credits section container">
      ${secHead(p.gallery ? '(06) Stage credits' : '(05) Stage credits', p.period)}
      <ul class="credits__list">${p.credits.map((c) => `<li data-reveal>${c}</li>`).join('')}</ul>
      ${p.links.length ? `<div class="credits__links" data-reveal>${p.links.map((l, i) => btn(l.label, l.url, { kind: i === 0 ? 'primary' : 'ghost', icon: l.external ? 'ne' : 'up', external: l.external })).join('')}</div>` : ''}
    </section>

    <a class="next" href="${B}${n.slug}" data-cursor="Next">
      <span class="next__media" aria-hidden="true">${media(n, { sizes: '100vw' })}</span>
      <span class="next__shade" aria-hidden="true"></span>
      <span class="next__in container">
        <span class="mono next__k">Next feature · ${n.no} / 0${PROJECTS.length}</span>
        <span class="next__title">${n.title}</span>
        <span class="next__cta mono">Continue ${icon('r')}</span>
      </span>
    </a>
  </main>
  ${footer()}`;
}

/* ───────────────────────── dossier ───────────────────────── */
function dossier() {
  const cvBlock = PROFILE.cv
    ? btn('Download CV (PDF)', PROFILE.cv, { icon: 'd', attrs: 'download' })
    : btn('Request my CV', `mailto:${PROFILE.email}?subject=${encodeURIComponent('CV request')}&body=${encodeURIComponent('Hi Shaurya,\n\nCould you send me your latest CV?\n\nThanks,')}`, { icon: 'ne' });
  const script = [
    ['c', '#!/usr/bin/env bash'],
    ['c', '# local-router.sh: send each prompt to the cheapest model that can do the job'],
    ['', ''],
    ['', 'task="$1"; prompt="$2"'],
    ['', ''],
    ['k', 'case "$task" in'],
    ['', '  draft|summarise|code) model="ollama"     ;;  <c># local, private, free</c>'],
    ['', '  research|long)        model="gemini-api" ;;  <c># huge context</c>'],
    ['', '  review|reasoning)     model="claude-cli" ;;  <c># when it must be right</c>'],
    ['', '  *)                    model="ollama"     ;;'],
    ['k', 'esac'],
    ['', ''],
    ['c', '# Local first. Use the cloud only if the local model is down.'],
    ['', 'if [[ $model == ollama ]] && ! curl -sf localhost:11434/api/tags >/dev/null; then'],
    ['', '  model="claude-cli"'],
    ['', 'fi'],
    ['', ''],
    ['', 'route "$model" "$prompt"   <c># one entry point (FastMCP), every model behind it</c>'],
  ];
  return `
  <main id="main" class="dossier">
    <section class="d-hero container" id="top">
      <div class="d-hero__text">
        <p class="mono" data-reveal="fade">(Dossier) Press kit · ${YEAR}</p>
        <h1 class="display-xl d-hero__title" data-split-lines><span>Shaurya</span><span>Thakur</span></h1>
        <p class="d-hero__lede" data-reveal>Co-founder &amp; MD of <a class="u-link" href="${ASOTERIK.url}" ${ext}>Asoterik</a>. Builder of SHOSHO &amp; ASU. IIT Kharagpur '27.</p>
        <div class="d-hero__ctas" data-reveal>
          ${cvBlock}
          <button type="button" class="btn btn--ghost" data-print-cv><span class="btn__label">Print / Save PDF</span>${icon('d', 'btn__icon')}</button>
          ${btn('Email me', `mailto:${PROFILE.email}`, { kind: 'text', icon: 'ne' })}
        </div>
      </div>
      <figure class="d-hero__portrait" data-curtain>
        <div class="d-hero__portrait-in"><div class="d-hero__portrait-move" data-parallax="8">${pic('portrait-dossier', { alt: 'Shaurya Thakur, seated, smiling, in an auditorium', sizes: '(max-width: 900px) 92vw, 40vw', eager: true, pos: '50% 30%' })}</div></div>
        <figcaption class="mono"><span>Portrait · 01</span><span>IIT Kharagpur</span></figcaption>
      </figure>
    </section>

    <section class="d-bio section container">
      ${secHead('Biography', 'Third person, for press')}
      <div class="d-bio__grid">
        <p class="d-bio__lead" data-words>Shaurya Thakur is the co-founder and Managing Director of Asoterik, an applied-AI company based in India.</p>
        <div class="d-bio__body" data-reveal>
          <p>At Asoterik he is building SHOSHO, an AI-first workspace that helps growing businesses win and serve clients with a person approving every important step, and ASU, the internal AI operator that tests and improves it. He studies Bioscience &amp; Biotechnology at IIT Kharagpur, class of 2027.</p>
          <p>Alongside Asoterik and in earlier roles, he filtered 100,000+ daily expiring domain records as an Operations Consultant for Namekart, ran a 70–80 person brick-kiln floor at 15,000+ units a day in Pilani, led IIT Kharagpur's 100-member film and photography society as Governor &amp; Head, rebuilt two Manali boutique stays into a MakeMyTrip &ldquo;Hidden Gem of the Year&rdquo;, and built the outbound pipeline and two web launches for an RBI-licensed forex firm.</p>
          <p>He works where AI systems, commercial operations and brand meet, focusing on getting ideas from zero to reliable daily execution.</p>
        </div>
      </div>
    </section>

    <section class="d-facts section container">
      ${secHead('Fact sheet')}
      <dl class="fact-sheet">
        ${[
          ['Name', PROFILE.name],
          ['Company', `<a class="u-link" href="${ASOTERIK.url}" ${ext}>Asoterik</a>, Co-founder &amp; Managing Director`],
          ['Building', 'SHOSHO (product) · ASU (internal AI operator)'],
          ['Education', `${PROFILE.education.school}, ${PROFILE.education.degree}, class of 2027`],
          ['Disciplines', 'AI systems · Ground operations · Brand strategy · Growth'],
          ['Based', PROFILE.based],
          ['Contact', `<a class="u-link" href="mailto:${PROFILE.email}">${PROFILE.email}</a> · <a class="u-link" href="${PROFILE.phoneHref}">${PROFILE.phoneDisplay}</a>`],
          ['GitHub', `<a class="u-link" href="https://github.com/sho-sho21" ${ext}>github.com/sho-sho21</a>`],
        ]
          .map(([k, v]) => `<div data-reveal><dt class="mono">${k}</dt><dd>${v}</dd></div>`)
          .join('')}
      </dl>
    </section>

    <section class="d-disciplines section container" data-disciplines>
      ${secHead('Core disciplines', 'Select a pillar to highlight matching roles')}
      <div class="disc-grid" role="tablist" aria-label="Core disciplines">
        ${DISCIPLINES.map(
          (d, i) => `<button type="button" role="tab" class="disc-card${i === 0 ? ' is-active' : ''}" aria-selected="${i === 0}" data-disc="${d.id}" style="--disc:${d.color}">
            <span class="disc-card__head"><span class="mono">${d.no}</span><span class="disc-card__svg">${d.svg}</span></span>
            <span class="disc-card__name">${d.name}</span>
          </button>`,
        ).join('')}
      </div>
      <div class="disc-panel" aria-live="polite" data-disc-panel>
        ${DISCIPLINES.map(
          (d, i) => `<div class="disc-detail${i === 0 ? ' is-active' : ''}" data-disc-detail="${d.id}" style="--disc:${d.color}"${i === 0 ? '' : ' hidden'}>
            <div class="disc-detail__copy">
              <span class="mono">Flagship proof</span>
              <p>${d.proof}</p>
              <span class="mono disc-detail__tools">Stack / methods: ${d.tools}</span>
            </div>
            ${btn(d.linkLabel, d.href, { kind: 'ghost', icon: 'r' })}
          </div>`,
        ).join('')}
      </div>
    </section>

    <section class="d-credits section container">
      ${secHead('Credits roll', '2022 – 2026')}
      <div class="roll-filters" role="group" aria-label="Filter credits timeline">
        ${[
          ['all', 'All'],
          ['ai', 'AI Systems'],
          ['ops', 'Ops & Data'],
          ['brand', 'Brand'],
          ['lead', 'Leadership'],
        ]
          .map(
            ([id, label], i) => `<button type="button" class="roll-filter${i === 0 ? ' is-active' : ''}" aria-pressed="${i === 0}" data-roll-filter="${id}">${label}</button>`,
          )
          .join('')}
      </div>
      <ol class="roll" data-roll>
        ${TIMELINE.map((t) => {
          const discMap = {
            'work/shosho-asu.html': 'ai ops lead',
            'work/rbp-megoforex.html': 'ops',
            'work/toto-infotainment.html': 'ai ops',
            'work/tfps.html': 'lead',
            'work/laxmi-eent.html': 'ops lead',
            'work/amarys-hygge.html': 'brand',
          };
          const tags = t.href ? discMap[t.href] || 'all' : 'all ai ops brand lead';
          return `<li class="roll__item" data-roll-item data-roll-tags="${tags}">
            ${t.href ? `<a class="roll__row" href="${B}${t.href}">` : '<div class="roll__row">'}
              <span class="roll__when mono">${t.when}</span>
              <span class="roll__what">${t.what}</span>
              <span class="roll__where">${t.where}</span>
              ${t.href ? icon('r', 'roll__arrow') : '<span></span>'}
            ${t.href ? '</a>' : '</div>'}
          </li>`;
        }).join('')}
      </ol>
    </section>

    <section class="d-venture section container">
      <a class="venture-card" href="${ASOTERIK.url}" ${ext} data-cursor="Visit" data-reveal="screen">
        <span class="venture-card__top mono"><span>The company</span><span>${ASOTERIK.display} ${icon('ne')}</span></span>
        <span class="venture-card__word">asoter<span class="venture-card__i">ı</span>k</span>
        <span class="venture-card__tag">${ASOTERIK.tagline}</span>
        <span class="venture-card__rules">${ASOTERIK.principles.map((r) => `<span><b>${r.k}</b>${r.v}</span>`).join('')}</span>
      </a>
    </section>

    <section class="d-lab section" id="lab" data-theme="carbon" data-genre="ai">
      <div class="container d-lab__grid">
        <div class="d-lab__copy">
          ${secHead('(Lab) Side quests', 'Local workstation')}
          <h2 class="display-m" data-split>Local first. <em>Cloud when it counts.</em></h2>
          <p class="lead" data-reveal>${LAB.blurb}</p>
          <ul class="tags" data-reveal>${LAB.tools.map((t) => `<li>${t}</li>`).join('')}</ul>
        </div>
        <div class="terminal" data-terminal data-reveal="screen">
          <div class="terminal__bar mono"><i></i><i></i><i></i><span>local-router.sh</span><span class="terminal__tag">Simplified</span></div>
          <pre class="terminal__code" tabindex="0" aria-label="local-router.sh, a simplified shell script that routes prompts to local or cloud models"><code>${script
            .map(([cls, line]) => {
              const html = esc(line).replace(/&lt;c&gt;(.*?)&lt;\/c&gt;/g, '<span class="t-c">$1</span>');
              return `<span class="t-line${cls ? ' t-' + cls : ''}">${html || ' '}</span>`;
            })
            .join('\n')}</code></pre>
          <div class="terminal__run">
            <button type="button" class="btn btn--ghost btn--sm" data-terminal-run><span class="btn__label">Run a draft task</span>${icon('play', 'btn__icon')}</button>
            <output class="terminal__out mono" data-terminal-out aria-live="polite"></output>
          </div>
        </div>
      </div>
    </section>

    <section class="d-off section container">
      ${secHead('Off duty', 'Contact sheet')}
      <div class="off-sheet">
        ${[
          ['portrait-mountain-casual', 'In the pines, Himachal', 'tall'],
          ['mood-red-shore', 'A walk before the storm', 'wide'],
          ['portrait-casual-cafe', 'Café days', 'tall'],
          ['mood-wires', 'Three on a wire', 'tall'],
        ]
          .map(
            ([img, cap, shape], i) => `<figure class="off-sheet__f off-sheet__f--${shape}" data-curtain><div class="off-sheet__img">${pic(img, { alt: cap, sizes: '(max-width: 900px) 46vw, 24vw' })}</div><figcaption class="mono"><span>${String(i + 12).padStart(2, '0')}</span>${cap}</figcaption></figure>`,
          )
          .join('')}
      </div>
    </section>
  </main>
  ${footer()}`;
}

/* ───────────────────────── entry ───────────────────────── */
export function renderBody(key) {
  if (key === 'index.html') return header('home') + home();
  if (key === 'work.html') return header('work') + work();
  if (key === 'dossier.html') return header('dossier') + dossier();
  const p = PROJECTS.find((x) => x.slug === key);
  if (p) return header('work') + caseStudy(p.id);
  throw new Error(`No template for ${key}`);
}
