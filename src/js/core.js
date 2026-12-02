import '../styles/base.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BASE_URL = import.meta.env.BASE_URL || '/';
const INTRO_STORAGE_KEY = 'st-intro-seen';
const SOUND_STORAGE_KEY = 'st-sound-enabled';

export const isReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenisInstance = null;
let isNavigating = false;
let preloaderPlayed = false;
let soundEnabled = false;
let audioCtx = null;
let toastTimer = null;

try {
  soundEnabled = localStorage.getItem(SOUND_STORAGE_KEY) === '1';
} catch {
  soundEnabled = false;
}

export function playShutterTick(variant = 'tick') {
  if (!soundEnabled || isReducedMotion) return;
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.value = variant === 'shutter' ? 980 : 1480;
    filter.Q.value = 2.2;

    osc.type = variant === 'shutter' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(variant === 'shutter' ? 240 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(
      variant === 'shutter' ? 75 : 130,
      now + 0.032
    );

    gain.gain.setValueAtTime(0.038, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export function showToast(message) {
  let toast = document.querySelector('.editorial-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'editorial-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3800);
}

export function normalizeRoutePath(pathname) {
  const baseNoSlash = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;
  let rel = pathname;
  if (baseNoSlash && rel.startsWith(baseNoSlash)) {
    rel = rel.slice(baseNoSlash.length);
  }
  if (!rel || rel === '/') return 'index.html';
  return rel.replace(/^\/+/, '');
}

function mountFilmGrain() {
  if (document.querySelector('.film-grain')) return;
  const grain = document.createElement('div');
  grain.className = 'film-grain';
  grain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(grain);
}

function mountScrollProgress() {
  let bar = document.querySelector('.scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }

  const updateProgress = () => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    bar.style.transform = `scaleX(${ratio})`;
  };

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
}

function mountEditorialCurtain() {
  let curtain = document.querySelector('.page-curtain');
  if (!curtain) {
    curtain = document.createElement('div');
    curtain.className = 'page-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML =
      '<span class="page-curtain__mark">SHAURYA THAKUR · ARCHIVE</span>';
    document.body.appendChild(curtain);
  }
  return curtain;
}

function runFirstVisitPreloader(curtain) {
  if (isReducedMotion) return false;
  if (normalizeRoutePath(window.location.pathname) !== 'index.html') {
    return false;
  }

  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    alreadySeen = false;
  }
  if (alreadySeen) return false;

  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted contexts
  }

  if (curtain) {
    gsap.set(curtain, { autoAlpha: 0 });
  }

  const preloader = document.createElement('div');
  preloader.className = 'film-preloader';
  preloader.setAttribute('aria-hidden', 'true');
  preloader.innerHTML = `
    <div class="film-preloader__slate">
      <div class="film-preloader__top">
        <span class="film-preloader__label">SHAURYA THAKUR · PRODUCTION 0&rarr;1</span>
        <span class="film-preloader__counter" id="preloader-counter">00</span>
      </div>
      <div class="film-preloader__rule-wrap">
        <div class="film-preloader__rule" id="preloader-rule"></div>
      </div>
    </div>
  `;
  document.body.appendChild(preloader);

  const counterEl = preloader.querySelector('#preloader-counter');
  const ruleEl = preloader.querySelector('#preloader-rule');
  const state = { val: 0 };

  const tl = gsap.timeline({
    onComplete: () => {
      preloader.remove();
    },
  });

  tl.to(
    state,
    {
      val: 100,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        if (counterEl) {
          const rounded = Math.round(state.val);
          counterEl.textContent =
            rounded < 100 ? String(rounded).padStart(2, '0') : '100';
        }
      },
    },
    0
  )
    .to(
      ruleEl,
      {
        scaleX: 1,
        duration: 0.45,
        ease: 'power2.out',
      },
      0
    )
    .to(
      preloader,
      {
        yPercent: -100,
        duration: 0.4,
        ease: 'power4.inOut',
      },
      0.45
    );

  return true;
}

