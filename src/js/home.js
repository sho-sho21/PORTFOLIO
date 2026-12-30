import '../styles/village.css';
import '../styles/tour.css';
import * as THREE from 'three';
import { STOPS } from '../content/village-stops.js';
import { CONTACT_INTENTS, PROFILE } from '../content/site.js';
import { createWorld } from './village/world.js';
import { air } from './village/atmosphere.js';
import { createAscii } from './village/ascii.js';
import { createWalker, fillBoards, vrInput } from './village/walk.js';
import { initTours } from './core/tour.js';
import { createInterior, contactIntents } from './village/ui.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const { clamp, lerp } = THREE.MathUtils;
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
html.classList.add('is-booted');
initTours();
const LAST = STOPS.length - 1;
const indexOf = (id) => STOPS.findIndex((s) => s.id === id);

const canvas = $('[data-canvas]');
const opening = $('[data-opening]');
const hint = $('[data-hint]');
const pins = $$('[data-pin]');
const cards = $$('[data-card]');
const shelf = $$('.shelf__item');
const walkUi = $('[data-walk-ui]');
const doorBtn = $('[data-door]');

/* ── state ──────────────────────────────────────────────────────── */
let mode = 'zoom'; // zoom | walk
let p = 0, goal = 0; // position along the zoom, in stops
let orbit = { x: 0, y: 0, tx: 0, ty: 0 };
let near = { x: 0, y: 0, tx: 0, ty: 0 }; // pointer parallax
let inside = null, into = 0; // place being entered, and how far through the door
let lastInput = 0, settled = -1, base = 0; // base = the stop a scroll gesture began at
let torchOn = true;
let world, walker, renderer, camera, rig, ascii;
let W = innerWidth, H = innerHeight;
const move = { x: 0, y: 0 };
const keys = new Set();

const interior = createInterior({ reduced, onLeave() { inside = null; if (mode === 'zoom') showStop(Math.round(goal), true); } });
contactIntents(CONTACT_INTENTS, PROFILE);

/* ── what the page shows at each stop ───────────────────────────── */
function showStop(i, force) {
  if (i === settled && !force) return;
  settled = i;
  const s = STOPS[i];
  const walking = mode === 'walk';
  html.dataset.stop = walking ? 'walk' : s.id;
  opening.inert = i !== 0 || walking;
  opening.classList.toggle('is-on', i === 0 && !walking);
  for (const c of cards) {
    const on = !walking && !inside && c.dataset.card === s.id;
    c.hidden = false;
    c.inert = !on;
    c.classList.toggle('is-on', on);
  }
  for (const b of shelf) {
    const on = !walking && b.dataset.go === s.id;
    b.classList.toggle('is-on', on);
    if (on) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  }
  hint.textContent = walking
    ? coarse ? 'Left thumb walks, right thumb looks' : 'W A S D to walk, drag to look, F for the torch'
    : i === 0 ? (coarse ? 'Swipe up or pinch to zoom in' : 'Scroll to zoom in')
      : i === 1 ? (coarse ? 'Swipe sideways to turn, tap a building' : 'Drag to turn the island, click a building') : '';
  if (!walking) {
    const hash = i === 0 ? '' : '#' + s.hash;
    if (location.hash !== hash) history.replaceState(null, '', location.pathname + location.search + hash);
  }
}
function goTo(id) {
  if (mode === 'walk') stopWalking();
  goal = typeof id === 'number' ? clamp(id, 0, LAST) : indexOf(id);
  orbit.tx = orbit.ty = 0;
  lastInput = 0;
  if (reduced || !world) p = goal;
  showStop(goal);
}
function enter(id) {
  if (inside) return;
  inside = id;
  cards.forEach((c) => c.classList.remove('is-on'));
  if (reduced || !world || mode === 'walk') { into = mode === 'walk' ? 0 : 1; interior.show(id); }
}

/* ── camera ─────────────────────────────────────────────────────── */
const pose = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 40, sx: 0, sy: 0 };
const A = { pos: new THREE.Vector3(), look: new THREE.Vector3() }, Bp = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const tmp = new THREE.Vector3();

