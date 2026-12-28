// Loads the Blender village (geometry + Cycles lightmaps) and assembles the scene.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { STOPS } from '../../content/village-stops.js';
import { sky, water, koi, halos, smoke, people, birds, boat, beam, v3 } from './life.js';

const BASE = import.meta.env.BASE_URL;
const LIT = ['terrain', 'hq', 'exchange', 'resume', 'lodge', 'toto', 'kiln', 'cinema', 'lighthouse', 'town'];

/** Lightmaps already hold final sRGB colour, so the shader only has to look them up. */
const baked = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform sampler2D map; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(map, u).rgb, 1.); }',
});
const tinted = () => new THREE.ShaderMaterial({
  vertexShader: 'attribute vec3 tone; varying vec3 c; void main(){ c = tone; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec3 c; void main(){ gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }',
});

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

export async function createWorld(renderer, { small, onProgress }) {
  const clock = { value: 0 };
  const scene = new THREE.Scene();
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_, n, all) => onProgress?.(n / Math.max(all, LIT.length + 2));
  const texLoader = new THREE.TextureLoader(manager);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadTex = async (name) => {
    const big = name === 'terrain' && (small || renderer.capabilities.maxTextureSize < 4096) ? '-2k' : '';
    const t = await texLoader.loadAsync(`${BASE}village/lm-${name}${big}.webp`);
    t.flipY = false;
    t.anisotropy = aniso;
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const [glb, data, ...maps] = await Promise.all([
    gltf.loadAsync(`${BASE}village/village.glb`),
    fetch(`${BASE}village/village.json`).then((r) => { if (!r.ok) throw new Error('village.json ' + r.status); return r.json(); }),
    ...LIT.map(loadTex),
  ]);

  const mesh = {};
  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = LIT.concat('flora', 'flower').find((n) => o.name.startsWith(n) || o.parent?.name.startsWith(n));
    mesh[name] = o;
    const i = LIT.indexOf(name);
    if (i >= 0) o.material = baked(maps[i]);
    else {
      o.geometry.setAttribute('tone', name === 'flower' ? petals(o.geometry) : o.geometry.attributes.color);
      o.geometry.deleteAttribute('color');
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

  const { sea, pond } = water(data, clock);
  const fish = koi(data);
  const folk = people(data, terrainAt, small ? 12 : 20);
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
    ...data.lamps.map(([x, y, z]) => ({ at: v3(x, y, z), col: '#ffb765', size: 3.2 })),
    { at: places.lighthouse.local(0, 1.5, 12), col: '#ffd98a', size: 9 },
    { at: v3(...data.flower), col: '#F25AA8', size: 7 },
    { at: places.lodge.local(1.6, -6, 0.6), col: '#ff8a3a', size: 4.5 },
    { at: places.kiln.local(0, 1.8, 17), col: '#ff7a2a', size: 5 },
    ...[-1, 1].map((s) => ({ at: places.hq.local(s * 2.4, -4.8, 4.2), col: '#F25AA8', size: 4 })),
  ], clock);
  const dome = sky();
  scene.add(dome, sea, pond, fish.group, folk.group, flock.mesh, sail, light, puffs, glows);

  /* clock on the résumé tower keeps Indian time */
  const hands = [[0.62, 0.11], [0.92, 0.07]].map(([len, w]) => {
    const h = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.04).translate(0, len / 2 - 0.1, 0), new THREE.MeshBasicMaterial({ color: '#20221B' }));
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
      fragmentShader: 'uniform sampler2D a, b; uniform float k, time; varying vec2 u; void main(){ vec3 c = mix(texture2D(a, u).rgb, texture2D(b, u).rgb, k); gl_FragColor = vec4(c * (1.08 + .04 * sin(time * 17.)), 1.); }',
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
    scene, clock, places, mesh, solid, terrainAt, boards, data, glows, puffs, backdrop: [dome, sea, glows, puffs, light, sail],
    setPixels(h) { glows.material.uniforms.px.value = puffs.material.uniforms.px.value = h / 2; },
    update(t) {
      clock.value = t;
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
