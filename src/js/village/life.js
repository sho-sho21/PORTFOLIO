// Everything in the village that moves: sky, sea, koi, smoke, lamps, people, birds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const v3 = (x, y, z) => new THREE.Vector3(x, z, -y); // Blender (z up) to three (y up)
const SKY_GLSL = /* glsl */ `
  vec3 skyCol(vec3 d){
    float h = clamp(d.y, 0., 1.);
    vec3 c = mix(vec3(.969,.725,.553), vec3(.898,.604,.647), smoothstep(0., .1, h));
    c = mix(c, vec3(.52,.50,.66), smoothstep(.08, .3, h));
    c = mix(c, vec3(.22,.29,.38), smoothstep(.26, .62, h));
    c = mix(c, vec3(.1255,.1333,.1059), smoothstep(.55, 1., h));
    float s = max(dot(d, normalize(vec3(-.72, .2, .55))), 0.);
    return c + vec3(1.,.62,.32) * (pow(s, 7.) * .22 + pow(s, 60.) * .35);
  }`;

export function sky() {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1400, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; ${SKY_GLSL}
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){ vec3 n = normalize(d); vec3 c = skyCol(n);
          vec2 q = n.xz / (n.y + .4) * 46., i = floor(q), f = fract(q) - .5; // the little plus-sign stars from asoterik
          float on = step(.93, hash(i)); float plus = max(step(abs(f.x), .05) * step(abs(f.y), .2), step(abs(f.y), .05) * step(abs(f.x), .2));
          c += vec3(.84, 1., .99) * on * plus * smoothstep(.22, .6, n.y) * .6;
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}

const WATER_FRAG = /* glsl */ `
  uniform float time, calm; uniform sampler2D ground; uniform vec4 bounds; uniform vec3 deep; varying vec3 w; ${SKY_GLSL}
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float wave(vec2 p){ return noise(p * .35 + time * .25) + .5 * noise(p * .9 - time * .32) + .25 * noise(p * 2.3 + time * .5); }
  void main(){
    vec3 v = normalize(cameraPosition - w); float dist = length(cameraPosition - w);
    float amp = mix(.30, .10, calm) / (1. + dist * .02) * smoothstep(420., 60., dist); vec2 p = w.xz;
    float a = wave(p), b = wave(p + vec2(.35, 0.)), c = wave(p + vec2(0., .35));
    vec3 n = normalize(vec3((a - b) * amp * 3., 1., (a - c) * amp * 3.));
    float fr = .04 + .96 * pow(1. - max(dot(n, v), 0.), 4.);
    vec3 r = reflect(-v, n); r.y = abs(r.y);
    vec3 col = mix(deep, skyCol(normalize(r)), clamp(fr, 0., .9));
    if (calm < .5) {
      vec2 g = (vec2(p.x, -p.y) - bounds.xy) / bounds.zw;
      float h = (g.x > 0. && g.y > 0. && g.x < 1. && g.y < 1.) ? texture2D(ground, g).r : -9.;
      col = mix(col, vec3(.16, .47, .47), smoothstep(-3.4, -.2, h) * .55);
      float band = sin((h + .9) * 7. - time * 1.1 + a * 3.);
      col = mix(col, vec3(.93, .95, .9), smoothstep(-1.1, -.05, h) * smoothstep(.55, .9, band) * .6);
      col = mix(col, vec3(.95, .96, .92), smoothstep(-.22, .02, h) * .55);
    }
    float haze = smoothstep(160., 900., dist);
    col = mix(col, skyCol(normalize(vec3(-v.x, .015, -v.z))), haze);
    gl_FragColor = vec4(col, 1.);
  }`;
const WATER_VERT = 'varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }';

