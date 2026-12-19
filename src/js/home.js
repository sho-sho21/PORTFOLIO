import '../styles/base.css';
import '../styles/components.css';
import '../styles/home.css';
import '../styles/walkthrough.css';
import '../styles/shosho-labs.css';
import '../styles/genres.css';
import { boot } from './core/boot.js';
import { gsap, ScrollTrigger, SplitText, reduced, $, $$ } from './core/motion.js';
import { initWalkthroughs } from './core/walkthrough.js';
import { initRoutingLabs } from './core/shosho-labs.js';
import { CONTACT_INTENTS, PROFILE } from '../content/site.js';

const html = document.documentElement;
const fontsReady = (ms) => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, ms))]);

/* ═══ Act I · Opening ════════════════════════════════════════════
   SHAURYA / THAKUR fill the stage; the 35mm plate sits between them.
   On desktop the stage pins and the plate zooms out to full frame
   while the name splits apart. */
function hero() {
  const root = $('[data-hero]');
  if (!root) return;
  const stage = $('[data-hero-stage]', root);
  const band = $('.hero__band', root);
  const slot = $('[data-hero-slot]', root);
  const plate = $('[data-hero-plate]', root);
  const plateImg = $('[data-hero-img]', root);
  const pic = $('.pic', plateImg);
  const img = $('img', plateImg);
  const shade = $('[data-hero-shade]', root);
  const first = $('[data-word="first"]', root);
  const last = $('[data-word="last"]', root);
  const fitEl = $('[data-fit]', root);
  const copy = $('[data-hero-copy]', root);
  const meta = $('.hero__meta', root);
  const cue = $('.hero__cue', root);
  const frameBits = $$('.hero__corners, .hero__slate', root);
  const caption = $('[data-hero-caption]', root);
  const capLines = $$('.hero__caption-line > span > span', caption);

  // Fit SHAURYA to the stage width (and, on desktop, keep both words within a quarter of the height each).
  const fit = () => {
    stage.style.removeProperty('--word-fs');
    const cs = getComputedStyle(stage);
    const avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const fs = parseFloat(getComputedStyle(fitEl).fontSize);
    let next = (fs * avail) / fitEl.offsetWidth;
    if (window.matchMedia('(min-width: 901px)').matches) next = Math.min(next, window.innerHeight * 0.25);
    stage.style.setProperty('--word-fs', `${(next * 0.995).toFixed(2)}px`);
  };
  fit();
  ScrollTrigger.addEventListener('refreshInit', fit);

  /* Opening sequence */
  if (!reduced) {
    const delay = html.classList.contains('is-arriving') ? 0.45 : 0.15;
    fontsReady(1500).then(() => {
      let played = false;
      $$('.hero__word-in', root).forEach((word, k) => {
        SplitText.create(word, {
          type: 'chars',
          charsClass: 'char',
          autoSplit: true,
          onSplit(self) {
            gsap.set(word, { visibility: 'visible' });
            if (played) return undefined;
            return gsap.from(self.chars, {
              yPercent: 112,
              rotate: 7,
              opacity: 0,
              duration: 1.5,
              ease: 'expo.out',
              stagger: 0.045,
              delay: delay + k * 0.16,
              onComplete: () => {
                if (k === 1) played = true;
              },
            });
          },
        });
      });
      gsap.fromTo(plateImg, { clipPath: 'inset(100% 0% 0% 0%)', visibility: 'visible' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut', delay: delay + 0.25, clearProps: 'clipPath' });
      gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: delay + 0.35, clearProps: 'scale' });
      gsap.fromTo($$('[data-intro]', root), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: delay + 0.75, clearProps: 'transform' });
    });
  }
  if (reduced) return;

  const mm = gsap.matchMedia();

  // Desktop: pinned zoom.
  mm.add('(min-width: 901px)', () => {
    const m = { x: 0, y: 0, s: 1 };
    const measure = () => {
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const bs = getComputedStyle(band);
      const availH = band.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom);
      let innerW = Math.min(window.innerWidth * 0.31, 600) - 20;
      let innerH = (innerW * sh) / sw;
      if (innerH + 20 > availH) {
        innerH = Math.max(110, availH - 20);
        innerW = (innerH * sw) / sh;
      }
      Object.assign(slot.style, { width: `${innerW + 20}px`, height: `${innerH + 20}px`, aspectRatio: 'auto' });
      const sr = stage.getBoundingClientRect();
      const lr = slot.getBoundingClientRect();
      const px = sr.left - lr.left;
      const py = sr.top - lr.top;
      root.style.setProperty('--px', `${px}px`);
      root.style.setProperty('--py', `${py}px`);
      root.style.setProperty('--stage-w', `${sw}px`);
      root.style.setProperty('--stage-h', `${sh}px`);
      root.classList.add('is-measured');
      m.x = 10 - px;
      m.y = 10 - py;
      m.s = innerW / sw;
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 1.35)}`,
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(plate, { x: () => m.x, y: () => m.y, scale: () => m.s }, { x: 0, y: 0, scale: 1, ease: 'power3.inOut', duration: 1 }, 0)
      .fromTo(pic, { scale: 1.14 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(first, { x: 0 }, { x: () => -window.innerWidth * 1.04, ease: 'power2.in', duration: 0.72 }, 0)
      .fromTo(last, { x: 0 }, { x: () => window.innerWidth * 1.04, ease: 'power2.in', duration: 0.72 }, 0)
      .fromTo(copy, { opacity: 1, y: 0 }, { opacity: 0, y: -60, duration: 0.34 }, 0)
      .fromTo(meta, { y: 0, clipPath: 'inset(0% 0% 0% 0%)' }, { y: -24, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.26 }, 0)
      .fromTo(cue, { y: 0, clipPath: 'inset(0% 0% 0% 0%)' }, { y: 24, clipPath: 'inset(100% 0% 0% 0%)', duration: 0.2 }, 0)
      .fromTo(frameBits, { opacity: 1 }, { opacity: 0, duration: 0.18 }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.55)
      .fromTo(caption, { opacity: 0 }, { opacity: 1, duration: 0.02 }, 0.7)
      .fromTo(capLines, { yPercent: 108 }, { yPercent: 0, ease: 'expo.out', stagger: 0.09, duration: 0.42 }, 0.7)
      .to({}, { duration: 0.28 });

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', measure);
      root.classList.remove('is-measured');
      Object.assign(slot.style, { width: '', height: '', aspectRatio: '' });
    };
  });

  // Phones and tablets: no pin, just drift.
  mm.add('(max-width: 900px)', () => {
    gsap.fromTo(pic, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: slot, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to(first, { xPercent: -14, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(last, { xPercent: 14, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
  });
}

/* ═══ Act III · The reel ═════════════════════════════════════════ */
function reel() {
  const root = $('[data-reel]');
  if (!root) return;
  const pin = $('[data-reel-pin]', root);
  const viewport = $('[data-reel-viewport]', root);
  const track = $('[data-reel-track]', root);
  const count = $('[data-reel-count]', root);
  const bar = $('[data-reel-progress]', root);
  const cards = $$('.card', track);
  const total = cards.length;
  const report = (p) => {
    const i = Math.min(total, Math.floor(p * total) + 1);
    count.textContent = String(i).padStart(2, '0');
    bar.style.transform = `scaleX(${(1 / total + p * (1 - 1 / total)).toFixed(4)})`;
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('is-pinned');
    const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const tween = gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => `+=${dist()}`,
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => report(self.progress),
      },
    });
    for (const card of cards) {
      const inner = $('[data-card-inner]', card);
      gsap.fromTo(
        inner,
        { xPercent: -7 },
        { xPercent: 7, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } },
      );
    }
    return () => root.classList.remove('is-pinned');
  });

  mm.add('(max-width: 900px)', () => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = viewport.scrollWidth - viewport.clientWidth;
        report(max > 0 ? viewport.scrollLeft / max : 0);
      });
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    return () => viewport.removeEventListener('scroll', onScroll);
  });
}

/* ═══ Act IV · The ledger ════════════════════════════════════════ */
function ledger() {
  for (const row of $$('[data-stat]')) {
    const num = $('[data-count]', row);
    const rule = $('.ledger__rule', row);
    const target = parseFloat(num.dataset.count);
    const dec = Number(num.dataset.decimals) || 0;
    const locale = num.dataset.locale || 'en-IN';
    const { prefix = '', suffix = '' } = num.dataset;
    const fmt = (v) => prefix + v.toLocaleString(locale, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (reduced) continue;
    const o = { v: 0 };
    num.textContent = fmt(0);
    gsap.set(rule, { scaleX: 0 });
    ScrollTrigger.create({
      trigger: row,
      start: 'top 86%',
      once: true,
      onEnter: () => {
        gsap.to(o, { v: target, duration: 2.2, ease: 'expo.out', onUpdate: () => (num.textContent = fmt(o.v)), onComplete: () => (num.textContent = fmt(target)) });
        gsap.to(rule, { scaleX: 1, duration: 1.8, ease: 'expo.inOut' });
      },
    });
  }
}

/* ═══ Act V · The composer ═══════════════════════════════════════ */
function composer() {
  const root = $('[data-composer]');
  if (!root) return;
  const chips = $$('.chip', root);
  const body = $('[data-composer-body]', root);
  const email = $('[data-send="email"]', root);
  const wa = $('[data-send="wa"]', root);
  let intent = CONTACT_INTENTS[0];
  const pristine = () => CONTACT_INTENTS.some((c) => c.body === body.value) || !body.value.trim();

  const update = () => {
    const text = body.value.trim();
    email.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(intent.subject)}&body=${encodeURIComponent(text)}`;
    wa.href = `https://wa.me/${PROFILE.whatsapp}?text=${encodeURIComponent(text)}`;
  };
  const select = (chip, { focus = false } = {}) => {
    chips.forEach((c) => {
      const on = c === chip;
      c.setAttribute('aria-checked', String(on));
      c.tabIndex = on ? 0 : -1;
    });
    intent = CONTACT_INTENTS.find((c) => c.id === chip.dataset.intent) ?? CONTACT_INTENTS[0];
    if (pristine() && body.value !== intent.body) {
      body.value = intent.body;
      if (!reduced) gsap.fromTo(body, { opacity: 0.25 }, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    }
    if (focus) chip.focus();
    update();
  };
  chips.forEach((chip, k) => {
    chip.addEventListener('click', () => select(chip));
    chip.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      select(chips[(k + step + chips.length) % chips.length], { focus: true });
    });
  });
  body.addEventListener('input', update);
  select(chips.find((c) => c.getAttribute('aria-checked') === 'true') ?? chips[0]);
}

/* ═══ The stage pill: which act you're in ═══════════════════════ */
function stagePill() {
  const pill = $('[data-pill]');
  if (!pill) return;
  const act = $('[data-pill-act]', pill);
  const name = $('[data-pill-name]', pill);
  const acts = $$('[data-act]');
  for (const sec of acts) {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return;
        act.textContent = `Act ${sec.dataset.act}`;
        name.textContent = sec.dataset.actName;
      },
    });
  }
  if (acts[1]) {
    ScrollTrigger.create({
      trigger: acts[1],
      start: 'top 75%',
      endTrigger: '.site-footer',
      end: 'top bottom',
      onToggle: (self) => pill.classList.toggle('is-on', self.isActive),
    });
  }
}

boot(() => {
  hero();
  initWalkthroughs();
  initRoutingLabs();
  reel();
  ledger();
  composer();
  stagePill();
});