function mountCinematicNav() {
  if (document.querySelector('.cinematic-nav')) return;

  const currentRoute = normalizeRoutePath(window.location.pathname);
  const isWorkActive =
    currentRoute === 'work.html' || currentRoute.startsWith('work/');
  const isDossierActive = currentRoute === 'dossier.html';

  const header = document.createElement('header');
  header.className = 'cinematic-nav';
  header.setAttribute('role', 'banner');
  header.innerHTML = `
    <a href="${BASE_URL}" class="cinematic-nav__brand">SHAURYA THAKUR</a>
    <nav aria-label="Primary Navigation">
      <ul class="cinematic-nav__links">
        <li>
          <a href="${BASE_URL}work.html" class="cinematic-nav__link${isWorkActive ? ' is-active' : ''}">WORK</a>
        </li>
        <li>
          <a href="${BASE_URL}dossier.html" class="cinematic-nav__link${isDossierActive ? ' is-active' : ''}">DOSSIER</a>
        </li>
        <li>
          <a href="${BASE_URL}dossier.html#contact" class="cinematic-nav__link">CONTACT</a>
        </li>
        <li>
          <button
            type="button"
            class="sound-toggle"
            id="sound-toggle-btn"
            aria-pressed="${soundEnabled ? 'true' : 'false'}"
            aria-label="Toggle subtle UI shutter sound"
          >
            SOUND: ${soundEnabled ? 'ON' : 'OFF'}
          </button>
        </li>
      </ul>
    </nav>
  `;

  document.body.prepend(header);

  const soundBtn = header.querySelector('#sound-toggle-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      soundBtn.textContent = `SOUND: ${soundEnabled ? 'ON' : 'OFF'}`;
      soundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      if (soundEnabled) {
        playShutterTick('tick');
      }
    });
  }

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initSmoothScroll() {
  if (isReducedMotion) return null;
  if (lenisInstance) return lenisInstance;

  // Desktop wheel/trackpad smooth scroll; syncTouch stays false so mobile touch stays 100% native
  lenisInstance = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.95,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenisInstance?.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  return lenisInstance;
}

function revealCurtain(curtain) {
  isNavigating = false;
  if (isReducedMotion) {
    gsap.set(curtain, { autoAlpha: 0 });
    return;
  }
  gsap.killTweensOf(curtain);
  gsap.set(curtain, { autoAlpha: 1, yPercent: 0 });
  gsap.to(curtain, {
    yPercent: -100,
    duration: 0.6,
    ease: 'power3.inOut',
    onComplete: () => {
      gsap.set(curtain, { autoAlpha: 0 });
    },
  });
}

export function navigateWithCurtain(targetUrl) {
  if (isNavigating) return;
  playShutterTick('shutter');
  if (isReducedMotion) {
    window.location.assign(targetUrl);
    return;
  }

  const curtain = mountEditorialCurtain();
  isNavigating = true;

  if (lenisInstance) {
    lenisInstance.stop();
  }

  gsap.killTweensOf(curtain);
  gsap.set(curtain, { autoAlpha: 1, yPercent: 100 });
  gsap.to(curtain, {
    yPercent: 0,
    duration: 0.42,
    ease: 'power3.inOut',
    onComplete: () => {
      window.location.assign(targetUrl);
    },
  });
}

function bindCurtainNavigation() {
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;

    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const rawHref = anchor.getAttribute('href') || '';
    if (
      anchor.target === '_blank' ||
      anchor.hasAttribute('download') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:')
    ) {
      return;
    }

    let destination;
    try {
      destination = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (destination.origin !== window.location.origin) {
      return;
    }

    const sameRoute =
      normalizeRoutePath(destination.pathname) ===
      normalizeRoutePath(window.location.pathname);

    if (sameRoute && destination.search === window.location.search && destination.hash) {
      const targetEl = document.querySelector(destination.hash);
      if (targetEl) {
        event.preventDefault();
        if (lenisInstance && !isReducedMotion) {
          lenisInstance.scrollTo(targetEl, { offset: -72 });
        } else {
          targetEl.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth' });
        }
      }
      return;
    }

    event.preventDefault();
    navigateWithCurtain(destination.href);
  });
}

/**
 * Wraps target elements' child nodes inside an overflow-hidden mask and wipes
 * them vertically into place, adding a subtle heavy display settle when appropriate.
 */
export function revealMaskedText(targets, options = {}) {
  const {
    stagger = 0.1,
    duration = 0.85,
    delay = 0,
    ease = 'power4.out',
    scrollTrigger = null,
    heavyDisplay = null,
  } = options;

  const elements = gsap.utils.toArray(targets).filter(Boolean);
  if (!elements.length || isReducedMotion) return null;

  const lines = elements.map((el) => {
    const existing = el.querySelector(':scope > .mask-clip > .mask-line');
    if (existing) return existing;

    const clip = document.createElement('span');
    clip.className = 'mask-clip';

    const inner = document.createElement('span');
    inner.className = 'mask-line';

    while (el.firstChild) {
      inner.appendChild(el.firstChild);
    }

    clip.appendChild(inner);
    el.appendChild(clip);
    return inner;
  });

  const useHeavy =
    heavyDisplay !== null
      ? heavyDisplay
      : elements.some((el) => el.classList.contains('display-title'));

  const fromVars = {
    yPercent: 108,
    scaleX: useHeavy ? 1.028 : 1,
    scaleY: useHeavy ? 1.045 : 1,
  };

  const toVars = {
    yPercent: 0,
    scaleX: 1,
    scaleY: 1,
    duration,
    delay,
    stagger,
    ease,
    clearProps: 'transform',
  };

  if (scrollTrigger) {
    toVars.scrollTrigger =
      typeof scrollTrigger === 'object'
        ? { start: 'top 86%', once: true, ...scrollTrigger }
        : scrollTrigger;
  }

  return gsap.fromTo(lines, fromVars, toVars);
}

