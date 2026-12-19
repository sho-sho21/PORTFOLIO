// One boot sequence for every page: smooth scroll, chrome, the page's own
// scenes (pins first, top to bottom), then generic reveals. If anything
// throws, the failsafe class makes every hidden state visible again.
import { initScroll, ScrollTrigger, scrollTo } from './motion.js';
import { initChrome, initLightZones } from './chrome.js';
import { initReveals } from './reveal.js';
import { initGenres } from './genres.js';

export function boot(pageInit) {
  const html = document.documentElement;
  try {
    initScroll();
    initChrome();
    pageInit?.();
    initGenres();
    initLightZones();
    initReveals();
    ScrollTrigger.sort();
    html.classList.add('is-booted');
  } catch (err) {
    html.classList.add('is-failsafe');
    throw err;
  }

  const loaded = (fn) =>
    document.readyState === 'complete' ? fn() : window.addEventListener('load', fn, { once: true });
  let refreshRaf = 0;
  let refreshTimer = 0;
  const refresh = () => {
    if (refreshRaf) return;
    refreshRaf = requestAnimationFrame(() => {
      refreshRaf = 0;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 40);
    });
  };
  document.fonts?.ready.then(refresh);
  loaded(refresh);

  // Deep links (e.g. /PORTFOLIO/#contact from another page) land with the header offset,
  // once pins have added their scroll distance.
  if (location.hash.length > 1) {
    loaded(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (el) scrollTo(el, { immediate: true });
      }),
    );
  }
}
