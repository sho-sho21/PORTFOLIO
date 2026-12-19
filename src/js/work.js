import '../styles/base.css';
import '../styles/components.css';
import '../styles/work.css';
import '../styles/genres.css';
import { boot } from './core/boot.js';
import { gsap, ScrollTrigger, Flip, reduced, finePointer, $, $$ } from './core/motion.js';

/* Filters: rows re-flow with Flip; the list's height eases so the page never jumps. */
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
      const h0 = list.offsetHeight;
      let shownCount = 0;
      items.forEach((it) => {
        const on = shows(it);
        it.style.display = on ? '' : 'none';
        if (on) shownCount++;
      });
      if (countEl) {
        countEl.textContent = `Showing ${shownCount} of ${items.length} production${items.length === 1 ? '' : 's'}`;
      }
      empty.hidden = shownCount > 0;
      if (reduced) {
        ScrollTrigger.refresh();
        return;
      }
      const h1 = list.offsetHeight;
      gsap.fromTo(list, { height: h0 }, { height: h1, duration: 0.75, ease: 'expo.inOut', clearProps: 'height' });
      running = Flip.from(state, {
        duration: 0.75,
        ease: 'expo.inOut',
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.3, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    });
  }
}

/* Cursor preview: follows the pointer, tilts with its speed, wipes between projects. */
function preview() {
  const pv = $('[data-preview]');
  const list = $('[data-index-list]');
  if (!pv || !list || !finePointer) return;
  const frame = $('.preview__frame', pv);
  const items = $$('[data-preview-item]', pv);
  // The previews sit behind clip-paths, so lazy loading would wait for the first
  // hover. Fetch them quietly once the page has settled instead.
  const warm = () => $$('img', pv).forEach((i) => (i.loading = 'eager'));
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 2500 });
  else setTimeout(warm, 1500);
  const xTo = gsap.quickTo(pv, 'x', { duration: 0.65, ease: 'power3.out' });
  const yTo = gsap.quickTo(pv, 'y', { duration: 0.65, ease: 'power3.out' });
  const rTo = gsap.quickTo(frame, 'rotation', { duration: 0.9, ease: 'power3.out' });
  let lastX = 0;
  let settle;
  window.addEventListener(
    'pointermove',
    (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!reduced) rTo(gsap.utils.clamp(-9, 9, (e.clientX - lastX) * 0.45));
      lastX = e.clientX;
      clearTimeout(settle);
      settle = setTimeout(() => rTo(0), 90);
    },
    { passive: true },
  );
  for (const row of $$('.index__row', list)) {
    const i = Number(row.closest('[data-index]').dataset.index);
    row.addEventListener('pointerenter', (e) => {
      // Arriving from hidden (e.g. the list scrolled under a still mouse, so no
      // pointermove has placed it yet): appear at the cursor, don't fly in.
      if (!pv.classList.contains('is-on')) {
        xTo(e.clientX, e.clientX);
        yTo(e.clientY, e.clientY);
      }
      pv.classList.add('is-on');
      items.forEach((it, k) => it.classList.toggle('is-active', k === i));
    });
  }
  list.addEventListener('pointerleave', () => pv.classList.remove('is-on'));
}

boot(() => {
  filters();
  preview();
});
