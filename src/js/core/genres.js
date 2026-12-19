// Scroll-driven visual genre architecture (v6-2).
// Smoothly transitions body[data-active-genre], the GPU-only atmospheric
// .genre-veil overlay, and the Home Stage Pill dot accent as the visitor
// moves between distinct CV worlds.

import { ScrollTrigger, reduced, $, $$ } from './motion.js';

const GENRE_ACCENTS = {
  default: '#e63926',
  ai: '#d6fffd',
  ops: '#c9a84c',
  hospitality: '#b8281a',
  industrial: '#e26b4a',
  archive: '#dfc07b',
  cinema: '#e3c56f',
};

const REEL_AMBIENTS = {
  ai: 'radial-gradient(50% 60% at 50% 72%, rgba(214, 255, 253, 0.08), transparent 72%)',
  ops: 'radial-gradient(50% 60% at 50% 72%, rgba(201, 168, 76, 0.09), transparent 72%)',
  hospitality: 'radial-gradient(50% 60% at 50% 72%, rgba(184, 40, 26, 0.09), transparent 72%)',
  industrial: 'radial-gradient(50% 60% at 50% 72%, rgba(226, 107, 74, 0.09), transparent 72%)',
  archive: 'radial-gradient(50% 60% at 50% 72%, rgba(223, 192, 123, 0.09), transparent 72%)',
  cinema: 'radial-gradient(50% 60% at 50% 72%, rgba(227, 197, 111, 0.1), transparent 72%)',
};

function applyGenre(genre) {
  const g = genre || 'default';
  document.body.dataset.activeGenre = g;
  const pill = $('[data-pill]');
  if (pill) pill.style.setProperty('--genre-dot', GENRE_ACCENTS[g] || GENRE_ACCENTS.default);
}

export function initGenres() {
  // Insert single non-interactive fixed atmospheric veil behind main/footer.
  if (!$('.genre-veil')) {
    const veil = document.createElement('div');
    veil.className = 'genre-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.prepend(veil);
  }

  // Case study pages set an explicit default genre on <main data-genre-page="...">.
  const pageMain = $('main[data-genre-page]');
  const fallback = pageMain?.dataset.genrePage || 'default';
  applyGenre(fallback);

  // Scroll-driven transitions for every marked chapter/section.
  const sections = $$('[data-genre]');
  sections.forEach((sec) => {
    const g = sec.dataset.genre || fallback;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 52%',
      end: 'bottom 52%',
      onEnter: () => applyGenre(g),
      onEnterBack: () => applyGenre(g),
      onLeaveBack: () => {
        if (!pageMain && sec === sections[0]) applyGenre('default');
      },
    });
  });

  // Subtle ambient wash preview when hovering cards inside the Home Reel.
  const reel = $('[data-reel]');
  if (reel && !reduced) {
    const cards = $$('.card[data-card-genre]', reel);
    cards.forEach((card) => {
      const g = card.dataset.cardGenre;
      const enter = () => {
        if (!REEL_AMBIENTS[g]) return;
        reel.style.setProperty('--reel-ambient', REEL_AMBIENTS[g]);
        reel.classList.add('is-previewing');
      };
      const leave = () => reel.classList.remove('is-previewing');
      card.addEventListener('pointerenter', enter);
      card.addEventListener('focus', enter);
      card.addEventListener('pointerleave', leave);
      card.addEventListener('blur', leave);
    });
  }
}