export function water(data, clock) {
  const { n, h, x0, y0, step } = data.ground;
  const tex = new THREE.DataTexture(Float32Array.from(h, (v) => v / 20), n, n, THREE.RedFormat, THREE.FloatType);
  // half floats filter everywhere, 32-bit floats do not
  tex.image.data = Uint16Array.from(h, (v) => THREE.DataUtils.toHalfFloat(v / 20));
  tex.type = THREE.HalfFloatType;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const make = (geo, calm, deep) => {
    const m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
      uniforms: { time: clock, calm: { value: calm }, ground: { value: tex }, bounds: { value: new THREE.Vector4(x0, y0, step * (n - 1), step * (n - 1)) }, deep: { value: new THREE.Color().setRGB(...deep) } },
    }));
    return m;
  };
  const sea = make(new THREE.CircleGeometry(1300, 64), 0, [0.05, 0.2, 0.23]);
  const [px, py, pr, pl] = data.pond;
  const pond = make(new THREE.CircleGeometry(pr + 1.2, 40), 1, [0.05, 0.17, 0.17]);
  pond.material.transparent = true;
  pond.position.copy(v3(px, py, pl));
  return { sea, pond };
}

const paint = (geo, fn) => {
  const p = geo.attributes.position;
  const c = new Float32Array(p.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const k = fn(p.getX(i), p.getY(i), p.getZ(i));
    col.set(k[0]).multiplyScalar(k[1] ?? 1);
    c.set([col.r, col.g, col.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  geo.deleteAttribute('uv');
  return geo;
};
const vc = () => new THREE.MeshBasicMaterial({ vertexColors: true });

export function koi(data) {
  const [px, py, pr, pl] = data.pond;
  const group = new THREE.Group();
  const skins = [['#f4efe6', '#F25AA8'], ['#f4efe6', '#e8622c'], ['#FFD66B', '#f0a030'], ['#f4efe6', '#CC0074'], ['#e8622c', '#f4efe6'], ['#D6FFFD', '#F25AA8'], ['#FFD66B', '#f4efe6']];
  const fish = skins.map(([a, b], i) => {
    const body = new THREE.SphereGeometry(0.5, 12, 8).scale(1.15, 0.24, 0.3);
    paint(body, (x, y, z) => [Math.sin(x * 9 + i * 2) + Math.cos(z * 14 + i) > 0.55 ? b : a, 0.8 + y * 1.2]);
    const tail = new THREE.ConeGeometry(0.26, 0.5, 4).rotateZ(-Math.PI / 2).scale(1, 0.2, 1).translate(-0.72, 0, 0);
    paint(tail, () => [b, 0.9]);
    const fin = new THREE.ConeGeometry(0.2, 0.36, 3).rotateX(Math.PI / 2).scale(1, 0.15, 2.6);
    paint(fin, () => [b, 0.85]);
    const m = new THREE.Mesh(mergeGeometries([body, tail, fin]), vc());
    m.scale.setScalar(0.85 + (i % 3) * 0.18);
    group.add(m);
    return { m, r: pr * (0.28 + 0.09 * i), s: (i % 2 ? 1 : -1) * (0.16 + 0.03 * (i % 4)), o: i * 1.7 };
  });
  return {
    group,
    update(t) {
      for (const f of fish) {
        const a = f.o + t * f.s;
        const r = f.r + Math.sin(t * 0.4 + f.o) * 0.5;
        f.m.position.copy(v3(px + Math.cos(a) * r, py + Math.sin(a) * r, pl + 0.02));
        f.m.rotation.y = a + (f.s > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.sin(t * 5 + f.o) * 0.14;
      }
    },
  };
}

/** Soft glows: every street lamp, the letterbox sea light, the flower's heart. */
export function halos(list, clock) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap((l) => l.at.toArray())), 3));
  g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(list.flatMap((l) => new THREE.Color(l.col).convertLinearToSRGB().toArray())), 3));
  g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(list.map((l) => l.size)), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: clock, px: { value: 800 } },
    vertexShader: `attribute vec3 tint; attribute float size; uniform float px, time; varying vec3 c;
      void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); q.z += .5; gl_Position = projectionMatrix * q;
        c = tint * (.92 + .08 * sin(time * 2.1 + position.x * 9.)); gl_PointSize = min(size * px * projectionMatrix[1][1] / -q.z, 700.); }`,
    fragmentShader: 'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(1. - d, 0.), 2.6); gl_FragColor = vec4(c * a * .5, a); }',
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

