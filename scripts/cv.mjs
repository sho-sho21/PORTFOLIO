// Prints the one-page CV from src/content/site.js, so it can never disagree with the site.
//   npm run cv      (BROWSER_PATH=<a Chromium> if Microsoft Edge is not installed)
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { PROFILE as P, ASOTERIK, PROJECTS, SITE, STATS } from '../src/content/site.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = (await readFile('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).toString('base64');
const by = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
const [namekart, rbp] = by['rbp-megoforex'].chapters;
const job = (role, org, when, items) => `<article><header><h3>${esc(role)}</h3><span>${esc(when)}</span></header><p class="org">${esc(org)}</p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>`;
const s = by['shosho-asu'], a = by['amarys-hygge'], l = by['laxmi-eent'], t = by['toto-infotainment'], f = by.tfps;
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${P.name}, CV</title><style>
@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font})}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{width:210mm;height:297mm;padding:11mm 14mm 9mm;font:400 8.55pt/1.36 Geist;color:#2b2e29}
h1{font-size:25pt;line-height:1;letter-spacing:-.04em;color:#20221b}h2{margin:3.1mm 0 1.4mm;padding-top:1.7mm;border-top:.35mm solid #20221b;font-size:10.4pt;color:#20221b;letter-spacing:-.01em}
h3{font-size:9.3pt;color:#20221b}a{color:inherit;text-decoration:none}.lead{margin-top:2.2mm;font-size:10pt;line-height:1.35;max-width:172mm}.line{margin-top:1.8mm;color:#4c5149}
article{margin-bottom:1.75mm}header{display:flex;justify-content:space-between;gap:6mm}header span{color:#4c5149;white-space:nowrap}.org{color:#a8005f;font-weight:500}
ul{padding-left:3.6mm;margin-top:.4mm}li{margin-top:.25mm}li::marker{color:#a8005f}.two{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm}.two p+p{margin-top:.7mm}
</style><body><h1>${P.name}</h1>
<p class="line"><a href="mailto:${P.email}">${P.email}</a> &nbsp;·&nbsp; <a href="${P.phoneHref}">${P.phoneDisplay}</a> &nbsp;·&nbsp; <a href="${SITE.url}">sho-sho21.github.io/PORTFOLIO</a> &nbsp;·&nbsp; <a href="https://github.com/sho-sho21">github.com/sho-sho21</a> &nbsp;·&nbsp; India, remote</p>
<p class="lead">Co-founder of an applied AI company who works across product, growth and operations: gets something working from zero, then makes it repeatable.</p>
<h2>Experience</h2>
${job(s.role, `Asoterik (SHOSHO and ASU), ${ASOTERIK.display}`, s.period, [s.execution[0], s.execution[2], s.execution[3], s.execution[5]])}
${job(rbp.role, rbp.org, 'Sep – Oct 2026', rbp.items.slice(0, 2))}
${job(namekart.role, namekart.org, 'Sep 2025 – Jun 2026', namekart.items.slice(0, 3))}
${job(l.role, l.title, l.period, l.execution.slice(0, 3))}
${job(a.role, a.title, a.period, [a.outcome, a.execution[0], a.execution[1]])}
<h2>Projects and leadership</h2>
${job(f.role, `${f.title} (film and photography society)`, f.period, [f.execution[0], f.execution[1], f.execution[3]])}
${job('Content, Data & Product Strategy Lead', 'Toto Infotainment, applied thesis', t.period, [t.logline, t.execution[2], t.outcome])}
<h2>Education and skills</h2>
<div class="two"><div><p><b>${esc(P.education.degree)}</b></p><p>${esc(P.education.department)}, ${P.education.school}, class of 2027</p></div>
<div><p><b>AI:</b> Claude, Ollama, FastMCP, Gemini API, AI product design</p><p><b>Growth and ops:</b> Zoho CRM and Flow, Instantly.ai, PhantomBuster, Interakt, Excel, SOPs</p><p><b>Creative:</b> brand identity, web and print, local SEO, Premiere Pro</p></div></div></body></html>`;
const browser = await chromium.launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'msedge' });
const page = await browser.newPage();
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const over = await page.evaluate(() => { const b = document.body; const last = b.lastElementChild.getBoundingClientRect().bottom; return last - b.getBoundingClientRect().height; });
if (over > 0) console.warn(`CV runs ${Math.round(over)}px past one page`);
await writeFile(`public/${P.cv}`, await page.pdf({ format: 'A4', printBackground: true, tagged: true }));
await browser.close();
console.log(`public/${P.cv}, spare ${Math.round(-over)}px`);
