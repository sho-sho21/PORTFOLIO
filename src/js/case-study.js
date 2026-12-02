import '../styles/case-study.css';
import {
  gsap,
  ScrollTrigger,
  isReducedMotion,
  revealMaskedText,
  initImageCurtains,
  initParallaxLayers,
  getLenis,
} from './core.js';
import {
  MODULES,
  FILMS,
  SHOSHO_SIM_STEPS,
  LAXMI_OPS_MODES,
} from '../data/portfolio.js';
import { ASSETS } from '../data/assets.js';
import { renderArtworkPlate } from './plates.js';

const HERO_PHOTO_ASSETS = {
  'shosho-asu': 'shosho-asu',
  'rbp-megoforex': 'rbp-finivis',
  'amarys-hygge': 'amarys-manali',
  'laxmi-eent': 'laxmi-01',
  'toto-infotainment': 'toto-infotainment',
  'tfps-iitkgp': 'tfps-production-night',
};

const BASE_URL = import.meta.env.BASE_URL || '/';
const CASE_STUDIES = MODULES.slice(0, 6);

const CASE_METRICS = {
  'shosho-asu': [
    { target: 3, suffix: '-Tier', label: 'SaaS Packaging Architecture' },
    { target: 0, suffix: '', label: 'Cloud Vendor Lock-In' },
    { target: 2, suffix: '+', label: 'Hospitality Markets (HP & Goa)' },
  ],
  'rbp-megoforex': [
    { target: 2, suffix: '', label: 'End-to-End Site Launches' },
    { target: 4, suffix: '', label: 'Integrated Outbound & CRM Tools' },
    { target: 1, suffix: '', label: 'RBI-Licensed FFMC Entity' },
  ],
  'amarys-hygge': [
    { target: 1, prefix: '#', suffix: '', label: 'MakeMyTrip Hidden Gem Award' },
    { target: 5, suffix: '+', label: 'Brand, Web & Print Touchpoints' },
    { target: 2022, suffix: '', label: 'Year Brand Turnaround Started' },
  ],
  'laxmi-eent': [
    { target: 15000, suffix: '+', comma: true, label: 'Daily Brick Units Dispatched' },
    { target: 80, suffix: '', label: 'Peak Production Floor Workforce' },
    { target: 100, suffix: '%', label: 'Paper Registers Digitized to Excel' },
  ],
  'toto-infotainment': [
    { target: 3, suffix: '', label: 'Data, Duolingo & Taxonomy Pillars' },
    { target: 2023, suffix: '', label: 'Applied Thesis Production Launch' },
    { target: 1, suffix: '', label: 'Live Deployed Web Application' },
  ],
  'tfps-iitkgp': [
    { target: 100, suffix: '+', label: 'Society Members Commanded' },
    { target: 2, prefix: '₹', suffix: 'L+', label: 'Annual Operating Budget Secured' },
    { target: 5.7, decimals: 1, suffix: 'K+', label: 'Organic Instagram Audience' },
  ],
};

function formatMetricVal(spec, val) {
  const prefix = spec.prefix || '';
  const suffix = spec.suffix || '';
  const decimals = spec.decimals || 0;
  let numStr = decimals ? val.toFixed(decimals) : String(Math.round(val));
  if (spec.comma) {
    numStr = Number(numStr).toLocaleString('en-US');
  }
  return `${prefix}${numStr}${suffix}`;
}

