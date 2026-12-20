// Site chrome: header behaviour, progress hairline, light-world polarity swap,
// mobile menu, in-page anchors, snappy page curtain transitions, copy, clock, toast.
import { ScrollTrigger, reduced, scrollTo, stopScroll, startScroll, $, $$ } from './motion.js';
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
    refreshPriority: -1,
    onUpdate(self) {
      const y = self.scroll();
      if (bar) bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      head.classList.toggle('is-scrolled', y > 32);
      const menuOpen = html.classList.contains('menu-open');
      if (!menuOpen && Math.abs(y - last) > 6) {
        head.classList.toggle('is-hidden', y > last && y > 160);
        last = y;
      }
    },
  });
}

/* ── Light zones: flip fixed header to dark ink over paper/linen worlds ── */
export function initLightZones() {
  const head = $('[data-header]');
  if (!head) return;
  const zones = $$("section.ledger, [data-theme='light'], main[data-world='ops'], main[data-world='hospitality']");
  if (!zones.length) {
    head.classList.remove('is-light');
    return;
  }
  const active = new Set();
  const sync = () => head.classList.toggle('is-light', active.size > 0);
  // Seed initial polarity synchronously before first scroll tick.
  zones.forEach((z) => {
    const r = z.getBoundingClientRect();
    if (r.top <= 36 && r.bottom >= 36) active.add(z);
  });
  sync();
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
  const label = btn.querySelector('.menu-btn__label');
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close' : 'Menu';
    panel.classList.toggle('is-open', open);
    html.classList.toggle('menu-open', open);
    if (open) {
      panel.removeAttribute('inert');
      $('[data-header]')?.classList.remove('is-hidden');
      stopScroll();
      setTimeout(() => panel.querySelector('a')?.focus({ preventScroll: true }), 220);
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

/* ── Page curtain transitions (snappy 280ms) ─────────────────── */
function labelFor(url) {
  const path = url.pathname.replace(BASE, '');
  if (path === '' || path === 'index.html') return 'Shaurya Thakur';
  if (path === 'work.html') return 'Selected work';
  if (path === 'dossier.html') return 'Dossier';
  const p = PROJECTS.find((x) => x.slug === path);
  return p ? `${p.no} · ${p.title}` : 'Loading';
}

function transitions() {
  if (html.classList.contains('is-arriving')) {
    try {
      sessionStorage.removeItem('st-nav');
    } catch {
      /* storage blocked */
    }
    const label = $('[data-curtain-label]');
    if (label) label.textContent = labelFor(new URL(location.href));
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        html.classList.add('is-revealing');
        html.classList.remove('is-arriving');
        setTimeout(() => html.classList.remove('is-revealing'), 420);
      }),
    );
  }

  const getHref = (a) => (typeof a.href === 'string' ? a.href : a.href?.baseVal || a.getAttribute('href') || '');
  const getTarget = (a) => (typeof a.target === 'string' ? a.target : a.target?.baseVal || a.getAttribute('target') || '');

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (getTarget(a) === '_blank' || a.hasAttribute('download')) return;
    const rawHref = getHref(a);
    if (!rawHref) return;
    let url;
    try {
      url = new URL(rawHref, location.href);
    } catch {
      return;
    }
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
      /* storage blocked */
    }
    setTimeout(() => {
      location.href = url.href;
    }, 280);
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) html.classList.remove('is-leaving', 'is-arriving', 'is-revealing');
  });

  const seen = new Set();
  const prefetch = (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || getTarget(a) === '_blank') return;
    const rawHref = getHref(a);
    if (!rawHref) return;
    let url;
    try {
      url = new URL(rawHref, location.href);
    } catch {
      return;
    }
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

/* ── Copy to clipboard (safe DOM swap, zero innerHTML) ────────── */
function makeCheckIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'icon icon--check');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'square');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'm5 12.5 4.5 4.5L19 7.5');
  svg.appendChild(path);
  return svg;
}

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

const origNodes = new WeakMap();

function copy() {
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const ok = await copyText(b.dataset.copy);
    toast(ok ? `Copied ${b.dataset.copy}` : 'Press Ctrl+C to copy');
    if (ok) {
      if (!origNodes.has(b)) {
        origNodes.set(b, [...b.childNodes].map((n) => n.cloneNode(true)));
      }
      b.classList.add('is-copied');
      const span = document.createElement('span');
      span.textContent = 'Copied';
      b.replaceChildren(makeCheckIcon(), span);
      clearTimeout(b._copyTimer);
      b._copyTimer = setTimeout(() => {
        b.classList.remove('is-copied');
        const saved = origNodes.get(b);
        if (saved) b.replaceChildren(...saved.map((n) => n.cloneNode(true)));
      }, 1700);
    }
  });
}

/* ── IST clock (only activates if [data-clock] is present) ───── */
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
  copy();
  clock();
}
