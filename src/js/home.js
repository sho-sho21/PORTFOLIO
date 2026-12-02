import '../styles/home.css';
import {
  gsap,
  ScrollTrigger,
  isReducedMotion,
  revealMaskedText,
  isPreloaderActive,
} from './core.js';
import {
  MODULES,
  FILMS,
  CONTACT_INTENTS,
  PROFILE,
} from '../data/portfolio.js';

const BASE_URL = import.meta.env.BASE_URL || '/';
const REEL_MODULES = MODULES.slice(0, 6);

function buildPosterVisual(mod) {
  switch (mod.id) {
    case 'shosho-asu':
      return `
        <div class="vis-orbital" aria-hidden="true">
          <div class="vis-orbital__rings">
            <span></span><span></span><span></span>
          </div>
          <div class="vis-data-stack">
            <span>MODE // <strong>LOCAL-FIRST DESKTOP COMPANION</strong></span>
            <span>STACK // <strong>OLLAMA + FASTMCP + RAZORPAY / UPI</strong></span>
            <span>MARKETS // <strong>HIMACHAL · GOA · INDIAN SMBS</strong></span>
          </div>
        </div>
      `;
    case 'rbp-megoforex':
      return `
        <div class="vis-pipeline" aria-hidden="true">
          <div class="vis-node">01 · PhantomBuster</div>
          <div class="vis-node">02 · Instantly.ai</div>
          <div class="vis-node">03 · Zoho Flow</div>
          <div class="vis-node">04 · Interakt</div>
        </div>
      `;
    case 'amarys-hygge':
      return `
        <div class="vis-hospitality" aria-hidden="true">
          <div class="vis-seal">
            <span class="vis-seal__kicker">MAKEMYTRIP RECOGNITION</span>
            <span class="vis-seal__award">“Hidden Gem of the Year”</span>
          </div>
          <svg class="vis-contours" viewBox="0 0 260 80" fill="none">
            <path d="M2 74 L58 26 L98 54 L154 12 L210 48 L258 20" stroke="rgba(236,231,220,0.45)" stroke-width="1.2" />
            <path d="M2 78 L72 44 L120 64 L178 28 L258 62" stroke="rgba(230,57,38,0.65)" stroke-width="1" />
          </svg>
        </div>
      `;
    case 'laxmi-eent':
      return `
        <div class="vis-strata" aria-hidden="true">
          <div class="vis-bricks">
            <span></span><span></span><span></span><span></span>
            <span></span><span></span><span></span><span></span>
          </div>
          <div class="vis-data-stack">
            <span>THROUGHPUT // <strong>15,000+ BRICK UNITS / DAY</strong></span>
            <span>FLOOR // <strong>70–80 WORKFORCE · BITS PILANI B2B · EXCEL SOPS</strong></span>
          </div>
        </div>
      `;
    case 'toto-infotainment':
      return `
        <div class="vis-toto" aria-hidden="true">
          <div class="vis-data-stack">
            <span>BENCHMARK // <strong>DUOLINGO TAXONOMY TEARDOWN</strong></span>
            <span>SURFACE // <strong>HOMETOTOINFOTAINMENT.NETLIFY.APP</strong></span>
          </div>
          <div class="vis-bars">
            <span style="height:28%"></span>
            <span style="height:46%"></span>
            <span style="height:64%"></span>
            <span style="height:92%"></span>
          </div>
        </div>
      `;
    case 'tfps-iitkgp': {
      const frames = FILMS.map(
        (film) => `
          <div class="film-still">
            <div class="film-still__frame">
              <img src="${film.thumb}" alt="${film.title}" />
            </div>
            <span class="film-still__title">${film.title}</span>
          </div>
        `
      ).join('');
      return `<div class="vis-filmstrip" aria-label="TFPS Directed Filmography">${frames}</div>`;
    }
    default:
      return '';
  }
}

