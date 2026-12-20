// High-performance, zero-dependency 60fps ASCII canvas engine.
// Pre-rendered offscreen glyph sprite atlas (5 families × 16 brightness tiers),
// lightweight 2-pass downsampled phosphor bloom (no getImageData, no CSS blur),
// elliptical destination-in edge feathering, DPR capping, IntersectionObserver,
// document.hidden pause, prefers-reduced-motion static render, and full cleanup.

const GLYPHS = [
  ' ', '.', '·', ',', ':', ';', '+', '-', '=', '*',
  'o', '#', '%', '@', '░', '▒', '▓', '█', '/', '\\',
  '|', '(', ')', '[', ']', '<', '>', '^', '~', '≈',
  '─', '│', '┼', '┌', '┐', '└', '┘', '╱', '╲', '×',
  '○', '◎', '●', '◉', '◇', '◈', '◆', '▲', '✦', '✧',
  '°', '▸', '▪', '╷', '╵', '═', '┴', '┬', '├', '┤',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3',
  '4', '5', '6', '7', '8', '9', '∙', '§', '⌒', '∘',
];

const GLYPH_INDEX = Object.create(null);
for (let i = 0; i < GLYPHS.length; i++) GLYPH_INDEX[GLYPHS[i]] = i;

export const FAMILY_KEYS = ['F', 'P', 'R', 'M', 'G'];
export const FAMILY_INDEX = Object.freeze({ F: 0, P: 1, R: 2, M: 3, G: 4 });
const LEVELS = 16;

// Ramp helper arrays for scenes to index smoothly by brightness 0..1.
export const RAMPS = Object.freeze({
  soft: ' .·,:;-=+*#%',
  dense: ' .·,:;+=*o#%@',
  blocks: ' ·░▒▓█',
  lines: ' .·─═┼',
  organic: ' .·,:;+*o◎◉✦',
});

