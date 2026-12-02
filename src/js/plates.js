import '../styles/plates.css';
import { FILMS } from '../data/portfolio.js';

function shoshoPlate(isCompact) {
  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <svg class="plate-svg" viewBox="0 0 480 170" fill="none" aria-hidden="true">
        <g stroke="rgba(236,231,220,0.12)" stroke-width="0.8">
          <line x1="20" y1="30" x2="460" y2="30" />
          <line x1="20" y1="85" x2="460" y2="85" />
          <line x1="20" y1="140" x2="460" y2="140" />
          <line x1="120" y1="12" x2="120" y2="158" />
          <line x1="240" y1="12" x2="240" y2="158" />
          <line x1="360" y1="12" x2="360" y2="158" />
        </g>
        <g stroke="rgba(236,231,220,0.34)" stroke-width="1">
          <line x1="92" y1="52" x2="240" y2="85" />
          <line x1="92" y1="126" x2="240" y2="85" />
          <line x1="240" y1="85" x2="388" y2="48" />
          <line x1="240" y1="85" x2="388" y2="122" />
          <line x1="388" y1="48" x2="388" y2="122" stroke-dasharray="3 3" />
        </g>
        <circle cx="240" cy="85" r="34" stroke="rgba(230,57,38,0.42)" stroke-dasharray="4 4" />
        <circle class="plate-shosho__pulse" cx="240" cy="85" r="18" fill="rgba(230,57,38,0.18)" stroke="#e63926" />
        <circle cx="240" cy="85" r="4.5" fill="#e63926" />
        <circle cx="92" cy="52" r="4" fill="#ece7dc" />
        <circle cx="92" cy="126" r="4" fill="#ece7dc" />
        <circle cx="388" cy="48" r="4" fill="#ece7dc" />
        <circle cx="388" cy="122" r="4" fill="#e63926" />
        <g stroke="rgba(236,231,220,0.5)" stroke-width="1">
          <path d="M16 18 H26 M16 18 V28" />
          <path d="M464 18 H454 M464 18 V28" />
          <path d="M16 152 H26 M16 152 V142" />
          <path d="M464 152 H454 M464 152 V142" />
        </g>
      </svg>
      <div class="plate-meta-bar">
        <span>LOCAL-FIRST · <strong>0 CLOUD LOCK-IN</strong></span>
        <span>3-TIER SAAS · <strong>RAZORPAY / UPI</strong></span>
      </div>
    </div>
  `;
}

function rbpPlate(isCompact) {
  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <svg class="plate-svg" viewBox="0 0 480 120" fill="none" aria-hidden="true">
        <g stroke="rgba(236,231,220,0.1)" stroke-width="0.75">
          <line x1="0" y1="24" x2="480" y2="24" />
          <line x1="0" y1="60" x2="480" y2="60" />
          <line x1="0" y1="96" x2="480" y2="96" />
          <line x1="80" y1="0" x2="80" y2="120" />
          <line x1="200" y1="0" x2="200" y2="120" />
          <line x1="320" y1="0" x2="320" y2="120" />
          <line x1="440" y1="0" x2="440" y2="120" />
        </g>
        <path d="M24 98 L124 38 L224 72 L344 26 L456 54" stroke="#e63926" stroke-width="1.6" />
        <path d="M24 106 L164 60 L284 94 L456 20" stroke="rgba(236,231,220,0.38)" stroke-width="1" stroke-dasharray="4 3" />
        <circle cx="124" cy="38" r="4" fill="#ece7dc" />
        <circle cx="224" cy="72" r="4" fill="#e63926" />
        <circle cx="344" cy="26" r="4" fill="#ece7dc" />
        <circle cx="456" cy="54" r="4.5" fill="#e63926" />
      </svg>
      <div class="plate-rbp__tickers">
        <div class="plate-rbp__band">ZOHO · INTERAKT · INSTANTLY · PHANTOMBUSTER</div>
        <div class="plate-rbp__band plate-rbp__band--accent">RBI-LICENSED FFMC · 2 END-TO-END SITE LAUNCHES</div>
      </div>
    </div>
  `;
}