export function smoke(sources, clock) {
  const per = 16;
  const pos = [], seed = [], look = [];
  sources.forEach((s, k) => {
    for (let i = 0; i < per; i++) {
      pos.push(...s.at.toArray());
      seed.push((i + 0.37 * k) / per);
      look.push(s.size, s.rise);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(seed), 1));
  g.setAttribute('look', new THREE.BufferAttribute(new Float32Array(look), 2));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: clock, px: { value: 800 } },
    vertexShader: `attribute float seed; attribute vec2 look; uniform float time, px; varying float a; varying float s;
      void main(){ float t = fract(time * .055 + seed); s = seed; vec3 q = position + vec3(t * t * 5. + sin(t * 9. + seed * 40.) * .5 * t, t * look.y, -t * 1.6);
        vec4 e = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * e; a = smoothstep(0., .1, t) * (1. - t) * .55;
        gl_PointSize = min(look.x * (.5 + t * 2.) * px * projectionMatrix[1][1] / -e.z, 500.); }`,
    fragmentShader: `varying float a; varying float s; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2.; float b = smoothstep(1., .15, d);
        vec3 c = mix(vec3(.55, .48, .56), vec3(.98, .84, .76), clamp(.55 - p.y - p.x, 0., 1.)); gl_FragColor = vec4(c, b * a); }`,
  }));
  p.frustumCulled = false;
  return p;
}

export function people(data, groundAt, count = 18) {
  const lines = data.paths.map((p) => p.map(([x, y]) => new THREE.Vector2(x, y)));
  const cols = ['#D6FFFD', '#F25AA8', '#FFD66B', '#8DBF5A', '#e8604c', '#5f86c9', '#efe6d0'];
  const skin = ['#8d5a3c', '#b97a52', '#d9a27a', '#6e452f'];
  const group = new THREE.Group();
  const walkers = Array.from({ length: count }, (_, i) => {
    const c = cols[i % cols.length];
    const body = paint(new THREE.CapsuleGeometry(0.2, 0.5, 3, 10).translate(0, 0.92, 0), (x, y) => [c, 0.5 + 0.35 * y]);
    const head = paint(new THREE.SphereGeometry(0.19, 12, 10).translate(0, 1.6, 0), (x, y) => [y > 1.63 - x * 0 ? '#2b201c' : skin[i % 4], 0.9]);
    const legs = [-1, 1].map((s) => paint(new THREE.CapsuleGeometry(0.075, 0.42, 2, 6).translate(s * 0.1, -0.24, 0), () => ['#2b2f4e', 0.75]));
    const m = new THREE.Group();
    m.add(new THREE.Mesh(mergeGeometries([body, head]), vc()));
    const leg = legs.map((l) => { const q = new THREE.Mesh(l, m.children[0].material); q.position.y = 0.56; m.add(q); return q; });
    const line = lines[i % lines.length];
    const len = [0];
    for (let k = 1; k < line.length; k++) len.push(len[k - 1] + line[k].distanceTo(line[k - 1]));
    m.scale.setScalar(0.92 + (i % 5) * 0.05);
    group.add(m);
    return { m, leg, line, len, total: len.at(-1), speed: 0.75 + (i % 4) * 0.16, off: i * 13.7, side: i % 2 ? 0.75 : -0.75 };
  });
  return {
    group,
    update(t) {
      for (const w of walkers) {
        const loop = (w.off + t * w.speed) % (w.total * 2);
        const back = loop > w.total;
        const d = back ? w.total * 2 - loop : loop;
        let k = 1;
        while (k < w.len.length - 1 && w.len[k] < d) k++;
        const a = w.line[k - 1], b = w.line[k];
        const f = (d - w.len[k - 1]) / (w.len[k] - w.len[k - 1]);
        const dx = (b.x - a.x) / (w.len[k] - w.len[k - 1]), dy = (b.y - a.y) / (w.len[k] - w.len[k - 1]);
        const x = a.x + (b.x - a.x) * f - dy * w.side, y = a.y + (b.y - a.y) * f + dx * w.side;
        const s = Math.sin(t * w.speed * 5.6 + w.off);
        const gy = groundAt(x, -y);
        w.m.visible = gy > 1.2; // not on the footbridge or in a building's steps
        w.m.position.set(x, gy + Math.abs(s) * 0.04, -y);
        w.m.rotation.y = Math.atan2(dx, -dy) + (back ? Math.PI : 0);
        w.leg[0].rotation.x = s * 0.55;
        w.leg[1].rotation.x = -s * 0.55;
      }
    },
  };
}