// Named palettes — each maps the 5 semantic families (F, P, R, M, G) to RGB stops.
// Default 'asoterik' melts cleanly into warm charcoal-olive #20221B / obsidian.
export const PALETTES = Object.freeze({
  asoterik: Object.freeze({
    id: 'asoterik',
    mode: 'dark',
    F: ['#17302f', '#2f6a69', '#80d4d3', '#d6fffd', '#f5ffff'], // frozen
    P: ['#20262e', '#465466', '#8395ac', '#b3c0d0', '#e6edf6'], // powder
    R: ['#3c0623', '#8f0052', '#cc0074', '#f25aa8', '#ffbee0'], // hot rose
    M: ['#1a2b0e', '#3d6321', '#57892f', '#8dbf5a', '#d4eea8'], // moss
    G: ['#3a2707', '#896117', '#d49b2c', '#ffd66b', '#fff3c8'], // gold
  }),
  ops: Object.freeze({
    id: 'ops',
    mode: 'light', // cobalt / ochre / vermilion on parchment
    F: ['#d4d9e3', '#7f98c7', '#355cb0', '#1d3f94', '#10245c'], // cobalt
    P: ['#d9d4c9', '#999489', '#5e5c55', '#343633', '#161715'], // graphite ink
    R: ['#e5c9c1', '#d97661', '#c93c28', '#a82314', '#6e1107'], // vermilion
    M: ['#cfd6d1', '#6f877d', '#3a574d', '#243c34', '#12221c'], // deep slate-teal
    G: ['#e4d7bd', '#cfa552', '#b37a19', '#8f5d0b', '#5d3902'], // ochre
  }),
  opsDark: Object.freeze({
    id: 'opsDark',
    mode: 'dark',
    F: ['#182640', '#3862aa', '#6da0f5', '#a9cbff', '#e4efff'], // electric cobalt
    P: ['#22221e', '#56554e', '#949186', '#c9c5b8', '#f0ece1'], // parchment chalk
    R: ['#3e1610', '#8d2f22', '#d44b35', '#f2785f', '#ffc0b0'], // vermilion
    M: ['#192826', '#335d58', '#56938b', '#87c7bd', '#cceee8'], // signal teal
    G: ['#382809', '#805d19', '#c9a84c', '#ebd078', '#fff0be'], // ochre gold
  }),
  hospitality: Object.freeze({
    id: 'hospitality',
    mode: 'light', // pine / terracotta / gold on linen
    F: ['#dbd9d0', '#8ea095', '#4b6b5a', '#244736', '#13281e'], // pine
    P: ['#ddd8ce', '#a8a296', '#6b6a61', '#3d413b', '#1b1e1a'], // valley mist / ink
    R: ['#e5cfc5', '#cf846a', '#b65031', '#94351b', '#631d0c'], // terracotta
    M: ['#d2dacb', '#7b946a', '#48683a', '#2c4822', '#172811'], // alpine moss
    G: ['#e3d6b8', '#c6a256', '#a47921', '#7d5910', '#4f3505'], // antique gold
  }),
  hospitalityDark: Object.freeze({
    id: 'hospitalityDark',
    mode: 'dark',
    F: ['#13251d', '#2b5846', '#56967a', '#97cfb3', '#d9f2e4'], // alpine pine mist
    P: ['#24231f', '#57544c', '#989388', '#ccc6ba', '#f0ebe0'], // linen chalk
    R: ['#3b1b13', '#843b27', '#c96241', '#e88b67', '#ffc3aa'], // terracotta
    M: ['#1b2814', '#3f622a', '#6a9648', '#a5cc7b', '#dcefb8'], // cedar moss
    G: ['#3a2a0b', '#7e5d1b', '#c9a043', '#f0ce74', '#fff0be'], // summit gold
  }),
  industrial: Object.freeze({
    id: 'industrial',
    mode: 'dark', // terracotta / chalk gold / slate
    F: ['#1f2529', '#495862', '#8295a1', '#b7c6ce', '#e6eff3'], // cool slate
    P: ['#232220', '#54504b', '#8d877f', '#c2bcb2', '#eae5dc'], // kiln chalk
    R: ['#3b150c', '#8e311d', '#d25838', '#e26b4a', '#ffb89f'], // brick terracotta
    M: ['#2b2017', '#6a482d', '#a66d40', '#d49a68', '#f2cfad'], // baked clay
    G: ['#3a290b', '#845f1c', '#cfa03c', '#f0cb6f', '#fff1c1'], // chalk gold
  }),
  archive: Object.freeze({
    id: 'archive',
    mode: 'dark', // ivory / brass / mist on indigo
    F: ['#16293d', '#315c85', '#689cc7', '#a8d1ef', '#e5f4ff'], // cyanotype mist
    P: ['#1f232b', '#4d586b', '#8998ad', '#c8d2de', '#f2ebdc'], // ivory parchment
    R: ['#352024', '#75464c', '#b57173', '#dea49d', '#f7dcd6'], // sepia rose
    M: ['#172b32', '#2f5d6b', '#57909e', '#8ec4cf', '#d0ecf0'], // indigo verdigris
    G: ['#372a10', '#7c6026', '#c59f4d', '#dfc07b', '#faecc2'], // antique brass
  }),
  cinema: Object.freeze({
    id: 'cinema',
    mode: 'dark', // gold / crimson / ivory on ebony
    F: ['#26231d', '#5c564a', '#9c9586', '#d8d2c3', '#f7f3e8'], // tungsten ivory
    P: ['#1e1e21', '#4a4b52', '#82848f', '#b8bac4', '#eceef2'], // silver halide
    R: ['#380c0b', '#841c19', '#c92e29', '#e8584d', '#ffb4aa'], // cinema crimson
    M: ['#2f2412', '#6f552a', '#a88340', '#d7b36a', '#f7e1ad'], // sepia tungsten
    G: ['#3b2a09', '#876015', '#d4a334', '#ffd66b', '#fff2c2'], // projector gold
  }),
});

