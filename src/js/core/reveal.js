// Scroll reveals: CSS-transition reveals via IntersectionObserver, plus GSAP for
// masked headline wipes, clip-path image curtains, parallax and word scrubs.
import { gsap, ScrollTrigger, SplitText, reduced, $$ } from './motion.js';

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
      el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
    });
  }
}

function simpleReveals() {
  const els = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  staggerSiblings(els);
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
  );
  els.forEach((el) => io.observe(el));
}

function headlines() {
  for (const el of $$('[data-split], [data-split-lines]')) {
    if (reduced) {
      el.classList.add('is-split');
      continue;
    }
    const linesOnly = el.hasAttribute('data-split-lines');
    SplitText.create(el, {
      type: linesOnly ? 'lines' : 'lines,words',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        el.classList.add('is-split');
        return gsap.from(linesOnly ? self.lines : self.words, {
          yPercent: 118,
          duration: linesOnly ? 1.25 : 1.1,
          ease: 'expo.out',
          stagger: linesOnly ? 0.1 : 0.04,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  }
}

// A clip-path curtain hides its image from native lazy loading (the browser sees
// a fully clipped box), so start each image's download well before the reveal.
function preloadAhead(el) {
  const imgs = $$('img[loading="lazy"]', el);
  if (!imgs.length) return;
  ScrollTrigger.create({
    trigger: el,
    start: 'top bottom+=120%',
    once: true,
    onEnter: () => imgs.forEach((i) => (i.loading = 'eager')),
  });
}

function curtains() {
  for (const el of $$('[data-curtain]')) {
    if (reduced) {
      el.classList.add('is-in');
      continue;
    }
    preloadAhead(el);
    const img = el.querySelector('img');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onComplete: () => {
        el.classList.add('is-in');
        gsap.set(el, { clearProps: 'clipPath' });
      },
    });
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'scale' }, 0.1);
  }
}

function parallax() {
  if (reduced) return;
  for (const el of $$('[data-parallax]')) {
    const n = parseFloat(el.dataset.parallax) || 10;
    const host = el.parentElement;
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

function wordScrubs() {
  for (const el of $$('[data-words]')) {
    if (reduced) continue;
    SplitText.create(el, {
      type: 'words',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(
          self.words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: true },
          },
        );
      },
    });
  }
}

export function initReveals() {
  simpleReveals();
  headlines();
  curtains();
  parallax();
  wordScrubs();
}