export function birds(count = 9) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.35, 0, 0, -0.35, -1.1, 0, -0.1, 0, 0, 0.35, 1.1, 0, -0.1, 0, 0, -0.35]), 3));
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { time: { value: 0 } },
    vertexShader: 'uniform float time; void main(){ vec3 p = position; float o = instanceMatrix[3].x; p.y += abs(p.x) * sin(time * 8. + o) * .6; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(.16, .15, .2, 1.); }',
  });
  const m = new THREE.InstancedMesh(g, mat, count);
  m.frustumCulled = false;
  const o = new THREE.Object3D();
  return {
    mesh: m,
    update(t) {
      mat.uniforms.time.value = t;
      for (let i = 0; i < count; i++) {
        const a = t * 0.09 + (i % 5) * 0.06 + (i > 4 ? 2.6 : 0);
        const r = 46 + (i % 3) * 3;
        o.position.set(Math.cos(a) * r, 25 + (i % 4) * 1.4 + Math.sin(t * 0.5 + i) * 0.8, Math.sin(a) * r - 6);
        o.rotation.y = -a;
        o.scale.setScalar(0.8);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    },
  };
}

export function boat() {
  const hull = new THREE.CylinderGeometry(0.95, 0.5, 0.8, 16, 1, false).scale(1, 1, 2.3);
  paint(hull, (x, y) => (y > 0.3 ? ['#efe6d0', 0.95] : ['#CC0074', 0.55 + y * 0.4]));
  const deck = paint(new THREE.CylinderGeometry(0.82, 0.82, 0.04, 16).scale(1, 1, 2.3).translate(0, 0.42, 0), () => ['#9a6a43', 0.7]);
  const mast = paint(new THREE.CylinderGeometry(0.05, 0.05, 4, 6).translate(0, 2.3, 0.2), () => ['#5d3d28', 0.9]);
  const s = new THREE.BufferGeometry();
  s.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.9, 0.1, 0, 4.2, 0.1, 0.5, 0.95, -1.9, 0, 0.9, 0.1, 0.5, 0.95, -1.9, 0, 4.2, 0.1]), 3));
  s.computeVertexNormals();
  paint(s, (x, y) => ['#fff3df', 0.72 + y * 0.06]);
  const all = mergeGeometries([hull, deck, mast].map((q) => q.toNonIndexed()).concat(s));
  return new THREE.Mesh(all, vc());
}

export function beam() {
  const g = new THREE.CylinderGeometry(0.5, 7, 60, 24, 1, true).translate(0, -30, 0).rotateZ(Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float k, e; void main(){ k = length(position) / 60.; vec3 q = (modelViewMatrix * vec4(position, 1.)).xyz; e = abs(dot(normalize(normalMatrix * normal), normalize(q))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float k, e; void main(){ gl_FragColor = vec4(vec3(1., .88, .6) * pow(max(1. - k, 0.), 1.6) * e * e * .3, 1.); }',
  });
  const a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, m);
  b.rotation.y = Math.PI;
  const r = new THREE.Group();
  r.add(a, b);
  return r;
}
