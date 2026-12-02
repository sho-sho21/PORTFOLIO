import '../styles/work.css';
import {
  gsap,
  isReducedMotion,
  revealMaskedText,
  playShutterTick,
} from './core.js';
import { MODULES } from '../data/portfolio.js';
import { ASSETS } from '../data/assets.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

const PREVIEW_ASSET_MAP = {
  'shosho-asu': 'shosho-asu',
  'rbp-megoforex': 'rbp-finivis',
  'amarys-hygge': 'amarys-manali',
  'laxmi-eent': 'laxmi-01',
  'toto-infotainment': 'toto-infotainment',
  'tfps-iitkgp': 'tfps-production-night',
  'lab-side-quests': 'mood-ai-lab',
};

function getPreviewAsset(mod) {
  const key = mod.posterAsset || PREVIEW_ASSET_MAP[mod.id];
  return (key && ASSETS[key]) || null;
}

function preloadPreviewAssets() {
  MODULES.forEach((mod) => {
    const asset = getPreviewAsset(mod);
    if (asset?.path) {
      const img = new Image();
      img.src = asset.path;
    }
  });
}

function buildPosterMedia(mod) {
  const asset = getPreviewAsset(mod);
  if (!asset) {
    return `
      <div class="fp-graphic">
        <span>ARCHIVE // <strong>${mod.code}</strong></span>
        <span>PROOF // <strong>${mod.metric}</strong></span>
      </div>
    `;
  }

  const isLab = mod.id === 'lab-side-quests';
  return `
    <div class="fp-photo-frame">
      <img src="${asset.path}" alt="${mod.title}" class="fp-photo-frame__img" />
      <div class="fp-photo-frame__vignette" aria-hidden="true"></div>
      ${isLab ? '<span class="fp-photo-frame__tag">WORKSTATION / LAB</span>' : ''}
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
    rotTo?.(0);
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
            <span class="archive-row__idx">
              <span class="archive-row__clip"><span class="archive-row__line">${num}</span></span>
            </span>
            <span class="archive-row__title">
              ${mod.live ? '<span class="archive-row__live-dot" aria-hidden="true"></span>' : ''}
              <span class="archive-row__clip"><span class="archive-row__line">${mod.title}</span></span>
            </span>
            <span class="archive-row__role">
              <span class="archive-row__clip"><span class="archive-row__line">${mod.role}</span></span>
            </span>
            <span class="archive-row__metric">
              <span class="archive-row__clip"><span class="archive-row__line">${mod.metric}</span></span>
            </span>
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
      rows.forEach((row, idx) => {
        const lines = row.querySelectorAll('.archive-row__line');
        gsap.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            delay: idx * 0.045,
            ease: 'power4.out',
            clearProps: 'opacity,transform',
          }
        );
      });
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
    lensBar.querySelectorAll('.lens-tab').forEach((btn) => {
      const key = btn.dataset.lens;
      const numEl = btn.querySelector('.lens-tab__num');
      if (!numEl) return;
      const count =
        key === 'all'
          ? MODULES.length
          : MODULES.filter((mod) => mod.lenses.includes(key)).length;
      numEl.textContent = String(count).padStart(2, '0');
    });

    lensBar.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-lens]');
      if (!tab) return;
      const selectedLens = tab.dataset.lens;

      lensBar.querySelectorAll('.lens-tab').forEach((btn) => {
        const active = btn.dataset.lens === selectedLens;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      playShutterTick('tick');
      renderRows(selectedLens);
    });
  }

  revealMaskedText(['.work-title', '.work-subtitle'], {
    stagger: 0.08,
    duration: 0.85,
  });

  preloadPreviewAssets();
  renderRows('all');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWorkIndex, { once: true });
} else {
  initWorkIndex();
}