// Parse #rrggbb hex string into [r, g, b].
function hexToRgb(hex) {
  const s = hex.replace('#', '').trim();
  const full = s.length === 3 ? s[0] + s[0] + s[1] + s[1] + s[2] + s[2] : s;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Smoothly interpolate a 16-tier color ramp across 2..5 hex stops.
function expandRamp(stops, mode) {
  const parsed = (Array.isArray(stops) ? stops : [stops.lo || '#222', stops.mid || '#888', stops.hi || '#eee']).map(hexToRgb);
  const out = new Array(LEVELS);
  const glow = new Array(LEVELS);
  const last = parsed.length - 1;
  for (let l = 0; l < LEVELS; l++) {
    const t = l / (LEVELS - 1);
    // Slight gamma lift on dark mode so mid-tiers stay airy and phosphor-legible.
    const u = mode === 'dark' ? Math.pow(t, 0.88) : Math.pow(t, 1.04);
    const pos = u * last;
    const i0 = Math.min(last, Math.floor(pos));
    const i1 = Math.min(last, i0 + 1);
    const f = pos - i0;
    const r = Math.round(parsed[i0][0] + (parsed[i1][0] - parsed[i0][0]) * f);
    const g = Math.round(parsed[i0][1] + (parsed[i1][1] - parsed[i0][1]) * f);
    const b = Math.round(parsed[i0][2] + (parsed[i1][2] - parsed[i0][2]) * f);
    out[l] = `rgb(${r},${g},${b})`;
    const ga = l >= 9 ? ((l - 8) / 7) * 0.55 : 0;
    glow[l] = `rgba(${r},${g},${b},${ga.toFixed(3)})`;
  }
  return { fill: out, glow };
}

function normalizePalette(input, modeOverride) {
  const base =
    typeof input === 'string'
      ? PALETTES[input] || PALETTES.asoterik
      : input && typeof input === 'object'
        ? { ...PALETTES.asoterik, ...input }
        : PALETTES.asoterik;
  const mode = modeOverride || base.mode || 'dark';
  const id = base.id || JSON.stringify(FAMILY_KEYS.map((k) => base[k]));
  const families = FAMILY_KEYS.map((k) => expandRamp(base[k] || PALETTES.asoterik[k], mode));
  return { id: `${id}:${mode}`, mode, families };
}

// Shared bounded sprite atlas cache — avoids VRAM bloat when multiple canvases reuse a palette.
const ATLAS_CACHE = new Map();
const MAX_ATLAS_CACHE = 8;

const MONO_STACK = `'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Consolas, monospace`;

function getAtlas(palette, cellW, cellH, dpr, fontSize, fontTag) {
  const key = `${palette.id}|${cellW}|${cellH}|${dpr}|${fontSize}|${fontTag}`;
  const hit = ATLAS_CACHE.get(key);
  if (hit) {
    // Refresh LRU order.
    ATLAS_CACHE.delete(key);
    ATLAS_CACHE.set(key, hit);
    return hit;
  }

  const pw = Math.max(4, Math.round(cellW * dpr));
  const ph = Math.max(6, Math.round(cellH * dpr));
  const cols = GLYPHS.length;
  const rows = FAMILY_KEYS.length * LEVELS;

  const canvas = document.createElement('canvas');
  canvas.width = cols * pw;
  canvas.height = rows * ph;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const scaledPx = (fontSize * dpr).toFixed(2);
  const weightRegular = palette.mode === 'light' ? 500 : 400;
  const weightHot = palette.mode === 'light' ? 700 : 600;
  const fontRegular = `${weightRegular} ${scaledPx}px ${MONO_STACK}`;
  const fontHot = `${weightHot} ${scaledPx}px ${MONO_STACK}`;

  for (let f = 0; f < FAMILY_KEYS.length; f++) {
    const fam = palette.families[f];
    for (let l = 1; l < LEVELS; l++) {
      const yRow = f * LEVELS + l;
      const cy = yRow * ph + ph * 0.52;
      ctx.fillStyle = fam.fill[l];
      ctx.font = l >= 12 ? fontHot : fontRegular;
      for (let g = 1; g < cols; g++) {
        const cx = g * pw + pw * 0.5;
        ctx.fillText(GLYPHS[g], cx, cy);
      }
    }
  }

  const entry = {
    canvas,
    pw,
    ph,
    cols,
    palette,
    glowColors: palette.families.map((fam) => fam.glow),
    fillColors: palette.families.map((fam) => fam.fill),
  };

  if (ATLAS_CACHE.size >= MAX_ATLAS_CACHE) {
    const oldestKey = ATLAS_CACHE.keys().next().value;
    ATLAS_CACHE.delete(oldestKey);
  }
  ATLAS_CACHE.set(key, entry);
  return entry;
}

function buildEdgeMask(width, height, dpr, fadeCfg) {
  const mask = document.createElement('canvas');
  mask.width = Math.max(1, Math.round(width * dpr));
  mask.height = Math.max(1, Math.round(height * dpr));
  const mctx = mask.getContext('2d');
  if (!mctx) return null;

  const shape = fadeCfg?.shape || 'ellipse';
  if (shape === 'none') {
    mctx.fillStyle = '#000';
    mctx.fillRect(0, 0, mask.width, mask.height);
    return mask;
  }

  const mw = mask.width;
  const mh = mask.height;

  if (shape === 'band') {
    // Smooth horizontal edge feather + subtle vertical vignette for panoramic strips.
    const hx = fadeCfg.x ?? 0.14;
    const vy = fadeCfg.y ?? 0.22;
    const gH = mctx.createLinearGradient(0, 0, mw, 0);
    gH.addColorStop(0, 'rgba(0,0,0,0)');
    gH.addColorStop(hx * 0.45, 'rgba(0,0,0,0.42)');
    gH.addColorStop(hx, 'rgba(0,0,0,1)');
    gH.addColorStop(1 - hx, 'rgba(0,0,0,1)');
    gH.addColorStop(1 - hx * 0.45, 'rgba(0,0,0,0.42)');
    gH.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.fillStyle = gH;
    mctx.fillRect(0, 0, mw, mh);

    mctx.globalCompositeOperation = 'destination-in';
    const gV = mctx.createLinearGradient(0, 0, 0, mh);
    gV.addColorStop(0, 'rgba(0,0,0,0)');
    gV.addColorStop(vy * 0.42, 'rgba(0,0,0,0.45)');
    gV.addColorStop(vy, 'rgba(0,0,0,1)');
    gV.addColorStop(1 - vy, 'rgba(0,0,0,1)');
    gV.addColorStop(1 - vy * 0.42, 'rgba(0,0,0,0.45)');
    gV.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.fillStyle = gV;
    mctx.fillRect(0, 0, mw, mh);
    mctx.globalCompositeOperation = 'source-over';
    return mask;
  }

  // Default elliptical radial feather — zero hard box edges on any surface.
  const rx = (fadeCfg?.rx ?? 0.51) * mw;
  const ry = (fadeCfg?.ry ?? 0.51) * mh;
  const inner = fadeCfg?.inner ?? 0.42;

  mctx.save();
  mctx.translate(mw * 0.5, mh * 0.5);
  mctx.scale(Math.max(1, rx), Math.max(1, ry));
  const grad = mctx.createRadialGradient(0, 0, inner, 0, 0, 1);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.32, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.58, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.82, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  mctx.fillStyle = grad;
  mctx.beginPath();
  mctx.arc(0, 0, 1.02, 0, Math.PI * 2);
  mctx.fill();
  mctx.restore();
  return mask;
}

const isCoarsePointer = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(pointer: coarse)').matches;

const isLowPowerDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection;
  if (conn && conn.saveData) return true;
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 3) return true;
  return isCoarsePointer() && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
};

