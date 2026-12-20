import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { renderHead, renderBody } from './src/content/templates.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const BASE = '/PORTFOLIO/';

const ENTRIES = {
  main: 'index.html',
  work: 'work.html',
  dossier: 'dossier.html',
  shoshoAsu: 'work/shosho-asu.html',
  rbpMegoforex: 'work/rbp-megoforex.html',
  amarysHygge: 'work/amarys-hygge.html',
  laxmiEent: 'work/laxmi-eent.html',
  totoInfotainment: 'work/toto-infotainment.html',
  tfps: 'work/tfps.html',
};

// Fonts worth preloading: the display/body face (Geist) and mono face (JetBrains Mono), latin subsets.
const PRELOAD = [/geist-latin-wght-normal.*\.woff2$/, /jetbrains-mono-latin-wght-normal.*\.woff2$/];

/**
 * Renders each page's <head> meta and <body> markup from src/content at build
 * (and dev) time, so every route ships as complete HTML. Runs after Vite's own
 * HTML processing so the injected markup is left exactly as written.
 */
function portfolioPages() {
  return {
    name: 'portfolio-pages',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const key = relative(root, ctx.filename).replace(/\\/g, '/');
        let head = renderHead(key);
        if (ctx.bundle) {
          const fonts = Object.keys(ctx.bundle).filter((f) => PRELOAD.some((re) => re.test(f)));
          head += fonts.map((f) => `\n    <link rel="preload" href="${BASE}${f}" as="font" type="font/woff2" crossorigin>`).join('');
        }
        return html.replace('<!--@head-->', () => head).replace('<!--@body-->', () => renderBody(key));
      },
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [portfolioPages()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: Object.fromEntries(Object.entries(ENTRIES).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
});