function stopPose(i, out) {
  const s = STOPS[i], tall = H > W;
  if (!s.cam) {
    const far = i === 0;
    const short = !tall && H < 480; // a phone on its side: leave the menu some sky
    const k = (far ? 1.5 : short ? 1.16 : 1) * (tall ? 1.42 : clamp(1.75 / (W / H), 1, 1.4));
    out.pos.set(14 * k, (far ? 66 : 70) * k, 6 + 124 * k - 6);
    out.look.set(tall ? 0 : 2, 0, -4);
    out.shift = far && !tall ? 0.2 : 0;
    out.lift = far && tall ? -0.13 : tall ? 0.02 : short ? -0.03 : 0.05;
    out.fov = 40;
    return out;
  }
  const q = world.places[s.id], [d, h, look, side] = s.cam;
  const k = tall ? 1.2 : clamp(1.5 / (W / H), 1, 1.35);
  out.pos.copy(q.at).addScaledVector(q.out, d * k).addScaledVector(q.right, side);
  out.pos.y += h * k;
  out.look.copy(q.at);
  out.look.y += look;
  out.shift = tall ? 0 : 0.15;
  out.lift = tall ? 0.13 : 0.06;
  out.fov = tall ? 56 : 42;
  return out;
}

function zoomCamera(dt, t) {
  const i = Math.min(Math.floor(p), LAST - 1), f = ease(clamp(p - i, 0, 1));
  stopPose(i, A);
  stopPose(i + 1, Bp);
  pose.look.lerpVectors(A.look, Bp.look, f);
  if (i < 1) { // sky to island is one straight zoom
    const from = A.pos.clone().sub(A.look), to = Bp.pos.clone().sub(Bp.look);
    const len = from.length() * Math.pow(to.length() / from.length(), f);
    pose.pos.copy(from.normalize().lerp(to.normalize(), f).normalize().multiplyScalar(len)).add(pose.look);
  } else {
    pose.pos.lerpVectors(A.pos, Bp.pos, f);
    pose.pos.y += Math.sin(Math.PI * f) * Math.min(24, A.pos.distanceTo(Bp.pos) * 0.36);
  }
  pose.fov = lerp(A.fov, Bp.fov, f);
  let sx = lerp(A.shift, Bp.shift, f), sy = lerp(A.lift, Bp.lift, f);

  const k = 1 - Math.exp(-dt * 6);
  orbit.x += (orbit.tx - orbit.x) * k;
  orbit.y += (orbit.ty - orbit.y) * k;
  near.x += (near.tx - near.x) * k * 0.5;
  near.y += (near.ty - near.y) * k * 0.5;
  const drift = reduced ? 0 : 1;
  const away = tmp.copy(pose.pos).sub(pose.look);
  const sph = new THREE.Spherical().setFromVector3(away);
  sph.theta += orbit.x + drift * (near.x * -0.06 + Math.sin(t * 0.17) * 0.018);
  sph.phi = clamp(sph.phi + orbit.y + drift * near.y * -0.03, 0.12, 1.5);
  pose.pos.setFromSpherical(sph).add(pose.look);
  pose.pos.y = Math.max(pose.pos.y, world.terrainAt(pose.pos.x, pose.pos.z) + 1.6);

  // through the door
  const goalIn = inside && mode === 'zoom' ? 1 : 0;
  into = reduced ? goalIn : clamp(into + (goalIn ? dt / 1.15 : -dt / 0.9), 0, 1);
  if (into > 0) {
    const place = world.places[STOPS[Math.round(goal)].id] || world.places.hq;
    const e = into * into * (3 - 2 * into);
    tmp.copy(place.door).addScaledVector(place.out, 1.2);
    pose.pos.lerp(tmp, e * 0.97);
    pose.look.lerp(place.door, Math.min(1, e * 1.6));
    sx *= 1 - e;
    sy *= 1 - e;
    if (inside && into > 0.72 && !interior.open) interior.show(inside);
  }
  camera.position.copy(pose.pos);
  camera.lookAt(pose.look);
  camera.fov = pose.fov;
  camera.setViewOffset(W, H, -sx * W, sy * H, W, H);
}

