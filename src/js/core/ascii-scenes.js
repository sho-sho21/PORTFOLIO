// Signature 60fps ASCII scenes for Shaurya Thakur's portfolio (Asoterik).
// Scenes: hero-orrery, shosho-wordmark, genre-band (6 art worlds), scroll-bloom.
// Zero dependencies, zero per-frame allocations, spring-damped pointer physics.

import { createAsciiCanvas, RAMPS, FAMILY_INDEX } from './ascii-engine.js';

const TWO_PI = Math.PI * 2;
const F = FAMILY_INDEX.F;
const P = FAMILY_INDEX.P;
const R = FAMILY_INDEX.R;
const M = FAMILY_INDEX.M;
const G = FAMILY_INDEX.G;

// Precomputed trig lookup table (1024 steps) for ultra-fast sinusoidal math.
const LUT_SIZE = 1024;
const LUT_MASK = LUT_SIZE - 1;
const SIN_LUT = new Float32Array(LUT_SIZE);
const COS_LUT = new Float32Array(LUT_SIZE);
for (let i = 0; i < LUT_SIZE; i++) {
  const a = (i / LUT_SIZE) * TWO_PI;
  SIN_LUT[i] = Math.sin(a);
  COS_LUT[i] = Math.cos(a);
}
const fastSin = (rad) => SIN_LUT[(((rad * LUT_SIZE) / TWO_PI) | 0) & LUT_MASK];
const fastCos = (rad) => COS_LUT[(((rad * LUT_SIZE) / TWO_PI) | 0) & LUT_MASK];

// Escape HTML attribute safely for renderAsciiMount().
function escAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeCssLength(val) {
  if (!val) return '';
  const s = String(val).trim();
  return /^[0-9a-zA-Z%.,()+\-*/\s]+$/.test(s) ? s : '';
}

// Deterministic pseudo-random helper (zero flicker across static/reduced renders).
function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ── Scene 1: 3D Botanical Orrery & Venture Core ─────────────────────────────
const ORRERY_VENTURES = [
  { orbit: 0, phase: 0.35, glyph: '✦', fam: F, label: 'SHOSHO' },
  { orbit: 0, phase: 0.35 + Math.PI, glyph: '◇', fam: F, label: 'TOTO' },
  { orbit: 1, phase: 1.45, glyph: '◈', fam: G, label: 'RBP·NK' },
  { orbit: 1, phase: 1.45 + Math.PI, glyph: '◆', fam: R, label: 'LAXMI' },
  { orbit: 2, phase: 0.85, glyph: '▲', fam: M, label: 'AMARYS' },
  { orbit: 2, phase: 0.85 + Math.PI, glyph: '◎', fam: G, label: 'TFPS' },
];

const ORRERY_TRACKS = [
  { rx: 1.62, rz: 1.42, tiltX: 0.46, tiltZ: -0.24, speed: 0.28, fam: M, dots: 74 },
  { rx: 1.94, rz: 1.68, tiltX: -0.58, tiltZ: 0.38, speed: -0.21, fam: P, dots: 84 },
  { rx: 2.18, rz: 1.92, tiltX: 1.08, tiltZ: 0.16, speed: 0.16, fam: M, dots: 90 },
];

