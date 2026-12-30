// Stage audit: every route at three viewports, in the installed Microsoft Edge.
//   npm run build && npm run preview   (in one terminal)
//   npm run audit                      (in another)
// Options: AUDIT_URL=http://127.0.0.1:4173/PORTFOLIO/  AUDIT_SHOTS=<folder for screenshots>  BROWSER_PATH=<another Chromium>  AUDIT_VIEW=<one viewport name>
// Checks: console errors + warnings, page errors, failed requests, horizontal
// overflow, headline text cut off by its box, every <img> loaded, content left
// hidden after scrolling, internal links and in-page anchors, and the
// walkthrough / film players.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = process.env.AUDIT_URL || 'http://127.0.0.1:4173/PORTFOLIO/';
const SHOTS = process.env.AUDIT_SHOTS || '';
const ROUTES = [
  '',
  'work.html',
  'dossier.html',
  'work/shosho-asu.html',
  'work/rbp-megoforex.html',
  'work/amarys-hygge.html',
  'work/laxmi-eent.html',
  'work/toto-infotainment.html',
  'work/tfps.html',
];
const VIEWPORTS = [
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '390x844', width: 390, height: 844, mobile: true },
];
const THIRD_PARTY = /(google|gstatic|youtube|ytimg|doubleclick|googlevideo)\./i;

const results = [];
const internalLinks = new Set();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (SHOTS) await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'msedge' });

async function scrollThrough(page, vp) {
  // Real wheel input on desktop (goes through Lenis); native steps on touch.
  const step = Math.round(vp.height * 0.55);
  for (let i = 0; i < 200; i++) {
    const { y, max } = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
    if (y >= max - 2) break;
    if (vp.mobile) await page.evaluate((s) => window.scrollBy(0, s), step);
    else await page.mouse.wheel(0, step);
    await sleep(vp.mobile ? 90 : 140);
  }
  // Swipe every horizontal track to its end, as a visitor would.
  await page.evaluate(async () => {
    const tracks = [...document.querySelectorAll('*')].filter((el) => {
      const o = getComputedStyle(el).overflowX;
      return (o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 2;
    });
    for (const t of tracks) {
      for (let x = 0; x <= t.scrollWidth; x += t.clientWidth * 0.8) {
        t.scrollLeft = x;
        await new Promise((r) => setTimeout(r, 120));
      }
    }
  });
  await sleep(1600);
}

async function auditRoute(route, vp) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.mobile ? 2 : 1,
    isMobile: !!vp.mobile,
    hasTouch: !!vp.mobile,
  });
  const page = await context.newPage();
  const consoleOwn = [];
  const consoleThirdParty = [];
  const pageErrors = [];
  const failed = [];
  // Until a player is clicked, every message counts as the site's own. After that,
  // only messages that point at this site's files do; the rest come from inside the
  // Google Drive / YouTube frames and are reported separately.
  const origin = new URL(BASE).origin;
  let playerPhase = false;
  page.on('console', (m) => {
    if (m.type() !== 'error' && m.type() !== 'warning') return;
    if (/GPU stall due to ReadPixels/.test(m.text())) return; // software rendering, headless only
    const where = m.location()?.url || '';
    const entry = `[${m.type()}] ${m.text()}${where ? ` (${where})` : ''}`;
    const own = where.startsWith(origin) || (!playerPhase && !THIRD_PARTY.test(where));
    (own ? consoleOwn : consoleThirdParty).push(entry);
  });
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('requestfailed', (r) => {
    const url = r.url();
    if (url.startsWith(origin)) failed.push(`${r.failure()?.errorText} ${url}`);
  });
  page.on('response', (r) => {
    const url = r.url();
    if (r.status() >= 400 && url.startsWith(origin)) failed.push(`HTTP ${r.status()} ${url}`);
  });

  const url = BASE + route;
  await page.goto(url, { waitUntil: 'load' });
  await sleep(1800);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${vp.name}--${route.replace(/\W+/g, '_') || 'home'}--top.png`) });
  await scrollThrough(page, vp);

  const report = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflowX = doc.scrollWidth - doc.clientWidth;
    const imgs = [...document.images];
    // Only images the visitor can be shown: ones inside display:none (desktop-only or
    // phone-only variants) never download, by design.
    const broken = imgs
      .filter((i) => i.getClientRects().length > 0 && (!i.complete || i.naturalWidth === 0))
      .map((i) => i.currentSrc || i.src);
    const hidden = [
      ...document.querySelectorAll('[data-reveal]:not(.is-in), [data-curtain]:not(.is-in), [data-split]:not(.is-split), [data-split-lines]:not(.is-split)'),
    ].map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`);
    // Headline text wider than its own box. Reveal masks clip it, so it never shows
    // up as page overflow: a cut-off word is only visible to the eye. (The home
    // hero is skipped: its name halves fly off screen on purpose.)
    const clipped = [...document.querySelectorAll('h1, h2, h3, [class*="display"], [class*="__title"]')]
      .filter((el) => !el.closest('.hero'))
      .filter((el) => {
        const box = el.getBoundingClientRect();
        if (!box.width) return false;
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].some((r) => r.width && (r.right > box.right + 2 || r.left < box.left - 2));
      })
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${el.textContent.trim().slice(0, 30)}"`);
    const links = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
    const badAnchors = links.filter((h) => h.startsWith('#') && h.length > 1 && !ids.has(h.slice(1)));
    const internal = [...document.querySelectorAll('a[href]')]
      .map((a) => {
        const raw = typeof a.href === 'string' ? a.href : a.href?.baseVal || a.getAttribute('href') || '';
        try {
          return new URL(raw, location.href).href;
        } catch {
          return '';
        }
      })
      .filter((h) => h.startsWith(location.origin));
    return { overflowX, images: imgs.length, broken, hidden, clipped, badAnchors, internal, booted: doc.classList.contains('is-booted'), failsafe: doc.classList.contains('is-failsafe') };
  });
  report.internal.forEach((h) => internalLinks.add(h.split('#')[0]));

  // Players
  const players = [];
  playerPhase = true;
  if (await page.$('[data-tour]:not([hidden])') && route.includes('shosho')) {
    const tour = page.locator('[data-tour]');
    await tour.scrollIntoViewIfNeeded();
    const total = await page.locator('[data-tour-step]').count();
    let good = 0;
    for (let i = 0; i < total; i++) {
      const loaded = await page.waitForFunction(() => [...document.querySelectorAll('.is-on[data-tour-step] img')].every((m) => !m.offsetParent || (m.complete && m.naturalWidth)), null, { timeout: 8000 }).catch(() => null);
      if (loaded) good++;
      if (i < total - 1) await page.locator('[data-tour-next]').click();
    }
    players.push({ kind: 'tour', ok: total === 14 && good === total, loaded: good });
  }
  if (await page.$('[data-film]')) {
    const film = page.locator('[data-film]').first();
    await film.scrollIntoViewIfNeeded();
    await film.click();
    const frame = await page.waitForSelector('[data-lightbox-frame] iframe', { timeout: 5000 }).catch(() => null);
    const src = frame ? await frame.getAttribute('src') : null;
    await sleep(2500);
    const player = page.frames().find((f) => f.url().startsWith('https://www.youtube-nocookie.com/'));
    const loaded = !!player && (await player.waitForFunction(() => document.querySelector('video')?.duration > 0 && !document.querySelector('.ytp-error'), null, { timeout: 15000 }).then(() => true, () => false));
    await page.keyboard.press('Escape');
    await sleep(600);
    const closed = await page.evaluate(() => document.querySelector('[data-lightbox]').hidden);
    players.push({ kind: 'film-lightbox', ok: !!src && loaded && closed, src, loaded, closedWithEsc: closed });
  }

  await context.close();
  const issues = [];
  if (consoleOwn.length) issues.push(`${consoleOwn.length} console error/warning`);
  if (pageErrors.length) issues.push(`${pageErrors.length} page error`);
  if (failed.length) issues.push(`${failed.length} failed request`);
  if (report.overflowX > 0) issues.push(`overflow-x ${report.overflowX}px`);
  if (report.broken.length) issues.push(`${report.broken.length} broken image`);
  if (report.hidden.length) issues.push(`${report.hidden.length} still hidden`);
  if (report.clipped.length) issues.push(`clipped text: ${report.clipped.join(', ')}`);
  if (report.badAnchors.length) issues.push(`bad anchors ${report.badAnchors.join(' ')}`);
  if (!report.booted || report.failsafe) issues.push('boot failed');
  if (players.some((p) => !p.ok)) issues.push('player failed');
  return { route: '/' + route, viewport: vp.name, ok: issues.length === 0, issues, consoleOwn, consoleThirdParty, pageErrors, failed, ...report, internal: undefined, players };
}