/* ── labels over the island ─────────────────────────────────────── */
function placePins() {
  const a = mode === 'zoom' && !inside ? clamp(1 - Math.abs(p - 1) * 3.2, 0, 1) : 0;
  $('[data-pins]').style.opacity = a;
  $('[data-pins]').classList.toggle('is-on', a > 0.6);
  if (!a) return;
  const put = [], roof = H > 480 ? 84 : 66;
  for (const el of pins) {
    const q = world.places[el.dataset.pin];
    const top = q.mesh.geometry.boundingBox.max.y;
    tmp.copy(q.at);
    tmp.y = q.mesh.localToWorld(new THREE.Vector3(0, top, 0)).y + (q.id === 'hq' ? 6 : 1.6);
    tmp.project(camera);
    // stay on the screen, below the menu, and off each other
    const w = (el.w ||= el.offsetWidth) + 6, h = (el.h ||= el.offsetHeight) + 4;
    const sx = (tmp.x + 1) / 2 * W, away = sx < -40 || sx > W + 40; // too far off to point at
    const x = clamp(sx, w / 2 + 4, W - w / 2 - 4);
    const own = Math.max((1 - tmp.y) / 2 * H, roof + h);
    let y = own;
    for (let i = 0; i < 4; i++) {
      const hit = put.find((o) => Math.abs(o.x - x) < (o.w + w) / 2 && Math.abs(o.y - y) < h);
      if (!hit) break;
      y = hit.y + h;
    }
    const gone = away || y - own > h * 1.5;
    el.style.visibility = gone ? 'hidden' : '';
    if (!gone) put.push({ x, y, w });
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
  }
}

/* ── walking ────────────────────────────────────────────────────── */
function startWalking() {
  if (!world || inside) return;
  fillBoards(world);
  world.boards.visible = true;
  const s = STOPS[Math.round(p)];
  const q = s.cam && world.places[s.id];
  if (q) {
    const at = q.door.clone().addScaledVector(q.out, q.pad * 0.95);
    if (world.terrainAt(at.x, at.z) < 0.6) at.copy(q.door).addScaledVector(q.out, 6.5);
    walker.start(at, q.rot);
  } else walker.start(new THREE.Vector3(0, 0, 45), 0);
  mode = 'walk';
  html.classList.add('is-walking');
  walkUi.hidden = false;
  camera.clearViewOffset();
  showStop(Math.round(p), true);
  canvas.focus({ preventScroll: true });
}
function stopWalking() {
  const q = walker.nearest(60);
  mode = 'zoom';
  keys.clear();
  move.x = move.y = 0;
  world.boards.visible = false;
  html.classList.remove('is-walking');
  walkUi.hidden = true;
  goal = q ? indexOf(q.id) : 1;
  p = goal;
  showStop(goal, true);
}
function walkCamera(dt) {
  const kx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const ky = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const v = { x: clamp(kx + move.x, -1, 1), y: clamp(ky + move.y, -1, 1) };
  if (inside) v.x = v.y = 0;
  walker.step(dt, v, keys.has('ShiftLeft') || keys.has('ShiftRight'));
  walker.apply(reduced);
  camera.fov = H > W ? 72 : 60;
  camera.updateProjectionMatrix();
  const q = !inside && walker.nearest();
  if (q) {
    const label = `${STOPS[indexOf(q.id)].enter}: ${STOPS[indexOf(q.id)].title}`;
    if (doorBtn.textContent !== label) doorBtn.textContent = label;
    doorBtn.dataset.id = q.id;
  }
  doorBtn.hidden = !q;
}

/* ── input ──────────────────────────────────────────────────────── */
function bump(d) {
  if (Math.abs(goal - p) > 0.85) return;
  if (!lastInput) base = Math.round(goal);
  goal = clamp(goal + d, 0, LAST);
  lastInput = performance.now();
  orbit.tx *= 0.9;
  orbit.ty *= 0.9;
}
/** When scrolling pauses, glide on to a stop. Even one click of the wheel moves you along. */
function rest() {
  const d = goal - base;
  goal = clamp(base + Math.sign(d) * Math.max(0, Math.ceil(Math.abs(d) - 0.15)), 0, LAST);
  lastInput = 0;
}
addEventListener('wheel', (e) => {
  e.preventDefault();
  const dy = clamp(e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY, -160, 160);
  if (interior.open) return interior.wheel(dy, performance.now());
  if (inside || mode === 'walk') return;
  bump(e.ctrlKey ? -dy * 0.012 : dy * 0.0021);
}, { passive: false });