/**
 * Mount a frameless, 60fps phosphor ASCII canvas into `container`.
 *
 * @param {HTMLElement} container
 * @param {(api: object, state: object) => void} drawFn
 * @param {object} [opts]
 * @returns {{ destroy: Function, trigger: Function, renderFrame: Function, resize: Function, pause: Function, resume: Function, setPalette: Function }}
 */
export function createAsciiCanvas(container, drawFn, opts = {}) {
  const noop = {
    destroy() {},
    trigger() {},
    renderFrame() {},
    resize() {},
    pause() {},
    resume() {},
    setPalette() {},
  };

  if (!container || typeof document === 'undefined') return noop;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext && canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) {
    container.dataset.asciiFallback = 'true';
    if (opts.fallbackText) {
      const pre = document.createElement('pre');
      pre.className = 'ascii-fallback';
      pre.setAttribute('aria-hidden', 'true');
      pre.textContent = opts.fallbackText;
      container.appendChild(pre);
    }
    return {
      ...noop,
      destroy() {
        const fb = container.querySelector('.ascii-fallback');
        if (fb) fb.remove();
        delete container.dataset.asciiFallback;
      },
    };
  }

  canvas.className = 'ascii-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  let palette = normalizePalette(opts.palette || 'asoterik', opts.mode);
  const fadeCfg =
    typeof opts.fade === 'string'
      ? { shape: opts.fade }
      : opts.fade || { shape: 'ellipse', rx: 0.52, ry: 0.52, inner: 0.44 };

  const baseCellW = opts.cellW || 8.4;
  const baseCellH = opts.cellH || 13.6;
  const baseFontSize = opts.fontSize || 11.5;
  const staticTime = opts.staticTime ?? 1.65;
  const bloomOpt = opts.bloom ?? 'auto';
  const globalPointer = Boolean(opts.globalPointer);
  const interactive = Boolean(opts.interactive);
  const maxStamps = opts.maxStamps || 256;

  // Glow canvases (1/4 & 1/8 downsampled for silky zero-blur-filter 2-pass phosphor halo).
  const glowCanvasA = document.createElement('canvas');
  const glowCtxA = glowCanvasA.getContext('2d', { alpha: true });
  const glowCanvasB = document.createElement('canvas');
  const glowCtxB = glowCanvasB.getContext('2d', { alpha: true });

  // Media queries & runtime lifecycle state.
  const reducedMq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduced = reducedMq ? reducedMq.matches : false;
  let destroyed = false;
  let intersecting = false;
  let pageHidden = document.hidden;
  let manuallyPaused = false;
  let rafId = 0;
  let lastTs = 0;
  let resizeQueued = false;
  let fontTag = 'init';

  // Canvas geometry & pre-allocated cell buffers (zero per-frame GC).
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cellW = baseCellW;
  let cellH = baseCellH;
  let fontSize = baseFontSize;
  let cols = 0;
  let rows = 0;
  let totalCells = 0;
  let atlas = null;
  let maskCanvas = null;
  let useBloom = false;
  let glowW = 8;
  let glowH = 8;
  let glowBW = 4;
  let glowBH = 4;

  let cellChar = new Uint16Array(0);
  let cellFam = new Uint8Array(0);
  let cellLvl = new Uint8Array(0);
  let cellAlpha = new Float32Array(0);
  let cellZ = new Float32Array(0);

  // Pre-allocated floating stamp pool for smooth sub-pixel orbital jewels / spark bursts.
  const stampX = new Float32Array(maxStamps);
  const stampY = new Float32Array(maxStamps);
  const stampChar = new Uint16Array(maxStamps);
  const stampFam = new Uint8Array(maxStamps);
  const stampLvl = new Uint8Array(maxStamps);
  const stampAlpha = new Float32Array(maxStamps);
  const stampScale = new Float32Array(maxStamps);
  let stampCount = 0;

  // Scene state shared across frames.
  const pointer = {
    x: 0.5,
    y: 0.5,
    nx: 0, // -1..1 spring-damped
    ny: 0,
    tx: 0, // target
    ty: 0,
    active: false,
    vx: 0,
    vy: 0,
  };

  const state = {
    time: reduced ? staticTime : opts.initialTime ?? 0,
    dt: 0.016,
    frame: 0,
    reduced,
    pointer,
    pulseCount: 0,
    lastPulseTime: -999,
    scrollProgress: 0.5,
    isMobile: false,
  };

  function resolveFamily(fam) {
    if (typeof fam === 'number') return fam < 0 ? 0 : fam > 4 ? 4 : fam | 0;
    return FAMILY_INDEX[fam] ?? 0;
  }

  function resolveGlyph(ch) {
    if (typeof ch === 'number') return ch < 0 ? 0 : ch >= GLYPHS.length ? 1 : ch | 0;
    const idx = GLYPH_INDEX[ch];
    return idx !== undefined ? idx : 1;
  }

  // Fast API passed to drawFn every frame.
  const api = {
    get cols() { return cols; },
    get rows() { return rows; },
    get width() { return width; },
    get height() { return height; },
    get cellW() { return cellW; },
    get cellH() { return cellH; },
    get paletteMode() { return palette.mode; },
    get reduced() { return reduced; },
    glyphs: GLYPHS,
    ramps: RAMPS,
    clear() {
      cellChar.fill(0);
      cellLvl.fill(0);
      cellAlpha.fill(0);
      cellZ.fill(-1e9);
      stampCount = 0;
    },
    put(col, row, ch, fam = 0, level = 10, alpha = 1) {
      const c = col | 0;
      const r = row | 0;
      if (c < 0 || c >= cols || r < 0 || r >= rows || alpha <= 0.01) return;
      const l = level <= 0 ? 0 : level >= 15 ? 15 : level | 0;
      if (l === 0) return;
      const idx = r * cols + c;
      cellChar[idx] = resolveGlyph(ch);
      cellFam[idx] = resolveFamily(fam);
      cellLvl[idx] = l;
      cellAlpha[idx] = alpha > 1 ? 1 : alpha;
      cellZ[idx] = 0;
    },
    putZ(col, row, z, ch, fam = 0, level = 10, alpha = 1) {
      const c = col | 0;
      const r = row | 0;
      if (c < 0 || c >= cols || r < 0 || r >= rows || alpha <= 0.01) return;
      const l = level <= 0 ? 0 : level >= 15 ? 15 : level | 0;
      if (l === 0) return;
      const idx = r * cols + c;
      if (z < cellZ[idx]) return;
      cellZ[idx] = z;
      cellChar[idx] = resolveGlyph(ch);
      cellFam[idx] = resolveFamily(fam);
      cellLvl[idx] = l;
      cellAlpha[idx] = alpha > 1 ? 1 : alpha;
    },
    putText(col, row, text, fam = 0, level = 12, alpha = 1, z = 1e6) {
      const r = row | 0;
      if (r < 0 || r >= rows || !text || alpha <= 0.01) return;
      const f = resolveFamily(fam);
      const l = level <= 0 ? 0 : level >= 15 ? 15 : level | 0;
      const a = alpha > 1 ? 1 : alpha;
      for (let i = 0; i < text.length; i++) {
        const c = (col | 0) + i;
        if (c < 0 || c >= cols) continue;
        const ch = text[i];
        if (ch === ' ') continue;
        const idx = r * cols + c;
        if (z < cellZ[idx]) continue;
        cellZ[idx] = z;
        cellChar[idx] = resolveGlyph(ch);
        cellFam[idx] = f;
        cellLvl[idx] = l;
        cellAlpha[idx] = a;
      }
    },
    stamp(px, py, ch, fam = 0, level = 13, alpha = 1, scale = 1) {
      if (stampCount >= maxStamps || alpha <= 0.01) return;
      const l = level <= 0 ? 0 : level >= 15 ? 15 : level | 0;
      if (l === 0) return;
      const i = stampCount++;
      stampX[i] = px;
      stampY[i] = py;
      stampChar[i] = resolveGlyph(ch);
      stampFam[i] = resolveFamily(fam);
      stampLvl[i] = l;
      stampAlpha[i] = alpha > 1 ? 1 : alpha;
      stampScale[i] = scale;
    },
    setScrollProgress(p) {
      state.scrollProgress = p < 0 ? 0 : p > 1 ? 1 : p;
    },
  };

  function allocateGrid() {
    totalCells = cols * rows;
    if (cellChar.length !== totalCells) {
      cellChar = new Uint16Array(totalCells);
      cellFam = new Uint8Array(totalCells);
      cellLvl = new Uint8Array(totalCells);
      cellAlpha = new Float32Array(totalCells);
      cellZ = new Float32Array(totalCells);
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    const w = Math.max(0, Math.floor(rect.width));
    const h = Math.max(0, Math.floor(rect.height));
    if (w < 4 || h < 4) return;

    const isMobile = isCoarsePointer() || window.innerWidth < 768;
    state.isMobile = isMobile;
    const nextDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    // Subtle adaptive cell sizing so small phones still get balanced crisp density without blowing frame budget.
    const densityScale = opts.adaptiveScale !== false && w < 380 ? 0.9 : 1;
    cellW = Math.max(6, Math.round(baseCellW * densityScale * 2) / 2);
    cellH = Math.max(9, Math.round(baseCellH * densityScale * 2) / 2);
    fontSize = Math.round(baseFontSize * densityScale * 2) / 2;

    if (w === width && h === height && nextDpr === dpr && atlas) return;

    width = w;
    height = h;
    dpr = nextDpr;

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    cols = Math.max(1, Math.floor(width / cellW));
    rows = Math.max(1, Math.floor(height / cellH));
    allocateGrid();

    atlas = getAtlas(palette, cellW, cellH, dpr, fontSize, fontTag);
    maskCanvas = buildEdgeMask(width, height, dpr, fadeCfg);

    // Phosphor bloom enabled on dark mode when width >= 220 and not on low-power mobile.
    const lowPower = isLowPowerDevice();
    useBloom =
      palette.mode === 'dark' &&
      bloomOpt !== false &&
      width >= 220 &&
      (bloomOpt === 'force' || (!lowPower && !(isMobile && opts.disableBloomOnMobile)));

    if (useBloom && glowCtxA && glowCtxB) {
      glowW = Math.max(8, Math.ceil(cols / 4));
      glowH = Math.max(6, Math.ceil(rows / 4));
      glowCanvasA.width = glowW;
      glowCanvasA.height = glowH;
      glowBW = Math.max(4, Math.ceil(cols / 8));
      glowBH = Math.max(3, Math.ceil(rows / 8));
      glowCanvasB.width = glowBW;
      glowCanvasB.height = glowBH;
    }

    renderFrame();
  }

  function renderFrame() {
    if (destroyed || !atlas || width < 4 || height < 4) return;

    api.clear();
    drawFn(api, state);

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, cw, ch);

    const ox = (cw - cols * cellW * dpr) * 0.5;
    const oy = (ch - rows * cellH * dpr) * 0.5;
    const pw = atlas.pw;
    const ph = atlas.ph;
    const dw = cellW * dpr;
    const dh = cellH * dpr;
    const src = atlas.canvas;
    const glowColors = atlas.glowColors;

    const doBloom = useBloom && glowCtxA && glowCtxB;
    const sxGlow = glowW / Math.max(1, cols);
    const syGlow = glowH / Math.max(1, rows);
    if (doBloom) {
      glowCtxA.clearRect(0, 0, glowW, glowH);
    }

    // Main pass: blit pre-rendered glyphs from the sprite atlas (zero fillText, zero getImageData).
    let lastAlpha = 1;
    ctx.globalAlpha = 1;
    for (let r = 0; r < rows; r++) {
      const rowOffset = r * cols;
      const dy = oy + r * dh;
      for (let c = 0; c < cols; c++) {
        const idx = rowOffset + c;
        const gIdx = cellChar[idx];
        if (gIdx === 0) continue;
        const lvl = cellLvl[idx];
        if (lvl === 0) continue;
        const alpha = cellAlpha[idx];
        if (alpha <= 0.01) continue;

        const fam = cellFam[idx];
        const sx = gIdx * pw;
        const sy = (fam * LEVELS + lvl) * ph;

        if (alpha !== lastAlpha) {
          ctx.globalAlpha = alpha;
          lastAlpha = alpha;
        }
        ctx.drawImage(src, sx, sy, pw, ph, ox + c * dw, dy, dw, dh);

        // Seed phosphor bloom buffer for bright glyph tiers (>= 9).
        if (doBloom && lvl >= 9) {
          glowCtxA.fillStyle = glowColors[fam][lvl];
          glowCtxA.globalAlpha = alpha;
          glowCtxA.fillRect(c * sxGlow - 0.35, r * syGlow - 0.35, 1.45, 1.45);
        }
      }
    }

    // Floating sub-pixel stamps (orbital sparkles, pollen bursts, crisp jewels).
    for (let i = 0; i < stampCount; i++) {
      const gIdx = stampChar[i];
      if (gIdx === 0) continue;
      const lvl = stampLvl[i];
      const fam = stampFam[i];
      const alpha = stampAlpha[i];
      const sc = stampScale[i];
      const w = dw * sc;
      const h = dh * sc;
      const px = stampX[i] * dpr - w * 0.5;
      const py = stampY[i] * dpr - h * 0.5;
      if (alpha !== lastAlpha) {
        ctx.globalAlpha = alpha;
        lastAlpha = alpha;
      }
      ctx.drawImage(src, gIdx * pw, (fam * LEVELS + lvl) * ph, pw, ph, px, py, w, h);

      if (doBloom && lvl >= 9) {
        glowCtxA.fillStyle = glowColors[fam][lvl];
        glowCtxA.globalAlpha = alpha;
        const gx = (stampX[i] / Math.max(1, width)) * glowW;
        const gy = (stampY[i] / Math.max(1, height)) * glowH;
        glowCtxA.fillRect(gx - 0.65, gy - 0.65, 1.7, 1.7);
      }
    }

    // 2-pass additive phosphor bloom via hardware bilinear upscaling (zero blur filter cost).
    if (doBloom) {
      glowCtxA.globalAlpha = 1;
      glowCtxB.clearRect(0, 0, glowBW, glowBH);
      glowCtxB.imageSmoothingEnabled = true;
      glowCtxB.drawImage(glowCanvasA, 0, 0, glowBW, glowBH);

      ctx.globalCompositeOperation = 'lighter';
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 0.28;
      ctx.drawImage(glowCanvasA, 0, 0, cw, ch);
      ctx.globalAlpha = 0.2;
      ctx.drawImage(glowCanvasB, 0, 0, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Soft elliptical/band edge fade so canvas melts seamlessly with ZERO hard borders.
    if (maskCanvas) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.globalAlpha = 1;
      ctx.drawImage(maskCanvas, 0, 0, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }

  function stepPointer(dt) {
    // Spring-damped lerp toward target pointer coordinate.
    const k = 1 - Math.exp(-dt * 8.5);
    const prevX = pointer.nx;
    const prevY = pointer.ny;
    pointer.nx += (pointer.tx - pointer.nx) * k;
    pointer.ny += (pointer.ty - pointer.ny) * k;
    const invDt = dt > 0.001 ? 1 / dt : 60;
    pointer.vx = (pointer.nx - prevX) * invDt;
    pointer.vy = (pointer.ny - prevY) * invDt;
  }

  function shouldRunLoop() {
    return !destroyed && !reduced && intersecting && !pageHidden && !manuallyPaused;
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
  }

  function tick(ts) {
    if (!shouldRunLoop()) {
      rafId = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    state.dt = dt;
    state.time += dt;
    state.frame++;
    stepPointer(dt);
    renderFrame();

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId || !shouldRunLoop()) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function updatePointer(clientX, clientY, isGlobal = false) {
    if (isGlobal) {
      const nx = Math.max(-1, Math.min(1, (clientX / Math.max(1, window.innerWidth)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (clientY / Math.max(1, window.innerHeight)) * 2 - 1));
      pointer.tx = nx;
      pointer.ty = ny;
      pointer.x = (nx + 1) * 0.5;
      pointer.y = (ny + 1) * 0.5;
      pointer.active = true;
      return;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    const clampedX = rx < 0 ? 0 : rx > 1 ? 1 : rx;
    const clampedY = ry < 0 ? 0 : ry > 1 ? 1 : ry;
    pointer.x = clampedX;
    pointer.y = clampedY;
    pointer.tx = clampedX * 2 - 1;
    pointer.ty = clampedY * 2 - 1;
    pointer.active = true;
  }

  function onPointerMove(e) {
    if (destroyed) return;
    updatePointer(e.clientX, e.clientY, globalPointer && e.currentTarget === window);
  }

  function onPointerLeave() {
    pointer.active = false;
    pointer.tx = 0;
    pointer.ty = 0;
  }

  function trigger(detail = {}) {
    if (destroyed) return;
    state.pulseCount++;
    state.lastPulseTime = state.time;
    if (typeof opts.onTrigger === 'function') opts.onTrigger(state, detail);
    if (reduced) {
      // One crisp updated static frame on reduced motion interactions.
      state.time += 0.12;
      renderFrame();
    } else if (!rafId && intersecting && !pageHidden && !manuallyPaused) {
      startLoop();
    }
  }

  function onClick(e) {
    updatePointer(e.clientX, e.clientY, false);
    trigger({ source: 'click', x: pointer.x, y: pointer.y });
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      trigger({ source: 'keyboard', x: 0.5, y: 0.5 });
    }
  }

  function onVisibilityChange() {
    pageHidden = document.hidden;
    if (shouldRunLoop()) startLoop();
    else stopLoop();
  }

  function onReducedChange(e) {
    reduced = e.matches;
    state.reduced = reduced;
    if (reduced) {
      stopLoop();
      state.time = staticTime;
      renderFrame();
    } else if (shouldRunLoop()) {
      startLoop();
    }
  }

  // Observers.
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      if (resizeQueued || destroyed) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resizeQueued = false;
        resize();
      });
    });
    ro.observe(container);
  }

  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          intersecting = entry.isIntersecting;
        }
        if (shouldRunLoop()) startLoop();
        else stopLoop();
      },
      { rootMargin: '80px' }
    );
    io.observe(container);
  } else {
    intersecting = true;
  }

  // Event listeners.
  const pointerTarget = globalPointer ? window : container;
  pointerTarget.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('pointerleave', onPointerLeave, { passive: true });
  if (interactive) {
    container.addEventListener('click', onClick);
    container.addEventListener('keydown', onKeyDown);
  }
  document.addEventListener('visibilitychange', onVisibilityChange);
  if (reducedMq) {
    if (reducedMq.addEventListener) reducedMq.addEventListener('change', onReducedChange);
    else if (reducedMq.addListener) reducedMq.addListener(onReducedChange);
  }

  // Re-bake atlas cleanly once JetBrains Mono Variable finishes loading.
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(() => {
      if (destroyed) return;
      fontTag = 'ready';
      if (width >= 4 && height >= 4) {
        atlas = getAtlas(palette, cellW, cellH, dpr, fontSize, fontTag);
        renderFrame();
      }
    });
  }

  // Initial sizing + crisp first frame immediately.
  resize();

  function setPalette(nextPalette, modeOverride) {
    if (destroyed) return;
    palette = normalizePalette(nextPalette, modeOverride);
    const lowPower = isLowPowerDevice();
    useBloom =
      palette.mode === 'dark' &&
      bloomOpt !== false &&
      width >= 220 &&
      (bloomOpt === 'force' || (!lowPower && !(state.isMobile && opts.disableBloomOnMobile)));
    if (width >= 4 && height >= 4) {
      atlas = getAtlas(palette, cellW, cellH, dpr, fontSize, fontTag);
      renderFrame();
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopLoop();
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    pointerTarget.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerleave', onPointerLeave);
    if (interactive) {
      container.removeEventListener('click', onClick);
      container.removeEventListener('keydown', onKeyDown);
    }
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (reducedMq) {
      if (reducedMq.removeEventListener) reducedMq.removeEventListener('change', onReducedChange);
      else if (reducedMq.removeListener) reducedMq.removeListener(onReducedChange);
    }
    canvas.remove();
  }

  return {
    destroy,
    trigger,
    renderFrame,
    resize,
    pause() {
      manuallyPaused = true;
      stopLoop();
    },
    resume() {
      manuallyPaused = false;
      if (shouldRunLoop()) startLoop();
    },
    setPalette,
    setScrollProgress(p) {
      api.setScrollProgress(p);
      if (reduced) renderFrame();
    },
  };
}
