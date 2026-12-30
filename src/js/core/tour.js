// The SHOSHO walkthrough: one step on screen at a time. Only the step you are on
// and the next one are downloaded (the rest are display:none, so lazy loading skips them).
let box = null;

function enlarge(img) {
  if (!box) {
    box = document.createElement('dialog');
    box.className = 'tour-zoom';
    box.innerHTML = '<button type="button" class="tour__btn tour__btn--main">Close</button><img alt="">';
    box.addEventListener('click', () => box.close());
    // Keep scrolling and Escape in here, away from the village behind it.
    for (const type of ['wheel', 'touchstart', 'touchmove', 'touchend', 'keydown']) box.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
    document.body.append(box);
  }
  const big = box.querySelector('img');
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  big.width = img.naturalWidth || img.width;
  big.height = img.naturalHeight || img.height;
  box.classList.toggle('is-phone', img.height > img.width);
  box.showModal();
  box.scrollTop = 0;
}

export function initTours(root = document) {
  for (const el of root.querySelectorAll('[data-tour]')) {
    const steps = [...el.querySelectorAll('[data-tour-step]')];
    const parts = [...el.querySelectorAll('[data-tour-go]')];
    const back = el.querySelector('[data-tour-back]');
    const next = el.querySelector('[data-tour-next]');
    const count = el.querySelector('[data-tour-count]');
    let at = 0;

    const preload = (i) => steps[i]?.querySelectorAll('img').forEach((img) => {
      if (img.parentElement.offsetParent || !matchMedia('(max-width: 760px)').matches || img.parentElement.classList.contains('tour__phone')) new Image().src = img.src;
    });
    const show = (i) => {
      at = Math.min(Math.max(i, 0), steps.length - 1);
      steps.forEach((s, k) => s.classList.toggle('is-on', k === at));
      parts.forEach((p) => {
        const from = +p.dataset.tourGo;
        const here = at >= from && at < from + +p.dataset.tourLen;
        if (here) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
        if (here) p.parentElement.scrollTo({ left: p.offsetLeft - 20, behavior: 'smooth' });
      });
      back.disabled = at === 0;
      next.textContent = at === steps.length - 1 ? 'Start again' : 'Next step';
      count.textContent = `${at + 1} of ${steps.length}`;
      preload(at + 1);
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b === next) show(at === steps.length - 1 ? 0 : at + 1);
      else if (b === back) { show(at - 1); if (back.disabled) next.focus({ preventScroll: true }); }
      else if ('tourGo' in b.dataset) show(+b.dataset.tourGo);
      else if ('tourZoom' in b.dataset) enlarge(b.querySelector('img'));
    });
    /** One step forwards or back. False when the tour has no more steps that way. */
    el.moveTour = (dir) => {
      if (at + dir < 0 || at + dir >= steps.length) return false;
      show(at + dir);
      return true;
    };
  }
}