function mountVignette() {
  if (document.querySelector('.vignette-35mm')) return;
  const vignette = document.createElement('div');
  vignette.className = 'vignette-35mm';
  vignette.setAttribute('aria-hidden', 'true');
  document.body.appendChild(vignette);
}

function initEditorialCursor() {
  if (isReducedMotion) return;
  const isFinePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  ).matches;
  if (!isFinePointer || document.querySelector('.editorial-cursor')) return;

  document.documentElement.classList.add('has-editorial-cursor');

  const cursor = document.createElement('div');
  cursor.className = 'editorial-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML =
    '<span class="editorial-cursor__dot"></span><span class="editorial-cursor__label"></span>';
  document.body.appendChild(cursor);

  const labelEl = cursor.querySelector('.editorial-cursor__label');
  gsap.set(cursor, { xPercent: -50, yPercent: -50 });

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.2, ease: 'power3.out' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.2, ease: 'power3.out' });

  const HALO_SELECTOR =
    '.btn-archival, .cinematic-nav__link, .cinematic-nav__brand, .sound-toggle, .act-two__index-link, .intent-pill, .lens-tab, .sim-stage-btn, .ops-switch__btn, .ping-trigger, .lab-step-btn, .copy-pill, .copy-chip, .cs-back-link, .cs-next, .timeline-link';

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        cursor.classList.remove('is-visible');
        return;
      }

      xTo(event.clientX);
      yTo(event.clientY);
      cursor.classList.add('is-visible');

      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        cursor.classList.add('is-hidden-on-input');
        cursor.classList.remove('is-labeled', 'is-halo');
        return;
      }
      cursor.classList.remove('is-hidden-on-input');

      const labeledTarget = target.closest('[data-cursor]');
      if (labeledTarget) {
        labelEl.textContent = labeledTarget.getAttribute('data-cursor') || '';
        cursor.classList.add('is-labeled');
        cursor.classList.remove('is-halo');
        return;
      }

      const extLink = target.closest('a[target="_blank"]');
      if (extLink) {
        labelEl.textContent = 'OPEN \u2197';
        cursor.classList.add('is-labeled');
        cursor.classList.remove('is-halo');
        return;
      }

      if (target.closest(HALO_SELECTOR)) {
        cursor.classList.add('is-halo');
        cursor.classList.remove('is-labeled');
        return;
      }

      cursor.classList.remove('is-halo', 'is-labeled');
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });
}

function initMagneticButtons() {
  if (isReducedMotion) return;
  const isFinePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  ).matches;
  if (!isFinePointer) return;

  const MAGNETIC_SELECTOR =
    '.btn-archival, .act-two__index-link, .cinematic-nav__link[href*="#contact"]';
  const setters = new WeakMap();
  let activeEl = null;

  function getSetters(el) {
    let entry = setters.get(el);
    if (!entry) {
      entry = {
        x: gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' }),
      };
      setters.set(el, entry);
    }
    return entry;
  }

  document.addEventListener(
    'mousemove',
    (event) => {
      const target =
        event.target instanceof Element
          ? event.target.closest(MAGNETIC_SELECTOR)
          : null;

      if (activeEl && activeEl !== target) {
        const prev = getSetters(activeEl);
        prev.x(0);
        prev.y(0);
        activeEl = null;
      }

      if (!target) return;
      activeEl = target;

      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const pullX = Math.max(-5, Math.min(5, relX * 5));
      const pullY = Math.max(-5, Math.min(5, relY * 5));

      const { x, y } = getSetters(target);
      x(pullX);
      y(pullY);
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    if (!activeEl) return;
    const prev = getSetters(activeEl);
    prev.x(0);
    prev.y(0);
    activeEl = null;
  });
}

export function getLenis() {
  return lenisInstance;
}

export function isPreloaderActive() {
  return preloaderPlayed;
}

export function initCore() {
  mountFilmGrain();
  mountVignette();
  mountScrollProgress();
  mountCinematicNav();
  const curtain = mountEditorialCurtain();
  initSmoothScroll();
  bindCurtainNavigation();
  initEditorialCursor();
  initMagneticButtons();

  preloaderPlayed = runFirstVisitPreloader(curtain);
  if (!preloaderPlayed) {
    revealCurtain(curtain);
  }

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      lenisInstance?.start();
      revealCurtain(curtain);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCore, { once: true });
} else {
  initCore();
}

export { gsap, ScrollTrigger };
