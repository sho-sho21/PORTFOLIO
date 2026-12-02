import '../styles/dossier.css';
import {
  gsap,
  ScrollTrigger,
  isReducedMotion,
  revealMaskedText,
  initImageCurtains,
  showToast,
  playShutterTick,
} from './core.js';
import {
  PROFILE,
  TELEMETRY,
  MODULES,
  LAB_ROUTER_PINGS,
} from '../data/portfolio.js';
import { ASSETS } from '../data/assets.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

const CHRONOLOGY_IDS = [
  'shosho-asu',
  'rbp-megoforex',
  'tfps-iitkgp',
  'laxmi-eent',
  'toto-infotainment',
  'amarys-hygge',
];

function hydratePressAssets() {
  const portraitEl = document.getElementById('dossier-portrait-img');
  if (portraitEl && ASSETS['portrait-dossier']) {
    portraitEl.src = ASSETS['portrait-dossier'].path;
  }

  const shoreEl = document.getElementById('lab-atmosphere-shore');
  if (shoreEl && ASSETS['mood-red-shore']) {
    shoreEl.src = ASSETS['mood-red-shore'].path;
  }

  const aiEl = document.getElementById('lab-atmosphere-ai');
  if (aiEl && ASSETS['mood-ai-lab']) {
    aiEl.src = ASSETS['mood-ai-lab'].path;
  }
}

function renderTelemetry() {
  const container = document.getElementById('dossier-telemetry');
  if (!container) return;

  container.innerHTML = TELEMETRY.map(
    (item) => `
      <div class="telemetry-box">
        <div class="telemetry-box__val">${item.value}<span>${item.suffix}</span></div>
        <div class="credit-meta">${item.label}</div>
      </div>
    `
  ).join('');
}

function renderTimeline() {
  const container = document.getElementById('timeline-list');
  if (!container) return;

  const entries = CHRONOLOGY_IDS.map((id) =>
    MODULES.find((mod) => mod.id === id)
  ).filter(Boolean);

  container.innerHTML = entries
    .map((mod) => {
      const isTfps = Boolean(mod.cinemaTheme);
      const bullets = mod.execution.map((line) => `<li>${line}</li>`).join('');

      return `
        <article class="timeline-entry${isTfps ? ' timeline-entry--tfps' : ''}">
          <div class="timeline-entry__left">
            <div class="timeline-sticky">
              <span class="credit-meta">${mod.code}</span>
              <div class="timeline-period">${mod.period}</div>
              <div class="timeline-location">${mod.location}</div>
            </div>
          </div>

          <div class="timeline-entry__right">
            <div class="timeline-title-row">
              <h2 class="timeline-title">${mod.title}</h2>
            </div>
            <div class="timeline-role">${mod.role}</div>
            <p class="timeline-summary">${mod.context}</p>
            <ul class="timeline-bullets">${bullets}</ul>
            <div class="timeline-foot">
              <span class="credit-meta">${mod.metric}</span>
              <a href="${BASE_URL}${mod.slug}" class="timeline-link">
                Inspect Case Study &nearr;
              </a>
            </div>
          </div>
          <span class="timeline-entry__rule" aria-hidden="true"></span>
        </article>
      `;
    })
    .join('');
}

function initLabSection() {
  const notesEl = document.getElementById('lab-notes');
  const terminalEl = document.querySelector('.lab-terminal');
  const pingOutput = document.getElementById('lab-ping-output');
  const pingBtn = document.getElementById('lab-ping-btn');
  const pingStepsEl = document.getElementById('lab-ping-steps');

  const labModule = MODULES.find((mod) => mod.id === 'lab-side-quests');
  if (notesEl && labModule) {
    notesEl.innerHTML = labModule.execution.map((item) => `<li>${item}</li>`).join('');
  }

  if (!pingOutput || !pingStepsEl) return;

  let activeIdx = 0;
  let pingFlashTimer = null;
  let btnResetTimer = null;

  function setPing(idx, { interactive = false, fromButton = false } = {}) {
    activeIdx = idx % LAB_ROUTER_PINGS.length;
    pingOutput.textContent = LAB_ROUTER_PINGS[activeIdx];
    pingStepsEl.querySelectorAll('.lab-step-btn').forEach((btn, i) => {
      const active = i === activeIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (!interactive) return;
    playShutterTick('tick');

    if (terminalEl) {
      terminalEl.classList.remove('is-pinging');
      void terminalEl.offsetWidth;
      terminalEl.classList.add('is-pinging');
      if (pingFlashTimer) clearTimeout(pingFlashTimer);
      pingFlashTimer = setTimeout(() => {
        terminalEl.classList.remove('is-pinging');
      }, 650);
    }

    if (fromButton && pingBtn) {
      pingBtn.classList.add('is-pulsing');
      pingBtn.textContent = 'PINGED \u2713';
      if (btnResetTimer) clearTimeout(btnResetTimer);
      btnResetTimer = setTimeout(() => {
        pingBtn.classList.remove('is-pulsing');
        pingBtn.textContent = 'PING ROUTER';
      }, 950);
    }
  }

  const labels = ['01 · OLLAMA', '02 · FASTMCP', '03 · CLI BRIDGES'];
  pingStepsEl.innerHTML = LAB_ROUTER_PINGS.map(
    (_, idx) => `
      <button
        type="button"
        role="tab"
        class="lab-step-btn${idx === 0 ? ' is-active' : ''}"
        data-ping-idx="${idx}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
      >
        ${labels[idx] || `0${idx + 1}`}
      </button>
    `
  ).join('');

  pingStepsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-ping-idx]');
    if (!btn) return;
    setPing(Number(btn.dataset.pingIdx), { interactive: true });
  });

  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      setPing(activeIdx + 1, { interactive: true, fromButton: true });
    });
  }

  setPing(0);
}

