// Build-time HTML renderers. vite.config.js calls renderHead() / renderBody()
// for every entry so each of the 9 routes ships as complete, crawlable HTML.
import IMAGES from './images.json';
import {
  SITE, PROFILE, ASOTERIK, WALKTHROUGH_CHAPTERS, SHOSHO_FLOW, SHOSHO_STACK, LENSES, PROJECTS, FILMS,
  STATS, MANIFESTO, TIMELINE, LAB, CONTACT_INTENTS, PAGES, projectById, nextProject,
} from './site.js';
import { DISCIPLINES } from '../js/core/ledger-marks.js';
import { renderAsciiMount } from '../js/core/ascii-scenes.js';
import { ASOTERIK_FLOWER_SVG, renderIllustration, renderLedgerEmblem } from '../js/core/illustrations.js';
import { renderCareerWorktree, renderShoshoFlowchart } from '../js/core/systems-diagrams.js';
import { renderVillageFooter } from '../js/core/village-footer.js';

const B = SITE.base;
const YEAR = 2026;

const CASE_WORLD = {
  'shosho-asu': 'ai',
  'rbp-megoforex': 'ops',
  'amarys-hygge': 'hospitality',
  'laxmi-eent': 'industrial',
  'toto-infotainment': 'archive',
  tfps: 'cinema',
};

const WORLD_SWATCH = {
  ai: '#D6FFFD',
  ops: '#1D4B8F',
  hospitality: '#22543D',
  industrial: '#E36A3E',
  archive: '#DFB85C',
  cinema: '#E8B85A',
};

const LIGHT_WORLDS = new Set(['ops', 'hospitality']);

const CURATED_GALLERY = {
  'laxmi-eent': ['laxmi-01', 'laxmi-03', 'laxmi-07'],
  tfps: ['tfps-crew', 'tfps-production-night'],
};

/* ───────────────────────── helpers ───────────────────────── */
export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const decorativeSvg = (svg) => svg.replace(/\s+(?:role|aria-label)="[^"]*"/g, '');