function renderShowcaseReel() {
  const track = document.getElementById('reel-track');
  if (!track) return;

  track.innerHTML = REEL_MODULES.map((mod, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const isTfps = mod.id === 'tfps-iitkgp';
    const badgeClass = mod.live
      ? 'poster__badge poster__badge--live'
      : 'poster__badge';

    return `
      <a
        href="${BASE_URL}${mod.slug}"
        class="feature-poster${isTfps ? ' feature-poster--tfps' : ''}"
        data-reel-index="${idx}"
        data-reel-title="${mod.title}"
        data-cursor="INSPECT"
      >
        <span class="poster__index" aria-hidden="true">${num}</span>

        <div class="poster__top">
          <div class="poster__meta-row">
            <span class="credit-meta">${mod.code}</span>
            <span class="${badgeClass}">${mod.period}</span>
          </div>
          <h2 class="poster__title">${mod.title}</h2>
          <div class="poster__role">${mod.role}</div>
        </div>

        <div class="poster__visual">
          ${buildPosterVisual(mod)}
        </div>

        <div class="poster__bottom">
          <p class="poster__summary">${mod.summary}</p>
          <span class="poster__cta">Inspect Case Study &nearr;</span>
        </div>
      </a>
    `;
  }).join('');
}

function initContactSlate() {
  const intentGroup = document.getElementById('intent-group');
  const messageEl = document.getElementById('home-contact-message');
  const subjectEl = document.getElementById('composer-subject-preview');
  const mailtoEl = document.getElementById('home-mailto-link');
  const whatsappEl = document.getElementById('home-whatsapp-link');
  const copyBtn = document.getElementById('copy-email-btn');

  if (!intentGroup || !messageEl || !mailtoEl || !whatsappEl) return;

  const intentKeys = Object.keys(CONTACT_INTENTS);
  const urlIntent = new URLSearchParams(window.location.search).get('intent');
  let activeKey =
    urlIntent && CONTACT_INTENTS[urlIntent] ? urlIntent : intentKeys[0];

  function updateLinks() {
    const intent = CONTACT_INTENTS[activeKey];
    const body = messageEl.value;
    if (subjectEl) {
      subjectEl.textContent = `SUBJECT: ${intent.subject}`;
    }
    mailtoEl.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      intent.subject
    )}&body=${encodeURIComponent(body)}`;
    whatsappEl.href = `https://wa.me/${PROFILE.whatsappNumber}?text=${encodeURIComponent(
      body
    )}`;
  }

  function selectIntent(key) {
    activeKey = key;
    const intent = CONTACT_INTENTS[key];
    messageEl.value = intent.body;
    intentGroup.querySelectorAll('.intent-pill').forEach((btn) => {
      const isSelected = btn.dataset.intent === key;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });
    updateLinks();
  }

  intentGroup.innerHTML = intentKeys
    .map(
      (key) => `
      <button
        type="button"
        role="tab"
        class="intent-pill${key === activeKey ? ' is-active' : ''}"
        data-intent="${key}"
        aria-selected="${key === activeKey ? 'true' : 'false'}"
      >
        ${CONTACT_INTENTS[key].label}
      </button>
    `
    )
    .join('');

  intentGroup.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-intent]');
    if (!btn) return;
    selectIntent(btn.dataset.intent);
  });

  messageEl.addEventListener('input', updateLinks);

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        copyBtn.textContent = 'COPIED';
        setTimeout(() => {
          copyBtn.textContent = 'COPY';
        }, 1600);
      } catch {
        copyBtn.textContent = PROFILE.email;
      }
    });
  }

  selectIntent(activeKey);
}

function updateReelHud(progress) {
  const progressBar = document.getElementById('reel-progress-bar');
  const counterEl = document.getElementById('reel-counter');
  const activeTitleEl = document.getElementById('reel-active-title');

  if (progressBar) {
    progressBar.style.transform = `scaleX(${progress})`;
  }
  const total = REEL_MODULES.length;
  const idx = Math.min(total - 1, Math.max(0, Math.round(progress * (total - 1))));
  if (counterEl) {
    counterEl.textContent = `REEL ${String(idx + 1).padStart(2, '0')} / ${String(
      total
    ).padStart(2, '0')}`;
  }
  if (activeTitleEl && REEL_MODULES[idx]) {
    activeTitleEl.textContent = REEL_MODULES[idx].title.toUpperCase();
  }
}

function bindMobileSnapHud() {
  const viewport = document.querySelector('.reel-viewport');
  if (!viewport) return undefined;

  const onViewportScroll = () => {
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    updateReelHud(ratio);
  };

  viewport.addEventListener('scroll', onViewportScroll, { passive: true });
  onViewportScroll();
  return () => viewport.removeEventListener('scroll', onViewportScroll);
}

function initChoreography() {
  const actOne = document.getElementById('act-1');
  const titleFirst = document.getElementById('title-first');
  const titleLast = document.getElementById('title-last');
  const ghostMark = document.querySelector('.ghost-mark');
  const editorialPlate = document.querySelector('.editorial-plate');
  const actOneCredits = document.querySelector('.act-one__credits');
  const actTwo = document.getElementById('act-2');
  const reelTrack = document.getElementById('reel-track');

  if (isReducedMotion) {
    if (editorialPlate) {
      gsap.set(editorialPlate, { opacity: 0.35, scale: 0.96 });
    }
    bindMobileSnapHud();
    return;
  }

  const mm = gsap.matchMedia();
  const introDelay = isPreloaderActive() ? 0.54 : 0.08;

  revealMaskedText(['#title-first', '#title-last'], {
    delay: introDelay,
    stagger: 0.08,
    duration: 0.9,
    heavyDisplay: true,
  });

  // Desktop (>= 769px): Pinned Act I + Pinned Vertical-to-Horizontal Showcase Reel
  mm.add('(min-width: 769px)', () => {
    if (actOne && titleFirst && titleLast && editorialPlate) {
      gsap.set(editorialPlate, { scale: 0.88, opacity: 0.28 });

      const actOneTl = gsap.timeline({
        scrollTrigger: {
          trigger: actOne,
          start: 'top top',
          end: '+=105%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
        },
      });

      actOneTl
        .to(
          ghostMark,
          { scale: 1.12, yPercent: -10, opacity: 0.02, ease: 'none' },
          0
        )
        .to(
          titleFirst,
          { xPercent: -16, yPercent: -24, opacity: 0.1, ease: 'power1.inOut' },
          0
        )
        .to(
          titleLast,
          { xPercent: 16, yPercent: 24, opacity: 0.1, ease: 'power1.inOut' },
          0
        )
        .to(actOneCredits, { y: -24, opacity: 0, ease: 'power1.out' }, 0)
        .to(
          editorialPlate,
          { scale: 1.02, opacity: 1, ease: 'power2.out', duration: 0.65 },
          0
        )
        .to(
          editorialPlate,
          {
            yPercent: -14,
            scale: 0.94,
            opacity: 0.18,
            ease: 'power1.in',
            duration: 0.35,
          },
          0.65
        );
    }

    if (actTwo && reelTrack) {
      const getScrollDistance = () =>
        Math.max(1, reelTrack.scrollWidth - window.innerWidth);

      gsap.to(reelTrack, {
        x: () => -getScrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: actTwo,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => updateReelHud(self.progress),
        },
      });
    }
  });

  // Mobile (<= 768px): Zero pin traps — native vertical flow + touch horizontal snap track
  mm.add('(max-width: 768px)', () => {
    if (editorialPlate) {
      gsap.set(editorialPlate, { scale: 0.92, opacity: 0.35 });
    }
    const cleanupSnap = bindMobileSnapHud();
    return () => {
      cleanupSnap?.();
    };
  });

  // Act III — Archival Paper Horizontal Drift & Staggered Manifesto Reveal
  const ledgerRows = document.querySelectorAll('.ledger-row');
  ledgerRows.forEach((row) => {
    const track = row.querySelector('.ledger-row__track');
    const dir = Number(row.dataset.drift || 1);
    if (!track) return;

    const shift = window.innerWidth < 768 ? 10 : 28;
    gsap.fromTo(
      track,
      { x: -dir * shift },
      {
        x: dir * shift,
        ease: 'none',
        scrollTrigger: {
          trigger: row,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      }
    );
  });

  const manifestoLines = document.querySelectorAll('.manifesto-line');
  if (manifestoLines.length) {
    revealMaskedText(manifestoLines, {
      stagger: 0.14,
      duration: 0.85,
      heavyDisplay: false,
      scrollTrigger: {
        trigger: '#manifesto-copy',
        start: 'top 84%',
        once: true,
      },
    });
  }

  // Act IV — Closing Slate Masked Reveal
  const closingHeadline = document.querySelector('.act-four__headline');
  if (closingHeadline) {
    revealMaskedText(closingHeadline, {
      duration: 0.9,
      heavyDisplay: true,
      scrollTrigger: {
        trigger: '#act-4',
        start: 'top 82%',
        once: true,
      },
    });
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

function initHome() {
  renderShowcaseReel();
  initContactSlate();
  initChoreography();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome, { once: true });
} else {
  initHome();
}