function buildMetricsBand(caseId) {
  const items = CASE_METRICS[caseId];
  if (!items) return '';

  return `
    <section class="cs-metrics-band" aria-label="Key Production Metrics">
      <div class="container cs-metrics-grid">
        ${items
          .map(
            (m) => `
          <div class="cs-metric-cell">
            <div
              class="cs-metric-num"
              data-count-target="${m.target}"
              data-count-prefix="${m.prefix || ''}"
              data-count-suffix="${m.suffix || ''}"
              data-count-decimals="${m.decimals || 0}"
              data-count-comma="${m.comma ? '1' : '0'}"
            >${formatMetricVal(m, m.target)}</div>
            <div class="credit-meta">${m.label}</div>
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

function buildShoshoArtifact() {
  const mascotAsset = ASSETS['mood-shosho-mascot'];
  const galleryPlate = mascotAsset
    ? `
      <figure class="shosho-gallery-plate" aria-label="SHOSHO brand atmosphere artwork">
        <div class="shosho-gallery-plate__frame" data-reveal="curtain">
          <img
            src="${mascotAsset.path}"
            alt="SHOSHO & ASU brand atmosphere art — meditating wolf in mountain valley"
            class="shosho-gallery-plate__img"
            loading="lazy"
            decoding="async"
          />
          <div class="shosho-gallery-plate__vignette" aria-hidden="true"></div>
        </div>
        <figcaption class="shosho-gallery-plate__cap">
          <span class="credit-meta">BRAND ATMOSPHERE · LOCAL-FIRST SPIRIT</span>
          <span class="credit-meta">MOOD PLATE · SHOSHO</span>
        </figcaption>
      </figure>
    `
    : '';

  return `
    <section class="cs-artifact" aria-label="Local AI Workflow Architecture">
      <div class="container">
        <div class="cs-artifact__head">
          <span class="credit-meta">04 / INTERACTIVE WORKFLOW</span>
          <span class="credit-meta">LOCAL-FIRST SMB PIPELINE</span>
        </div>

        <h2 class="display-title cs-artifact__title">LOCAL AI WORKFLOW SIMULATOR</h2>

        <div class="shosho-showcase">
          ${galleryPlate}

          <div class="shosho-sim" id="shosho-sim">
            <div class="shosho-sim__stages" role="tablist" aria-label="Workflow Stages">
              <button type="button" role="tab" class="sim-stage-btn" data-sim-stage="1" aria-selected="false">
                <span class="credit-meta">STAGE 01</span>
                <span class="sim-stage-btn__title">Guest Inquiry</span>
              </button>
              <button type="button" role="tab" class="sim-stage-btn is-active" data-sim-stage="2" aria-selected="true">
                <span class="credit-meta">STAGE 02</span>
                <span class="sim-stage-btn__title">Local AI Agent</span>
              </button>
              <button type="button" role="tab" class="sim-stage-btn" data-sim-stage="3" aria-selected="false">
                <span class="credit-meta">STAGE 03</span>
                <span class="sim-stage-btn__title">Razorpay / UPI</span>
              </button>
            </div>

            <div class="shosho-sim__readout">
              <div>
                <div class="credit-meta" style="margin-bottom:0.35rem;">ACTIVE TELEMETRY</div>
                <div class="shosho-sim__output" id="shosho-sim-output">${SHOSHO_SIM_STEPS[2]}</div>
              </div>
              <a
                href="${BASE_URL}index.html?intent=ai-automation#contact-slate"
                class="btn-archival btn-archival--crimson"
              >
                Request Demo / Deck &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildRbpArtifact(mod) {
  const nodes = [
    {
      step: '01 · CAPTURE',
      name: 'PhantomBuster',
      desc: 'Automated prospect discovery and structured lead enrichment across target channels.',
    },
    {
      step: '02 · OUTBOUND',
      name: 'Instantly.ai',
      desc: 'Sequenced outbound campaigns calibrated with domain rotation and deliverability guardrails.',
    },
    {
      step: '03 · ORCHESTRATE',
      name: 'Zoho Flow',
      desc: 'Central CRM routing connecting marketing capture directly with risk and sales workflows.',
    },
    {
      step: '04 · ENGAGE',
      name: 'Interakt',
      desc: 'High-conversion WhatsApp engagement closing the loop from inquiry to desk execution.',
    },
  ];

  const liveUrl = mod.links[0]?.url || 'https://rbpfinivis.com';

  return `
    <section class="cs-artifact" aria-label="Growth Architecture Diagram">
      <div class="container">
        <div class="cs-artifact__head">
          <span class="credit-meta">04 / GROWTH ARCHITECTURE</span>
          <span class="credit-meta">OUTBOUND &rarr; CRM &rarr; WHATSAPP</span>
        </div>

        <h2 class="display-title cs-artifact__title">SIGNAL FLOW STACK</h2>

        <div class="rbp-pipeline">
          ${nodes
            .map(
              (n) => `
            <article class="rbp-node">
              <span class="credit-meta">${n.step}</span>
              <div class="rbp-node__pulse" aria-hidden="true"></div>
              <h3 class="rbp-node__name">${n.name}</h3>
              <p class="rbp-node__desc">${n.desc}</p>
            </article>
          `
            )
            .join('')}
        </div>

        <a
          href="${liveUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-archival"
          data-cursor="OPEN ↗"
        >
          Visit rbpfinivis.com &nearr;
        </a>
      </div>
    </section>
  `;
}

function buildAmarysArtifact() {
  return `
    <section class="cs-artifact cs-artifact--cream" aria-label="Brand Recognition Showcase">
      <div class="container">
        <div class="cs-artifact__head">
          <span class="credit-meta">04 / HOSPITALITY BRAND TURNAROUND</span>
          <span class="credit-meta">KULLU · MANALI, HIMACHAL PRADESH</span>
        </div>

        <div class="amarys-grid">
          <div>
            <h2 class="display-title cs-artifact__title" style="color:var(--ink-dark);">
              AMARYS &amp; HYGGE
            </h2>
            <p class="amarys-lead">
              Unified visual architecture from digital storefront to physical guest touchpoints — replacing fragmented OTA listings with cohesive Himalayan boutique hospitality.
            </p>
            <ul class="amarys-deliverables">
              <li>01 · Brand Overhaul</li>
              <li>02 · Custom Website</li>
              <li>03 · In-House Menus</li>
              <li>04 · B2B Brochure</li>
              <li>05 · GMB Local SEO</li>
              <li>06 · OTA Referral Loops</li>
            </ul>
          </div>

          <aside class="amarys-award-card">
            <div class="amarys-award-card__top">
              <span class="credit-meta amarys-award-card__badge">INDUSTRY RECOGNITION</span>
              <svg class="amarys-crest-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <circle cx="24" cy="24" r="21" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3" />
                <circle cx="24" cy="24" r="15" stroke="currentColor" stroke-width="1" />
                <path d="M13 28 L20 19 L25 24 L29 17 L35 28 Z" stroke="currentColor" stroke-width="1.3" fill="rgba(230,57,38,0.1)" />
              </svg>
            </div>
            <div class="amarys-award-card__title">
              MakeMyTrip “Hidden Gem of the Year”
            </div>
            <p style="font-size:0.95rem;color:var(--ink-dark-muted);line-height:1.55;">
              Repositioned independent boutique stays above established regional resorts through
              unified visual print collateral, GMB discovery, and guest referral loops.
            </p>
            <div class="amarys-award-card__meta">
              <span class="credit-meta">OTA DISCOVERY · GMB SEO</span>
              <span class="credit-meta">HIMACHAL PRADESH</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;
}

function buildLaxmiArtifact() {
  const excel = LAXMI_OPS_MODES.excel;
  const fieldFrames = [
    {
      code: '01A // KILN & PLINTH',
      assetKey: 'laxmi-02',
      label: 'Dusk yard oversight & raw-brick stack verification',
      speed: '0.06',
    },
    {
      code: '02A // FLOOR WORKFORCE',
      assetKey: 'laxmi-03',
      label: '70–80 person molding floor allocation & shift rhythm',
      speed: '-0.05',
    },
    {
      code: '03A // B2B LOGISTICS',
      assetKey: 'laxmi-06',
      label: 'Tractor-trolley intake & 15,000+ units/day dispatch',
      speed: '0.06',
    },
  ];

  const contactSheetHtml = fieldFrames
    .map((f) => {
      const asset = ASSETS[f.assetKey];
      if (!asset) return '';
      return `
        <figure class="laxmi-frame">
          <div class="laxmi-frame__viewport" data-reveal="curtain" data-parallax-trigger>
            <div class="laxmi-frame__parallax" data-parallax="${f.speed}">
              <img
                src="${asset.path}"
                alt="${f.label}"
                class="laxmi-frame__img"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="laxmi-frame__vignette" aria-hidden="true"></div>
          </div>
          <figcaption class="laxmi-frame__cap">
            <span class="credit-meta">${f.code}</span>
            <span class="laxmi-frame__label">${f.label}</span>
          </figcaption>
        </figure>
      `;
    })
    .join('');

  return `
    <section class="cs-artifact" aria-label="Field Operations Contact Sheet and Digitization">
      <div class="container">
        <div class="cs-artifact__head">
          <span class="credit-meta">04 / FIELD OPERATIONS CONTACT SHEET</span>
          <span class="credit-meta">PILANI · BITS PILANI INSTITUTIONAL B2B</span>
        </div>

        <div class="laxmi-contact-sheet" aria-label="Laxmi Eent Udyog Field Operations Photography">
          ${contactSheetHtml}
        </div>

        <div class="ops-plate" id="laxmi-ops-plate">
          <div class="ops-plate__controls">
            <div>
              <h2 class="display-title" style="font-size:clamp(1.5rem,3vw,2.4rem);">
                PAPER REGISTER VS. EXCEL OPS
              </h2>
              <span class="credit-meta">TOGGLE RECORD ARCHITECTURE</span>
            </div>

            <div class="ops-switch" role="tablist" aria-label="Operations Mode">
              <button type="button" role="tab" class="ops-switch__btn" data-ops-mode="paper" aria-selected="false">
                Paper Register
              </button>
              <button type="button" role="tab" class="ops-switch__btn is-active" data-ops-mode="excel" aria-selected="true">
                Excel Ops
              </button>
            </div>
          </div>

          <div class="ops-plate__metrics">
            <div class="ops-metric-box">
              <span class="credit-meta" id="ops-k1">${excel.k1}</span>
              <div class="ops-metric-box__val" id="ops-v1">${excel.v1}</div>
            </div>
            <div class="ops-metric-box">
              <span class="credit-meta" id="ops-k2">${excel.k2}</span>
              <div class="ops-metric-box__val" id="ops-v2">${excel.v2}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildTotoArtifact(mod) {
  const liveUrl =
    mod.externalBadge?.url || 'https://hometotoinfotainment.netlify.app/';
  const screenAsset = ASSETS['toto-infotainment'];
  const reportPdfUrl =
    ASSETS['toto-report']?.path || `${BASE_URL}assets/toto-report.pdf`;

  return `
    <section class="cs-artifact" aria-label="Product and Taxonomy Frame">
      <div class="container">
        <div class="cs-artifact__head">
          <span class="credit-meta">04 / LIVE PRODUCT SURFACE</span>
          <span class="credit-meta">DUOLINGO BENCHMARK &amp; TAXONOMY</span>
        </div>

        <div class="toto-browser">
          <div class="toto-browser__chrome">
            <div class="toto-browser__dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <span class="toto-browser__url">https://hometotoinfotainment.netlify.app/</span>
            <span class="credit-meta">APPLIED THESIS · 2023</span>
          </div>

          <div class="toto-browser__body">
            <div>
              ${
                screenAsset
                  ? `
                <div class="toto-browser__screen" data-reveal="curtain">
                  <img
                    src="${screenAsset.path}"
                    alt="Toto Infotainment learning platform hero interface"
                    class="toto-browser__img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div class="toto-browser__vignette" aria-hidden="true"></div>
                </div>
              `
                  : ''
              }
              <div class="toto-pillars">
                <div class="toto-pillar">
                  <strong>01 · Data Procurement &amp; Cleaning</strong>
                  <span>Standardized formatting across high-volume infotainment records.</span>
                </div>
                <div class="toto-pillar">
                  <strong>02 · Duolingo Benchmarking</strong>
                  <span>Teardowns translated into demographic retention and discovery pitches.</span>
                </div>
                <div class="toto-pillar">
                  <strong>03 · Content Taxonomy &amp; SEO</strong>
                  <span>End-to-end metadata rebuild lifting organic search traffic.</span>
                </div>
              </div>
            </div>

            <div class="toto-browser__aside">
              <span class="credit-meta">LIVE DEPLOYMENT &amp; ARCHIVE</span>
              <p style="font-size:0.95rem;color:var(--ink-muted);line-height:1.55;">
                Inspect the deployed interactive learning portal for children of Totopara, or review the archived platform overview PDF.
              </p>
              <div class="toto-browser__actions">
                <a
                  href="${liveUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-archival btn-archival--crimson"
                  data-cursor="OPEN ↗"
                >
                  Launch Live App &nearr;
                </a>
                <a
                  href="${reportPdfUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-archival"
                  data-cursor="OPEN ↗"
                >
                  Read Applied Thesis / Report (PDF) &nearr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildTfpsArtifact(mod) {
  const crewAsset = ASSETS['tfps-crew'];
  const coreAsset = ASSETS['tfps-core'];
  const illustrationAsset = ASSETS['tfps-illustration'];
  const mascotAsset = ASSETS['mood-tfps-mascot-01'];

  const leadershipSpreadHtml =
    crewAsset && coreAsset && illustrationAsset
      ? `
        <div class="tfps-leadership-spread">
          <div class="cs-artifact__head">
            <span class="credit-meta">04 / PRODUCTION &amp; LEADERSHIP GALLERY</span>
            <span class="credit-meta">100+ MEMBERS COMMANDED · CREATIVE DIRECTION</span>
          </div>

          <div class="tfps-editorial-grid">
            <figure class="tfps-plate tfps-plate--wide">
              <div class="tfps-plate__frame tfps-plate__frame--panoramic" data-reveal="curtain">
                <img
                  src="${crewAsset.path}"
                  alt="Full 100+ member TFPS IIT Kharagpur society unit in auditorium"
                  loading="lazy"
                  decoding="async"
                />
                <span class="tfps-plate__tag">UNIT A · 100+ MEMBERS LED</span>
              </div>
              <figcaption class="tfps-plate__caption">
                <span class="credit-meta">01 · SOCIETY COMMAND</span>
                <p>Full Technology Filmmaking &amp; Photography Society contingent led across Gymkhana pitches, workshops, and Inter-IIT slates.</p>
              </figcaption>
            </figure>

            <div class="tfps-editorial-pair">
              <figure class="tfps-plate tfps-plate--core" data-parallax="0.03">
                <div class="tfps-plate__frame tfps-plate__frame--core" data-reveal="curtain">
                  <img
                    src="${coreAsset.path}"
                    alt="TFPS IIT Kharagpur core production directors and crew in society hoodies"
                    loading="lazy"
                    decoding="async"
                  />
                  <span class="tfps-plate__tag">UNIT B · CORE PRODUCTION</span>
                </div>
                <figcaption class="tfps-plate__caption">
                  <span class="credit-meta">02 · VENDOR &amp; CREW OPS</span>
                  <p>Coordinated core directors, cinematographers, and editors under negotiated vendor budgets exceeding ₹2L+.</p>
                </figcaption>
              </figure>

              <figure class="tfps-plate tfps-plate--art" data-parallax="-0.03">
                <div class="tfps-plate__frame tfps-plate__frame--square" data-reveal="curtain">
                  <img
                    src="${illustrationAsset.path}"
                    alt="Surrealist cinema collage artwork for TFPS creative direction"
                    loading="lazy"
                    decoding="async"
                  />
                  <span class="tfps-plate__tag">UNIT C · CREATIVE DIRECTION</span>
                </div>
                <figcaption class="tfps-plate__caption">
                  <span class="credit-meta">03 · VISUAL GRAMMAR</span>
                  <p>Curated surrealist poster aesthetics, teaser campaigns, and identity systems scaling @tfps.iitkgp to 5.7K+ followers.</p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      `
      : '';

  const filmsHtml = FILMS.map(
    (film, i) => `
      <button
        type="button"
        class="screening-card"
        data-film-index="${i}"
        data-cursor="PLAY ▶"
      >
        <div class="screening-card__frame">
          <img src="${film.thumb}" alt="${film.title} — ${film.badge}" decoding="async" />
          <span class="screening-card__play">Screen Film &#9654;</span>
        </div>
        <div class="screening-card__meta">
          <div class="screening-card__top">
            <span class="credit-meta">FRAME 0${i + 1}A</span>
            <span class="credit-meta screening-card__badge">${film.badge}</span>
          </div>
          <h3 class="screening-card__title">${film.title}</h3>
          <p class="screening-card__desc">${film.desc}</p>
        </div>
      </button>
    `
  ).join('');

  return `
    <section class="cs-artifact tfps-artifact" aria-label="TFPS Leadership Gallery &amp; Screening Room">
      ${
        mascotAsset
          ? `
        <div class="tfps-atmosphere" aria-hidden="true">
          <img src="${mascotAsset.path}" alt="" loading="lazy" decoding="async" />
        </div>
      `
          : ''
      }
      <div class="container tfps-artifact__inner">
        ${leadershipSpreadHtml}

        <div class="tfps-screening-block">
          <div class="cs-artifact__head">
            <span class="credit-meta">05 / SCREENING ROOM · CHARCOAL &amp; GOLD</span>
            <span class="credit-meta">4 DIRECTED SHORTS · INLINE CINEMA PLAYER</span>
          </div>

          <h2 class="display-title cs-artifact__title tfps-screening-title">
            DIRECTED FILMOGRAPHY
          </h2>

          <div class="tfps-gallery" id="tfps-gallery">
            ${filmsHtml}
          </div>

          <div class="tfps-channels">
            ${mod.links
              .map(
                (l) => `
              <a
                href="${l.url}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-archival btn-tfps"
              >
                ${l.label} &nearr;
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </div>

      <div
        class="cinema-lightbox"
        id="cinema-lightbox"
        role="dialog"
        aria-modal="true"
        aria-hidden="true"
        aria-labelledby="lightbox-title"
      >
        <div class="cinema-lightbox__panel">
          <div class="cinema-lightbox__head">
            <div class="cinema-lightbox__meta">
              <span class="cinema-lightbox__kicker" id="lightbox-kicker"></span>
              <h3 class="cinema-lightbox__title" id="lightbox-title"></h3>
            </div>
            <button type="button" class="cinema-lightbox__close" id="lightbox-close-btn">
              ESC · CLOSE
            </button>
          </div>

          <div class="cinema-lightbox__stage">
            <iframe
              id="lightbox-iframe"
              src=""
              title="TFPS Short Film Player"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>

          <div class="cinema-lightbox__foot">
            <p class="cinema-lightbox__note" id="lightbox-note"></p>
            <div class="cinema-lightbox__controls">
              <button type="button" class="btn-archival btn-tfps" id="lightbox-prev-btn">
                &larr; Prev Film
              </button>
              <button type="button" class="btn-archival btn-tfps" id="lightbox-next-btn">
                Next Film &rarr;
              </button>
              <a
                href="https://www.youtube.com/@TFPSIITKgp"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-archival btn-tfps"
                id="lightbox-yt-link"
                data-cursor="OPEN ↗"
              >
                Watch on YouTube &nearr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildArtifactSection(mod) {
  switch (mod.id) {
    case 'shosho-asu':
      return buildShoshoArtifact();
    case 'rbp-megoforex':
      return buildRbpArtifact(mod);
    case 'amarys-hygge':
      return buildAmarysArtifact();
    case 'laxmi-eent':
      return buildLaxmiArtifact();
    case 'toto-infotainment':
      return buildTotoArtifact(mod);
    case 'tfps-iitkgp':
      return buildTfpsArtifact(mod);
    default:
      return '';
  }
}

function bindArtifactInteractions(mod) {
  if (mod.id === 'shosho-asu') {
    const sim = document.getElementById('shosho-sim');
    const output = document.getElementById('shosho-sim-output');
    if (sim && output) {
      sim.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-sim-stage]');
        if (!btn) return;
        const step = btn.dataset.simStage;
        output.textContent = SHOSHO_SIM_STEPS[step] || '';
        sim.querySelectorAll('[data-sim-stage]').forEach((el) => {
          const active = el.dataset.simStage === step;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-selected', String(active));
        });
      });
    }
  }

  if (mod.id === 'laxmi-eent') {
    const plate = document.getElementById('laxmi-ops-plate');
    const k1 = document.getElementById('ops-k1');
    const v1 = document.getElementById('ops-v1');
    const k2 = document.getElementById('ops-k2');
    const v2 = document.getElementById('ops-v2');

    if (plate && k1 && v1 && k2 && v2) {
      plate.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-ops-mode]');
        if (!btn) return;
        const mode = btn.dataset.opsMode;
        const data = LAXMI_OPS_MODES[mode];
        if (!data) return;

        k1.textContent = data.k1;
        v1.textContent = data.v1;
        k2.textContent = data.k2;
        v2.textContent = data.v2;

        plate.querySelectorAll('[data-ops-mode]').forEach((el) => {
          const active = el.dataset.opsMode === mode;
          el.classList.toggle('is-active', active);
          el.setAttribute('aria-selected', String(active));
        });
      });
    }
  }
  if (mod.id === 'tfps-iitkgp') {
    const gallery = document.getElementById('tfps-gallery');
    const lightbox = document.getElementById('cinema-lightbox');
    const iframe = document.getElementById('lightbox-iframe');
    const kicker = document.getElementById('lightbox-kicker');
    const title = document.getElementById('lightbox-title');
    const note = document.getElementById('lightbox-note');
    const ytLink = document.getElementById('lightbox-yt-link');
    const closeBtn = document.getElementById('lightbox-close-btn');
    const prevBtn = document.getElementById('lightbox-prev-btn');
    const nextBtn = document.getElementById('lightbox-next-btn');

    if (gallery && lightbox && iframe) {
      let activeFilmIdx = 0;
      let lastTrigger = null;

      function loadFilm(idx) {
        activeFilmIdx = (idx + FILMS.length) % FILMS.length;
        const film = FILMS[activeFilmIdx];
        if (!film) return;
        kicker.textContent = `FRAME 0${activeFilmIdx + 1}A / 0${FILMS.length}A · ${film.badge.toUpperCase()}`;
        title.textContent = film.title;
        note.textContent = film.desc;
        ytLink.href = film.url;
        iframe.src = `https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&rel=0`;
      }

      function openLightbox(idx, triggerEl) {
        lastTrigger = triggerEl || null;
        loadFilm(idx);
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.documentElement.classList.add('lenis-stopped');
        getLenis()?.stop();
        closeBtn?.focus();
      }

      function closeLightbox() {
        iframe.src = '';
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('lenis-stopped');
        getLenis()?.start();
        lastTrigger?.focus();
      }

      gallery.addEventListener('click', (event) => {
        const card = event.target.closest('[data-film-index]');
        if (!card) return;
        openLightbox(Number(card.dataset.filmIndex), card);
      });

      closeBtn?.addEventListener('click', closeLightbox);
      prevBtn?.addEventListener('click', () => loadFilm(activeFilmIdx - 1));
      nextBtn?.addEventListener('click', () => loadFilm(activeFilmIdx + 1));

      lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });

      document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (event.key === 'Escape') {
          closeLightbox();
        } else if (event.key === 'ArrowLeft') {
          loadFilm(activeFilmIdx - 1);
        } else if (event.key === 'ArrowRight') {
          loadFilm(activeFilmIdx + 1);
        }
      });
    }
  }
}

