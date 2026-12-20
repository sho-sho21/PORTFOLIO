import '../styles/base.css';
import '../styles/themes.css';
import '../styles/components.css';
import '../styles/case.css';
import '../styles/walkthrough.css';
import '../styles/shosho-labs.css';
import '../styles/ops-labs.css';
import '../styles/craft-labs.css';
import '../styles/archive-labs.css';
import '../styles/ascii.css';
import '../styles/illustrations.css';
import '../styles/systems-diagrams.css';
import '../styles/village-footer.css';
import { boot } from './core/boot.js';
import { gsap, ScrollTrigger, reduced, $, $$ } from './core/motion.js';
import { initAsciiScenes } from './core/ascii-scenes.js';
import { initSystemsDiagrams } from './core/systems-diagrams.js';
import { initVillageFooter } from './core/village-footer.js';
import { initLightbox } from './core/player.js';
import { initWalkthroughs } from './core/walkthrough.js';
import { initRoutingLabs, initAsuSandboxes } from './core/shosho-labs.js';
import { initDomainFunnels, initGrowthPipelines } from './core/ops-labs.js';
import { initHospitalityMaps, initKilnOpsLabs } from './core/craft-labs.js';
import { initTotoArchives, initCinemaRigs } from './core/archive-labs.js';

/* RBP: a packet travels the wire and lights each tool as it arrives. */
function pipeline() {
  const root = $('[data-pipeline]');
  if (!root) return;
  const line = $('[data-pipeline-line]', root);
  const packet = $('[data-packet]', root);
  const nodes = $$('[data-node]', root);
  if (reduced) {
    nodes.forEach((n) => n.classList.add('is-lit'));
    if (line) gsap.set(line, { strokeDashoffset: 0 });
    return;
  }
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    let marks = [];
    const measure = () => {
      const r = root.getBoundingClientRect();
      marks = nodes.map((n) => ($('.pipeline__dot', n).getBoundingClientRect().left - r.left) / r.width);
    };
    const light = (p) => nodes.forEach((n, i) => n.classList.toggle('is-lit', p >= marks[i] - 0.002));
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root,
        start: 'top 72%',
        end: 'bottom 32%',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          measure();
          light(self.progress);
        },
        onUpdate: (self) => light(self.progress),
      },
    });
    if (line) tl.fromTo(line, { strokeDashoffset: 1000 }, { strokeDashoffset: 0 }, 0);
    if (packet) tl.fromTo(packet, { x: 0, opacity: 1 }, { x: () => root.clientWidth }, 0);
    return () => nodes.forEach((n) => n.classList.remove('is-lit'));
  });
  mm.add('(max-width: 900px)', () => {
    for (const n of nodes) {
      ScrollTrigger.create({
        trigger: n,
        start: 'top 78%',
        onEnter: () => n.classList.add('is-lit'),
        onLeaveBack: () => n.classList.remove('is-lit'),
      });
    }
  });
}

/* Laxmi: paper register vs. Excel ops. */
function opsToggle() {
  const root = $('[data-ops]');
  if (!root) return;
  const sheet = $('[data-ops-sheet]', root);
  const buttons = $$('[data-ops-mode]', root);
  if (!sheet || !buttons.length) return;
  for (const b of buttons) {
    b.addEventListener('click', () => {
      const mode = b.dataset.opsMode;
      buttons.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', String(on));
      });
      sheet.dataset.mode = mode;
      $$('[data-ops-text]', sheet).forEach((t) => (t.hidden = t.dataset.opsText !== mode));
      if (!reduced && mode === 'excel') {
        gsap.fromTo($$('.ops-sheet__r', sheet), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.32, ease: 'power3.out', stagger: 0.04, clearProps: 'all' });
      }
    });
  }
}

boot(() => {
  initAsciiScenes();
  initSystemsDiagrams();
  initWalkthroughs();
  initRoutingLabs();
  initAsuSandboxes();
  initDomainFunnels();
  initGrowthPipelines();
  initHospitalityMaps();
  initKilnOpsLabs();
  initTotoArchives();
  initCinemaRigs();
  initLightbox();
  pipeline();
  opsToggle();
  initVillageFooter();
});
