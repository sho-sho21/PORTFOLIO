import '../styles/base.css';
import '../styles/themes.css';
import '../styles/components.css';
import '../styles/home.css';
import '../styles/walkthrough.css';
import '../styles/ascii.css';
import '../styles/illustrations.css';
import '../styles/systems-diagrams.css';
import '../styles/village-footer.css';
import { boot } from './core/boot.js';
import { gsap, reduced, $, $$ } from './core/motion.js';
import { initAsciiScenes } from './core/ascii-scenes.js';
import { initSystemsDiagrams } from './core/systems-diagrams.js';
import { initVillageFooter } from './core/village-footer.js';
import { initWalkthroughs } from './core/walkthrough.js';
import { CONTACT_INTENTS, PROFILE } from '../content/site.js';

/* ═══ Contact intent composer ════════════════════════════════════ */
function composer() {
  const root = $('[data-composer]');
  if (!root) return;
  const chips = $$('.chip', root);
  const body = $('[data-composer-body]', root);
  const email = $('[data-send="email"]', root);
  const wa = $('[data-send="wa"]', root);
  if (!chips.length || !body || !email || !wa) return;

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
      if (!reduced) gsap.fromTo(body, { opacity: 0.45 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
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

boot(() => {
  initAsciiScenes();
  initSystemsDiagrams();
  initWalkthroughs();
  composer();
  initVillageFooter();
});
