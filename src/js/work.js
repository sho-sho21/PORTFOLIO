import '../styles/base.css';
import '../styles/themes.css';
import '../styles/components.css';
import '../styles/work.css';
import '../styles/ascii.css';
import '../styles/illustrations.css';
import '../styles/village-footer.css';
import { boot } from './core/boot.js';
import { gsap, ScrollTrigger, Flip, reduced, finePointer, $, $$ } from './core/motion.js';
import { initAsciiScenes } from './core/ascii-scenes.js';
import { initVillageFooter } from './core/village-footer.js';

/* Filters: rows re-flow smoothly with Flip; height eases cleanly without jumps. */
function filters() {
  const buttons = $$('[data-filter]');
  const list = $('[data-index-list]');
  const empty = $('[data-index-empty]');
  const countEl = $('[data-index-count]');
  if (!list) return;
  const items = $$('.index__item', list);
  let running = null;

  for (const b of buttons) {
    b.addEventListener('click', () => {
      if (b.classList.contains('is-active')) return;
      buttons.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', String(on));
      });
      const lens = b.dataset.filter;
      const shows = (it) => lens === 'all' || it.dataset.lenses.split(' ').includes(lens);
      running?.progress(1);
      const state = Flip.getState(items);
      let shownCount = 0;
      items.forEach((it) => {
        const on = shows(it);
        it.style.display = on ? '' : 'none';
        if (on) shownCount++;
      });
      if (countEl) {
        countEl.textContent = `Showing ${shownCount} of ${items.length} production${items.length === 1 ? '' : 's'}`;
      }
      if (empty) empty.hidden = shownCount > 0;
      if (reduced) {
        ScrollTrigger.refresh();
        return;
      }
      running = Flip.from(state, {
        duration: 0.28,
        ease: 'power3.out',
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power3.out' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.16, ease: 'power2.out' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    });
  }
}

/* Hover preview: clean GPU follow with crisp 180ms opacity/scale illustration switch (zero jitter tilt). */
function preview() {
  const pv = $('[data-preview]');
  const list = $('[data-index-list]');
  if (!pv || !list || !finePointer) return;
  const items = $$('[data-preview-item]', pv);
  const xTo = gsap.quickTo(pv, 'x', { duration: 0.24, ease: 'power3.out' });
  const yTo = gsap.quickTo(pv, 'y', { duration: 0.24, ease: 'power3.out' });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!pv.classList.contains('is-on')) return;
      xTo(e.clientX);
      yTo(e.clientY);
    },
    { passive: true },
  );

  for (const row of $$('.index__row', list)) {
    const i = Number(row.closest('[data-index]')?.dataset.index);
    row.addEventListener('pointerenter', (e) => {
      if (!pv.classList.contains('is-on')) {
        xTo(e.clientX, e.clientX);
        yTo(e.clientY, e.clientY);
      }
      pv.classList.add('is-on');
      items.forEach((it, k) => it.classList.toggle('is-active', k === i));
    });
    row.addEventListener('focus', () => {
      const r = row.getBoundingClientRect();
      xTo(r.right - 220, r.right - 220);
      yTo(r.top + r.height / 2, r.top + r.height / 2);
      pv.classList.add('is-on');
      items.forEach((it, k) => it.classList.toggle('is-active', k === i));
    });
  }
  list.addEventListener('pointerleave', () => pv.classList.remove('is-on'));
  list.addEventListener('focusout', (e) => {
    if (!list.contains(e.relatedTarget)) pv.classList.remove('is-on');
  });
}

boot(() => {
  initAsciiScenes();
  filters();
  preview();
  initVillageFooter();
});