function initCountUps() {
  if (isReducedMotion) return;

  document.querySelectorAll('[data-count-target]').forEach((el) => {
    const target = Number(el.dataset.countTarget);
    if (!Number.isFinite(target) || target === 0) return;

    const spec = {
      prefix: el.dataset.countPrefix || '',
      suffix: el.dataset.countSuffix || '',
      decimals: Number(el.dataset.countDecimals || 0),
      comma: el.dataset.countComma === '1',
    };

    const state = { val: 0 };
    gsap.to(state, {
      val: target,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
      onUpdate: () => {
        el.textContent = formatMetricVal(spec, state.val);
      },
      onComplete: () => {
        el.textContent = formatMetricVal(spec, target);
      },
    });
  });
}

function initAnimations() {
  initImageCurtains(document.querySelector('.cs-hero'), {
    immediate: true,
    duration: 1.0,
  });
  initImageCurtains(document.querySelector('.cs-artifact'));
  initParallaxLayers(document.querySelector('.cs-artifact'));

  if (isReducedMotion) return;

  initCountUps();

  revealMaskedText(['.cs-title', '.cs-role'], {
    stagger: 0.1,
    duration: 0.85,
  });

  revealMaskedText('.cs-artifact__title', {
    duration: 0.85,
    scrollTrigger: {
      trigger: '.cs-artifact__title',
      start: 'top 88%',
      once: true,
    },
  });

  const heroBg = document.querySelector('.cs-hero__bg');
  if (heroBg) {
    gsap.to(heroBg, {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.cs-hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  gsap.from('.cs-chapter', {
    y: 28,
    opacity: 0,
    duration: 0.7,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.cs-narrative',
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

function renderCaseStudy() {
  const root = document.getElementById('case-study-root');
  const caseId = document.body.dataset.caseId;
  if (!root || !caseId) return;

  const idx = CASE_STUDIES.findIndex((m) => m.id === caseId);
  if (idx === -1) return;

  const mod = CASE_STUDIES[idx];
  const nextIdx = (idx + 1) % CASE_STUDIES.length;
  const nextMod = CASE_STUDIES[nextIdx];
  const num = String(idx + 1).padStart(2, '0');
  const nextNum = String(nextIdx + 1).padStart(2, '0');

  const linksHtml = mod.links.length
    ? `
      <div class="cs-credit-block">
        <span class="credit-meta">EXTERNAL LINKS</span>
        <div class="cs-credit-links">
          ${mod.links
            .map(
              (l) => `
            <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn-archival">
              ${l.label} &nearr;
            </a>
          `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const heroAssetKey = HERO_PHOTO_ASSETS[mod.id];
  const heroAsset = heroAssetKey ? ASSETS[heroAssetKey] : null;
  const heroBgContent = heroAsset
    ? `
      <div class="cs-hero__photo-curtain" data-reveal="curtain">
        <img
          src="${heroAsset.path}"
          alt=""
          class="cs-hero__photo"
          loading="eager"
          decoding="async"
        />
      </div>
      <div class="cs-hero__scrim"></div>
      ${
        mod.cinemaTheme
          ? `<div class="cs-hero__gold-frame" aria-hidden="true">
               <span class="cs-gold-corner cs-gold-corner--tl"></span>
               <span class="cs-gold-corner cs-gold-corner--tr"></span>
               <span class="cs-gold-corner cs-gold-corner--bl"></span>
               <span class="cs-gold-corner cs-gold-corner--br"></span>
             </div>`
          : ''
      }
      <span class="cs-hero__ghost">${num}</span>
    `
    : `
      <div class="cs-hero__artwork">${renderArtworkPlate(mod.id, 'hero')}</div>
      <span class="cs-hero__ghost">${num}</span>
    `;

  root.innerHTML = `
    <section class="cs-hero">
      <div class="cs-hero__bg${heroAsset ? ' cs-hero__bg--photo' : ''}" aria-hidden="true">
        ${heroBgContent}
      </div>

      <div class="container cs-hero__inner">
        <div class="cs-hero__topbar">
          <a href="${BASE_URL}work.html" class="credit-meta cs-back-link">&larr; ALL WORK</a>
          <div class="cs-hero__status">
            ${mod.live ? '<span class="cs-live-dot" aria-hidden="true"></span>' : ''}
            <span class="credit-meta">${mod.code} · ${mod.period}</span>
          </div>
        </div>

        <div class="cs-hero__titles">
          <h1 class="display-title cs-title">${mod.title}</h1>
          <p class="cs-role">${mod.role}</p>
        </div>

        <div class="cs-hero__foot">
          <span class="credit-meta">${mod.location}</span>
          <span class="cs-hero__metric">${mod.metric}</span>
        </div>
      </div>
    </section>

    <section class="cs-editorial container" aria-label="Case Study Narrative">
      <aside class="cs-credits">
        <div class="cs-credits__sticky">
          <div class="cs-credit-block">
            <span class="credit-meta">ROLE</span>
            <div class="cs-credit-block__val">${mod.role}</div>
          </div>
          <div class="cs-credit-block">
            <span class="credit-meta">TIMELINE</span>
            <div class="cs-credit-block__val">${mod.period}</div>
          </div>
          <div class="cs-credit-block">
            <span class="credit-meta">SCOPE / LOCATION</span>
            <div class="cs-credit-block__val">${mod.location}</div>
          </div>
          <div class="cs-credit-block">
            <span class="credit-meta">STACK &amp; DISCIPLINES</span>
            <div class="cs-tags">
              ${mod.tags.map((t) => `<span class="cs-tag">${t}</span>`).join('')}
            </div>
          </div>
          ${linksHtml}
        </div>
      </aside>

      <div class="cs-narrative">
        <article class="cs-chapter">
          <span class="credit-meta cs-chapter__label">01 / CONTEXT</span>
          <p class="cs-chapter__copy cs-chapter__copy--serif">${mod.context}</p>
        </article>

        <article class="cs-chapter">
          <span class="credit-meta cs-chapter__label">02 / EXECUTION</span>
          <ul class="cs-exec-list">
            ${mod.execution.map((step) => `<li>${step}</li>`).join('')}
          </ul>
        </article>

        <article class="cs-chapter">
          <span class="credit-meta cs-chapter__label">03 / IMPACT</span>
          <p class="cs-chapter__copy">${mod.impact}</p>
        </article>
      </div>
    </section>

    ${buildMetricsBand(mod.id)}

    ${buildArtifactSection(mod)}

    <a href="${BASE_URL}${nextMod.slug}" class="cs-next">
      <div class="container cs-next__inner">
        <div>
          <span class="credit-meta cs-next__kicker">NEXT FEATURE · REEL ${nextNum}</span>
          <div class="display-title cs-next__title">${nextMod.title}</div>
        </div>
        <span class="cs-next__arrow" aria-hidden="true">&rarr;</span>
      </div>
    </a>
  `;

  bindArtifactInteractions(mod);
  initAnimations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderCaseStudy, { once: true });
} else {
  renderCaseStudy();
}