const touches = new Map();
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  drag = { x0: e.clientX, y0: e.clientY, moved: false, axis: null, spread: 0 };
  html.classList.add('is-dragging');
});
canvas.addEventListener('pointermove', (e) => {
  near.tx = (e.clientX / W) * 2 - 1;
  near.ty = (e.clientY / H) * 2 - 1;
  const was = touches.get(e.pointerId);
  if (!was || !drag) return;
  const dx = e.clientX - was.x, dy = e.clientY - was.y;
  was.x = e.clientX;
  was.y = e.clientY;
  if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 7) drag.moved = true;
  if (mode === 'walk') return walker.look(dx * 0.0042, dy * 0.0036);
  if (touches.size === 2) {
    const [a, b] = [...touches.values()];
    const s = Math.hypot(a.x - b.x, a.y - b.y);
    if (drag.spread) bump((s - drag.spread) * 0.0055);
    drag.spread = s;
    drag.moved = true;
    return;
  }
  if (!drag.moved || inside) return;
  if (e.pointerType !== 'mouse') {
    drag.axis ||= Math.abs(e.clientX - drag.x0) > Math.abs(e.clientY - drag.y0) ? 'x' : 'y';
    if (drag.axis === 'y') return bump(-dy * 0.0042);
    orbit.tx -= dx * 0.006;
  } else {
    orbit.tx -= dx * 0.0045;
    orbit.ty -= dy * 0.003;
  }
  const lim = Math.round(goal) < 2 ? Infinity : 0.95;
  orbit.tx = clamp(orbit.tx, -lim, lim);
  orbit.ty = clamp(orbit.ty, -0.5, 0.35);
});
const ray = new THREE.Raycaster();
function pick(e) {
  ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), camera);
  const hit = ray.intersectObjects([...Object.values(world.places).map((q) => q.mesh), world.mesh.terrain, world.mesh.town], false)[0];
  return hit && Object.values(world.places).find((q) => q.mesh === hit.object);
}
const lift = (e) => {
  if (!touches.delete(e.pointerId)) return;
  if (!touches.size) html.classList.remove('is-dragging');
  if (drag) drag.spread = 0;
  if (e.type === 'pointerup' && drag && !drag.moved && !touches.size && world && !inside) {
    const q = pick(e);
    if (q && mode === 'walk') { if (walker.nearest()?.id === q.id) enter(q.id); }
    else if (q && Math.round(goal) === indexOf(q.id)) enter(q.id);
    else if (q && Math.round(goal) > 0) goTo(q.id);
    else if (mode === 'zoom' && Math.round(goal) === 0) goTo('island');
  }
};
canvas.addEventListener('pointerup', lift);
canvas.addEventListener('pointercancel', lift);

