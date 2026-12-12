# Shaurya Thakur · Portfolio v5

Live: https://sho-sho21.github.io/PORTFOLIO/ (GitHub Pages, deployed by
`.github/workflows/deploy.yml` on every push to `main`). The previous site is kept
on the branch `archive/v4-directors-cut`.

## Stack
Vite multi-page site (`base: '/PORTFOLIO/'`), GSAP (ScrollTrigger, SplitText, Flip)
and Lenis for motion, self-hosted fonts (Syne, Instrument Serif, Plus Jakarta Sans,
JetBrains Mono). Every page is plain HTML rendered at build time; there is no
framework at runtime.

## Where things live
- `src/content/site.js`: all copy and data (profile, projects, films, timeline). Edit text here.
- `src/content/templates.js`: page markup, rendered into the HTML stubs by `vite.config.js`.
- `src/styles/`: `base.css` (tokens, type, chrome), `components.css`, and one file per page.
- `src/js/core/`: scrolling, page transitions, reveals, players; `src/js/<page>.js` per page.
- `media-src/`: original photos. `npm run images` turns them into `public/img/` + `src/content/images.json`.

## Commands
```powershell
npm install
npm run dev        # local dev server
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173/PORTFOLIO/
npm run images     # after adding or replacing a photo in media-src/
npm run og         # re-render og-preview.png and apple-touch-icon.png (uses Microsoft Edge)
npm run audit      # with preview running: 9 routes x 3 viewports in Edge
```

`npm run audit` checks console errors and warnings, page errors, failed requests,
horizontal overflow, headline text cut off by its box, broken images, content left
hidden after scrolling, internal links and anchors, and both video players.
Messages from inside the Google Drive and YouTube players are listed separately.

## Publishing a CV
Put the PDF in `public/` and set `PROFILE.cv` in `src/content/site.js` to its file
name; the Dossier then shows a download button instead of "Request my CV".
