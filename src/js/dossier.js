import '../styles/base.css';
import '../styles/components.css';
import '../styles/dossier.css';
import { boot } from './core/boot.js';
import { ScrollTrigger, reduced, $, $$ } from './core/motion.js';

/* Credits roll: each credit lights up as it rolls past. */
function roll() {
  if (reduced) return;
  for (const item of $$('[data-roll-item]')) {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 80%',
      onEnter: () => item.classList.add('is-lit'),
      onLeaveBack: () => item.classList.remove('is-lit'),
    });
  }
}

/* The lab terminal types itself in, and "Run" plays a simulated session. */
function terminal() {
  const term = $('[data-terminal]');
  if (!term) return;
  const lines = $$('.t-line', term);
  const typeIn = () => {
    lines.forEach((l, i) =>
      setTimeout(() => {
        l.style.opacity = '1';
        if (i === lines.length - 1) term.classList.add('is-typed');
      }, i * 65),
    );
  };
  if (reduced) term.classList.add('is-typed');
  else ScrollTrigger.create({ trigger: term, start: 'top 78%', once: true, onEnter: typeIn });

  const out = $('[data-terminal-out]', term);
  const run = $('[data-terminal-run]', term);
  const session = [
    '$ ./local-router.sh draft "Follow up with Meera"',
    '→ task: draft · model: ollama (local)',
    '→ localhost:11434 is up · staying local',
    '✓ draft ready · 0 cloud calls',
    '(simulated run of the simplified script)',
  ];
  run?.addEventListener('click', () => {
    if (run.disabled) return;
    run.disabled = true;
    out.replaceChildren();
    session.forEach((text, i) =>
      setTimeout(
        () => {
          const line = document.createElement('span');
          line.className = 'terminal__out-line';
          line.textContent = text;
          out.appendChild(line);
          if (i === session.length - 1) run.disabled = false;
        },
        reduced ? 0 : 200 + i * 430,
      ),
    );
  });
}

boot(() => {
  roll();
  terminal();
});