// swipes inside a building
let swipe = null;
addEventListener('touchstart', (e) => { swipe = interior.open && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
addEventListener('touchend', (e) => {
  if (!swipe || !interior.open) return;
  const dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
  if (Math.abs(d) > 40) interior.wheel(-Math.sign(d) * 60, performance.now());
}, { passive: true });
addEventListener('gesturestart', (e) => e.preventDefault());

const WALK = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'];
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onControl = e.target.closest?.('a,button');
  if (interior.open) {
    if (e.key === 'Escape') { e.preventDefault(); interior.hide(); }
    else if (e.key === 'Tab') interior.trap(e);
    else if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); interior.step(1, true); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); interior.step(-1, true); }
    return;
  }
  if (inside) return;
  if (mode === 'walk') {
    if (WALK.includes(e.code)) { keys.add(e.code); e.preventDefault(); }
    else if (e.code === 'KeyF') toggleTorch();
    else if (e.key === 'Escape') stopWalking();
    else if ((e.key === 'Enter' || e.code === 'KeyE') && !onControl && !doorBtn.hidden) { e.preventDefault(); enter(doorBtn.dataset.id); } // or the same press would hit Leave
    return;
  }
  const at = Math.round(goal);
  if (['ArrowDown', 'ArrowRight', 'PageDown', '+', '='].includes(e.key) || (e.key === ' ' && !onControl)) { e.preventDefault(); goTo(at + 1); }
  else if (['ArrowUp', 'ArrowLeft', 'PageUp', '-'].includes(e.key)) { e.preventDefault(); goTo(at - 1); }
  else if (e.key === 'Home') goTo(0);
  else if (e.key === 'End') goTo(LAST);
  else if (e.key === 'Escape') goTo('island');
  else if (e.key === 'Enter' && !onControl && STOPS[at].cam) { e.preventDefault(); enter(STOPS[at].id); }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.go) { if (interior.open) interior.hide(); goTo(d.go); }
  else if (d.pin) goTo(d.pin);
  else if (d.enter) enter(d.enter);
  else if ('leave' in d) interior.hide();
  else if ('roomGo' in d) interior.goTour();
  else if ('roomNext' in d) interior.next();
  else if ('roomPrev' in d) interior.prev();
  else if ('walk' in d) (mode === 'walk' ? stopWalking : startWalking)();
  else if ('torch' in d) toggleTorch();
  else if ('walkExit' in d) stopWalking();
  else if ('door' in d) enter(d.id);
});

const stick = $('[data-stick]');
const knob = $('i', stick);
const onStick = (e) => {
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  move.x = x;
  move.y = -y;
  knob.style.transform = `translate(${x * 34}px,${y * 34}px)`;
};
stick.addEventListener('pointerdown', (e) => { stick.setPointerCapture(e.pointerId); onStick(e); });
stick.addEventListener('pointermove', (e) => { if (stick.hasPointerCapture(e.pointerId)) onStick(e); });
const offStick = () => { move.x = move.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', offStick);
stick.addEventListener('pointercancel', offStick);

/* ── running it ─────────────────────────────────────────────────── */
let ratio = Math.min(devicePixelRatio || 1, 1.5);
function resize() {
  for (const el of pins) el.w = el.h = 0;
  W = innerWidth;
  H = innerHeight;
  renderer.setPixelRatio(ratio);
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
  ascii.resize(W, H);
  world.setPixels(H * ratio);
  interior.resize();
}
const timer = { last: 0, slow: 0, n: 0, sum: 0 };
const centre = new THREE.Vector2();
const vrState = {};
function frame(now) {
  const t = now / 1000;
  const real = t - timer.last;
  const dt = Math.min(real, 0.05);
  timer.last = t;
  interior.tick(dt);
  if (renderer.xr.isPresenting) {
    const { move: m, turn } = vrInput(renderer.xr.getSession(), vrState);
    if (turn) walker.turn(turn);
    const head = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y;
    walker.step(dt, m, false, walker.yaw + head);
    walker.applyRig();
    shineTorch(dt);
    world.update(t, rig.position);
    renderer.render(world.scene, camera);
    return;
  }
  // nothing behind an open building is visible, so let the phone rest
  if (interior.open && (into === 1 || mode === 'walk')) return;

  if (mode === 'zoom') {
    if (lastInput && now - lastInput > 260) rest();
    p = reduced ? goal : p + (goal - p) * (1 - Math.exp(-dt * (Math.abs(goal - p) > 1.2 ? 1.9 : 3.4)));
    if (Math.abs(goal - p) < 0.0004) p = goal;
    if (!inside) showStop(Math.round(lastInput ? p : goal)); // on the way somewhere, name the destination, not what it passes
    zoomCamera(dt, t);
  } else walkCamera(dt);
  shineTorch(dt);
  world.update(t, mode === 'walk' ? camera.position : pose.look);
  renderer.render(world.scene, camera);
  if (mode === 'zoom' && p < 0.96) {
    tmp.set(0, 4, -8).project(camera);
    centre.set((tmp.x + 1) / 2, (tmp.y + 1) / 2);
    ascii.render(world.scene, camera, clamp((p - 0.1) / 0.8, 0, 1), t, centre, world.backdrop);
  }
  placePins();

  // step the resolution down if this device cannot keep up
  if (real < 0.25 && document.visibilityState === 'visible') { timer.sum += real; timer.n++; }
  if (timer.n === 90) {
    if (timer.sum / 90 > 0.026 && ratio > 1) { ratio = Math.max(1, ratio * 0.78); resize(); }
    timer.n = timer.sum = 0;
  }
}

/** The torch follows the eyes a beat late, the way a hand does. */
const beamTo = new THREE.Vector3();
function shineTorch(dt) {
  const vr = renderer.xr.isPresenting;
  const on = torchOn && (vr || mode === 'walk') ? 1 : 0;
  air.torch.value = Math.abs(on - air.torch.value) < 0.01 ? on : air.torch.value + (on - air.torch.value) * Math.min(1, dt * 7);
  if (!air.torch.value) return;
  camera.updateMatrixWorld();
  camera.getWorldPosition(air.torchAt.value);
  camera.getWorldDirection(beamTo);
  air.torchDir.value.lerp(beamTo, reduced ? 1 : 1 - Math.exp(-dt * 9)).normalize();
  air.torchAt.value.y -= 0.25;
}
function toggleTorch() { torchOn = !torchOn; $('[data-torch]').setAttribute('aria-pressed', torchOn); }

async function vrButton() {
  const b = $('[data-vr]');
  if (!(await navigator.xr?.isSessionSupported?.('immersive-vr').catch(() => false))) return;
  b.hidden = false;
  html.classList.add('has-vr');
  b.addEventListener('click', async () => {
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    session.addEventListener('end', () => { rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); resize(); });
    camera.position.set(0, 0, 0);
    await renderer.xr.setSession(session);
  });
}

