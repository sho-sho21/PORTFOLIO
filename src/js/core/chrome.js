// Site chrome: header behaviour, progress hairline, mobile menu, in-page anchors,
// page curtain transitions, cursor label, magnetic buttons, copy, clock, toast.
import { gsap, ScrollTrigger, reduced, finePointer, scrollTo, stopScroll, startScroll, $, $$ } from './motion.js';
import { PROJECTS } from '../../content/site.js';

const html = document.documentElement;
const BASE = '/PORTFOLIO/';

/* ── Toast ───────────────────────────────────────────────────── */
let toastTimer;
export function toast(msg) {
  const el = $('[data-toast]');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

/* ── Header + progress ───────────────────────────────────────── */
function header() {
  const head = $('[data-header]');
  const bar = $('.progress__bar');
  if (!head) return;
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    refreshPriority: -1, // spans the whole page: measure after every pin
    onUpdate(self) {
      const y = self.scroll();
      if (bar) bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      head.classList.toggle('is-scrolled', y > 40);
      const menuOpen = html.classList.contains('menu-open');
      if (!menuOpen && Math.abs(y - last) > 6) {
        head.classList.toggle('is-hidden', y > last && y > 160);
        last = y;
      }
    },
  });
}

/* ── Light zones: paper chapters flip the header to ink ─────────── */
// Created after the page's pins so their start/end include pin spacing.
export function initLightZones() {
  const head = $('[data-header]');
  if (!head) return;
  const zones = $$("[data-theme='light'], .case[data-case-theme='paper'] > :not(.next)");
  const active = new Set();
  const sync = () => head.classList.toggle('is-light', active.size > 0);
  zones.forEach((z) =>
    ScrollTrigger.create({
      trigger: z,
      start: 'top top+=36',
      end: 'bottom top+=36',
      onToggle(self) {
        self.isActive ? active.add(z) : active.delete(z);
        sync();
      },
    }),
  );
}

/* ── Mobile menu ─────────────────────────────────────────────── */
function menu() {
  const btn = $('[data-menu-btn]');
  const panel = $('[data-menu]');
  if (!btn || !panel) return;
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.menu-btn__label').textContent = open ? 'Close' : 'Menu';
    panel.classList.toggle('is-open', open);
    html.classList.toggle('menu-open', open);
    if (open) {
      panel.removeAttribute('inert');
      $('[data-header]')?.classList.remove('is-hidden');
      stopScroll();
      setTimeout(() => panel.querySelector('a')?.focus({ preventScroll: true }), 350);
    } else {
      panel.setAttribute('inert', '');
      startScroll();
    }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-menu-close]')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change', (m) => m.matches && set(false));
}

/* ── In-page anchors ─────────────────────────────────────────── */
function anchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (hash === '#' || hash.length < 2) return;
    const target = hash === '#top' ? 0 : document.getElementById(hash.slice(1));
    if (target === null) return;
    e.preventDefault();
    if (html.classList.contains('menu-open')) $('[data-menu-btn]')?.click();
    scrollTo(target);
    if (typeof target !== 'number') history.replaceState(null, '', hash);
  });
}

/* ── Page curtain transitions ────────────────────────────────── */
function labelFor(url) {
  const path = url.pathname.replace(BASE, '');
  if (path === '' || path === 'index.html') return 'Shaurya Thakur';
  if (path === 'work.html') return 'Selected work';
  if (path === 'dossier.html') return 'Dossier';
  const p = PROJECTS.find((x) => x.slug === path);
  return p ? `${p.no} · ${p.title}` : 'Loading';
}

function transitions() {
  // Arrival: the curtain is already covering (set by the inline head script); lift it.
  if (html.classList.contains('is-arriving')) {
    try {
      sessionStorage.removeItem('st-nav');
    } catch {
      /* storage blocked: nothing to clean up */
    }
    const label = $('[data-curtain-label]');
    if (label) label.textContent = labelFor(new URL(location.href));
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        html.classList.add('is-revealing');
        html.classList.remove('is-arriving');
        setTimeout(() => html.classList.remove('is-revealing'), 1000);
      }),
    );
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
    if (/\.(pdf|jpe?g|png|webp|svg)$/i.test(url.pathname)) return;
    const samePage = url.pathname === location.pathname || (url.pathname === BASE && location.pathname === BASE + 'index.html');
    if (samePage) {
      if (!url.hash) {
        e.preventDefault();
        scrollTo(0);
      }
      return;
    }
    e.preventDefault();
    if (reduced) {
      location.href = url.href;
      return;
    }
    const label = $('[data-curtain-label]');
    if (label) label.textContent = labelFor(url);
    html.classList.add('is-leaving');
    try {
      sessionStorage.setItem('st-nav', '1');
    } catch {
      /* storage blocked: the next page simply loads without the curtain */
    }
    setTimeout(() => {
      location.href = url.href;
    }, 640);
  });

  // Back/forward cache: never come back to a covered page.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) html.classList.remove('is-leaving', 'is-arriving', 'is-revealing');
  });

  // Prefetch internal pages on intent, so the curtain lifts onto a ready page.
  const seen = new Set();
  const prefetch = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE) || url.pathname === location.pathname) return;
    if (seen.has(url.pathname)) return;
    seen.add(url.pathname);
    const l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = url.pathname;
    document.head.appendChild(l);
  };
  document.addEventListener('pointerover', prefetch, { passive: true });
  document.addEventListener('touchstart', prefetch, { passive: true });
  document.addEventListener('focusin', prefetch);
}

/* ── Cursor label ────────────────────────────────────────────── */
function cursor() {
  const el = $('.cursor');
  const label = $('[data-cursor-label]');
  if (!el || !label || !finePointer) return;
  const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
  window.addEventListener(
    'pointermove',
    (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest?.('[data-cursor]');
    if (t) {
      label.textContent = t.dataset.cursor;
      el.classList.add('is-active');
    }
  });
  document.addEventListener('pointerout', (e) => {
    const t = e.target.closest?.('[data-cursor]');
    if (t && !t.contains(e.relatedTarget)) el.classList.remove('is-active');
  });
  document.addEventListener('pointerleave', () => el.classList.remove('is-active'));
}

/* ── Magnetic buttons ────────────────────────────────────────── */
function magnetic() {
  if (!finePointer || reduced) return;
  for (const b of $$('.btn:not(.btn--text)')) {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.32);
    });
    b.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  }
}

/* ── Copy to clipboard ───────────────────────────────────────── */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}
function copy() {
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const ok = await copyText(b.dataset.copy);
    toast(ok ? `Copied ${b.dataset.copy}` : 'Press Ctrl+C to copy');
    if (ok) {
      b.classList.add('is-copied');
      setTimeout(() => b.classList.remove('is-copied'), 1600);
    }
  });
}

/* ── IST clock ───────────────────────────────────────────────── */
function clock() {
  const els = $$('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  const tick = () => els.forEach((el) => (el.textContent = `IST ${fmt.format(new Date())}`));
  tick();
  setInterval(tick, 20000);
}

export function initChrome() {
  transitions();
  header();
  menu();
  anchors();
  cursor();
  magnetic();
  copy();
  clock();
}