function createHeroOrrery(container, opts = {}) {
  // Precompute Fibonacci golden dome points for flower receptacle.
  const corePts = [];
  const coreCount = 26;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < coreCount; i++) {
    const t = i / (coreCount - 1);
    const y = 0.08 + (1 - t) * 0.22;
    const rad = Math.sqrt(t) * 0.25;
    const theta = i * goldenAngle;
    corePts.push({ x: Math.cos(theta) * rad, y, z: Math.sin(theta) * rad, i });
  }

  // Precompute arched stamen filaments radiating from golden core.
  const stamens = [];
  const stamenCount = 18;
  for (let i = 0; i < stamenCount; i++) {
    const a = (i / stamenCount) * TWO_PI + (i % 2) * 0.18;
    const lean = 0.36 + (i % 3) * 0.11;
    const h = 0.46 + (i % 2) * 0.14;
    stamens.push({ a, lean, h, phase: i * 0.7 });
  }

  // Precompute sculpted ambient dust/pollen cloud.
  const dust = [];
  for (let i = 0; i < 38; i++) {
    const r = 1.25 + hash1(i * 3.1) * 1.45;
    const th = hash1(i * 7.3) * TWO_PI;
    const ph = (hash1(i * 11.7) - 0.5) * 1.8;
    dust.push({
      x: Math.cos(th) * Math.cos(ph) * r,
      y: Math.sin(ph) * r * 0.78,
      z: Math.sin(th) * Math.cos(ph) * r,
      speed: 0.12 + hash1(i * 5.9) * 0.22,
      phase: hash1(i * 13.1) * TWO_PI,
      fam: i % 5 === 0 ? G : i % 3 === 0 ? F : P,
    });
  }

  // Pre-allocated ballistic spark burst pool (click / keyboard pulse).
  const MAX_SPARKS = 54;
  const spActive = new Uint8Array(MAX_SPARKS);
  const spX = new Float32Array(MAX_SPARKS);
  const spY = new Float32Array(MAX_SPARKS);
  const spZ = new Float32Array(MAX_SPARKS);
  const spVX = new Float32Array(MAX_SPARKS);
  const spVY = new Float32Array(MAX_SPARKS);
  const spVZ = new Float32Array(MAX_SPARKS);
  const spLife = new Float32Array(MAX_SPARKS);
  const spMaxLife = new Float32Array(MAX_SPARKS);
  const spFam = new Uint8Array(MAX_SPARKS);
  let waveAge = 99;

  function spawnPulse(state) {
    waveAge = 0;
    const seed = state.pulseCount * 31.7 + state.time * 13;
    for (let i = 0; i < MAX_SPARKS; i++) {
      spActive[i] = 1;
      spX[i] = (hash1(seed + i) - 0.5) * 0.16;
      spY[i] = 0.08 + (hash1(seed + i * 2) - 0.5) * 0.16;
      spZ[i] = (hash1(seed + i * 3) - 0.5) * 0.16;
      const th = hash1(seed + i * 4.7) * TWO_PI;
      const el = (hash1(seed + i * 6.1) - 0.42) * Math.PI * 0.9;
      const spd = 1.0 + hash1(seed + i * 8.3) * 2.1;
      spVX[i] = Math.cos(th) * Math.cos(el) * spd;
      spVY[i] = Math.sin(el) * spd + 0.25;
      spVZ[i] = Math.sin(th) * Math.cos(el) * spd;
      spLife[i] = 0;
      spMaxLife[i] = 0.95 + hash1(seed + i * 9.7) * 0.95;
      spFam[i] = i % 3 === 0 ? G : i % 3 === 1 ? R : F;
    }
  }

  // Camera spring state.
  let camYaw = 0;
  let camPitch = -0.34;
  let yawVel = 0;
  let pitchVel = 0;

  const ramp = RAMPS.dense;
  const rLen = ramp.length - 1;
  // Fixed upper-front-left key light normalized.
  const LX = -0.44;
  const LY = -0.58;
  const LZ = 0.68;

  // Reusable rotated point helper output (zero allocation!).
  let rxOut = 0;
  let ryOut = 0;
  let rzOut = 0;
  let sxOut = 0;
  let syOut = 0;

  function project(x, y, z, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY) {
    // Rotate around Y (yaw), then around X (pitch).
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const dist = focal - z2;
    const persp = dist > 0.6 ? focal / dist : focal / 0.6;
    rxOut = x1;
    ryOut = y2;
    rzOut = z2;
    sxOut = cx + x1 * scaleX * persp;
    syOut = cyScr - y2 * scaleY * persp;
    return persp;
  }

  function tiltOrbit(x, y, z, tx, tz) {
    const ct = Math.cos(tx);
    const st = Math.sin(tx);
    const y1 = y * ct - z * st;
    const z1 = y * st + z * ct;
    const cz = Math.cos(tz);
    const sz = Math.sin(tz);
    return [x * cz - y1 * sz, x * sz + y1 * cz, z1];
  }

  return createAsciiCanvas(
    container,
    (api, state) => {
      const { cols, rows, width, height } = api;
      if (cols < 12 || rows < 8) return;
      const t = state.time;
      const dt = state.dt;

      // Update damped spring camera tilt from pointer + gentle autonomous float.
      const idleYaw = fastSin(t * 0.24) * 0.22;
      const idlePitch = -0.44 + fastSin(t * 0.19 + 0.8) * 0.08;
      const targetYaw = state.pointer.nx * 0.68 + idleYaw;
      const targetPitch = -0.44 + state.pointer.ny * 0.42 + (idlePitch + 0.44);

      if (state.reduced) {
        camYaw = -0.22;
        camPitch = -0.42;
      } else {
        const k = 42;
        const damp = 8.4;
        yawVel += ((targetYaw - camYaw) * k - yawVel * damp) * dt;
        pitchVel += ((targetPitch - camPitch) * k - pitchVel * damp) * dt;
        camYaw += yawVel * dt;
        camPitch += pitchVel * dt;
      }

      const yaw = camYaw + t * 0.16;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(camPitch);
      const sp = Math.sin(camPitch);

      const cx = cols * 0.5;
      const cyScr = rows * 0.52;
      const minPx = Math.min(width, height);
      const unitScale = (minPx * 0.195) / api.cellW;
      const scaleX = unitScale;
      const scaleY = unitScale * (api.cellW / api.cellH);
      const focal = 5.4;

      // 1. Subtle ambient dust/pollen cloud in background.
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        const drift = t * d.speed + d.phase;
        const px = d.x * fastCos(drift * 0.25) - d.z * fastSin(drift * 0.25);
        const pz = d.x * fastSin(drift * 0.25) + d.z * fastCos(drift * 0.25);
        const py = d.y + fastSin(drift * 0.9) * 0.09;
        project(px, py, pz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
        const twinkle = 0.5 + 0.5 * fastSin(t * 2.1 + d.phase);
        const depthNorm = Math.max(0, Math.min(1, (rzOut + 2.6) / 5.2));
        const lvl = Math.round(2 + depthNorm * 5 + twinkle * 3);
        const ch = twinkle > 0.78 ? '·' : '.';
        api.putZ(sxOut, syOut, rzOut - 0.5, ch, d.fam, lvl, 0.3 + depthNorm * 0.45);
      }

      // 2. Sculpted olive-moss botanical calyx leaves beneath the bloom.
      const leafCount = 4;
      const nuLeaf = 8;
      const nvLeaf = 5;
      for (let l = 0; l < leafCount; l++) {
        const la = (l / leafCount) * TWO_PI + 0.4 + fastSin(t * 0.38 + l) * 0.04;
        const cl = Math.cos(la);
        const sl = Math.sin(la);
        for (let iu = 1; iu <= nuLeaf; iu++) {
          const u = iu / nuLeaf;
          const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.28;
          const rad = 0.26 + u * 0.98;
          const droop = -0.26 - u * 0.36 + Math.sin(u * Math.PI) * 0.08;
          for (let iv = -nvLeaf; iv <= nvLeaf; iv += 2) {
            const v = iv / nvLeaf;
            const localX = rad;
            const localZ = v * w;
            const localY = droop - Math.abs(v) * 0.05;
            const wx = localX * cl - localZ * sl;
            const wz = localX * sl + localZ * cl;
            project(wx, localY, wz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
            const isRib = Math.abs(v) < 0.21;
            const shade = Math.max(0.2, Math.min(1, 0.42 + u * 0.38 + (rzOut + 1.5) * 0.14));
            const lvl = Math.round(isRib ? 10 + shade * 3 : 4 + shade * 7);
            const ch = isRib ? '-' : ramp[Math.round(shade * 7) + 1];
            api.putZ(sxOut, syOut, rzOut, ch, M, lvl, 0.88);
          }
        }
      }

      // 3. Blooming 6-petal Asoterik flower — outer whorl + inner cupped whorl.
      const breath = 0.2 + fastSin(t * 0.65) * 0.075;
      const whorls = [
        { count: 6, radius: 1.24, width: 0.45, pitch: breath, offset: 0, nu: 11, nv: 5, inner: false },
        { count: 6, radius: 0.8, width: 0.34, pitch: breath + 0.48, offset: Math.PI / 6, nu: 8, nv: 4, inner: true },
      ];

      for (let wi = 0; wi < whorls.length; wi++) {
        const wh = whorls[wi];
        const cpitch = Math.cos(wh.pitch);
        const spitch = Math.sin(wh.pitch);
        for (let p = 0; p < wh.count; p++) {
          const pa = (p / wh.count) * TWO_PI + wh.offset + fastSin(t * 0.42 + p * 0.9) * 0.03;
          const ca = Math.cos(pa);
          const sa = Math.sin(pa);

          for (let iu = 1; iu <= wh.nu; iu++) {
            const u = iu / wh.nu;
            const env = Math.sin(Math.pow(u, 0.76) * Math.PI);
            const wMax = env * wh.width;
            const rad = 0.11 + u * wh.radius;
            const arch = Math.sin(u * Math.PI * 0.84) * (wh.inner ? 0.32 : 0.28) - Math.pow(u, 2.3) * (wh.inner ? 0.08 : 0.2);

            for (let iv = -wh.nv; iv <= wh.nv; iv++) {
              const v = iv / wh.nv;
              if (u < 0.2 && Math.abs(v) > 0.75) continue;
              const s = v * wMax;
              const cup = v * v * 0.15 * env;
              const lyLocal = arch + cup;

              // Tilt petal by bloom pitch, then rotate around vertical Y axis.
              const px1 = rad * cpitch - lyLocal * spitch;
              const py1 = rad * spitch + lyLocal * cpitch;
              const wx = px1 * ca - s * sa;
              const wz = px1 * sa + s * ca;
              const wy = py1;

              // Analytical surface normal approximation rotated to camera space.
              const nxLocal = -0.35 * (u - 0.45);
              const nyLocal = 0.88;
              const nzLocal = -0.45 * v;
              const nwx = nxLocal * ca - nzLocal * sa;
              const nwz = nxLocal * sa + nzLocal * ca;
              const ncx = nwx * cy + nwz * sy;
              const ncz1 = -nwx * sy + nwz * cy;
              const ncy = nyLocal * cp - ncz1 * sp;
              const ncz = nyLocal * sp + ncz1 * cp;

              const diff = Math.max(0, ncx * LX + ncy * LY + ncz * LZ);
              const rim = Math.pow(1 - Math.abs(ncz), 2.1) * 0.55;
              const isEdge = Math.abs(v) > 0.76 || iu === wh.nu;
              const isVein = Math.abs(v) < 0.18 || (Math.abs(Math.abs(v) - 0.48) < 0.12 && u < 0.8);

              project(wx, wy, wz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);

              let fam = F;
              let brightness = 0.28 + diff * 0.55 + rim * 0.45;
              if (wh.inner) {
                fam = u < 0.62 ? R : F;
                if (isVein) fam = R;
                brightness += 0.14;
              } else if (isVein && u < 0.88) {
                fam = R;
                brightness += 0.12;
              } else if (u < 0.34) {
                fam = R;
              } else {
                fam = F;
              }
              if (isEdge) {
                fam = F;
                brightness = Math.max(brightness, 0.78);
              }

              const waveShimmer = waveAge < 1.8 ? Math.exp(-Math.pow((u * 1.4 - waveAge * 1.45), 2) * 5) * 0.35 : 0;
              const b = Math.max(0.18, Math.min(1, brightness + waveShimmer));
              const lvl = Math.round(3 + b * 12);
              const ch = isEdge && u > 0.88 ? '✧' : isVein && u > 0.4 && u < 0.68 ? ':' : ramp[Math.round(b * rLen)];
              api.putZ(sxOut, syOut, rzOut, ch, fam, lvl, 0.94);
            }
          }
        }
      }

      // 4. Golden Fibonacci receptacle dome & 18 arched stamens.
      for (let i = 0; i < corePts.length; i++) {
        const pt = corePts[i];
        project(pt.x, pt.y, pt.z, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
        const pulse = 0.8 + 0.2 * fastSin(t * 2.4 + i * 0.4);
        const lvl = Math.round(10 + pulse * 5);
        api.putZ(sxOut, syOut, rzOut + 0.04, i % 3 === 0 ? '◉' : '●', G, lvl, 1);
      }

      for (let i = 0; i < stamens.length; i++) {
        const st = stamens[i];
        const sway = fastSin(t * 1.6 + st.phase) * 0.06;
        const sa = st.a;
        const csa = Math.cos(sa);
        const ssa = Math.sin(sa);
        for (let k = 1; k <= 4; k++) {
          const u = k / 4;
          const r = u * st.lean + sway * u;
          const y = 0.16 + Math.sin(u * Math.PI * 0.68) * st.h;
          project(csa * r, y, ssa * r, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
          const isTip = k === 4;
          const glint = fastSin(t * 3.1 + st.phase) > 0.4;
          const ch = isTip ? (glint ? '✦' : '*') : '·';
          api.putZ(sxOut, syOut, rzOut + 0.06, ch, G, isTip ? 15 : 10 + k, isTip ? 1 : 0.82);
        }
      }

      // 5. Three tilted elliptical 3D orbital rings + Z-sorted venture nodes.
      for (let oi = 0; oi < ORRERY_TRACKS.length; oi++) {
        const tr = ORRERY_TRACKS[oi];
        const steps = cols < 44 ? Math.round(tr.dots * 0.72) : tr.dots;
        for (let s = 0; s < steps; s++) {
          const ang = (s / steps) * TWO_PI + t * tr.speed * 0.2;
          const ox = Math.cos(ang) * tr.rx;
          const oz = Math.sin(ang) * tr.rz;
          const [wx, wy, wz] = tiltOrbit(ox, 0, oz, tr.tiltX, tr.tiltZ);
          project(wx, wy, wz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
          const depthNorm = Math.max(0, Math.min(1, (rzOut + 2.3) / 4.6));
          const isTick = s % 12 === 0;
          const ch = isTick ? '+' : s % 2 === 0 ? '·' : '.';
          const lvl = Math.round((isTick ? 6 : 3) + depthNorm * 8);
          api.putZ(sxOut, syOut, rzOut, ch, tr.fam, lvl, 0.28 + depthNorm * 0.62);
        }
      }

      // Render 6 glowing venture glyphs + crisp depth-faded labels.
      const showLabels = cols >= 44;
      for (let vi = 0; vi < ORRERY_VENTURES.length; vi++) {
        const v = ORRERY_VENTURES[vi];
        const tr = ORRERY_TRACKS[v.orbit];
        const ang = v.phase + t * tr.speed;

        // Soft trailing wake (3 receding dots behind each node).
        for (let tail = 1; tail <= 3; tail++) {
          const tang = ang - Math.sign(tr.speed) * tail * 0.095;
          const [tx, ty, tz] = tiltOrbit(Math.cos(tang) * tr.rx, 0, Math.sin(tang) * tr.rz, tr.tiltX, tr.tiltZ);
          project(tx, ty, tz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
          api.putZ(sxOut, syOut, rzOut + 0.03, '·', v.fam, 13 - tail * 2, 0.78 - tail * 0.19);
        }

        const [nx, ny, nz] = tiltOrbit(Math.cos(ang) * tr.rx, 0, Math.sin(ang) * tr.rz, tr.tiltX, tr.tiltZ);
        const persp = project(nx, ny, nz, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
        const depthNorm = Math.max(0, Math.min(1, (rzOut + 2.2) / 4.4));
        const nodeLvl = Math.round(9 + depthNorm * 6);
        const nodeAlpha = 0.52 + depthNorm * 0.48;

        // Use floating sub-pixel stamp for smooth orbiting jewel motion.
        const px = sxOut * api.cellW + (width - cols * api.cellW) * 0.5;
        const py = syOut * api.cellH + (height - rows * api.cellH) * 0.5;
        api.stamp(px, py, v.glyph, v.fam, nodeLvl, nodeAlpha, 1.05 + depthNorm * 0.25);

        if (showLabels && depthNorm > 0.22) {
          const lCol = sxOut >= cx ? Math.round(sxOut + 1.5) : Math.round(sxOut - v.label.length - 1);
          const lRow = Math.round(syOut);
          const labelLvl = Math.round(5 + depthNorm * 8);
          api.putText(lCol, lRow, v.label, v.fam === R ? R : P, labelLvl, 0.36 + depthNorm * 0.56, rzOut + 0.08);
        }
        // Subtle glow halo ring dot right underneath front nodes.
        if (persp > 1.02) {
          api.putZ(sxOut, syOut, rzOut + 0.02, '○', v.fam, Math.round(5 + depthNorm * 5), 0.35);
        }
      }

      // 6. Click/keyboard shockwave ring + pollen spark burst.
      if (waveAge < 1.8) {
        waveAge += state.reduced ? 0 : dt;
        const ringR = 0.25 + waveAge * 1.9;
        const ringAlpha = Math.max(0, 1 - waveAge / 1.45) * 0.72;
        if (ringAlpha > 0.03) {
          const rSteps = 44;
          for (let i = 0; i < rSteps; i++) {
            const a = (i / rSteps) * TWO_PI;
            project(Math.cos(a) * ringR, 0.06, Math.sin(a) * ringR, cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
            api.putZ(sxOut, syOut, rzOut + 0.2, i % 2 === 0 ? '✧' : '·', G, 13, ringAlpha);
          }
        }
      }

      for (let i = 0; i < MAX_SPARKS; i++) {
        if (!spActive[i]) continue;
        spLife[i] += state.reduced ? 0.08 : dt;
        if (spLife[i] >= spMaxLife[i]) {
          spActive[i] = 0;
          continue;
        }
        if (!state.reduced) {
          const drag = Math.exp(-dt * 1.85);
          spVX[i] *= drag;
          spVY[i] *= drag;
          spVZ[i] *= drag;
          spX[i] += spVX[i] * dt;
          spY[i] += spVY[i] * dt;
          spZ[i] += spVZ[i] * dt;
        }
        const prog = spLife[i] / spMaxLife[i];
        const fade = 1 - prog * prog;
        project(spX[i], spY[i], spZ[i], cy, sy, cp, sp, focal, cx, cyScr, scaleX, scaleY);
        const px = sxOut * api.cellW + (width - cols * api.cellW) * 0.5;
        const py = syOut * api.cellH + (height - rows * api.cellH) * 0.5;
        const ch = prog < 0.28 ? '✦' : prog < 0.65 ? '*' : '·';
        api.stamp(px, py, ch, spFam[i], Math.round(7 + fade * 8), fade, 0.75 + fade * 0.45);
      }
    },
    {
      palette: opts.palette || 'asoterik',
      mode: opts.mode || 'dark',
      cellW: 8.5,
      cellH: 13.5,
      fontSize: 11.5,
      globalPointer: true,
      interactive: true,
      fade: { shape: 'ellipse', rx: 0.51, ry: 0.51, inner: 0.48 },
      staticTime: 2.1,
      onTrigger: spawnPulse,
      fallbackText:
        '      · ✧ ·\n  ─ ( ✦ ◉ ✦ ) ─\n     · / | \\ ·\n   SHOSHO · TOTO',
    }
  );
}

// ── Scene 2: Interactive 3D ASCII "SHOSHO" Wordmark ─────────────────────────
const BITMAP_FONT = {
  S: [
    '.####.',
    '##..##',
    '##....',
    '.####.',
    '....##',
    '##..##',
    '.####.',
  ],
  H: [
    '##..##',
    '##..##',
    '##..##',
    '######',
    '##..##',
    '##..##',
    '##..##',
  ],
  O: [
    '.####.',
    '##..##',
    '##..##',
    '##..##',
    '##..##',
    '##..##',
    '.####.',
  ],
};

function createShoshoWordmark(container, opts = {}) {
  const word = 'SHOSHO';
  const charW = 6;
  const charH = 7;
  const gap = 2;
  const totalW = word.length * charW + (word.length - 1) * gap; // 46 cols
  const particles = [];

  for (let li = 0; li < word.length; li++) {
    const ch = word[li];
    const grid = BITMAP_FONT[ch];
    const xBase = li * (charW + gap);
    for (let gy = 0; gy < charH; gy++) {
      for (let gx = 0; gx < charW; gx++) {
        if (grid[gy][gx] !== '#') continue;
        // Determine whether voxel is an outer rim edge for rose bevel coloring.
        const nL = gx > 0 && grid[gy][gx - 1] === '#';
        const nR = gx < charW - 1 && grid[gy][gx + 1] === '#';
        const nU = gy > 0 && grid[gy - 1][gx] === '#';
        const nD = gy < charH - 1 && grid[gy + 1][gx] === '#';
        const isEdge = !(nL && nR && nU && nD);

        const hx = xBase + gx - totalW * 0.5 + 0.5;
        const hy = gy - charH * 0.5 + 0.5;
        const seed = particles.length * 1.618 + li * 7.3;

        particles.push({
          hx,
          hy,
          hz: 0,
          dx: 0,
          dy: 0,
          dz: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          isEdge,
          li,
          seed,
          heat: 0,
        });
      }
    }
  }

  let scatterAge = 99;
  function scatterBurst(state) {
    scatterAge = 0;
    const seed = state.pulseCount * 19.3 + state.time * 7.1;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ang = hash1(seed + i * 2.3) * TWO_PI;
      const spd = 12 + hash1(seed + i * 4.1) * 28;
      p.vx += Math.cos(ang) * spd;
      p.vy += Math.sin(ang) * spd * 0.72 - 3;
      p.vz += (hash1(seed + i * 5.7) - 0.35) * 18;
      p.heat = 1;
    }
  }

  return createAsciiCanvas(
    container,
    (api, state) => {
      const { cols, rows } = api;
      if (cols < 20 || rows < 6) return;
      const t = state.time;
      const dt = state.dt;
      if (scatterAge < 5 && !state.reduced) scatterAge += dt;

      // Fit wordmark cleanly inside container width & height.
      const scaleX = Math.max(0.75, Math.min(1.65, (cols * 0.86) / totalW));
      const scaleY = Math.max(0.85, Math.min(1.45, (rows * 0.64) / charH));
      const cx = cols * 0.5;
      const cy = rows * (rows >= 14 ? 0.45 : 0.5);

      const ptrCol = state.pointer.x * cols;
      const ptrRow = state.pointer.y * rows;
      const ptrActive = state.pointer.active && !state.reduced;
      const repulseR = Math.max(6, Math.min(13, cols * 0.14));
      const repulseR2 = repulseR * repulseR;

      // Subtle traveling horizontal ambient scan ticks.
      if (rows >= 10) {
        const scanRow = Math.round(cy + Math.sin(t * 0.8) * (rows * 0.28));
        for (let c = 4; c < cols - 4; c += 6) {
          if (hash1(c * 0.7 + Math.floor(t * 2)) > 0.78) {
            api.putZ(c, scanRow, -5, '·', M, 5, 0.32);
          }
        }
      }

      const springK = 36;
      const damping = 6.2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const waveZ = fastSin(p.hx * 0.16 - t * 2.1 + p.li * 0.35) * 1.15;
        const waveY = fastCos(p.hx * 0.12 - t * 1.45) * 0.22;

        const baseX = cx + p.hx * scaleX;
        const baseY = cy + (p.hy + waveY) * scaleY;

        if (!state.reduced) {
          // Hover pointer repulsion in grid space.
          if (ptrActive) {
            const ox = baseX + p.dx - ptrCol;
            const oy = baseY + p.dy - ptrRow;
            const d2 = ox * ox + oy * oy * 2.4;
            if (d2 < repulseR2 && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const f = (1 - d / repulseR);
              const push = f * f * 88 * dt;
              p.vx += (ox / d) * push;
              p.vy += (oy / d) * push * 0.58;
              p.vz += f * 22 * dt;
              p.heat = Math.min(1, p.heat + f * 0.45);
            }
          }

          // Harmonic spring return to crisp home alignment.
          p.vx += (-p.dx * springK - p.vx * damping) * dt;
          p.vy += (-p.dy * springK - p.vy * damping) * dt;
          p.vz += (-p.dz * springK - p.vz * damping) * dt;
          p.dx += p.vx * dt;
          p.dy += p.vy * dt;
          p.dz += p.vz * dt;
          p.heat *= Math.exp(-dt * 2.8);
        } else {
          p.dx *= 0.6;
          p.dy *= 0.6;
          p.dz *= 0.6;
          p.heat = scatterAge < 0.5 ? 0.8 : 0;
        }

        const fx = baseX + p.dx;
        const fy = baseY + p.dy;
        const fz = waveZ + p.dz;

        // 3D depth extrusion (back echo + rose mid bevel + frozen incandescent face).
        const depthOff = 0.72 + state.pointer.nx * 0.35;
        const yOff = 0.25 + state.pointer.ny * 0.22;

        // Layer 1: deep shadow back extrusion (Powder / Moss accent).
        api.putZ(fx + depthOff * 1.4, fy + yOff * 1.5, fz - 1.5, ':', P, 4 + Math.round(p.heat * 4), 0.45);

        // Layer 2: mid bevel extrusion (Hot Rose #F25AA8/#CC0074).
        const bevelFam = p.heat > 0.38 ? G : R;
        api.putZ(fx + depthOff * 0.7, fy + yOff * 0.75, fz - 0.7, p.isEdge ? '+' : '=', bevelFam, 8 + Math.round(p.heat * 6), 0.82);

        // Layer 3: razor-sharp front phosphor face (Frozen #D6FFFD / Gold heat flicker).
        const waveLit = Math.max(0, Math.min(1, (fz + 1.4) / 2.8));
        const faceFam = p.heat > 0.55 ? G : p.heat > 0.22 ? R : F;
        const faceChar =
          p.heat > 0.52 ? '✦' : p.isEdge ? (waveLit > 0.65 ? '@' : '#') : waveLit > 0.5 ? '▓' : '▒';
        const faceLvl = Math.round(10 + waveLit * 5 + p.heat * 3);
        api.putZ(fx, fy, fz + 0.5, faceChar, faceFam, faceLvl, 1);

        // Extra horizontal doubling when scaled wide so letters feel genuinely chunky and sculptural.
        if (scaleX >= 1.28) {
          api.putZ(fx + 0.8, fy, fz + 0.48, p.isEdge ? '%' : '▓', faceFam, Math.max(9, faceLvl - 1), 0.96);
        }
      }

      // Delicate subtitle anchor underneath wordmark when height permits.
      if (rows >= 14) {
        const sub = 'BY ASOTERIK  ·  APPLIED AI';
        const sc = Math.round(cx - sub.length * 0.5);
        const sr = Math.round(cy + charH * scaleY * 0.5 + 2.3);
        if (sr < rows - 1) {
          api.putText(sc, sr, sub, M, 9, 0.78, 3);
        }
      }
    },
    {
      palette: opts.palette || 'asoterik',
      mode: opts.mode || 'dark',
      cellW: 8,
      cellH: 13,
      fontSize: 11,
      interactive: true,
      fade: { shape: 'band', x: 0.1, y: 0.18 },
      staticTime: 1.9,
      onTrigger: scatterBurst,
      fallbackText: '  SHOSHO\n  BY ASOTERIK',
    }
  );
}

// ── Scene 3: Six Art-World Genre Horizon Bands ──────────────────────────────
function drawAiBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const ptrY = (state.pointer.ny || 0) * 1.1;
  const midY = rows * 0.52;
  const pulsePos = (t * 0.34) % 1;

  for (let c = 0; c < cols; c++) {
    const u = c / Math.max(1, cols - 1);
    const wave1 = fastSin(u * 10.5 - t * 1.6) * (rows * 0.24);
    const wave2 = fastCos(u * 17.0 + t * 1.1) * (rows * 0.12);
    const swell = Math.exp(-Math.pow((u - (0.5 + state.pointer.nx * 0.3)) * 3.5, 2)) * ptrY;

    // 3 interlaced harmonic neural waves receding in depth.
    for (let layer = 0; layer < 3; layer++) {
      const phase = layer * 1.75;
      const amp = 0.65 + layer * 0.24;
      const yPos = midY + (wave1 * amp + wave2 * (0.9 - layer * 0.2) + fastSin(u * 6 + phase - t * 0.9) * (rows * 0.11) + swell);
      const fam = layer === 0 ? F : layer === 1 ? R : M;
      const isNode = c % (7 + layer * 2) === 0;
      const distPulse = Math.abs(u - pulsePos);
      const synaptic = distPulse < 0.09 ? 1 - distPulse / 0.09 : 0;

      const lvl = Math.round(6 + (2 - layer) * 2 + synaptic * 7);
      const ch = isNode ? (synaptic > 0.4 ? '✦' : layer === 0 ? '◈' : '○') : synaptic > 0.5 ? '═' : '─';
      api.put(c, yPos, ch, synaptic > 0.55 ? F : fam, lvl, 0.48 + (2 - layer) * 0.18 + synaptic * 0.3);

      // Vertical synaptic filament connecting lattice layers sparsely.
      if (isNode && layer === 0) {
        const yBot = midY + wave1 * 1.13 + fastSin(u * 6 + 3.5 - t * 0.9) * (rows * 0.11);
        const y0 = Math.round(Math.min(yPos, yBot));
        const y1 = Math.round(Math.max(yPos, yBot));
        for (let rr = y0 + 1; rr < y1; rr++) {
          api.put(c, rr, '│', synaptic > 0.3 ? R : M, Math.round(4 + synaptic * 7), 0.42 + synaptic * 0.35);
        }
      }
    }
  }
}

function drawOpsBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const midY = rows * 0.5;
  const gate1 = Math.round(cols * 0.34);
  const gate2 = Math.round(cols * 0.64);
  const gate3 = Math.round(cols * 0.84);

  // Subtle calibrated horizontal tick ruler along top & bottom.
  for (let c = 2; c < cols - 2; c++) {
    if (c % 4 === 0) {
      api.put(c, 0, c % 16 === 0 ? '┼' : '╵', P, 7, 0.48);
      api.put(c, rows - 1, c % 16 === 0 ? '┼' : '╷', P, 7, 0.48);
    } else if (c % 2 === 0) {
      api.put(c, 0, '·', P, 4, 0.3);
      api.put(c, rows - 1, '·', P, 4, 0.3);
    }
  }

  // Vertical scoring / verification gates.
  const gates = [gate1, gate2, gate3];
  for (let gi = 0; gi < gates.length; gi++) {
    const gc = gates[gi];
    for (let r = 1; r < rows - 1; r++) {
      const ch = r === Math.round(midY) ? '┼' : r % 2 === 0 ? '│' : '·';
      api.put(gc, r, ch, gi === 2 ? R : G, 9, 0.58);
    }
  }

  // Converging domain signal streams funneling raw records (left) -> ranked shortlist (right).
  const tracks = Math.max(7, Math.min(13, rows + 3));
  for (let tr = 0; tr < tracks; tr++) {
    const norm = tr / (tracks - 1) - 0.5; // -0.5 .. 0.5
    const isHighSignal = Math.abs(norm) < 0.24;
    const isWinner = Math.abs(norm) < 0.08;
    const speed = 0.22 + hash1(tr * 3.1) * 0.25;
    const offset = hash1(tr * 9.7);

    for (let c = 0; c < cols; c++) {
      const u = c / Math.max(1, cols - 1);
      // Drop low-signal tracks gracefully at each scoring gate!
      if (!isHighSignal && u > 0.34 && hash1(tr * 13 + Math.floor(u * 6)) > 0.45) continue;
      if (!isWinner && u > 0.68 && tr % 2 === 0) continue;

      const squeeze = u < 0.34 ? 1 : u < 0.64 ? 1 - ((u - 0.34) / 0.3) * 0.55 : 0.45 - ((u - 0.64) / 0.36) * 0.25;
      const rPos = midY + norm * (rows - 2) * squeeze;
      const pulse = (u - t * speed + offset + 10) % 1;

      if (pulse < 0.08) {
        const fam = isWinner ? R : isHighSignal ? F : G;
        const ch = isWinner ? '▸' : isHighSignal ? '▪' : '·';
        api.put(c, rPos, ch, fam, isWinner ? 14 : 11, 0.94);
      } else if (c % 2 === 0 || isWinner) {
        const fam = isWinner ? F : isHighSignal ? F : P;
        const ch = u > 0.64 && isWinner ? '═' : u > 0.34 ? '─' : '·';
        api.put(c, rPos, ch, fam, isWinner ? 10 : 6, isWinner ? 0.8 : 0.48);
      }
    }
  }
}

function drawHospitalityBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const pxShift = (state.pointer.nx || 0) * 0.08;

  // 5 layered Himalayan ridge silhouettes (distant mist -> alpine pine -> terracotta foothills).
  const layers = [
    { yBase: 0.48, amp: 0.34, freq: 4.1, phase: 0.4, speed: 0.03, fam: P, fill: '·', edge: '^', parallax: 0.2 },
    { yBase: 0.58, amp: 0.32, freq: 5.7, phase: 1.9, speed: 0.05, fam: F, fill: ':', edge: '╱', parallax: 0.42 },
    { yBase: 0.68, amp: 0.28, freq: 6.8, phase: 3.1, speed: 0.07, fam: M, fill: '≈', edge: '▲', parallax: 0.64 },
    { yBase: 0.8, amp: 0.22, freq: 8.2, phase: 0.8, speed: 0.09, fam: R, fill: '░', edge: '─', parallax: 0.85 },
    { yBase: 0.91, amp: 0.14, freq: 10.0, phase: 4.4, speed: 0.11, fam: G, fill: '·', edge: '═', parallax: 1.0 },
  ];

  // Soft golden sunrise/beacon glow above the central Himalayan saddle.
  const sunC = cols * 0.58;
  const sunR = rows * 0.24;
  const glint = 0.72 + 0.28 * fastSin(t * 1.4);
  api.put(sunC, sunR, '✦', G, Math.round(11 + glint * 4), 0.92);
  api.put(sunC - 1, sunR, '·', G, 9, 0.55 * glint);
  api.put(sunC + 1, sunR, '·', G, 9, 0.55 * glint);

  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    let prevY = 0;
    for (let c = 0; c < cols; c++) {
      const u = c / Math.max(1, cols - 1) + pxShift * L.parallax + t * L.speed * 0.08;
      // Sharp mountain ridge profile using absolute-folded harmonic waves.
      const h1 = 1 - Math.abs(Math.sin(u * L.freq + L.phase));
      const h2 = 1 - Math.abs(Math.sin(u * L.freq * 2.13 + L.phase * 1.7));
      const h3 = Math.sin(u * L.freq * 3.9 + L.phase * 0.6) * 0.12;
      const elev = (h1 * 0.68 + h2 * 0.28 + h3);
      const ridgeRow = Math.max(0, Math.min(rows - 1, Math.round((L.yBase - elev * L.amp) * (rows - 1))));
      const slope = c > 0 ? ridgeRow - prevY : 0;
      prevY = ridgeRow;

      // Crisp crest glyph reflecting mountain slope.
      const crestChar = slope < 0 ? '╱' : slope > 0 ? '╲' : elev > 0.78 ? '^' : L.edge;
      const crestLvl = 9 + li;
      api.put(c, ridgeRow, crestChar, li === 0 && elev > 0.8 ? G : L.fam, crestLvl, 0.88);

      // Topographic contour hatching below crest.
      for (let r = ridgeRow + 1; r < rows; r++) {
        const d = r - ridgeRow;
        const contour = (d + li) % 2 === 0 ? L.fill : (c + r) % 3 === 0 ? '·' : '~';
        const lvl = Math.max(3, 8 + li - d);
        api.put(c, r, contour, L.fam, lvl, 0.44 + li * 0.1);
      }
    }
  }
}

function drawIndustrialBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const flueC = Math.round(cols * 0.5);
  const flueHalf = Math.max(2, Math.round(Math.min(5, cols * 0.04)));
  const kilnTop = Math.round(rows * 0.44);

  // Rising advected kiln heat plume above the chimney flue.
  for (let r = 0; r < kilnTop; r++) {
    const heightNorm = 1 - r / Math.max(1, kilnTop); // 0 at lip -> 1 at top
    const spread = flueHalf + heightNorm * (flueHalf * 2.8);
    const sway = fastSin(t * 2.2 - r * 0.72) * (heightNorm * 4.2);

    for (let c = Math.max(0, Math.floor(flueC + sway - spread)); c <= Math.min(cols - 1, Math.ceil(flueC + sway + spread)); c++) {
      const dist = Math.abs(c - (flueC + sway)) / spread;
      const turb = Math.sin(c * 0.55 - t * 3.1 + r * 0.9) * 0.5 + 0.5;
      const density = (1 - dist * dist) * (0.45 + turb * 0.55) * (1 - heightNorm * 0.52);
      if (density < 0.22) continue;

      const fam = heightNorm < 0.32 ? G : heightNorm < 0.65 ? R : F;
      const ch = heightNorm < 0.24 ? '▓' : heightNorm < 0.52 ? (turb > 0.5 ? '°' : '▒') : turb > 0.6 ? '~' : '·';
      api.put(c, r, ch, fam, Math.round(4 + density * 11), Math.min(0.95, density * 1.1));
    }
  }

  // Isometric running-bond brick lattice across lower courses.
  const brickW = 6;
  for (let r = kilnTop; r < rows; r++) {
    const course = r - kilnTop;
    const offset = (course % 2) * (brickW >> 1);
    const courseHeat = Math.exp(-course * 0.32);

    for (let c = 0; c < cols; c++) {
      const isFlueWall = Math.abs(c - flueC) <= flueHalf;
      const pos = (c + offset) % brickW;

      if (isFlueWall) {
        const edge = Math.abs(c - flueC) === flueHalf;
        const glow = course === 0 ? 1 : courseHeat * (0.75 + 0.25 * fastSin(t * 4.1 + c));
        const ch = edge ? '│' : course === 0 ? '═' : glow > 0.6 ? '▓' : '▒';
        api.put(c, r, ch, course === 0 ? G : R, Math.round(8 + glow * 7), 0.95);
        continue;
      }

      // Staggered running-bond brick joints + subtle traveling kiln wave.
      const wave = 0.5 + 0.5 * fastSin(c * 0.14 - t * 1.2 + course * 0.45);
      const fam = wave > 0.72 && courseHeat > 0.3 ? G : (c + course) % 5 === 0 ? M : R;
      const isJoint = pos === 0;
      const ch = isJoint ? '┼' : course % 2 === 0 && pos === 3 ? '░' : wave > 0.65 ? '═' : '─';
      const lvl = Math.round(5 + wave * 5 + courseHeat * 3);
      api.put(c, r, ch, isJoint ? F : fam, lvl, 0.56 + wave * 0.3);
    }
  }
}

function drawArchiveBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const cx = cols * 0.72;
  const cy = rows * 0.5;
  const aspect = api.cellW / api.cellH;
  const radiusY = Math.max(2.6, Math.min(rows * 0.42, 4.4));
  const radiusX = radiusY / aspect;

  // Flowing cyanotype archival waves & abstract manuscript diacritic stream.
  const scriptMarks = ['∘', '≈', '─', '·', '§', '⌒', '◇', '·'];
  for (let r = 0; r < rows; r++) {
    const rn = r / Math.max(1, rows - 1);
    for (let c = 0; c < cols; c++) {
      const u = c / Math.max(1, cols - 1);
      const w = fastSin(u * 12 + rn * 3.8 - t * 0.85) * 0.5 + fastCos(u * 6 - rn * 2.1 + t * 0.42) * 0.5;
      // Avoid cluttering right behind the brass compass rose.
      const dx = (c - cx) / Math.max(1, radiusX * 1.35);
      const dy = (r - cy) / Math.max(1, radiusY * 1.25);
      if (dx * dx + dy * dy < 1) continue;

      if (w > 0.35 && (c + r) % 2 === 0) {
        const isMark = hash1(Math.floor(c * 0.5 + t * 0.5) * 7.1 + r * 3.3) > 0.74;
        const ch = isMark ? scriptMarks[(c + r * 3) % scriptMarks.length] : '·';
        const fam = isMark ? (w > 0.65 ? P : G) : F;
        api.put(c, r, ch, fam, Math.round(4 + w * 8), 0.38 + w * 0.45);
      } else if (r % 2 === 0 && c % 8 === 0) {
        api.put(c, r, '─', F, 4, 0.25);
      }
    }
  }

  // Crisp brass compass rose anchored right-of-center.
  const ringSteps = 44;
  for (let i = 0; i < ringSteps; i++) {
    const a = (i / ringSteps) * TWO_PI;
    const x = cx + Math.cos(a) * radiusX;
    const y = cy + Math.sin(a) * radiusY;
    const isCard = i % 11 === 0;
    api.put(x, y, isCard ? '┼' : '·', isCard ? G : F, isCard ? 13 : 8, isCard ? 0.95 : 0.65);
  }

  // Cardinal markers N / E / S / W.
  api.put(cx, cy - radiusY - 0.8, 'N', P, 14, 0.95);
  api.put(cx, cy + radiusY + 0.8, 'S', P, 10, 0.75);
  api.put(cx + radiusX + 1.5, cy, 'E', P, 11, 0.8);
  api.put(cx - radiusX - 1.5, cy, 'W', P, 11, 0.8);

  // Gently drifting compass needle.
  const needleAng = -0.6 + fastSin(t * 0.75) * 0.42 + state.pointer.nx * 0.85;
  for (let k = -3; k <= 3; k++) {
    const frac = k / 3.4;
    const nx = cx + Math.cos(needleAng) * radiusX * frac;
    const ny = cy + Math.sin(needleAng) * radiusY * frac;
    const ch = k === 3 ? '▲' : k === 0 ? '◉' : '·';
    api.put(nx, ny, ch, k >= 0 ? G : F, k === 3 ? 15 : k === 0 ? 14 : 10, 0.96);
  }
}

