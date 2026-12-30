# Shaurya Thakur · Portfolio v7: the village

Live: https://sho-sho21.github.io/PORTFOLIO/ (GitHub Pages, deployed by
`.github/workflows/deploy.yml` on every push to `main`). The previous site is kept
on the branch `archive/v4-directors-cut`.

## The home page
One fixed screen. Scrolling, pinching or the arrow keys only ever zoom: from the sky (the village
drawn in characters, as on asoterik.pages.dev), down to the island, then to each building in turn.
"Step inside" goes through the door and you zoom room by room. "Walk around" puts you on foot, and
on a WebXR headset an "Enter VR" button appears there. The footer is the village itself: a shelf of
miniatures that takes you to any building. Without WebGL a still of the village stands in.

- `blender/`: the Blender scripts that model and light the village (see `blender/README.md`).
- `public/village/`: the packed result. Do not edit by hand; run `npm run village`.
- `src/content/village-stops.js`: order of the zoom, camera distances, card text.
- `src/content/village.js`: the page's markup, including every room, filled from `site.js`.
- `src/content/tour.js` + `public/tour/`: the 14-step SHOSHO walkthrough, shown in the headquarters and on the SHOSHO case page.
- `src/js/home.js` and `src/js/village/`: camera, input, sea, koi, people, walking, VR.

## Stack
Vite multi-page site (`base: '/PORTFOLIO/'`), three.js on the home page, GSAP (ScrollTrigger, SplitText, Flip)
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
npm run village    # pack blender/out into public/village
npm run og         # re-render og-preview.png and apple-touch-icon.png (uses Microsoft Edge)
npm run audit      # with preview running: 9 routes x 3 viewports in Edge
```

`npm run audit` checks console errors and warnings, page errors, failed requests,
horizontal overflow, headline text cut off by its box, broken images, content left
hidden after scrolling, internal links and anchors, and both video players.
Messages from inside the Google Drive and YouTube players are listed separately.

## The CV
`npm run cv` prints `public/Shaurya_Thakur_CV.pdf` from `src/content/site.js`, so the CV and the site
always agree. Run it after changing a role, date or number. To use a different PDF, put it in
`public/` and set `PROFILE.cv` to its file name.
