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
  const out = $('[data-lightbox-out]', box);
  const note = $('[data-lightbox-note]', box);
  let opener = null;
  let stopWatching = () => {};

  // Ask YouTube's player to report in. If it says the film cannot play here, or says
  // nothing for a while, point to the film on YouTube instead of leaving a dead box.
  const watch = (iframe) => {
    const say = (text) => { note.textContent = text; note.hidden = false; };
    const tell = (msg) => iframe.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...msg }), 'https://www.youtube-nocookie.com');
    const hello = () => {
      tell({ event: 'listening' });
      tell({ event: 'command', func: 'addEventListener', args: ['onError'] });
    };
    let state = null; // YouTube's: -1 not started, 1 playing, 2 paused, 3 loading
    const late = setTimeout(() => { if (state === null || state === 3 || state === -1) say('Still loading? You can also watch this film on YouTube with the button above.'); }, 9000);
    const hear = (e) => {
      if (e.source !== iframe.contentWindow || e.origin !== 'https://www.youtube-nocookie.com') return;
      let data = {};
      try { data = JSON.parse(e.data); } catch { return; }
      if (data.event === 'onError') { clearTimeout(late); return say('This film cannot play inside this page. Watch it on YouTube with the button above.'); }
      const now = data.info?.playerState;
      if (typeof now !== 'number') return;
      state = now;
      if (state === 1 || state === 2) { clearTimeout(late); note.hidden = true; }
    };
    iframe.addEventListener('load', hello);
    addEventListener('message', hear);
    return () => { clearTimeout(late); removeEventListener('message', hear); note.hidden = true; note.textContent = ''; };
  };

  const close = () => {
    if (box.hidden) return;
    const done = () => {
      box.hidden = true;
      stopWatching();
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
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    out.href = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
    stopWatching();
    stopWatching = watch(iframe);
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
      // Keep focus inside the dialog: the YouTube link, the close button and the player.
      const items = [out, closeBtn, frame.querySelector('iframe')].filter(Boolean);
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  });
}
