import '../styles/base.css';
import '../styles/themes.css';
import '../styles/components.css';
import '../styles/dossier.css';
import '../styles/illustrations.css';
import '../styles/systems-diagrams.css';
import '../styles/village-footer.css';
import { boot } from './core/boot.js';
import { ScrollTrigger, reduced, $, $$ } from './core/motion.js';
import { initSystemsDiagrams } from './core/systems-diagrams.js';
import { initVillageFooter } from './core/village-footer.js';

/* Credits roll: keep items clearly readable, highlighting active rows on scroll. */
function roll() {
  if (reduced) {
    $$('[data-roll-item]').forEach((item) => item.classList.add('is-lit'));
    return;
  }
  for (const item of $$('[data-roll-item]')) {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 90%',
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
      }, i * 40),
    );
  };
  if (reduced) term.classList.add('is-typed');
  else ScrollTrigger.create({ trigger: term, start: 'top 82%', once: true, onEnter: typeIn });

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
    if (run.disabled || !out) return;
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
        reduced ? 0 : 120 + i * 260,
      ),
    );
  });
}

/* Interactive discipline matrix: syncs capability proof with timeline filter. */
function disciplines() {
  const root = $('[data-disciplines]');
  const rollItems = $$('[data-roll-item]');
  const rollFilters = $$('[data-roll-filter]');
  const applyRollFilter = (tag) => {
    rollFilters.forEach((f) => {
      const on = f.dataset.rollFilter === tag;
      f.classList.toggle('is-active', on);
      f.setAttribute('aria-pressed', String(on));
    });
    rollItems.forEach((li) => {
      const tags = (li.dataset.rollTags || '').split(' ');
      const match = tag === 'all' || tags.includes(tag);
      li.classList.toggle('is-filtered-out', !match);
      if (match) li.classList.add('is-lit');
    });
  };

  rollFilters.forEach((btn) => {
    btn.addEventListener('click', () => applyRollFilter(btn.dataset.rollFilter));
  });

  if (!root) return;
  const tabs = $$('[data-disc]', root);
  const details = $$('[data-disc-detail]', root);
  tabs.forEach((tab, idx) => {
    const activate = ({ syncTimeline = true, focus = false } = {}) => {
      const id = tab.dataset.disc;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      details.forEach((d) => {
        const on = d.dataset.discDetail === id;
        d.classList.toggle('is-active', on);
        d.hidden = !on;
      });
      if (focus) tab.focus();
      if (syncTimeline) applyRollFilter(id);
    };
    tab.addEventListener('click', () => activate({ syncTimeline: true }));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(idx + step + tabs.length) % tabs.length];
      next.click();
      next.focus();
    });
  });

  $('[data-print-cv]')?.addEventListener('click', () => window.print());
}

boot(() => {
  initSystemsDiagrams();
  roll();
  disciplines();
  terminal();
  initVillageFooter();
});
