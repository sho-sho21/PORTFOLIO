// Renders the 1200x630 share card (public/og-preview.png) and the home-screen
// icon (public/apple-touch-icon.png) with the site's own fonts, using the
// installed Microsoft Edge through playwright-core.  Run with:  npm run og
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const nm = (p) => join(root, 'node_modules', p);
const b64 = async (p) => (await readFile(p)).toString('base64');

const fonts = {
  syne: await b64(nm('@fontsource-variable/syne/files/syne-latin-wght-normal.woff2')),
  serif: await b64(nm('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')),
  serifItalic: await b64(nm('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')),
  mono: await b64(nm('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')),
};
const portrait = await b64(join(root, 'media-src', 'portrait-hero.jpg'));

const fontFaces = `
  @font-face{font-family:Syne;src:url(data:font/woff2;base64,${fonts.syne}) format('woff2');font-weight:400 800}
  @font-face{font-family:ISerif;src:url(data:font/woff2;base64,${fonts.serif}) format('woff2')}
  @font-face{font-family:ISerif;font-style:italic;src:url(data:font/woff2;base64,${fonts.serifItalic}) format('woff2')}
  @font-face{font-family:Mono;src:url(data:font/woff2;base64,${fonts.mono}) format('woff2');font-weight:100 800}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{background:#070706}`;

const card = `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces}
  .card{position:relative;width:1200px;height:630px;overflow:hidden;background:#070706;color:#ece7dc;font-family:Syne}
  .plate{position:absolute;top:44px;right:44px;bottom:44px;width:640px;overflow:hidden;border-radius:3px}
  .plate img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:68% 40%}
  .plate::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,7,6,.55),rgba(7,7,6,0) 38%)}
  .corner{position:absolute;width:16px;height:16px;border:0 solid #ece7dc;opacity:.85}
  .c1{top:34px;right:674px;border-top-width:1px;border-left-width:1px}
  .c2{top:34px;right:34px;border-top-width:1px;border-right-width:1px}
  .c3{bottom:34px;right:674px;border-bottom-width:1px;border-left-width:1px}
  .c4{bottom:34px;right:34px;border-bottom-width:1px;border-right-width:1px}
  .mono{font-family:Mono;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:rgba(236,231,220,.62)}
  .top{position:absolute;left:56px;top:52px;display:flex;align-items:center;gap:12px}
  .dot{width:9px;height:9px;border-radius:50%;background:#e63926}
  .name{position:absolute;left:50px;top:132px;font-weight:800;font-size:132px;line-height:.84;letter-spacing:-.05em;z-index:2}
  .name span{display:block}
  .name span+span{margin-left:64px}
  .line{position:absolute;left:56px;top:400px;width:470px;font-family:ISerif;font-size:38px;line-height:1.1;z-index:2}
  .line em{color:#e63926}
  .bottom{position:absolute;left:56px;bottom:52px;display:grid;gap:8px}
  .rule{position:absolute;left:56px;top:96px;width:440px;height:1px;background:rgba(236,231,220,.14)}
  .slate{position:absolute;right:56px;top:58px;z-index:2;color:rgba(9,9,8,.72)}
</style></head><body>
  <div class="card">
    <div class="plate"><img src="data:image/jpeg;base64,${portrait}" alt=""></div>
    <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
    <div class="top mono"><span class="dot"></span><span>Portfolio · 2026</span></div>
    <span class="rule"></span>
    <span class="slate mono">Plate 01 · 35mm</span>
    <div class="name"><span>SHAURYA</span><span>THAKUR</span></div>
    <p class="line">Co-founder &amp; MD of Asoterik, building <em>SHOSHO</em>.</p>
    <div class="bottom mono"><span>IIT Kharagpur '27 · AI systems · Data &amp; Ops · Brand</span><span style="color:#ece7dc">sho-sho21.github.io/PORTFOLIO</span></div>
  </div>
</body></html>`;

const icon = `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces}
  .icon{position:relative;width:180px;height:180px;background:#070706;color:#ece7dc;font-family:Syne;overflow:hidden}
  .icon b{position:absolute;left:0;right:0;top:58px;text-align:center;font-weight:800;font-size:70px;line-height:.84;letter-spacing:-.06em;padding-right:.06em}
  .icon i{position:absolute;left:50%;margin-left:-7px;bottom:34px;width:14px;height:14px;border-radius:50%;background:#e63926}
  .icon span{position:absolute;left:28px;right:28px;top:30px;height:1px;background:rgba(236,231,220,.2)}
</style></head><body><div class="icon"><span></span><b>ST</b><i></i></div></body></html>`;

const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(card, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.card').screenshot({ path: join(root, 'public', 'og-preview.png') });

  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(icon, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.icon').screenshot({ path: join(root, 'public', 'apple-touch-icon.png') });
  console.log('Wrote public/og-preview.png (1200x630) and public/apple-touch-icon.png (180x180)');
} finally {
  await browser.close();
}
