import '../styles/base.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BASE_URL = import.meta.env.BASE_URL || '/';

export const isReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenisInstance = null;
let isNavigating = false;

function normalizeRoutePath(pathname) {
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
      </ul>
    </nav>
  `;

  document.body.prepend(header);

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

export function getLenis() {
  return lenisInstance;
}

export function initCore() {
  mountFilmGrain();
  mountScrollProgress();
  mountCinematicNav();
  const curtain = mountEditorialCurtain();
  initSmoothScroll();
  bindCurtainNavigation();
  revealCurtain(curtain);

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