function drawCinemaBand(api, state) {
  const { cols, rows } = api;
  const t = state.time;
  const scrollOffset = t * 8.5;

  // 35mm perforated sprocket tracks along top & bottom edges.
  for (let c = 0; c < cols; c++) {
    const slot = Math.floor(c + scrollOffset) % 6;
    const isSprocket = slot === 1 || slot === 2;
    api.put(c, 0, isSprocket ? '▪' : '─', isSprocket ? P : G, isSprocket ? 10 : 6, isSprocket ? 0.72 : 0.36);
    if (rows >= 5) {
      api.put(c, rows - 1, isSprocket ? '▪' : '─', isSprocket ? P : G, isSprocket ? 10 : 6, isSprocket ? 0.72 : 0.36);
    }
  }

  // Volumetric projector beam projecting left -> aperture iris right-of-center.
  const irisX = cols * 0.74;
  const irisY = rows * 0.5;
  const originX = cols * 0.08;
  const originY = rows * 0.5;

  for (let r = 1; r < rows - 1; r++) {
    for (let c = Math.max(0, Math.floor(originX)); c < Math.min(cols, Math.ceil(irisX)); c++) {
      const u = (c - originX) / Math.max(1, irisX - originX);
      const halfCone = 0.55 + u * (rows * 0.42);
      const dy = Math.abs(r - originY);
      if (dy > halfCone) continue;

      const falloff = (1 - dy / halfCone) * (0.28 + u * 0.55);
      const flicker = 0.9 + 0.1 * fastSin(t * 17.3 + c * 0.2);
      const mote = hash1(c * 2.1 + r * 5.7 + Math.floor(t * 3.5)) > 0.965;

      const fam = mote ? F : u > 0.65 ? G : M;
      const ch = mote ? '✦' : falloff > 0.55 ? '·' : '.';
      api.put(c, r, ch, fam, Math.round(mote ? 15 : 3 + falloff * flicker * 8), mote ? 0.96 : falloff * 0.62);
    }
  }

  // Breathing geometric multi-blade aperture iris.
  const aspect = api.cellW / api.cellH;
  const aperture = 0.78 + 0.18 * fastSin(t * 1.15) + state.pointer.nx * 0.08;
  const radY = Math.max(1.8, Math.min(rows * 0.34, 3.2)) * aperture;
  const radX = radY / aspect;

  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TWO_PI + t * 0.28;
    const x = irisX + Math.cos(a) * radX;
    const y = irisY + Math.sin(a) * radY;
    const isBlade = i % 6 === 0;
    api.put(x, y, isBlade ? '╱' : '·', isBlade ? G : F, isBlade ? 14 : 9, 0.94);
  }
  api.put(irisX, irisY, '◎', R, Math.round(11 + 3 * fastSin(t * 2.4)), 0.98);

  // Subtle crimson gate registration dot & frame ticks.
  const recOn = fastSin(t * 3.2) > -0.2;
  api.put(originX - 2, originY, '●', R, recOn ? 14 : 5, recOn ? 0.95 : 0.38);
}

