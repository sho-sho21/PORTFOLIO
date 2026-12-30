// The home page: one fixed screen holding the 3D village, the shelf of buildings
// along its foot, and the rooms you zoom through inside each building.
// Rendered to plain HTML at build time, so every word is there without WebGL.
import {
  SITE, PROFILE, ASOTERIK, FILMS, STATS, TIMELINE, LAB, CONTACT_INTENTS, OFFER, projectById,
} from './site.js';
import { DISCIPLINES } from '../js/core/ledger-marks.js';
import { renderTour } from './tour.js';
import { STOPS } from './village-stops.js';
import MINIS from './minis.json';

const B = SITE.base;
const ext = 'target="_blank" rel="noopener noreferrer"';

const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

export function renderVillage({ esc, pic, icon, flower }) {
  const link = (l) => {
    const url = l.url || l.href;
    const out = /^https?:/.test(url) || url.endsWith('.pdf');
    return `<a class="v-btn${l.main ? ' v-btn--main' : ''}" href="${/^(https?:|mailto:|tel:)/.test(url) ? url : B + url}" ${out ? ext : ''}>${esc(l.label)}${icon(out ? 'ne' : 'r')}</a>`;
  };
  const shot = (g, sizes = '(max-width: 700px) 46vw, 26vw') =>
    `<figure class="shot">${pic(g.img, { alt: g.alt || g.cap, sizes })}<figcaption>${esc(g.cap)}</figcaption></figure>`;

  /* ── rooms ─────────────────────────────────────────────── */
  const room = (cls, html) => `<section class="room ${cls}" data-room tabindex="-1">${html}</section>`;
  const words = (title, body) => `<div class="room__words"><h3>${title}</h3>${body}</div>`;

  function projectRooms(p) {
    const rooms = [];
    const heroImg = { 'shosho-asu': null, 'rbp-megoforex': null, 'amarys-hygge': null, 'laxmi-eent': 'laxmi-01', 'toto-infotainment': 'toto-infotainment', tfps: 'tfps-crew' }[p.id];
    const shosho = p.id === 'shosho-asu';
    rooms.push(room(heroImg || shosho ? 'room--split' : 'room--solo', `
      <div class="room__words">
        <h2>${esc(p.title)}</h2>
        <p class="room__meta">${esc(p.role)}<br>${esc(p.period)} · ${esc(p.location)}</p>
        <p class="room__lead">${esc(p.logline)}</p>
        ${shosho ? `<div class="room__links"><button type="button" class="v-btn v-btn--main" data-room-go="tour">See SHOSHO at work${icon('r')}</button></div>` : `<p class="room__figure"><b>${esc(p.metric.value)}</b> ${esc(p.metric.label)}</p>`}
      </div>
      ${heroImg ? `<div class="room__picture">${pic(heroImg, { alt: '', sizes: '(max-width: 700px) 92vw, 46vw' })}</div>` : ''}
      ${shosho ? `<div class="room__picture room__picture--app"><img src="${B}tour/04-filled-desktop.webp" width="1500" height="938" alt="SHOSHO writing a quote from one sentence" loading="lazy" decoding="async"></div>` : ''}`));
    rooms.push(room('room--solo', words('Why it was needed', `<p>${esc(p.context)}</p>`)));
    const work = p.chapters
      ? p.chapters.map((c) => ({ title: c.org, sub: `${c.role} · ${c.meta}`, items: c.items }))
      : chunk(p.execution, 3).map((items, i) => ({ title: i ? 'And then' : 'What I did', items }));
    for (const w of work) {
      rooms.push(room('room--solo', words(esc(w.title), `${w.sub ? `<p class="room__meta">${esc(w.sub)}</p>` : ''}<ul class="room__list">${w.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)));
    }
    if (shosho) rooms.push(room('room--tour', `${renderTour(esc)}`));
    if (p.id === 'tfps') {
      rooms.push(room('room--wall', `<h3>Now showing</h3><div class="wall wall--4">${FILMS.map((f) => `<a class="shot shot--film" href="https://www.youtube.com/watch?v=${f.id}" ${ext}>${pic(f.img, { alt: '', sizes: '(max-width: 700px) 46vw, 40vw' })}<span class="shot__cap"><b>${esc(f.title)}</b> ${esc(f.note)}</span></a>`).join('')}</div>`));
    }
    const gal = (p.gallery || []).filter((g) => g.img !== heroImg).slice(0, 6);
    if (gal.length) rooms.push(room('room--wall', `<h3>From the ground</h3><div class="wall wall--6">${gal.map((g) => shot(g)).join('')}</div>`));
    if (p.touchpoints) {
      rooms.push(room('room--solo', words('Everything a guest touches', `<dl class="room__facts">${p.touchpoints.map((t) => `<div><dt>${esc(t.k)}</dt><dd>${esc(t.v)}</dd></div>`).join('')}</dl>`)));
    }
    const links = [{ label: 'Read the full case study', url: p.slug, main: true }, ...p.links.filter((l) => l.external)];
    rooms.push(room('room--solo', words('How it turned out', `<p class="room__lead">${esc(p.outcome)}</p><ul class="room__tags">${p.credits.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><div class="room__links">${links.map(link).join('')}</div>`)));
    return rooms;
  }

  function resumeRooms() {
    const cv = PROFILE.cv
      ? { label: 'Download my CV', url: PROFILE.cv, main: true }
      : { label: 'Request my CV', url: `mailto:${PROFILE.email}?subject=${encodeURIComponent('CV request')}`, main: true };
    const stat = (s) => `${s.prefix}${s.value.toLocaleString(s.locale || 'en-IN', { minimumFractionDigits: s.decimals || 0 })}${s.suffix}`;
    return [
      room('room--split', `
        <div class="room__words">
          <h2>${esc(PROFILE.name)}</h2>
          <p class="room__meta">${esc(PROFILE.role)}<br>${esc(PROFILE.education.degree)}, ${esc(PROFILE.education.short)}</p>
          <p class="room__lead">I get things working from zero, then make them repeatable: AI products, the growth engine around them, and the people who run them.</p>
          <div class="room__links">${link(cv)}${link({ label: 'Full résumé page', url: 'dossier.html' })}</div>
        </div>
        <div class="room__picture room__picture--tall">${pic('portrait-dossier', { alt: 'Shaurya Thakur, seated, smiling, in an auditorium', sizes: '(max-width: 700px) 80vw, 34vw', pos: '50% 25%' })}</div>`),
      room('room--solo', words('Why hire me', `<dl class="room__offer">${OFFER.map((o) => `<div><dt>${esc(o.k)}</dt><dd>${esc(o.v)}</dd></div>`).join('')}</dl><div class="room__links"><button type="button" class="v-btn v-btn--main" data-go="lighthouse">Talk to me${icon('r')}</button></div>`)),
      room('room--solo', words('Experience', `<ol class="room__timeline">${TIMELINE.map((t) => `<li><span>${esc(t.when)}</span><b>${esc(t.what)}</b><em>${esc(t.where)}</em></li>`).join('')}</ol>`)),
      room('room--solo', words('In numbers', `<dl class="room__stats">${STATS.map((s) => `<div><dt>${stat(s)}</dt><dd>${esc(s.label)}<small>${esc(s.where)}</small></dd></div>`).join('')}</dl>`)),
      room('room--solo', words('What I work with', `<dl class="room__facts">${DISCIPLINES.map((d) => `<div><dt>${esc(d.name)}</dt><dd>${esc(d.tools)}</dd></div>`).join('')}<div><dt>My own AI lab</dt><dd>Local models first, cloud only when a task needs it, behind tools I wrote: ${esc(LAB.tools.join(' · '))}</dd></div></dl><div class="room__links">${link(cv)}${link({ label: 'Full résumé page', url: 'dossier.html' })}</div>`)),
    ];
  }

  function contactRooms() {
    return [
      room('room--split room--contact', `
        <div class="room__words">
          <h2>Say hello</h2>
          <p class="room__lead">Pick what it is about and the message is started for you.</p>
          <div class="intents" role="group" aria-label="What is it about?">${CONTACT_INTENTS.map((c, i) => `<button type="button" class="intent" data-intent="${c.id}" aria-pressed="${i === 0}">${esc(c.label)}</button>`).join('')}</div>
          <div class="room__links">
            <a class="v-btn v-btn--main" data-send="email" href="mailto:${PROFILE.email}">Write an email${icon('ne')}</a>
            <a class="v-btn" data-send="wa" href="https://wa.me/${PROFILE.whatsapp}" ${ext}>Message on WhatsApp${icon('ne')}</a>
          </div>
          <ul class="room__lines">
            <li><a href="mailto:${PROFILE.email}">${PROFILE.email}</a></li>
            <li><a href="${PROFILE.phoneHref}">${PROFILE.phoneDisplay}</a></li>
            <li><a href="https://github.com/sho-sho21" ${ext}>github.com/sho-sho21</a></li>
            <li><a href="${ASOTERIK.url}" ${ext}>${ASOTERIK.display}</a></li>
          </ul>
        </div>
        <div class="room__picture room__picture--tall">${pic('portrait-casual-cafe', { alt: 'Shaurya Thakur at a café', sizes: '(max-width: 700px) 80vw, 34vw', pos: '50% 30%' })}</div>`),
    ];
  }

  const roomsFor = (s) => (s.project ? projectRooms(projectById(s.project)) : s.id === 'resume' ? resumeRooms() : contactRooms());
  const places = STOPS.filter((s) => s.cam);

  const cards = places.map((s) => {
    const p = s.project && projectById(s.project);
    return `
    <article class="card" data-card="${s.id}" id="${s.hash}" hidden>
      <h2>${esc(s.title)}</h2>
      <p class="card__role">${esc(p ? `${p.roleShort}, ${p.period}` : s.role)}</p>
      <p class="card__line">${esc(p ? p.logline : s.line)}</p>
      <div class="card__go">
        <button type="button" class="v-btn v-btn--main" data-enter="${s.id}">${esc(s.enter)}${icon('r')}</button>
        <button type="button" class="v-btn" data-go="${places[(places.indexOf(s) + 1) % places.length].id}" aria-label="Next: ${esc(places[(places.indexOf(s) + 1) % places.length].title)}">Next</button>
      </div>
    </article>`;
  }).join('');

  const interiors = places.map((s) => {
    const rooms = roomsFor(s);
    return `
    <div class="interior" data-interior="${s.id}" role="dialog" aria-modal="true" aria-label="${esc(s.title)}" style="--tint:${s.tint};--lamp:${s.lamp}" hidden>
      <div class="interior__bar">
        <button type="button" class="v-btn" data-leave>${icon('close')}Back outside</button>
        <p class="interior__where">${esc(s.title)}</p>
        <div class="interior__steps">
          <button type="button" class="v-icon" data-room-prev aria-label="Previous room">${icon('d', 'flip')}</button>
          <span aria-live="polite"><b data-room-no>1</b> of ${rooms.length}</span>
          <button type="button" class="v-icon" data-room-next aria-label="Next room">${icon('d')}</button>
        </div>
      </div>
      <div class="interior__depth">${rooms.join('')}</div>
    </div>`;
  }).join('');

  const shelf = places.map((s) => `
        <li><button type="button" class="shelf__item" data-go="${s.id}" style="--w:${MINIS[s.id][0] / MINIS[s.id][1]};--h:${s.tall}">
          <img src="${B}village/mini-${s.id}.webp" width="${MINIS[s.id][0]}" height="${MINIS[s.id][1]}" alt="" decoding="async">
          <span>${esc(s.short)}</span>
        </button></li>`).join('');

  return `
  <a class="skip-link" href="#shelf">Skip to the list of buildings</a>
  <div class="world" data-world-root>
    <noscript><img class="world__poster" src="${B}village/poster.webp" width="2000" height="1250" alt="A small 3D island village on a misty, moonlit night: a glass tower with a flower on top, a clock-tower hall, an exchange, a mountain lodge, a stilt house, a brick kiln, a cinema and a lighthouse."></noscript>
    <canvas class="world__canvas" data-canvas tabindex="0" aria-label="The village in 3D. Scroll to zoom in, drag to look around."></canvas>
    <div class="world__lens" aria-hidden="true"></div>
  </div>
  <header class="top">
    <button type="button" class="top__brand" data-go="sky" aria-label="Shaurya Thakur, back to the start">${flower}<span>Shaurya Thakur</span></button>
    <nav class="top__nav" aria-label="Main">
      <button type="button" data-go="resume">Résumé</button>
      <button type="button" data-go="lighthouse">Contact</button>
      <a class="top__ext" href="${ASOTERIK.url}" ${ext}>Asoterik${icon('ne')}</a>
      <button type="button" class="v-btn v-btn--main" data-walk hidden>Walk around</button>
    </nav>
  </header>
  <main id="main">
    <section class="opening" data-opening>
      <h1>Shaurya Thakur</h1>
      <p>I build AI products, the growth engines around them and the teams that run them. Co-founder of Asoterik, IIT Kharagpur '27.</p>
      <div class="opening__go">
        <button type="button" class="v-btn v-btn--main" data-go="island">Enter the village${icon('r')}</button>
        <a class="v-btn" href="${B}${PROFILE.cv}" download>Download CV${icon('d')}</a>
        <noscript><a class="v-btn" href="${B}work.html">See my work</a> <a class="v-btn" href="${B}dossier.html">Résumé and contact</a></noscript>
      </div>
    </section>
    <div class="pins" data-pins aria-hidden="true">${places.map((s) => `<button type="button" class="pin" data-pin="${s.id}" tabindex="-1">${esc(s.short)}</button>`).join('')}</div>
    <div class="cards" data-cards>${cards}</div>
    <p class="hint" data-hint aria-live="polite"></p>
    <div class="walk" data-walk-ui hidden>
      <div class="stick" data-stick aria-hidden="true"><i></i></div>
      <button type="button" class="v-btn v-btn--main walk__door" data-door hidden></button>
      <div class="walk__bar"><button type="button" class="v-btn" data-torch aria-pressed="true">Torch</button><button type="button" class="v-btn" data-walk-exit>${icon('close')}Stop walking</button><button type="button" class="v-btn" data-vr hidden>Enter VR</button></div>
    </div>
    <div class="load" data-load role="status"><span data-load-text>Building the village</span><i><b data-load-bar></b></i></div>
  </main>
  <footer class="shelf" id="shelf" aria-label="The village" data-shelf>
    <svg class="shelf__hill" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62C180 30 330 26 520 40s330 26 520 8 270-22 400 6v66H0Z"/></svg>
    <ul>${shelf}</ul>
  </footer>
  ${interiors}
  <noscript><style>.load,.shelf,.interior,.cards,.pins,.hint,.top__nav button{display:none!important}.opening{opacity:1!important;transform:translateY(-50%)!important;pointer-events:auto!important;background:var(--carbon);padding:24px;border-radius:10px}.opening__go button{display:none}</style></noscript>`;
}
