import '../styles/dossier.css';
import {
  gsap,
  ScrollTrigger,
  isReducedMotion,
  revealMaskedText,
  showToast,
  playShutterTick,
} from './core.js';
import {
  PROFILE,
  TELEMETRY,
  MODULES,
  LAB_ROUTER_PINGS,
} from '../data/portfolio.js';

const BASE_URL = import.meta.env.BASE_URL || '/';

const CHRONOLOGY_IDS = [
  'shosho-asu',
  'rbp-megoforex',
  'tfps-iitkgp',
  'laxmi-eent',
  'toto-infotainment',
  'amarys-hygge',
];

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
        </article>
      `;
    })
    .join('');
}

function initLabSection() {
  const notesEl = document.getElementById('lab-notes');
  const pingOutput = document.getElementById('lab-ping-output');
  const pingBtn = document.getElementById('lab-ping-btn');
  const pingStepsEl = document.getElementById('lab-ping-steps');

  const labModule = MODULES.find((mod) => mod.id === 'lab-side-quests');
  if (notesEl && labModule) {
    notesEl.innerHTML = labModule.execution.map((item) => `<li>${item}</li>`).join('');
  }

  if (!pingOutput || !pingStepsEl) return;

  let activeIdx = 0;

  function setPing(idx) {
    activeIdx = idx % LAB_ROUTER_PINGS.length;
    pingOutput.textContent = LAB_ROUTER_PINGS[activeIdx];
    pingStepsEl.querySelectorAll('.lab-step-btn').forEach((btn, i) => {
      const active = i === activeIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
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
    setPing(Number(btn.dataset.pingIdx));
  });

  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      setPing(activeIdx + 1);
    });
  }

  setPing(0);
}

function initCopyEmail() {
  const copyBtn = document.getElementById('dossier-copy-email');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyBtn.textContent = 'COPIED';
      setTimeout(() => {
        copyBtn.textContent = 'COPY';
      }, 1600);
    } catch {
      copyBtn.textContent = PROFILE.email;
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

  gsap.from('.cap-col', {
    y: 24,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.capabilities-section',
      start: 'top 85%',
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