const GENRE_CONFIG = {
  ai: { palette: 'asoterik', mode: 'dark', draw: drawAiBand },
  ops: { palette: 'ops', darkPalette: 'opsDark', mode: 'light', draw: drawOpsBand },
  hospitality: { palette: 'hospitality', darkPalette: 'hospitalityDark', mode: 'light', draw: drawHospitalityBand },
  industrial: { palette: 'industrial', mode: 'dark', draw: drawIndustrialBand },
  archive: { palette: 'archive', mode: 'dark', draw: drawArchiveBand },
  cinema: { palette: 'cinema', mode: 'dark', draw: drawCinemaBand },
};

function createGenreBand(container, variant = 'ai', modeOverride = '') {
  const cfg = GENRE_CONFIG[variant] || GENRE_CONFIG.ai;
  const resolvedMode = modeOverride === 'dark' || modeOverride === 'light' ? modeOverride : cfg.mode;
  const palette = resolvedMode === 'dark' && cfg.darkPalette ? cfg.darkPalette : cfg.palette;

  return createAsciiCanvas(container, cfg.draw, {
    palette,
    mode: resolvedMode,
    cellW: 8.5,
    cellH: 13.5,
    fontSize: 11,
    fade: { shape: 'band', x: 0.11, y: 0.2 },
    staticTime: 2.35,
  });
}

