import '../styles/home.css';
import {
  gsap,
  ScrollTrigger,
  isReducedMotion,
  revealMaskedText,
  initMaskedReveals,
  isPreloaderActive,
  playShutterTick,
  showToast,
} from './core.js';
import {
  MODULES,
  FILMS,
  CONTACT_INTENTS,
  PROFILE,
} from '../data/portfolio.js';
import { ASSETS } from '../data/assets.js';

const BASE_URL = import.meta.env.BASE_URL || '/';
const REEL_MODULES = MODULES.slice(0, 6);

function renderPosterMiddle(mod) {
  if (mod.posterOverlayAsset && ASSETS[mod.posterOverlayAsset]) {
    return `
      <div class="poster__local-node" aria-hidden="true">
        <img
          src="${ASSETS[mod.posterOverlayAsset].path}"
          alt=""
          class="poster__local-node-img"
          loading="lazy"
          decoding="async"
        />
        <div class="poster__local-node-text">
          <span>LOCAL-NODE MOOD</span>
          <strong>SHOSHO · ASU COMPANION</strong>
        </div>
      </div>
    `;
  }

  if (mod.id === 'tfps-iitkgp') {
    const stills = FILMS.map(
      (film) => `
        <div class="film-still">
          <div class="film-still__frame">
            <img src="${film.thumb}" alt="${film.title}" loading="eager" decoding="async" />
          </div>
          <span class="film-still__title">${film.title}</span>
        </div>
      `
    ).join('');
    return `<div class="poster__filmstrip" aria-label="TFPS 4-Frame Filmstrip">${stills}</div>`;
  }

  return '';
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
    const displayTitle = mod.shortTitle || mod.title;
    const bgAsset = mod.posterAsset ? ASSETS[mod.posterAsset] : null;
    const backdropMarkup = bgAsset
      ? `
        <div class="poster__backdrop" aria-hidden="true">
          <img
            src="${bgAsset.path}"
            alt=""
            class="poster__backdrop-img"
            loading="eager"
            decoding="async"
          />
          <div class="poster__scrim"></div>
        </div>
      `
      : '<div class="poster__backdrop" aria-hidden="true"><div class="poster__scrim"></div></div>';

    return `
      <a
        href="${BASE_URL}${mod.slug}"
        class="feature-poster${isTfps ? ' feature-poster--tfps' : ''}"
        data-reel-index="${idx}"
        data-reel-title="${displayTitle}"
        data-cursor="VIEW ↗"
      >
        ${backdropMarkup}
        <span class="poster__index" aria-hidden="true">${num}</span>

        <div class="poster__top">
          <div class="poster__meta-row">
            <span class="credit-meta">${mod.code}</span>
            <span class="${badgeClass}">${mod.period}</span>
          </div>
          <h2 class="poster__title">${displayTitle}</h2>
          <div class="poster__role">${mod.role}</div>
        </div>

        <div class="poster__middle">
          ${renderPosterMiddle(mod)}
        </div>

        <div class="poster__bottom-wrap">
          <div class="poster__metric-bar">
            <span class="credit-meta">${mod.metric}</span>
          </div>
          <div class="poster__bottom">
            <p class="poster__summary">${mod.summary}</p>
            <span class="poster__cta">Inspect Case Study &nearr;</span>
          </div>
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
    playShutterTick('tick');
    selectIntent(btn.dataset.intent);
  });

  messageEl.addEventListener('input', updateLinks);

  if (copyBtn) {
    let copyResetTimer = null;
    copyBtn.addEventListener('click', async () => {
      playShutterTick('tick');
      if (copyResetTimer) clearTimeout(copyResetTimer);
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        copyBtn.textContent = 'COPIED ✓';
        copyBtn.classList.add('is-copied');
        showToast(`COPIED · ${PROFILE.email}`);
        copyResetTimer = setTimeout(() => {
          copyBtn.textContent = 'COPY';
          copyBtn.classList.remove('is-copied');
        }, 1800);
      } catch {
        copyBtn.textContent = PROFILE.email;
        copyBtn.classList.add('is-copied');
        showToast(`EMAIL · ${PROFILE.email}`);
      }
    });
  }

  selectIntent(activeKey);
}

function updateReelHud(progress) {
  const clamped = Math.min(1, Math.max(0, Number(progress) || 0));
  const progressBar = document.getElementById('reel-progress-bar');
  const counterEl = document.getElementById('reel-counter');
  const activeTitleEl = document.getElementById('reel-active-title');

  if (progressBar) {
    progressBar.style.transform = `scaleX(${clamped})`;
  }
  const total = REEL_MODULES.length;
  const idx = Math.min(total - 1, Math.max(0, Math.round(clamped * (total - 1))));
  if (counterEl) {
    counterEl.textContent = `REEL ${String(idx + 1).padStart(2, '0')} / ${String(
      total
    ).padStart(2, '0')}`;
  }
  if (activeTitleEl && REEL_MODULES[idx]) {
    activeTitleEl.textContent = (
      REEL_MODULES[idx].shortTitle || REEL_MODULES[idx].title
    ).toUpperCase();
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

function hydrateHeroAssets() {
  const portraitImg = document.getElementById('hero-portrait-img');
  if (portraitImg && ASSETS['portrait-hero']) {
    portraitImg.src = ASSETS['portrait-hero'].path;
  }
  const atmosphereImg = document.getElementById('hero-atmosphere-img');
  if (atmosphereImg && ASSETS['mood-wires']) {
    atmosphereImg.src = ASSETS['mood-wires'].path;
  }
  const closingAtmosphereImg = document.getElementById('closing-atmosphere-img');
  if (closingAtmosphereImg && ASSETS['mood-red-shore']) {
    closingAtmosphereImg.src = ASSETS['mood-red-shore'].path;
  }
}

function initChoreography() {
  const actOne = document.getElementById('act-1');
  const titleFirst = document.getElementById('title-first');
  const titleLast = document.getElementById('title-last');
  const ghostMark = document.querySelector('.ghost-mark');
  const atmosphere = document.querySelector('.act-one__atmosphere');
  const actOneFront = document.querySelector('.act-one__front');
  const heroPhoto = document.getElementById('hero-portrait-img');
  const actOneCredits = document.querySelector('.act-one__credits');
  const actTwo = document.getElementById('act-2');
  const reelTrack = document.getElementById('reel-track');

  if (isReducedMotion) {
    if (actOneFront) {
      gsap.set(actOneFront, { opacity: 1, scale: 1, clearProps: 'transform' });
    }
    if (heroPhoto) {
      gsap.set(heroPhoto, { scale: 1, clearProps: 'transform' });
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

  // Desktop (>= 769px): Pinned 3-plane Act I choreography (~125vh) + Pinned Showcase Reel
  mm.add('(min-width: 769px)', () => {
    if (actOne && titleFirst && titleLast && actOneFront) {
      gsap.set(actOneFront, { opacity: 0, scale: 0.92 });
      if (heroPhoto) {
        gsap.set(heroPhoto, { scale: 1.1 });
      }

      const actOneTl = gsap.timeline({
        scrollTrigger: {
          trigger: actOne,
          start: 'top top',
          end: '+=125%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
        },
      });

      if (atmosphere) {
        actOneTl.to(
          atmosphere,
          { yPercent: -6, scale: 1.04, ease: 'none', duration: 0.8 },
          0
        );
      }

      if (ghostMark) {
        actOneTl.to(
          ghostMark,
          { scale: 1.1, yPercent: -8, opacity: 0.02, ease: 'none', duration: 0.8 },
          0
        );
      }

      actOneTl
        .to(
          titleFirst,
          {
            xPercent: -26,
            yPercent: -48,
            opacity: 0.08,
            ease: 'power1.inOut',
            duration: 0.64,
          },
          0
        )
        .to(
          titleLast,
          {
            xPercent: 26,
            yPercent: 48,
            opacity: 0.08,
            ease: 'power1.inOut',
            duration: 0.64,
          },
          0
        )
        .to(
          actOneCredits,
          { y: -24, opacity: 0, ease: 'power1.out', duration: 0.42 },
          0
        )
        .fromTo(
          actOneFront,
          { opacity: 0, scale: 0.92 },
          {
            opacity: 1,
            scale: 1,
            ease: 'power2.out',
            duration: 0.68,
          },
          0.08
        );

      if (heroPhoto) {
        actOneTl.fromTo(
          heroPhoto,
          { scale: 1.1 },
          { scale: 1.0, ease: 'power2.out', duration: 0.7 },
          0.08
        );
      }

      // Hold the framed 35mm portrait clean at full focus before releasing into Act II
      actOneTl.to({}, { duration: 0.22 }, 0.78);
    }

    if (actTwo && reelTrack) {
      updateReelHud(0);
      const getScrollDistance = () =>
        Math.max(1, reelTrack.scrollWidth - window.innerWidth);

      const reelTween = gsap.to(reelTrack, {
        x: () => -getScrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: actTwo,
          start: 'top top',
          end: () => `+=${Math.round(getScrollDistance() * 1.15)}`,
          pin: true,
          scrub: 0.85,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => updateReelHud(self.progress),
          onLeave: () => updateReelHud(1),
          onLeaveBack: () => updateReelHud(0),
        },
      });

      // True inner-image horizontal parallax (xPercent: -8 -> 8) inside each overflow-hidden poster
      reelTrack.querySelectorAll('.feature-poster').forEach((poster) => {
        const bgImg = poster.querySelector('.poster__backdrop-img');
        if (!bgImg) return;
        gsap.fromTo(
          bgImg,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: poster,
              containerAnimation: reelTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    }
  });

  // Mobile (<= 768px): Zero pin traps — native vertical editorial hero + touch horizontal snap track
  mm.add('(max-width: 768px)', () => {
    if (actOneFront) {
      gsap.set(actOneFront, { opacity: 1, scale: 1, clearProps: 'transform,opacity' });
    }
    if (heroPhoto) {
      gsap.set(heroPhoto, { scale: 1, clearProps: 'transform' });
    }
    const cleanupSnap = bindMobileSnapHud();
    return () => {
      cleanupSnap?.();
    };
  });

  // Act III — Archival Paper Horizontal Drift, Drawing Hairline Rules & Masked Manifesto
  const ledgerRules = document.querySelectorAll('.ledger-rule');
  ledgerRules.forEach((rule) => {
    gsap.fromTo(
      rule,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.78,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: rule,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  const ledgerRows = document.querySelectorAll('.ledger-row');
  ledgerRows.forEach((row) => {
    const track = row.querySelector('.ledger-row__track');
    const dir = Number(row.dataset.drift || 1);
    if (!track) return;

    const shift = window.innerWidth < 768 ? 10 : 24;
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

  const manifestoCopy = document.getElementById('manifesto-copy');
  if (manifestoCopy) {
    initMaskedReveals(manifestoCopy, {
      stagger: 0.14,
      duration: 0.85,
      start: 'top 84%',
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

  ScrollTrigger.refresh();
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

function initHome() {
  hydrateHeroAssets();
  renderShowcaseReel();
  initContactSlate();
  initChoreography();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome, { once: true });
} else {
  initHome();
}
