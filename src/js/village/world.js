// Loads the Blender village (geometry + Cycles lightmaps) and assembles the scene.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { STOPS } from '../../content/village-stops.js';
import { sky, water, koi, halos, smoke, people, birds, boat, beam, rain, v3 } from './life.js';
import { air, building, ground, tinted, nearLamps } from './atmosphere.js';

const BASE = import.meta.env.BASE_URL;
const LIT = ['terrain', 'hq', 'exchange', 'resume', 'lodge', 'toto', 'kiln', 'cinema', 'lighthouse', 'town'];

/** Frozen petals around a rose heart. */
const petals = (g) => {
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  const petal = new THREE.Color('#D6FFFD'), heart = new THREE.Color('#F25AA8');
  g.computeBoundingBox();
  const R = g.boundingBox.max.y;
  for (let i = 0; i < p.count; i++) (Math.hypot(p.getX(i), p.getY(i)) < R * 0.2 ? heart : petal).toArray(c, i * 3);
  return new THREE.BufferAttribute(c, 3);
};

export async function createWorld(renderer, { small, calm, onProgress }) {
  const clock = air.time;
  const scene = new THREE.Scene();
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_, n, all) => onProgress?.(n / Math.max(all, LIT.length + 3));
  const texLoader = new THREE.TextureLoader(manager);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadTex = async (name) => {
    const t = await texLoader.loadAsync(`${BASE}village/${name === 'albedo' ? '' : 'lm-'}${name}${small && name !== 'albedo' ? '-s' : ''}.webp`);
    t.flipY = false;
    t.anisotropy = aniso;
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const [glb, data, albedo, ...maps] = await Promise.all([
    gltf.loadAsync(`${BASE}village/village.glb`),
    fetch(`${BASE}village/village.json`).then((r) => { if (!r.ok) throw new Error('village.json ' + r.status); return r.json(); }),
    loadTex('albedo'),
    ...LIT.map(loadTex),
  ]);

  const mesh = {};
  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = LIT.concat('flora', 'flower').find((n) => o.name.startsWith(n) || o.parent?.name.startsWith(n));
    mesh[name] = o;
    const i = LIT.indexOf(name);
    if (name === 'terrain') {
      o.geometry.computeVertexNormals();
      o.material = ground(maps[i], albedo, small);
    } else if (i >= 0) o.material = building(maps[i]);
    else {
      if (name === 'flower') o.geometry.setAttribute('color', petals(o.geometry));
      o.material = tinted();
    }
  });
  scene.add(glb.scene);

  /* ground height */
  const G = data.ground;
  const terrainAt = (x, z) => {
    const u = Math.min(Math.max((x - G.x0) / G.step, 0), G.n - 1.001), v = Math.min(Math.max((-z - G.y0) / G.step, 0), G.n - 1.001);
    const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j;
    const at = (a, b) => G.h[b * G.n + a] / 20;
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
  };

  /* landmarks: local frame helpers */
  const places = {};
  for (const s of STOPS) {
    if (!s.cam) continue;
    const p = data.places[s.id];
    const c = Math.cos(p.rot), n = Math.sin(p.rot);
    const local = (x, y, z) => v3(p.x + x * c - y * n, p.y + x * n + y * c, p.z + z);
    places[s.id] = {
      ...s, rot: p.rot, pad: p.pad, local, mesh: mesh[s.id],
      at: v3(p.x, p.y, p.z),
      out: new THREE.Vector3(n, 0, c),
      right: new THREE.Vector3(c, 0, -n),
      door: local(s.door[0], -s.door[1], 2),
    };
  }

  const { sea, pond } = water(data);
  const fish = koi(data);
  const folk = people(data, terrainAt, small ? 10 : 18);
  const flock = birds();
  const sail = boat();
  const light = beam();
  light.position.copy(places.lighthouse.local(0, 1.5, 12.0));
  const kilnTop = places.kiln.local(0, 1.8, 17.4);
  const puffs = smoke([
    { at: kilnTop, size: 2.6, rise: 13 },
    { at: places.lodge.local(0.6, 1.5, 9.4), size: 1.2, rise: 7 },
    { at: places.lodge.local(6.8, 0.4, 7), size: 0.9, rise: 6 },
  ], clock);
  const glows = halos([
    ...data.lamps.map(([x, y, z]) => ({ at: v3(x, y, z), col: '#ffb765', size: 4.4 })),
    { at: places.lighthouse.local(0, 1.5, 12), col: '#ffd98a', size: 9 },
    { at: v3(...data.flower), col: '#F25AA8', size: 7 },
    { at: places.lodge.local(1.6, -6, 0.6), col: '#ff8a3a', size: 4.5 },
    { at: places.kiln.local(0, 1.8, 17), col: '#ff5a1c', size: 9 },
    { at: places.kiln.local(0, -4, 1.4), col: '#ff4a12', size: 9 },
    { at: places.cinema.local(-1.5, -5, 4), col: '#ffa040', size: 8 },
    { at: places.exchange.local(8.4, -1.6, 3), col: '#2fbf6a', size: 6 },
    { at: places.exchange.local(-7.5, -4, 5), col: '#4b93ff', size: 7 },
    { at: places.resume.local(0, -4, 8), col: '#ffcf8a', size: 5 },
    { at: places.toto.local(3.4, -4.6, 2), col: '#7fcf5a', size: 6 },
    { at: v3(0, -36.4, 5), col: '#F25AA8', size: 9 },
    ...[-1, 1].map((s) => ({ at: places.hq.local(s * 2.4, -4.8, 4.2), col: '#F25AA8', size: 4 })),
  ], clock);
  const dome = sky();
  const wet = calm ? null : rain(small ? 260 : 620);
  if (wet) scene.add(wet);
  const lampAt = data.lamps.map(([x, y, z]) => v3(x, y, z));
  let ranked = -1;
  scene.add(dome, sea, pond, fish.group, folk.mesh, folk.glow, flock.mesh, sail, light, puffs, glows);

  /* clock on the résumé tower keeps Indian time */
  const hands = [[0.62, 0.11], [0.92, 0.07]].map(([len, w]) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.04).translate(0, len / 2 - 0.1, 0), new THREE.MeshBasicMaterial({ color: '#0c0d0b' }));
    h.position.copy(places.resume.local(0, -3.79, 8));
    h.rotation.order = 'YXZ';
    h.rotation.y = places.resume.rot;
    scene.add(h);
    return h;
  });

  /* open-air screen plays the society's own films */
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.1, 3.66),
    new THREE.ShaderMaterial({
      uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, time: clock },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D a, b; uniform float k, time; varying vec2 u; void main(){ vec3 c = mix(texture2D(a, u).rgb, texture2D(b, u).rgb, k); c *= .82 + .06 * sin(u.y * 420.) ; vec2 e = u - .5; gl_FragColor = vec4(c * (1. - dot(e, e) * .9), 1.); }',
    }),
  );
  screen.position.copy(places.cinema.local(8.2, 0.95, 3.75));
  screen.rotation.y = places.cinema.rot;
  screen.visible = false;
  scene.add(screen);
  const reels = [];
  for (const f of ['film-afsanay', 'film-before-i-forget', 'film-rewind', 'film-frame-d']) {
    new THREE.TextureLoader().load(`${BASE}img/${f}-480.webp`, (t) => { reels.push(t); screen.visible = true; });
  }

  /* notice boards, only out while someone is on foot or in VR */
  const boards = new THREE.Group();
  boards.visible = false;
  scene.add(boards);

  const solid = ['town', ...Object.keys(places)].map((n) => mesh[n]);
  for (const m of solid) { m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); }
  const flower = mesh.flower;

  return {
    scene, clock, places, mesh, solid, terrainAt, boards, data, glows, puffs, backdrop: [dome, sea, glows, puffs, light, sail, folk.glow, ...(wet ? [wet] : [])],
    setPixels(h) { glows.material.uniforms.px.value = folk.glow.material.uniforms.px.value = puffs.material.uniforms.px.value = h / 2; },
    /** `eye` is where the visitor's attention is: the camera on foot, the subject while zooming. */
    update(t, eye) {
      clock.value = t % 3600;
      if (eye && t - ranked > 0.12) { ranked = t; nearLamps(lampAt, eye); }
      // a slow bloom of far-off lightning about every 25 s: one soft swell, never a strobe
      const bolt = t % 25.7;
      air.flash.value = calm || bolt > 1.6 ? 0 : Math.sin((bolt / 1.6) * Math.PI) ** 2 * 0.55;
      fish.update(t);
      folk.update(t);
      flock.update(t);
      flower.rotation.set(0, t * 0.35, 0);
      light.rotation.y = t * 0.5;
      const b = t * 0.05;
      sail.position.set(-20 + Math.cos(b) * 10, 0.25 + Math.sin(t * 1.1) * 0.08, 66 + Math.sin(b) * 5);
      sail.rotation.set(Math.sin(t * 0.9) * 0.04, -b + Math.PI, Math.sin(t * 0.7) * 0.05);
      const ist = (Date.now() / 1000 + 19800) % 43200;
      hands[0].rotation.z = (-ist / 43200) * Math.PI * 2;
      hands[1].rotation.z = (-(ist % 3600) / 3600) * Math.PI * 2;
      if (reels.length) {
        const u = screen.material.uniforms, q = t / 5;
        u.a.value = reels[Math.floor(q) % reels.length];
        u.b.value = reels[(Math.floor(q) + 1) % reels.length];
        u.k.value = THREE.MathUtils.smoothstep(q % 1, 0.86, 1);
      }
    },
  };
}