// ── Scene 4: Scroll-Bloom Inline Divider / Compass Accent ───────────────────
function createScrollBloom(container, opts = {}) {
  const mode = opts.mode || '';
  const variant = opts.variant || 'ai';
  const cfg = GENRE_CONFIG[variant] || GENRE_CONFIG.ai;
  const resolvedMode = mode === 'dark' || mode === 'light' ? mode : cfg.mode;
  const palette = resolvedMode === 'dark' && cfg.darkPalette ? cfg.darkPalette : cfg.palette;

  const instance = createAsciiCanvas(
    container,
    (api, state) => {
      const { cols, rows } = api;
      if (cols < 8 || rows < 1) return;
      const midR = Math.floor(rows * 0.5);
      const midC = cols * 0.5;
      const sp = state.scrollProgress;
      const spread = 0.24 + sp * 0.62 + (state.pointer.active ? 0.1 : 0);
      const halfSpan = Math.max(4, Math.floor(cols * 0.42 * spread));

      for (let d = 2; d <= halfSpan; d++) {
        const fade = 1 - d / (halfSpan + 1);
        const pulse = 0.5 + 0.5 * fastSin(state.time * 2.2 - d * 0.35);
        const ch = d % 6 === 0 ? '·' : '─';
        const lvl = Math.round(4 + fade * 7 + pulse * 2);
        api.put(midC - d, midR, ch, d % 6 === 0 ? F : M, lvl, 0.35 + fade * 0.55);
        api.put(midC + d, midR, ch, d % 6 === 0 ? F : M, lvl, 0.35 + fade * 0.55);
      }

      const bloomGlyph = sp > 0.68 ? '✦' : sp > 0.35 ? '◈' : '◇';
      const flank = sp > 0.55 ? '✧' : '·';
      api.put(midC, midR, bloomGlyph, G, 14, 1);
      api.put(midC - 2, midR, flank, R, 11, 0.85);
      api.put(midC + 2, midR, flank, R, 11, 0.85);
    },
    {
      palette,
      mode: resolvedMode,
      cellW: 9,
      cellH: 14,
      fontSize: 11.5,
      bloom: 'auto',
      fade: { shape: 'band', x: 0.16, y: 0.08 },
      staticTime: 1.2,
    }
  );

  // Lightweight passive scroll progress update (no layout animation, guarded cleanly).
  let ticking = false;
  let scrollDestroyed = false;
  function updateScroll() {
    ticking = false;
    if (scrollDestroyed) return;
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const p = 1 - (rect.top + rect.height * 0.5) / vh;
    instance.setScrollProgress(p);
  }
  function onScroll() {
    if (ticking || scrollDestroyed) return;
    ticking = true;
    requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  updateScroll();

  const origDestroy = instance.destroy;
  instance.destroy = () => {
    scrollDestroyed = true;
    window.removeEventListener('scroll', onScroll);
    origDestroy();
  };
  return instance;
}

// ── Accessible Markup Helper ────────────────────────────────────────────────
const DEFAULT_LABELS = {
  'hero-orrery': 'Interactive 3D ASCII botanical orrery representing Asoterik and six ventures. Move pointer to tilt, click or press Enter to pulse.',
  'shosho-wordmark': 'Interactive 3D ASCII SHOSHO wordmark sculpture. Hover or click to scatter and reassemble glyphs.',
  'scroll-bloom': 'Decorative ASCII botanical compass divider.',
  'genre-band:ai': 'Ambient ASCII neural lattice wave for AI and Ventures.',
  'genre-band:ops': 'Ambient ASCII converging domain signal stream and scoring gates.',
  'genre-band:hospitality': 'Ambient ASCII layered Himalayan topographic mountain ridges.',
  'genre-band:industrial': 'Ambient ASCII isometric brick-bond grid with rising kiln heat plume.',
  'genre-band:archive': 'Ambient ASCII cyanotype manuscript wave and brass compass rose.',
  'genre-band:cinema': 'Ambient ASCII 35mm perforated projector beam and aperture iris.',
};

/**
 * Return accessible `<figure class="ascii-stage" ...>` markup ready for hydration by `initAsciiScenes()`.
 */
export function renderAsciiMount(sceneName, { variant = 'ai', label = '', height = '', mode = '', className = '' } = {}) {
  const safeScene = escAttr(sceneName);
  const safeVariant = escAttr(variant);
  const isInteractive = sceneName === 'hero-orrery' || sceneName === 'shosho-wordmark';
  const defaultLabel =
    DEFAULT_LABELS[`${sceneName}:${variant}`] || DEFAULT_LABELS[sceneName] || 'Interactive ASCII visual canvas.';
  const ariaLabel = label === null ? '' : escAttr(label || defaultLabel);
  const roleAttrs = label === null ? 'aria-hidden="true"' : `role="img" aria-label="${ariaLabel}"`;
  const interactiveAttrs = isInteractive ? 'tabindex="0" data-ascii-interactive="true"' : '';
  const modeAttr = mode === 'dark' || mode === 'light' ? ` data-ascii-mode="${mode}"` : '';
  const safeH = sanitizeCssLength(height);
  const styleAttr = safeH ? ` style="--ascii-h:${escAttr(safeH)}"` : '';
  const classes = [
    'ascii-stage',
    `ascii-stage--${safeScene}`,
    sceneName === 'genre-band' ? `ascii-stage--${safeVariant}` : '',
    className ? escAttr(className) : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `<figure class="${classes}" data-ascii-scene="${safeScene}" data-ascii-variant="${safeVariant}"${modeAttr} ${roleAttrs} ${interactiveAttrs}${styleAttr}></figure>`;
}

// ── Auto-Mount & Lifecycle Controller ───────────────────────────────────────
const MOUNTED = new WeakMap();

export function initAsciiScenes(root = document) {
  const instances = [];
  const targets = new Set([
    ...root.querySelectorAll('[data-ascii-scene]'),
    ...root.querySelectorAll('[data-ascii-divider]'),
  ]);

  targets.forEach((el) => {
    if (MOUNTED.has(el)) return;
    const isDivider = el.hasAttribute('data-ascii-divider') && !el.hasAttribute('data-ascii-scene');
    const sceneName = isDivider ? 'scroll-bloom' : el.dataset.asciiScene;
    const variant = el.dataset.asciiVariant || el.dataset.asciiDivider || 'ai';
    const mode = el.dataset.asciiMode || '';

    let inst = null;
    if (sceneName === 'hero-orrery') {
      inst = createHeroOrrery(el, { mode: mode || 'dark' });
    } else if (sceneName === 'shosho-wordmark') {
      inst = createShoshoWordmark(el, { mode: mode || 'dark' });
    } else if (sceneName === 'genre-band') {
      inst = createGenreBand(el, variant, mode);
    } else if (sceneName === 'scroll-bloom') {
      inst = createScrollBloom(el, { variant, mode });
    }

    if (inst) {
      MOUNTED.set(el, inst);
      el.dataset.asciiMounted = 'true';
      instances.push(inst);
    }
  });

  function destroy() {
    for (const inst of instances) inst.destroy();
    instances.length = 0;
  }

  return { instances, destroy };
}
