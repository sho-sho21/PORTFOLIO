// SHOSHO workflow simulator: three tabs that play themselves while on screen.
// Hover or focus pauses it; arrows move between stages; reduced motion = no autoplay.
import { gsap, reduced, $, $$ } from './motion.js';

const STEP_SECONDS = 4.6;

export function initFlows() {
  for (const root of $$('[data-flow]')) setup(root);
}

function setup(root) {
  const tabs = $$('.flow__step', root);
  const panels = $$('.flow__panel', root);
  $$('.ui__row', root).forEach((row, i) => row.style.setProperty('--i', i));
  let current = 0;
  let bar = null;
  let inView = false;
  let held = false;

  const show = (i, { focus = false } = {}) => {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      const on = k === current;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('is-done', k < current);
    });
    panels.forEach((p, k) => {
      p.classList.remove('is-active');
      if (k === current) {
        void p.offsetWidth; // restart the panel's CSS choreography
        p.classList.add('is-active');
      }
    });
    if (focus) tabs[current].focus();
    run();
  };

  const run = () => {
    bar?.kill();
    const fills = tabs.map((t) => $('.flow__bar i', t));
    fills.forEach((f, k) => gsap.set(f, { scaleX: k < current ? 1 : 0 }));
    if (reduced) {
      gsap.set(fills[current], { scaleX: 1 });
      return;
    }
    bar = gsap.to(fills[current], {
      scaleX: 1,
      duration: STEP_SECONDS,
      ease: 'none',
      paused: !inView || held,
      onComplete: () => show(current + 1),
    });
  };

  const sync = () => {
    if (!bar) return;
    inView && !held ? bar.play() : bar.pause();
  };

  tabs.forEach((t, k) => {
    t.addEventListener('click', () => show(k));
    t.addEventListener('keydown', (e) => {
      const map = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in map) {
        e.preventDefault();
        show(current + map[e.key], { focus: true });
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        show(e.key === 'Home' ? 0 : tabs.length - 1, { focus: true });
      }
    });
  });

  root.addEventListener('pointerenter', () => {
    held = true;
    sync();
  });
  root.addEventListener('pointerleave', () => {
    held = false;
    sync();
  });
  root.addEventListener('focusin', () => {
    held = true;
    sync();
  });
  root.addEventListener('focusout', (e) => {
    if (root.contains(e.relatedTarget)) return;
    held = false;
    sync();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([e]) => {
        const was = inView;
        inView = e.isIntersecting;
        // Restart the stage's choreography the first time it scrolls into view.
        if (inView && !was && !root.dataset.seen) {
          root.dataset.seen = '1';
          show(current);
        } else sync();
      },
      { threshold: 0.35 },
    ).observe(root);
  } else inView = true;

  show(0);
}
