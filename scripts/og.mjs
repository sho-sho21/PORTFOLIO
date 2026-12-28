// Renders the 1200x630 share card (public/og-preview.png) from the village still, and the
// home-screen icon (public/apple-touch-icon.png).  Run with:  npm run og
// Uses the installed Microsoft Edge; set BROWSER_CHANNEL=chromium to use Playwright's own.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const b64 = async (p) => (await readFile(join(root, p))).toString('base64');
const font = await b64('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2');
const poster = await b64('public/village/poster.webp');
const flower = (fill) => `<svg viewBox="-60 -60 120 120">${[0, 60, 120, 180, 240, 300].map((a) => `<path fill="${fill}" transform="rotate(${a})" d="M0,-14 C11,-22 15,-39 0,-55 C-15,-39 -11,-22 0,-14Z"/>`).join('')}<circle r="8.8" fill="#CC0074"/></svg>`;
const base = `@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}*{box-sizing:border-box;margin:0}body{font-family:Geist}`;

const card = `<style>${base}
  .card{position:relative;width:1200px;height:630px;overflow:hidden;background:#20221b}
  .card>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%}
  .name{position:absolute;left:0;bottom:0;padding:34px 46px 40px 48px;background:#20221b;border-radius:0 12px 0 0;color:#b3c0d0;font-size:27px}
  .name b{display:block;color:#d6fffd;font-size:76px;font-weight:600;letter-spacing:-.05em;line-height:1;margin-bottom:12px}
</style><div class="card"><img src="data:image/webp;base64,${poster}"><div class="name"><b>Shaurya Thakur</b>Co-founder of Asoterik. Walk around my work.</div></div>`;
const icon = `<style>${base}.icon{width:180px;height:180px;background:#20221b;padding:26px}</style><div class="icon">${flower('#D6FFFD')}</div>`;

const browser = await chromium.launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [html, sel, file] of [[card, '.card', 'og-preview.png'], [icon, '.icon', 'apple-touch-icon.png']]) {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator(sel).screenshot({ path: join(root, 'public', file) });
  }
  console.log('Wrote public/og-preview.png and public/apple-touch-icon.png');
} finally {
  await browser.close();
}
