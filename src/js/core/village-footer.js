// Ecosystem Village Footer — Pure layered inline SVG + minimal semantic HTML/JS.
// Zero WebGL, zero raster images, zero blur filters, zero expensive per-frame JS loops.
// Plain ESM (no Vite-only APIs) so both Node build scripts and the browser can import it.

const DEFAULT_BASE = '/PORTFOLIO/';
const GITHUB_URL = 'https://github.com/sho-sho21';

// Where each building stands in village/shot-village.webp, in per cent of its width and height.
const SPOTS = {
  'shosho-asu': [49.7, 37, 13, 74, '#f25aa8'],
  'rbp-megoforex': [20.4, 62, 12, 34, '#8fc4ff'],
  'amarys-hygge': [37.4, 24, 11, 24, '#ffb861'],
  'laxmi-eent': [82, 38, 12, 46, '#ff8a4c'],
  'toto-infotainment': [65.8, 34, 10, 24, '#a6e58a'],
  tfps: [76, 66, 16, 36, '#ffd66b'],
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

function orderProjects(projects = []) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const ordered = LANDMARK_ORDER.map((id) => byId.get(id)).filter(Boolean);
  for (const p of projects) {
    if (!ordered.includes(p) && LANDMARK_DRAWERS[p.id]) ordered.push(p);
  }
  return ordered;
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


  const directoryCards = ordered
    .map((p) => {
      const rawHref = `${b}${p.slug}`;
      const safeHref = isSafeHref(rawHref) ? rawHref : '#';
      return `<a class="vf-dir-card" href="${esc(safeHref)}" style="--vf-node-accent:${SPOTS[p.id]?.[4] || '#ebb075'}">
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

  return `<footer class="village-footer">
    ${ctaStrip}
    <div class="vf-panorama">
      <img class="vf-photo" src="${esc(b)}village/shot-village.webp" srcset="${esc(b)}village/shot-village-1000.webp 1000w, ${esc(b)}village/shot-village.webp 2200w" sizes="100vw" width="2200" height="880" alt="The village at night in the rain: the Asoterik tower in the middle, with the exchange, clock tower, lodge, story house, kiln and cinema around it." loading="lazy" decoding="async">
      <nav class="vf-spots" aria-label="Buildings">
        ${ordered.map((p) => {
          const [x, y, w, h, c] = SPOTS[p.id];
          return `<a class="vf-spot" href="${esc(b + p.slug)}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--c:${c}"><span>${esc(p.cardTitle || p.title)}</span></a>`;
        }).join('')}
      </nav>
      <a class="vf-btn vf-btn--primary vf-visit" href="${esc(b)}#village"><span>Walk the village</span>${arrowIcon('ne')}</a>
    </div>

    <div class="vf-ground">
      <div class="vf-container">
        <div class="vf-dir-head">
          <span class="vf-dir-head__k">Ecosystem Directory · 6 Landmarks</span>
          <span class="vf-dir-head__hint">Pick a building above, or a name below.</span>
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