function amarysPlate(isCompact) {
  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <div class="plate-amarys">
        <svg class="plate-svg" viewBox="0 0 340 150" fill="none" aria-hidden="true">
          <path d="M12 130 C64 78, 108 112, 164 56 C214 6, 268 74, 328 28" stroke="rgba(214,199,178,0.58)" stroke-width="1.3" />
          <path d="M12 138 C76 96, 124 126, 178 78 C228 34, 276 92, 328 54" stroke="rgba(200,109,81,0.72)" stroke-width="1.15" />
          <path d="M12 146 C90 116, 140 138, 196 102 C244 70, 286 110, 328 82" stroke="rgba(214,199,178,0.28)" stroke-width="1" />
          <ellipse cx="176" cy="78" rx="68" ry="28" stroke="rgba(200,109,81,0.32)" stroke-dasharray="3 3" />
        </svg>
        <div class="plate-amarys__crest">
          <span class="plate-amarys__stamp">MMT HIDDEN GEM</span>
          <span class="plate-amarys__title">“Hidden Gem of the Year”</span>
          <span class="plate-amarys__stamp" style="color:rgba(236,231,220,0.56);">KULLU · MANALI</span>
        </div>
      </div>
      <div class="plate-meta-bar">
        <span>BRAND · <strong>PRINT · GMB SEO</strong></span>
        <span><strong>OTA GROWTH</strong></span>
      </div>
    </div>
  `;
}

function laxmiPlate(isCompact) {
  const rows = isCompact ? 3 : 4;
  const bricks = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 8; c++) {
      const isSienna = (r + c) % 3 === 0;
      const isOffset = r % 2 === 1;
      bricks.push(
        `<span class="plate-laxmi__brick${isSienna ? ' plate-laxmi__brick--sienna' : ''}${
          isOffset ? ' plate-laxmi__brick--offset' : ''
        }"></span>`
      );
    }
  }

  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <div class="plate-laxmi__grid" aria-hidden="true">${bricks.join('')}</div>
      <div class="plate-meta-bar">
        <span>THROUGHPUT // <strong>15,000+ UNITS / DAY</strong></span>
        <span>FLOOR // <strong>70–80 STAFF · BITS PILANI</strong></span>
      </div>
    </div>
  `;
}

function totoPlate(isCompact) {
  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <div class="plate-toto__frame">
        <div class="plate-toto__chrome">
          <span>HOMETOTOINFOTAINMENT.NETLIFY.APP</span>
          <span class="plate-toto__live">LIVE</span>
        </div>
        <svg class="plate-svg" viewBox="0 0 460 112" fill="none" aria-hidden="true">
          <rect x="16" y="14" width="120" height="84" stroke="rgba(236,231,220,0.22)" />
          <line x1="28" y1="32" x2="112" y2="32" stroke="rgba(236,231,220,0.55)" stroke-width="2" />
          <line x1="28" y1="48" x2="96" y2="48" stroke="rgba(236,231,220,0.24)" />
          <line x1="28" y1="62" x2="108" y2="62" stroke="rgba(236,231,220,0.24)" />
          <line x1="28" y1="76" x2="84" y2="76" stroke="rgba(16,185,129,0.75)" stroke-width="2" />
          <rect x="154" y="14" width="138" height="36" stroke="rgba(236,231,220,0.22)" />
          <rect x="308" y="14" width="136" height="36" stroke="rgba(236,231,220,0.22)" />
          <rect x="154" y="62" width="290" height="36" stroke="rgba(236,231,220,0.16)" />
          <path d="M170 86 L242 74 L318 80 L424 68" stroke="#10b981" stroke-width="1.5" />
        </svg>
      </div>
      <div class="plate-meta-bar">
        <span>BENCHMARK // <strong>DUOLINGO TEARDOWN</strong></span>
        <span>OVERHAUL // <strong>TAXONOMY &amp; SEO</strong></span>
      </div>
    </div>
  `;
}

function tfpsContactSheet(isCompact) {
  const frames = FILMS.map((film, i) => {
    const code = `0${i + 1}A`;
    return `
      <div class="contact-frame">
        <div class="contact-frame__img-wrap">
          <img src="${film.thumb}" alt="${film.title}" />
        </div>
        <div class="contact-frame__foot">
          <span class="contact-frame__code">${code}</span>
          <span class="contact-frame__name">${film.title}</span>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="plate-art${isCompact ? ' plate-art--compact' : ''}">
      <div class="contact-sheet" aria-label="TFPS 35mm Contact Sheet">
        <div class="contact-sheet__strip">${frames}</div>
      </div>
    </div>
  `;
}

export function renderArtworkPlate(moduleId, variant = 'poster') {
  const isCompact = variant === 'compact';
  switch (moduleId) {
    case 'shosho-asu':
      return shoshoPlate(isCompact);
    case 'rbp-megoforex':
      return rbpPlate(isCompact);
    case 'amarys-hygge':
      return amarysPlate(isCompact);
    case 'laxmi-eent':
      return laxmiPlate(isCompact);
    case 'toto-infotainment':
      return totoPlate(isCompact);
    case 'tfps-iitkgp':
      return tfpsContactSheet(isCompact);
    default:
      return shoshoPlate(isCompact);
  }
}
