// The 35mm walkthrough player (click-to-load Google Drive embed) and the
// TFPS film lightbox (YouTube, privacy-enhanced domain).
import { gsap, reduced, stopScroll, startScroll, $, $$ } from './motion.js';

/* ── Timecode: a cosmetic 24 fps counter that runs while the player is on screen ── */
function timecode(el) {
  if (reduced || !('IntersectionObserver' in window)) return;
  let raf = 0;
  let t0 = 0;
  let acc = 0;
  const pad = (n) => String(n).padStart(2, '0');
  const draw = (now) => {
    const ms = acc + (now - t0);
    const f = Math.floor((ms / 1000) * 24);
    el.textContent = `${pad(Math.floor(f / 86400))}:${pad(Math.floor(f / 1440) % 60)}:${pad(Math.floor(f / 24) % 60)}:${pad(f % 24)}`;
    raf = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) {
      t0 = performance.now();
      raf = requestAnimationFrame(draw);
    } else if (!e.isIntersecting && raf) {
      cancelAnimationFrame(raf);
      acc += performance.now() - t0;
      raf = 0;
    }
  }).observe(el);
}

export function initPlayers() {
  for (const player of $$('[data-player]')) {
    const poster = $('.screen__poster', player);
    const frame = $('.screen__frame', player);
    const tc = $('[data-timecode]', player);
    if (tc) timecode(tc);
    poster?.addEventListener('click', () => {
      if (player.classList.contains('is-playing')) return;
      const embed = String(player.dataset.embed || '').trim();
      if (!/^https:\/\/drive\.google\.com\//i.test(embed)) return;
      const iframe = document.createElement('iframe');
      iframe.src = embed;
      iframe.title = 'SHOSHO customer walkthrough (Google Drive player)';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.appendChild(iframe);
      player.classList.add('is-playing');
      iframe.focus({ preventScroll: true });
    });
  }
}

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