try {
  for (const vp of VIEWPORTS.filter((v) => !process.env.AUDIT_VIEW || v.name === process.env.AUDIT_VIEW)) {
    for (const route of ROUTES) {
      const r = await auditRoute(route, vp);
      results.push(r);
      console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${vp.name.padEnd(9)} /${route.padEnd(28)} imgs ${String(r.images).padStart(2)}  ${r.players.map((p) => `${p.kind}:${p.ok ? 'ok' : 'FAIL'}`).join(' ')}  ${r.issues.join('; ')}`);
      for (const line of [...r.consoleOwn, ...r.pageErrors, ...r.failed]) console.log(`        ${line}`);
      if (r.hidden.length) console.log(`        hidden: ${[...new Set(r.hidden)].join(', ')}`);
    }
  }

  // Internal links (unique), fetched once each.
  const ctx = await browser.newContext();
  const badLinks = [];
  for (const href of internalLinks) {
    const res = await ctx.request.get(href);
    if (res.status() >= 400) badLinks.push(`${res.status()} ${href}`);
  }
  await ctx.close();
  console.log(`\nInternal links checked: ${internalLinks.size}, broken: ${badLinks.length}`);
  badLinks.forEach((l) => console.log(`  ${l}`));

  const thirdParty = [...new Set(results.flatMap((r) => r.consoleThirdParty))];
  if (thirdParty.length) {
    console.log(`\nThird-party frame messages (Google Drive / YouTube players, not site code): ${thirdParty.length}`);
    thirdParty.slice(0, 12).forEach((l) => console.log(`  ${l.slice(0, 220)}`));
  }
  const failedRuns = results.filter((r) => !r.ok).length + (badLinks.length ? 1 : 0);
  console.log(`\n${results.length} route/viewport runs · ${results.length - results.filter((r) => !r.ok).length} passed · ${failedRuns ? 'FAILURES' : 'all clean'}`);
  if (SHOTS) await writeFile(join(SHOTS, 'audit-report.json'), JSON.stringify({ base: BASE, results, badLinks, thirdParty }, null, 2));
  process.exitCode = failedRuns ? 1 : 0;
} finally {
  await browser.close();
}