const href = (path) => (/^(https?:|mailto:|tel:|#)/.test(path) ? path : B + path);
const ext = 'target="_blank" rel="noopener noreferrer"';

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

/** Responsive <picture>: WebP srcset + JPEG fallback with intrinsic size to prevent CLS. */
export function pic(name, { alt = '', sizes = '100vw', cls = '', eager = false, low = false, pos = '' } = {}) {
  const m = IMAGES[name];
  if (!m) throw new Error(`Unknown image "${name}" (run npm run images)`);
  const srcset = m.widths.map((w) => `${B}img/${name}-${w}.webp ${w}w`).join(', ');
  const style = `--tone:${m.tone}${pos ? `;--pos:${pos}` : ''}`;
  const load = eager ? 'fetchpriority="high" loading="eager"' : low ? 'fetchpriority="low" loading="eager"' : 'loading="lazy"';
  return `<picture class="pic ${cls}" style="${style}"><source type="image/webp" srcset="${srcset}" sizes="${sizes}"><img src="${B}img/${name}.jpg" width="${m.w}" height="${m.h}" alt="${esc(alt)}" ${load} decoding="async"></picture>`;
}

const btn = (label, url, { kind = 'primary', icon: ic = 'r', external = false, attrs = '' } = {}) =>
  `<a class="btn btn--${kind}" href="${href(url)}" ${external ? ext : ''} ${attrs}><span class="btn__label">${label}</span>${ic ? icon(ic, 'btn__icon') : ''}</a>`;

const formatStat = (s) => {
  const dec = s.decimals || 0;
  return `${s.prefix}${s.value.toLocaleString(s.locale || 'en-IN', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  })}${s.suffix}`;
};

const siteFooter = ({ cta = true } = {}) =>
  renderVillageFooter({
    projects: PROJECTS,
    profile: PROFILE,
    asoterik: ASOTERIK,
    base: B,
    year: YEAR,
    cta,
  });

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
        }).replace(/</g, '\\u003c')}</script>`
      : '';
  return `
    <title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}">
    <link rel="canonical" href="${page.url}">
    <meta name="theme-color" content="#20221B">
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
    `<a class="nav__link${current === key ? ' is-current' : ''}" href="${href(url)}"${current === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="progress" aria-hidden="true"><span class="progress__bar"></span></div>
  <header class="site-header" data-header>
    <a class="brand" href="${B}" aria-label="Shaurya Thakur, home">
      <span class="brand__mark" aria-hidden="true">${decorativeSvg(ASOTERIK_FLOWER_SVG)}</span>
      <span class="brand__name">Shaurya Thakur</span>
    </a>
    <nav class="nav" aria-label="Primary">
      ${link('work', 'Work', 'work.html')}
      <a class="nav__link nav__link--ext" href="${ASOTERIK.url}" ${ext}>Asoterik${icon('ne', 'nav__icon')}<span class="sr-only"> (opens in a new tab)</span></a>
      ${link('dossier', 'Dossier', 'dossier.html')}
      <a class="nav__link" href="#contact" data-scroll>Contact</a>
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

const secHead = (left, right = '') =>
  `<div class="sec-head" data-reveal="fade"><span class="mono">${left}</span>${right ? `<span class="mono sec-head__r">${right}</span>` : ''}</div>`;

const stackRow = () =>
  `<div class="venture__stack" aria-label="Built with: ${esc(SHOSHO_STACK.join(', '))}">
    <span class="venture__stack-label">Built with</span>
    <ul class="venture__stack-list">${SHOSHO_STACK.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </div>`;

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
          <div class="wt__media--desktop">${pic(ch.desktop, { alt: `SHOSHO OS ${ch.title} desktop UI (synthetic demo data)`, sizes: '(max-width: 900px) 100vw, 80vw', eager: i === 0, low: false, pos: '50% 0%' })}</div>
          <div class="wt__media--mobile"><div class="wt__phone-shell">${pic(ch.mobile, { alt: `SHOSHO OS ${ch.title} mobile UI (synthetic demo data)`, sizes: '(max-width: 900px) 62vw, 240px', eager: false, low: false, pos: '50% 0%' })}</div></div>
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

function atlasCard(p, i) {
  const w = CASE_WORLD[p.id] || 'ai';
  const isLead = i === 0;
  return `
  <a class="atlas-card${isLead ? ' atlas-card--lead' : ''}" href="${B}${p.slug}" data-world="${w}" data-reveal>
    <span class="atlas-card__art" aria-hidden="true">${decorativeSvg(renderIllustration(p.id, { mode: 'card', idPrefix: `atlas-${p.id}` }))}</span>
    <span class="atlas-card__body">
      <span class="atlas-card__meta">
        <span class="atlas-card__world"><i class="atlas-card__swatch" aria-hidden="true"></i>${esc(p.no)} · ${esc(p.discipline)}</span>
        <span>${esc(p.period)}</span>
      </span>
      <span class="atlas-card__title">${esc(p.cardTitle || p.title)}</span>
      <span class="atlas-card__sub">${esc(p.kicker)}</span>
      <span class="atlas-card__foot">
        <span class="atlas-card__metric"><b>${esc(p.metric.value)}</b> ${esc(p.metric.label)}</span>
        <span class="atlas-card__cta">Open world ${icon('r')}</span>
      </span>
    </span>
  </a>`;
}

/* ───────────────────────── home ───────────────────────── */
function home() {
  return `
  <main id="main" class="home" data-world="ai">
    <section class="hero" id="top">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="hero__eyebrow">Portfolio · ${YEAR} · ${PROFILE.education.short}</p>
          <h1 class="hero__title">Shaurya Thakur</h1>
          <p class="hero__lede">Co-founder &amp; MD of <a href="${ASOTERIK.url}" ${ext} class="u-link">Asoterik</a>, building <em>SHOSHO</em> &amp; <em>ASU</em></p>
          <p class="hero__bio">I take ideas from zero to one across applied AI systems, ground operations, and brand strategy, then make them repeatable.</p>
          <div class="hero__ctas">
            ${btn('Explore SHOSHO', '#walkthrough', { icon: 'd', attrs: 'data-scroll' })}
            ${btn('See ecosystem', '#ecosystem', { kind: 'ghost', icon: 'r', attrs: 'data-scroll' })}
          </div>
        </div>
        <div class="hero__art">
          ${renderAsciiMount('hero-orrery', { label: 'Interactive 3D ASCII botanical orrery representing six ventures' })}
        </div>
      </div>
      <div class="container hero__meta">
        <span>0→1 · AI systems · Ground ops · Brand</span>
        <span>${PROFILE.based}</span>
        <span><span data-clock>IST --:--</span> · Kharagpur</span>
      </div>
    </section>

    <section class="venture" id="asoterik" data-world="ai">
      <div class="container">
        <div class="venture__head">
          <div class="venture__intro">
            <p class="venture__kicker">01 · The company · <a href="${ASOTERIK.url}" ${ext} class="u-link">${ASOTERIK.display}</a></p>
            <h2 class="venture__title">Practical AI for <em>growing</em> businesses.</h2>
            <div class="venture__ctas">
              ${btn('Explore Asoterik', ASOTERIK.url, { icon: 'ne', external: true })}
              ${btn('Read case study', 'work/shosho-asu.html', { kind: 'ghost', icon: 'r' })}
            </div>
          </div>
          <div class="venture__summary">
            <p class="lead">${esc(ASOTERIK.pitch)} Our flagship, <strong>SHOSHO</strong>, puts customer acquisition and delivery in one workspace with human approval on every step. <strong>ASU</strong>, our internal operator, tests and improves it in isolation.</p>
            <dl class="facts venture__facts">
              <div><dt class="mono">Role</dt><dd>Co-founder &amp; Managing Director</dd></div>
              <div><dt class="mono">Flagship</dt><dd>SHOSHO</dd></div>
              <div><dt class="mono">Operator</dt><dd>ASU (internal)</dd></div>
              <div><dt class="mono">Status</dt><dd>Opening to first clients</dd></div>
            </dl>
          </div>
        </div>

        <div class="venture__flowchart" data-reveal="fade">
          ${renderAsciiMount('shosho-wordmark', { label: 'Interactive 3D ASCII SHOSHO wordmark' })}
        </div>

        <div class="venture__walkthrough" id="walkthrough" data-reveal>
          ${player()}
        </div>

        <div class="venture__flowchart" data-reveal>
          ${renderShoshoFlowchart()}
        </div>

        ${stackRow()}
      </div>
    </section>

    <section class="ecosystem" id="ecosystem">
      <div class="container">
        <div class="ecosystem__head">
          <div>
            <p class="venture__kicker">02 · Operating lineage</p>
            <h2 class="ecosystem__title">Ecosystem &amp; lineage.</h2>
          </div>
          <p class="lead">Every venture, internship, and thesis branched from IIT Kharagpur '27. Select a branch to trace verified roles and outcomes.</p>
        </div>
        <div class="worktree">
          <div class="worktree__inner">
            ${renderCareerWorktree({ base: B })}
          </div>
        </div>
      </div>
    </section>

    <section class="atlas" id="work">
      <div class="container">
        <div class="atlas__head">
          <div class="atlas__head-copy">
            <p class="venture__kicker">03 · Selected work</p>
            <h2 class="atlas__title">Six productions. <em>One habit.</em></h2>
          </div>
          ${btn('Full archive', 'work.html', { kind: 'ghost', icon: 'r' })}
        </div>
        <div class="atlas__grid">
          ${PROJECTS.map(atlasCard).join('')}
        </div>
      </div>
    </section>

    <section class="ledger" data-world="ops">
      <div class="container">
        ${secHead('04 · The ledger', 'Verified record · 2022 – 2026')}
        <h2 class="ledger__title">Numbers I can <em>stand behind.</em></h2>
        <ol class="ledger__rows">
          ${STATS.map(
            (s, i) => `<li class="ledger__row" data-reveal>
              <span class="ledger__i">${String(i + 1).padStart(2, '0')}</span>
              <span class="ledger__num">${esc(formatStat(s))}</span>
              <span class="ledger__label">
                <b>${esc(s.label)}</b>
                <span>${esc(s.where)}</span>
              </span>
              <span class="ledger__mark" aria-hidden="true">${renderLedgerEmblem(i)}</span>
            </li>`,
          ).join('')}
        </ol>
        <div class="ledger__award" data-reveal>
          <span class="ledger__seal" aria-hidden="true">★</span>
          <p><span class="mono">Recognition</span><b>Hidden Gem of the Year</b> MakeMyTrip · for Amarys &amp; Hygge Home, Manali</p>
        </div>
        <div class="manifesto">
          <span class="mono manifesto__k">Manifesto</span>
          <p class="manifesto__text">${esc(MANIFESTO)}</p>
          <span class="manifesto__sig">Shaurya</span>
        </div>
      </div>
    </section>

    <section class="closing" id="contact" data-world="ai">
      <div class="container">
        ${secHead('05 · Contact', 'Replies within a day')}
        <h2 class="closing__title">Let's build something <em>real</em></h2>
        <div class="composer" data-composer>
          <div class="composer__main" data-reveal>
            <p class="mono composer__k" id="intent-label">I'm reaching out about</p>
            <div class="chips" role="radiogroup" aria-labelledby="intent-label">
              ${CONTACT_INTENTS.map(
                (c, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-intent="${c.id}">${esc(c.label)}</button>`,
              ).join('')}
            </div>
            <label class="composer__field">
              <span class="mono">Your message <small>(edit freely)</small></span>
              <textarea rows="8" data-composer-body spellcheck="true">${esc(CONTACT_INTENTS[0].body)}</textarea>
            </label>
            <div class="composer__actions">
              ${btn('Send by email', `mailto:${PROFILE.email}`, { icon: 'ne', attrs: 'data-send="email"' })}
              ${btn('Send on WhatsApp', `https://wa.me/${PROFILE.whatsapp}`, { kind: 'ghost', icon: 'ne', external: true, attrs: 'data-send="wa"' })}
            </div>
          </div>
          <div class="composer__side contact-lines" data-reveal>
            ${contactLines()}
            <div class="contact-line"><span class="mono contact-line__k">Based</span><span class="contact-line__v">${esc(PROFILE.based)}</span></div>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${siteFooter({ cta: false })}`;
}

/* ───────────────────────── work index ───────────────────────── */
function work() {
  return `
  <main id="main" class="work-index" data-world="ai">
    <section class="index-hero container" id="top">
      <p class="mono">Archive · 2022 – 2026 · ${PROJECTS.length} productions</p>
      <h1 class="display-xl index-hero__title">Selected work</h1>
      <div class="index-hero__band">
        ${renderAsciiMount('genre-band', { variant: 'ops', mode: 'dark', label: 'Domain signal wave' })}
      </div>
      <div class="index-hero__row">
        <p class="lead">Ventures, operations, growth and leadership. Each one started at zero. Hover a title for an illustrated preview, or filter by discipline.</p>
        <div class="filters" role="group" aria-label="Filter projects">
          ${LENSES.map((l, i) => {
            const n = l.id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.lenses.includes(l.id)).length;
            return `<button type="button" class="filter${i === 0 ? ' is-active' : ''}" aria-pressed="${i === 0}" data-filter="${l.id}">${esc(l.label)}<sup>${n}</sup></button>`;
          }).join('')}
        </div>
      </div>
    </section>
    <section class="index container" aria-label="Projects">
      <div class="index__status mono" aria-live="polite"><span data-index-count>Showing ${PROJECTS.length} of ${PROJECTS.length} productions</span></div>
      <div class="index__head mono" aria-hidden="true"><span>No.</span><span>Project</span><span>Discipline</span><span>Role</span><span>Year</span></div>
      <ul class="index__list" data-index-list>
        ${PROJECTS.map((p, i) => {
          const w = CASE_WORLD[p.id] || 'ai';
          const swatch = WORLD_SWATCH[w] || '#D6FFFD';
          return `<li class="index__item" data-lenses="${p.lenses.join(' ')}" data-index="${i}" style="--world-swatch:${swatch}">
            <a class="index__row" href="${B}${p.slug}">
              <span class="index__no mono">${p.no}</span>
              <span class="index__title">
                <span class="index__title-in">${esc(p.title)}</span>
                <span class="index__subline mono"><i class="index__dot" aria-hidden="true"></i>${esc(p.metric.value)} ${esc(p.metric.label)}</span>
              </span>
              <span class="index__disc">${esc(p.discipline)}</span>
              <span class="index__role">${esc(p.roleShort)}</span>
              <span class="index__year mono">${esc(p.year)}</span>
              <span class="index__thumb" aria-hidden="true">${decorativeSvg(renderIllustration(p.id, { mode: 'card', idPrefix: `thumb-${p.id}` }))}</span>
              ${icon('r', 'index__arrow')}
            </a>
          </li>`;
        }).join('')}
      </ul>
      <p class="index__empty mono" data-index-empty hidden>Nothing here yet.</p>
    </section>
    <div class="preview" aria-hidden="true" data-preview>
      <div class="preview__frame">${PROJECTS.map((p, i) => {
        const w = CASE_WORLD[p.id] || 'ai';
        const swatch = WORLD_SWATCH[w] || '#D6FFFD';
        return `<div class="preview__item" data-preview-item="${i}" data-world="${w}" style="--world-swatch:${swatch}">
          ${decorativeSvg(renderIllustration(p.id, { mode: 'card', idPrefix: `pv-${p.id}` }))}
          <div class="preview__cap mono"><span>${esc(p.no)} · ${esc(p.discipline)}</span><b>${esc(p.metric.value)}</b></div>
        </div>`;
      }).join('')}</div>
    </div>
    <section class="index-more container" data-reveal>
      <div><span class="mono">Also</span><p class="lead">A local multi-model AI lab, interactive career worktree, credits roll and press kit live in the dossier.</p></div>
      ${btn('Open the dossier', 'dossier.html', { kind: 'ghost' })}
    </section>
  </main>
  ${siteFooter({ cta: true })}`;
}

/* ───────────────────────── case studies ───────────────────────── */
function caseFeature(p) {
  switch (p.id) {
    case 'shosho-asu':
      return `
      <section class="feature feature--shosho section" id="walkthrough">
        <div class="container">
          ${secHead('04 · Screening', 'Product walkthrough')}
          <h2 class="display-m">See it <em>work</em></h2>
          <div class="feature__screen" data-reveal="screen">${player()}</div>
          <div class="feature__block" data-reveal>${renderShoshoFlowchart()}</div>
          ${routingLab()}
          <div class="principles">
            ${ASOTERIK.principles
              .map(
                (r, i) => `<div class="principle" data-reveal><span class="mono">Rule ${String(i + 1).padStart(2, '0')}</span><h3>${esc(r.k)}</h3><p>${esc(r.v)}</p></div>`,
              )
              .join('')}
          </div>
          <div class="asu asu--interactive" data-reveal>
            <div class="asu__copy">
              <div class="asu__kicker mono">ASU · Internal AI Operator</div>
              <h3>The operator that never touches production.</h3>
              <p>ASU is Asoterik's internal AI operator. It watches how SHOSHO behaves, tests changes in its own isolated workspace and proposes fixes. It is not customer-facing, it never works inside a client's workspace, and nothing it builds ships without an independent check and a founder's approval.</p>
            </div>
            <div class="asu__sandbox" data-asu-sandbox>
              <p class="mono">Interactive ASU isolation blueprint · isolated sandbox vs. production boundary</p>
            </div>
          </div>
          ${stackRow()}
        </div>
      </section>`;
    case 'rbp-megoforex':
      return `
      <section class="feature feature--pipeline section">
        <div class="container">
          ${secHead('04A · Namekart Private Limited', 'Sep 2025 – Jun 2026 · Remote')}
          <h2 class="display-m">100,000+ daily records, <em>ranked</em></h2>
          <div class="olab-wrap" data-domain-funnel>
            <ol class="domain-stages">
              ${p.domainStages
                .map(
                  (d) => `<li class="domain-stage" data-reveal><span class="mono">${esc(d.k)}</span><h3>${esc(d.name)}</h3><p>${esc(d.line)}</p></li>`,
                )
                .join('')}
            </ol>
          </div>
          <div class="feature__divider"></div>
          ${secHead('04B · RBP Finivis × MegoForex', 'Four tools, one flow · Sep – Oct 2026')}
          <h2 class="display-m">From a cold list to a <em>warm chat</em></h2>
          <div class="olab-wrap" data-growth-pipeline>
            <ol class="pipeline__nodes">
              ${p.pipeline
                .map(
                  (n, i) => `<li class="pipeline__node" data-node><span class="pipeline__dot" aria-hidden="true"></span><span class="mono">${String(i + 1).padStart(2, '0')} · ${esc(n.role)}</span><h3>${esc(n.name)}</h3><p>${esc(n.line)}</p></li>`,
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
          ${secHead('04 · The spread', 'Every touchpoint, one voice')}
          <h2 class="display-m">From the menu <em>to the map</em></h2>
          <div class="clab-wrap" data-hospitality-map>
            <div class="spread">
              <div class="spread__award" data-reveal>
                <div class="award-plaque">
                  <span class="award-plaque__star" aria-hidden="true">★</span>
                  <div>
                    <p class="spread__award-k mono">Recognition</p>
                    <p class="spread__award-v">Hidden Gem <em>of the Year</em></p>
                    <p class="spread__award-by mono">MakeMyTrip</p>
                  </div>
                </div>
              </div>
              <ol class="touchpoints">
                ${p.touchpoints
                  .map((t, i) => `<li data-reveal><span class="mono">${String(i + 1).padStart(2, '0')}</span><b>${esc(t.k)}</b><span>${esc(t.v)}</span></li>`)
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
          ${secHead('04 · Before / after', 'Paper register vs. Excel ops')}
          <h2 class="display-m">The same floor, <em>two systems</em></h2>
          <div class="clab-wrap" data-kiln-ops>
            <p class="mono">Interactive kiln-to-BITS-Pilani supply blueprint · Paper register vs. Excel ops · 15,000+ units/day</p>
          </div>
        </div>
      </section>`;
    case 'toto-infotainment':
      return `
      <section class="feature feature--app section">
        <div class="container">
          ${secHead('04 · The app', 'hometotoinfotainment.netlify.app')}
          <h2 class="display-m">Stories, songs <em>and games</em></h2>
          <div class="browser" data-reveal="screen">
            <div class="browser__bar" aria-hidden="true"><i></i><i></i><i></i><span class="mono">hometotoinfotainment.netlify.app</span></div>
            <div class="browser__view">
              ${pic('toto-infotainment', { alt: 'The Toto Infotainment home screen: learn the Toto language through stories, songs and games', sizes: '(max-width: 900px) 92vw, 80vw' })}
            </div>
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
          ${secHead('04 · The screening room', 'TFPS on YouTube')}
          <h2 class="display-m">Now <em>showing</em></h2>
          <p class="lead feature__intro" data-reveal>Films from the society's slate, as published on the TFPS channel. Press play to watch here.</p>
          <div class="alab-wrap" data-cinema-rig>
            <p class="mono">Interactive 35mm director's viewfinder &amp; production slate · 100+ members · ₹2L+ budget</p>
          </div>
          <ul class="films">
            ${FILMS.map(
              (f, i) => `<li class="film" data-reveal>
                <button type="button" class="film__btn" data-film="${f.id}" data-film-title="${esc(f.title)}" aria-label="Play ${esc(f.title)}">
                  <span class="film__media">${pic(f.img, { alt: `${f.title} still`, sizes: '(max-width: 900px) 92vw, 45vw' })}<span class="film__play" aria-hidden="true">${icon('play')}</span></span>
                  <span class="film__meta"><span class="mono">Reel ${String(i + 1).padStart(2, '0')}</span><span class="film__title">${esc(f.title)}</span><span class="film__note">${esc(f.note)}</span></span>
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
  const allow = CURATED_GALLERY[p.id];
  if (!allow || !p.gallery) return '';
  const frames = allow
    .map((key) => p.gallery.find((g) => g.img === key))
    .filter(Boolean);
  if (!frames.length) return '';
  const label = p.id === 'laxmi-eent' ? 'Field notes · selected frames' : 'Crew & stills · selected frames';
  return `
  <section class="gallery section gallery--${p.id}">
    <div class="container">
      ${secHead('05 · ' + label, `${frames.length} frames`)}
      <div class="sheet sheet--curated-${frames.length}">
        ${frames
          .map(
            (g, i) => `<figure class="sheet__frame${IMAGES[g.img].h > IMAGES[g.img].w ? ' sheet__frame--tall' : ''}" data-reveal>
              <div class="sheet__img">${pic(g.img, { alt: g.cap, sizes: '(max-width: 900px) 92vw, 32vw' })}</div>
              <figcaption class="mono"><span>${String(i + 1).padStart(2, '0')}</span><span>${esc(g.cap)}</span></figcaption>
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
  const w = CASE_WORLD[p.id] || 'ai';
  const asciiMode = LIGHT_WORLDS.has(w) ? 'light' : 'dark';
  const hasGallery = Boolean(CURATED_GALLERY[p.id]);
  return `
  <main id="main" class="case case--${p.id}" data-world="${w}">
    <header class="case-hero" id="top">
      <div class="case-hero__top container">
        <a class="mono link-back" href="${B}work.html">${icon('r', 'flip')} All work</a>
        <span class="mono">Feature ${p.no} / 0${PROJECTS.length}</span>
        <span class="mono case-hero__disc">${esc(p.discipline)}</span>
      </div>
      <div class="container">
        <h1 class="case-hero__title${p.title.length > 26 ? ' case-hero__title--long' : ''}">${esc(p.title)}</h1>
        <p class="case-hero__logline">${esc(p.logline)}</p>
      </div>
      <div class="container case-hero__media">
        ${renderIllustration(p.id, { mode: 'hero', idPrefix: `hero-${p.id}` })}
      </div>
      <div class="container case-hero__band" aria-hidden="true">
        ${renderAsciiMount('genre-band', { variant: w, mode: asciiMode, label: null })}
      </div>
      <div class="container">
        <dl class="case-facts">
          <div><dt class="mono">Role</dt><dd>${esc(p.role)}</dd></div>
          <div><dt class="mono">When</dt><dd>${esc(p.period)}</dd></div>
          <div><dt class="mono">Where</dt><dd>${esc(p.location)}</dd></div>
          <div><dt class="mono">Key result</dt><dd><b>${esc(p.metric.value)}</b> ${esc(p.metric.label)}</dd></div>
        </dl>
      </div>
    </header>

    <section class="case-summary section container">
      <span class="mono">Logline</span>
      <p class="case-summary__text">${esc(p.summary)}</p>
    </section>

    <section class="case-acts section container">
      <div class="act" data-reveal>
        <span class="act__no mono">01</span><h2 class="act__h">The brief</h2>
        <p class="act__p">${esc(p.context)}</p>
      </div>
      <div class="act" data-reveal>
        <span class="act__no mono">02</span><h2 class="act__h">What I did</h2>
        ${p.chapters
          ? `<div class="act__chapters">${p.chapters
              .map(
                (ch) => `<div class="act__chapter">
                  <div class="act__chapter-head">
                    <h3>${esc(ch.org)}</h3>
                    <span class="act__chapter-role">${esc(ch.role)}</span>
                    <span class="mono">${esc(ch.meta)}</span>
                  </div>
                  <ol class="act__list">${ch.items.map((e, i) => `<li><span class="mono">${String(i + 1).padStart(2, '0')}</span><span>${esc(e)}</span></li>`).join('')}</ol>
                </div>`,
              )
              .join('')}</div>`
          : `<ol class="act__list">${p.execution.map((e, i) => `<li><span class="mono">${String(i + 1).padStart(2, '0')}</span><span>${esc(e)}</span></li>`).join('')}</ol>`}
      </div>
      <div class="act act--outcome" data-reveal>
        <span class="act__no mono">03</span><h2 class="act__h">The outcome</h2>
        <p class="act__p act__p--big">${esc(p.outcome)}</p>
      </div>
    </section>

    ${caseFeature(p)}
    ${gallery(p)}

    <section class="credits section container">
      ${secHead(hasGallery ? '06 · Stage credits' : '05 · Stage credits', p.period)}
      <ul class="credits__list">${p.credits.map((c) => `<li data-reveal>${esc(c)}</li>`).join('')}</ul>
      ${p.links.length ? `<div class="credits__links" data-reveal>${p.links.map((l, i) => btn(l.label, l.url, { kind: i === 0 ? 'primary' : 'ghost', icon: l.external ? 'ne' : 'up', external: l.external })).join('')}</div>` : ''}
    </section>

    <a class="next" href="${B}${n.slug}">
      <span class="next__media" aria-hidden="true">${decorativeSvg(renderIllustration(n.id, { mode: 'hero', idPrefix: `next-${n.id}` }))}</span>
      <span class="next__shade" aria-hidden="true"></span>
      <span class="next__in container">
        <span class="mono next__k">Next feature · ${n.no} / 0${PROJECTS.length}</span>
        <span class="next__title">${esc(n.title)}</span>
        <span class="next__cta mono">Continue ${icon('r')}</span>
      </span>
    </a>
  </main>
  ${siteFooter({ cta: true })}`;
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
  <main id="main" class="dossier" data-world="ai">
    <section class="d-hero container" id="top">
      <div class="d-hero__text">
        <p class="mono">Dossier · Press kit · ${YEAR}</p>
        <h1 class="display-xl d-hero__title">Shaurya Thakur</h1>
        <p class="d-hero__lede">Co-founder &amp; MD of <a class="u-link" href="${ASOTERIK.url}" ${ext}>Asoterik</a>. Builder of SHOSHO &amp; ASU. ${PROFILE.education.short}.</p>
        <div class="d-hero__ctas">
          ${cvBlock}
          <button type="button" class="btn btn--ghost" data-print-cv><span class="btn__label">Print / Save PDF</span>${icon('d', 'btn__icon')}</button>
          ${btn('Email me', `mailto:${PROFILE.email}`, { kind: 'text', icon: 'ne' })}
        </div>
      </div>
      <figure class="d-hero__portrait">
        <div class="d-hero__portrait-in">${pic('portrait-dossier', { alt: 'Shaurya Thakur, seated, smiling, in an auditorium', sizes: '(max-width: 900px) 92vw, 38vw', eager: true, pos: '50% 25%' })}</div>
        <figcaption class="mono"><span>Portrait · 01</span><span>IIT Kharagpur</span></figcaption>
      </figure>
    </section>

    <section class="d-bio section container">
      ${secHead('Biography', 'Third person, for press')}
      <div class="d-bio__grid">
        <p class="d-bio__lead">Shaurya Thakur is the co-founder and Managing Director of Asoterik, an applied-AI company based in India.</p>
        <div class="d-bio__body" data-reveal>
          <p>At Asoterik he is building SHOSHO, an AI-first workspace that helps growing businesses win and serve clients with a person approving every important step, and ASU, the internal AI operator that tests and improves it. He is studying for a B.Tech in Biotechnology &amp; Biochemical Engineering in the Department of Bioscience &amp; Biotechnology at IIT Kharagpur, class of 2027.</p>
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
            <span class="disc-card__name">${esc(d.name)}</span>
          </button>`,
        ).join('')}
      </div>
      <div class="disc-panel" aria-live="polite" data-disc-panel>
        ${DISCIPLINES.map(
          (d, i) => `<div class="disc-detail${i === 0 ? ' is-active' : ''}" data-disc-detail="${d.id}" style="--disc:${d.color}"${i === 0 ? '' : ' hidden'}>
            <div class="disc-detail__copy">
              <span class="mono">Flagship proof</span>
              <p>${esc(d.proof)}</p>
              <span class="mono disc-detail__tools">Stack / methods: ${esc(d.tools)}</span>
            </div>
            ${btn(d.linkLabel, d.href, { kind: 'ghost', icon: 'r' })}
          </div>`,
        ).join('')}
      </div>
    </section>

    <section class="d-worktree section container">
      ${secHead('Ecosystem worktree', '2022 – 2026')}
      ${renderCareerWorktree({ base: B })}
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
          return `<li class="roll__item is-lit" data-roll-item data-roll-tags="${tags}">
            ${t.href ? `<a class="roll__row" href="${B}${t.href}">` : '<div class="roll__row">'}
              <span class="roll__when mono">${esc(t.when)}</span>
              <span class="roll__what">${esc(t.what)}</span>
              <span class="roll__where">${esc(t.where)}</span>
              ${t.href ? icon('r', 'roll__arrow') : '<span></span>'}
            ${t.href ? '</a>' : '</div>'}
          </li>`;
        }).join('')}
      </ol>
    </section>

    <section class="d-venture section container">
      <a class="venture-card" href="${ASOTERIK.url}" ${ext} data-reveal>
        <span class="venture-card__top mono"><span>The company</span><span>${ASOTERIK.display} ${icon('ne')}</span></span>
        <span class="venture-card__brand">${ASOTERIK_FLOWER_SVG}<span class="venture-card__word">asoter<span class="venture-card__i">ı</span>k</span></span>
        <span class="venture-card__tag">${esc(ASOTERIK.tagline)}</span>
        <span class="venture-card__rules">${ASOTERIK.principles.map((r) => `<span><b>${esc(r.k)}</b>${esc(r.v)}</span>`).join('')}</span>
      </a>
    </section>

    <section class="d-lab section" id="lab">
      <div class="container d-lab__grid">
        <div class="d-lab__copy">
          ${secHead('Lab · Side quests', 'Local workstation')}
          <h2 class="display-m">Local first. <em>Cloud when it counts.</em></h2>
          <p class="lead">${esc(LAB.blurb)}</p>
          <ul class="tags">${LAB.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="terminal" data-terminal>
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
  </main>
  ${siteFooter({ cta: true })}`;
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
