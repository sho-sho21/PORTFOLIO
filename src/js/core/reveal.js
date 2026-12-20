// Scroll reveals: safe GPU-only opacity + translateY(12px) IntersectionObserver reveals.
// Avoids fragile SplitText mask clipping and low-opacity word scrubs.
import { gsap, ScrollTrigger, reduced, $$ } from './motion.js';

function staggerSiblings(els) {
  const groups = new Map();
  for (const el of els) {
    const key = el.parentElement;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    list.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i, 5) * 45}ms`;
    });
  }
}

function revealElement(el) {
  el.classList.add('is-in');
  if (el.hasAttribute('data-split') || el.hasAttribute('data-split-lines')) {
    el.classList.add('is-split');
  }
}

function simpleReveals() {
  const els = $$('[data-reveal], [data-split], [data-split-lines], [data-curtain]');
  if (!els.length) return;
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach(revealElement);
    return;
  }

  staggerSiblings(els);

  // Reveal anything already inside or above the viewport immediately so fast loads/anchors never stall.
  const vh = window.innerHeight || 900;
  const pending = [];
  for (const el of els) {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.96 || rect.bottom <= 0) {
      revealElement(el);
    } else {
      pending.push(el);
    }
  }
  if (!pending.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        revealElement(e.target);
        io.unobserve(e.target);
      }
    },
    { rootMargin: '60px 0px 40px 0px', threshold: 0.01 },
  );
  pending.forEach((el) => io.observe(el));

  // Safety sweep on scroll end in case programmatic jumps bypass observer ticks.
  let sweepRaf = 0;
  const sweep = () => {
    sweepRaf = 0;
    const h = window.innerHeight || 900;
    for (const el of pending) {
      if (el.classList.contains('is-in')) continue;
      if (el.getBoundingClientRect().top < h * 1.05) {
        revealElement(el);
        io.unobserve(el);
      }
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!sweepRaf) sweepRaf = requestAnimationFrame(sweep);
    },
    { passive: true },
  );
}

function parallax() {
  if (reduced) return;
  for (const el of $$('[data-parallax]')) {
    const n = parseFloat(el.dataset.parallax) || 8;
    const host = el.parentElement;
    if (!host) continue;
    const amt = Math.abs(n);
    Object.assign(el.style, { position: 'absolute', inset: `-${amt}% 0`, willChange: 'transform' });
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.style.overflow = 'hidden';
    const dist = () => (host.offsetHeight * amt) / 100;
    gsap.fromTo(
      el,
      { y: () => (n > 0 ? -dist() : dist()) },
      {
        y: () => (n > 0 ? dist() : -dist()),
        ease: 'none',
        scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      },
    );
  }
}

export function initReveals() {
  // Ensure any remaining [data-intro] elements are always visible.
  $$('[data-intro]').forEach((el) => el.classList.add('is-in'));
  simpleReveals();
  parallax();
}