const load = $('[data-load]');
function flat(err) {
  // no WebGL, or the model did not arrive: a still of the village stands in and everything else works
  if (err) console.warn('Village 3D unavailable, showing the still.', err.message);
  html.classList.add('is-flat');
  load.hidden = true;
  const img = new Image();
  img.src = `${import.meta.env.BASE_URL}village/poster.webp`;
  img.alt = '';
  img.className = 'world__poster';
  $('[data-world-root]').prepend(img);
  canvas.hidden = true;
  p = goal;
  const loop = (now) => { interior.tick(Math.min((now - timer.last) / 1000, 0.05)); timer.last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  addEventListener('resize', () => interior.resize());
  // without the camera, the wheel steps from stop to stop
  setInterval(() => { if (lastInput && performance.now() - lastInput > 200) { rest(); goTo(goal); } }, 120);
}

try { sessionStorage.removeItem('st-nav'); } catch { /* storage may be blocked */ }
const startAt = STOPS.findIndex((s) => '#' + s.hash === location.hash);
if (startAt > 0) p = goal = startAt;
showStop(goal);
addEventListener('hashchange', () => { const i = STOPS.findIndex((s) => '#' + s.hash === location.hash); if (i >= 0 && i !== Math.round(goal)) goTo(i); });

(async () => {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    return flat(err);
  }
  try {
    renderer.xr.enabled = true;
    camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 3000);
    rig = new THREE.Group();
    rig.add(camera);
    const bar = $('[data-load-bar]');
    world = await createWorld(renderer, { small: coarse || Math.min(W, H) < 700 || (navigator.deviceMemory || 8) <= 4, calm: reduced, onProgress: (k) => { bar.style.transform = `scaleX(${k})`; } });
    world.scene.add(rig);
    walker = createWalker(world, camera, rig);
    ascii = createAscii(renderer);
    resize();
    addEventListener('resize', resize);
    timer.last = performance.now() / 1000;
    renderer.setAnimationLoop(frame);
    html.classList.add('is-ready');
    load.hidden = true;
    $('[data-walk]').hidden = false;
    vrButton();
  } catch (err) {
    renderer.setAnimationLoop(null);
    world = null;
    flat(err);
  }
})();
