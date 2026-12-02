import '../styles/work.css';
import { gsap, isReducedMotion, revealMaskedText } from './core.js';
import { MODULES, FILMS } from '../data/portfolio.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

function buildPosterMedia(mod) {
  if (mod.id === 'tfps-iitkgp') {
    return `
      <div class="fp-film-grid">
        ${FILMS.map((f) => `<img src="${f.thumb}" alt="${f.title}" />`).join('')}
      </div>
    `;
  }

  if (mod.id === 'rbp-megoforex') {
    return `
      <div class="fp-graphic">
        <span>PIPELINE // <strong>PHANTOMBUSTER → INSTANTLY</strong></span>
        <span>CRM // <strong>ZOHO FLOW → INTERAKT</strong></span>
        <span>SCOPE // <strong>2 END-TO-END SITE LAUNCHES</strong></span>
      </div>
    `;
  }

  if (mod.id === 'amarys-hygge') {
    return `
      <div class="fp-graphic">
        <span>AWARD // <strong>MAKEMYTRIP HIDDEN GEM</strong></span>
        <span>CHANNELS // <strong>BRAND · PRINT · GMB SEO</strong></span>
        <span>REGION // <strong>MANALI, HIMACHAL PRADESH</strong></span>
      </div>
    `;
  }

  if (mod.id === 'laxmi-eent') {
    return `
      <div class="fp-graphic">
        <span>THROUGHPUT // <strong>15,000+ UNITS / DAY</strong></span>
        <span>FLOOR // <strong>70–80 WORKFORCE · EXCEL OPS</strong></span>
        <span>B2B // <strong>BITS PILANI INSTITUTIONAL</strong></span>
      </div>
    `;
  }

  if (mod.id === 'toto-infotainment') {
    return `
      <div class="fp-graphic">
        <span>BENCHMARK // <strong>DUOLINGO TEARDOWN</strong></span>
        <span>SYSTEM // <strong>DATA CLEANING + TAXONOMY</strong></span>
        <span>LIVE // <strong>HOMETOTOINFOTAINMENT.NETLIFY.APP</strong></span>
      </div>
    `;
  }

  if (mod.id === 'lab-side-quests') {
    return `
      <div class="fp-graphic">
        <span>LOCAL // <strong>OLLAMA + FASTMCP SERVERS</strong></span>
        <span>BRIDGES // <strong>CLAUDE CLI + GEMINI API</strong></span>
        <span>CRAFT // <strong>NARRATIVE EDITING · PREMIERE</strong></span>
      </div>
    `;
  }

  return `
    <div class="fp-graphic">
      <span>MODEL // <strong>LOCAL-FIRST DESKTOP AI SAAS</strong></span>
      <span>BILLING // <strong>3-TIER · RAZORPAY / UPI</strong></span>
      <span>MARKETS // <strong>HIMACHAL · GOA · REMOTE</strong></span>
    </div>
  `;
}