function initCopyEmail() {
  const copyBtn = document.getElementById('dossier-copy-email');
  if (!copyBtn) return;

  let copyResetTimer = null;
  copyBtn.addEventListener('click', async () => {
    playShutterTick('tick');
    if (copyResetTimer) clearTimeout(copyResetTimer);
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyBtn.textContent = 'COPIED \u2713';
      copyBtn.classList.add('is-copied');
      showToast(`COPIED · ${PROFILE.email}`);
      copyResetTimer = setTimeout(() => {
        copyBtn.textContent = 'COPY';
        copyBtn.classList.remove('is-copied');
      }, 1800);
    } catch {
      copyBtn.textContent = PROFILE.email;
      copyBtn.classList.add('is-copied');
      showToast(`EMAIL · ${PROFILE.email}`);
    }
  });
}

function initCvSlot() {
  const cvBtn = document.getElementById('dossier-cv-btn');
  if (!cvBtn) return;

  // Set HAS_CV_PDF = true after placing Shaurya_Thakur_CV.pdf inside public/
  const HAS_CV_PDF = false;

  cvBtn.addEventListener('click', () => {
    playShutterTick('tick');
    if (HAS_CV_PDF) {
      const a = document.createElement('a');
      a.href = `${BASE_URL}Shaurya_Thakur_CV.pdf`;
      a.download = 'Shaurya_Thakur_CV.pdf';
      a.click();
      return;
    }

    document.getElementById('contact')?.scrollIntoView({
      behavior: isReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
    showToast('Drop Shaurya_Thakur_CV.pdf into public/ to enable direct download');
  });
}

function initAnimations() {
  initImageCurtains(document.querySelector('.dossier-hero'), {
    immediate: true,
    duration: 0.95,
  });
  initImageCurtains(document.querySelector('#lab'));

  document.querySelectorAll('.cap-col').forEach((col) => {
    if (!col.querySelector('.cap-col__rule')) {
      const rule = document.createElement('span');
      rule.className = 'cap-col__rule';
      rule.setAttribute('aria-hidden', 'true');
      col.prepend(rule);
    }
  });

  if (isReducedMotion) return;

  revealMaskedText(['.dossier-title', '.dossier-positioning'], {
    stagger: 0.1,
    duration: 0.85,
  });

  revealMaskedText('.lab-title', {
    duration: 0.85,
    scrollTrigger: {
      trigger: '#lab',
      start: 'top 84%',
      once: true,
    },
  });

  gsap.utils.toArray('.timeline-entry').forEach((entry) => {
    const rule = entry.querySelector('.timeline-entry__rule');
    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: entry,
            start: 'top 92%',
            end: 'top 56%',
            scrub: 0.5,
          },
        }
      );
    }
  });

  gsap.from('.timeline-entry', {
    y: 26,
    opacity: 0,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '#timeline-list',
      start: 'top 85%',
      once: true,
    },
  });

  gsap.fromTo(
    '.cap-col__rule',
    { scaleX: 0 },
    {
      scaleX: 1,
      stagger: 0.08,
      ease: 'none',
      scrollTrigger: {
        trigger: '.capabilities-section',
        start: 'top 88%',
        end: 'top 48%',
        scrub: 0.5,
      },
    }
  );

  gsap.from('.cap-col', {
    y: 24,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.capabilities-section',
      start: 'top 82%',
      once: true,
    },
  });

  gsap.from('.cap-col__list li', {
    y: 12,
    opacity: 0,
    duration: 0.45,
    stagger: 0.03,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.cap-grid',
      start: 'top 82%',
      once: true,
    },
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

function initDossier() {
  hydratePressAssets();
  renderTelemetry();
  renderTimeline();
  initLabSection();
  initCopyEmail();
  initCvSlot();
  initAnimations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDossier, { once: true });
} else {
  initDossier();
}
