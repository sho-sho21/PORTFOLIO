// The TFPS film lightbox (YouTube, privacy-enhanced domain).
import { gsap, reduced, stopScroll, startScroll, $, $$ } from './motion.js';

/* ── Film lightbox ─────────────────────────────────────────────── */
export function initLightbox() {
  const box = $('[data-lightbox]');
  if (!box) return;
  const frame = $('[data-lightbox-frame]', box);
  const title = $('[data-lightbox-title]', box);
  const closeBtn = $('.lightbox__close', box);
  const panel = $('.lightbox__box', box);
  let opener = null;

  const close = () => {
    if (box.hidden) return;
    const done = () => {
      box.hidden = true;
      frame.replaceChildren();
      startScroll();
      opener?.focus({ preventScroll: true });
    };
    if (reduced) done();
    else gsap.to(box, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: done });
  };

  const open = (btn) => {
    opener = btn;
    const id = btn.dataset.film;
    title.textContent = btn.dataset.filmTitle;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = `${btn.dataset.filmTitle} (YouTube player)`;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(iframe);
    box.hidden = false;
    stopScroll();
    if (!reduced) {
      gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
      gsap.fromTo(panel, { y: 40, scale: 0.96 }, { y: 0, scale: 1, duration: 0.9, ease: 'expo.out' });
    }
    closeBtn.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const film = e.target.closest('[data-film]');
    if (film) open(film);
    else if (e.target.closest('[data-lightbox-close]')) close();
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog: the close button and the player.
      const items = [closeBtn, frame.querySelector('iframe')].filter(Boolean);
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  });
}