function initWorkIndex() {
  const rowsContainer = document.getElementById('archive-rows');
  const countEl = document.getElementById('work-count');
  const lensBar = document.getElementById('lens-bar');

  const floatingPoster = document.getElementById('floating-poster');
  const fpCode = document.getElementById('fp-code');
  const fpPeriod = document.getElementById('fp-period');
  const fpMedia = document.getElementById('fp-media');
  const fpTitle = document.getElementById('fp-title');
  const fpMetric = document.getElementById('fp-metric');

  if (!rowsContainer) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let xTo = null;
  let yTo = null;
  let rotTo = null;
  let lastPointerX = 0;

  if (canHover && floatingPoster) {
    gsap.set(floatingPoster, { xPercent: 14, yPercent: -50, scale: 0.92 });
    xTo = gsap.quickTo(floatingPoster, 'x', { duration: 0.34, ease: 'power3.out' });
    yTo = gsap.quickTo(floatingPoster, 'y', { duration: 0.34, ease: 'power3.out' });
    rotTo = gsap.quickTo(floatingPoster, 'rotation', { duration: 0.4, ease: 'power3.out' });
  }

  function showPreview(mod, event) {
    if (!canHover || !floatingPoster) return;
    fpCode.textContent = mod.code;
    fpPeriod.textContent = mod.period;
    fpMedia.innerHTML = buildPosterMedia(mod);
    fpTitle.textContent = mod.title;
    fpMetric.textContent = mod.metric;
    floatingPoster.classList.toggle('is-tfps', Boolean(mod.cinemaTheme));

    if (event) {
      lastPointerX = event.clientX;
      xTo(Math.min(event.clientX, window.innerWidth - 380));
      yTo(Math.max(120, Math.min(event.clientY, window.innerHeight - 180)));
    }

    gsap.killTweensOf(floatingPoster, 'autoAlpha,scale');
    gsap.to(floatingPoster, {
      autoAlpha: 1,
      scale: 1,
      duration: 0.28,
      ease: 'power2.out',
    });
  }

  function hidePreview() {
    if (!canHover || !floatingPoster) return;
    gsap.to(floatingPoster, {
      autoAlpha: 0,
      scale: 0.92,
      duration: 0.22,
      ease: 'power2.in',
    });
  }

  function renderRows(lens = 'all') {
    const filtered =
      lens === 'all'
        ? MODULES
        : MODULES.filter((mod) => mod.lenses.includes(lens));

    if (countEl) {
      countEl.textContent = `(${String(filtered.length).padStart(2, '0')})`;
    }

    rowsContainer.classList.remove('has-hover');
    hidePreview();

    rowsContainer.innerHTML = filtered
      .map((mod) => {
        const globalIdx = MODULES.findIndex((m) => m.id === mod.id);
        const num = String(globalIdx + 1).padStart(2, '0');
        const isTfps = Boolean(mod.cinemaTheme);

        return `
          <a
            href="${BASE_URL}${mod.slug}"
            class="archive-row${isTfps ? ' archive-row--tfps' : ''}"
            data-mod-id="${mod.id}"
            data-cursor="INSPECT"
          >
            <span class="archive-row__idx">${num}</span>
            <span class="archive-row__title">
              ${mod.live ? '<span class="archive-row__live-dot" aria-hidden="true"></span>' : ''}
              ${mod.title}
            </span>
            <span class="archive-row__role">${mod.role}</span>
            <span class="archive-row__metric">${mod.metric}</span>
            <span class="archive-row__period">
              <span>${mod.period}</span>
              <span class="archive-row__arrow" aria-hidden="true">&nearr;</span>
            </span>
          </a>
        `;
      })
      .join('');

    const rows = rowsContainer.querySelectorAll('.archive-row');
    if (!isReducedMotion) {
      gsap.fromTo(
        rows,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    }

    rows.forEach((row) => {
      const mod = MODULES.find((m) => m.id === row.dataset.modId);
      if (!mod) return;

      row.addEventListener('mouseenter', (event) => {
        rowsContainer.classList.add('has-hover');
        showPreview(mod, event);
      });

      row.addEventListener('mousemove', (event) => {
        if (!canHover || !xTo || !yTo || !rotTo) return;
        const dx = event.clientX - lastPointerX;
        lastPointerX = event.clientX;
        const clampedX = Math.min(event.clientX, window.innerWidth - 380);
        const clampedY = Math.max(120, Math.min(event.clientY, window.innerHeight - 180));
        xTo(clampedX);
        yTo(clampedY);
        rotTo(Math.max(-4, Math.min(4, dx * 0.25)));
      });

      row.addEventListener('mouseleave', () => {
        rowsContainer.classList.remove('has-hover');
        hidePreview();
      });
    });
  }

  if (lensBar) {
    lensBar.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-lens]');
      if (!tab) return;
      const selectedLens = tab.dataset.lens;

      lensBar.querySelectorAll('.lens-tab').forEach((btn) => {
        const active = btn.dataset.lens === selectedLens;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      renderRows(selectedLens);
    });
  }

  revealMaskedText(['.work-title', '.work-subtitle'], {
    stagger: 0.08,
    duration: 0.85,
  });

  renderRows('all');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWorkIndex, { once: true });
} else {
  initWorkIndex();
}
