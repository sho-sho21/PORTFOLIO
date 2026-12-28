// Everything in the village that moves: sky, sea, koi, smoke, lamps, people, birds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { AIR, air, tinted } from './atmosphere.js';

export const v3 = (x, y, z) => new THREE.Vector3(x, z, -y); // Blender (z up) to three (y up)
export function sky() {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1400, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { ...air },
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; ${AIR}
        void main(){ vec3 n = normalize(d); vec3 c = skyBase(n);
          vec2 q = n.xz / (n.y + .4) * 46., i = floor(q), f = fract(q) - .5; // the little plus-sign stars from asoterik
          float plus = max(step(abs(f.x), .05) * step(abs(f.y), .2), step(abs(f.y), .05) * step(abs(f.x), .2));
          float stars = step(.94, hash(i)) * plus * smoothstep(.12, .5, n.y);
          float m = dot(n, MOON);
          vec2 k = n.xz / (n.y + .22) * 1.5 + time * .012;
          float cl = noise(k) * .5 + noise(k * 2.1 + 7.) * .28 + noise(k * 4.3 - time * .02) * .15 + noise(k * 9.) * .07;
          float cover = smoothstep(.42, .72, cl);
          vec3 disc = vec3(.95, 1., 1.05) * smoothstep(.99885, .99905, m) * (.72 + .5 * noise(n.xy * 60.));
          c += (vec3(.35, .45, .46) * stars + disc) * (1. - cover * .88);
          vec3 lit = vec3(.016, .025, .032) + vec3(.22, .29, .34) * pow(max(m, 0.), 9.) * (1.3 - cover) + vec3(.35, .42, .5) * flash * cl;
          c = mix(c, lit, cover * smoothstep(-.02, .2, n.y) * .85);
          gl_FragColor = graded(c); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}

const WATER_FRAG = /* glsl */ `
  uniform float calm; uniform sampler2D depth; uniform vec4 bounds; varying vec3 w; ${AIR}
  float wave(vec2 p){ return noise(p * .35 + time * .25) + .5 * noise(p * .9 - time * .32) + .25 * noise(p * 2.3 + time * .5); }
  void main(){
    vec3 v = normalize(cameraPosition - w); float dist = length(cameraPosition - w);
    float amp = mix(.42, .1, calm) / (1. + dist * .012); vec2 p = w.xz;
    float a = wave(p), b = wave(p + vec2(.35, 0.)), c = wave(p + vec2(0., .35));
    vec3 n = normalize(vec3((a - b) * amp * 3., 1., (a - c) * amp * 3.));
    float fr = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.);
    vec3 r = reflect(-v, n); r.y = abs(r.y);
    vec3 col = mix(vec3(.0025, .0085, .011), skyBase(r) * 1.25, clamp(fr, 0., .92));
    col += vec3(.7, .85, 1.) * (pow(max(dot(r, MOON), 0.), 180.) * 1.3 + pow(max(dot(r, MOON), 0.), 18.) * .035);
    for (int i = 0; i < 3; i++) { vec3 l = lamps[i].xyz - w; float e = length(l); col += vec3(1., .55, .22) * pow(max(dot(r, l / e), 0.), 120.) * lamps[i].w * 4. / (1. + e * .3); }
    if (calm < .5) {
      vec2 g = (vec2(p.x, -p.y) - bounds.xy) / bounds.zw;
      float h = (g.x > 0. && g.y > 0. && g.x < 1. && g.y < 1.) ? texture2D(depth, g).r : -9.;
      col = mix(col, vec3(.008, .034, .038), smoothstep(-3.4, -.2, h) * .6);
      float band = sin((h + .9) * 7. - time * 1.1 + a * 3.);
      col = mix(col, vec3(.10, .15, .17), smoothstep(-1.1, -.05, h) * smoothstep(.55, .9, band) * .5);
      col = mix(col, vec3(.13, .19, .21), smoothstep(-.22, .02, h) * .5);
    }
    gl_FragColor = graded(fogged(col, w));
  }`;
const WATER_VERT = 'varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }';

export function water(data) {
  const { n, h, x0, y0, step } = data.ground;
  // half floats filter everywhere, 32-bit floats do not
  const tex = new THREE.DataTexture(Uint16Array.from(h, (v) => THREE.DataUtils.toHalfFloat(v / 20)), n, n, THREE.RedFormat, THREE.HalfFloatType);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const make = (geo, calm) => {
    const m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG,
      uniforms: { ...air, calm: { value: calm }, depth: { value: tex }, bounds: { value: new THREE.Vector4(x0, y0, step * (n - 1), step * (n - 1)) } },
    }));
    return m;
  };
  const sea = make(new THREE.CircleGeometry(1300, 64), 0);
  const [px, py, pr, pl] = data.pond;
  const pond = make(new THREE.CircleGeometry(pr + 1.2, 40), 1);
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


export function koi(data) {
  const [px, py, pr, pl] = data.pond;
  const group = new THREE.Group();
  const skins = [['#f4efe6', '#F25AA8'], ['#f4efe6', '#e8622c'], ['#FFD66B', '#f0a030'], ['#f4efe6', '#CC0074'], ['#e8622c', '#f4efe6'], ['#D6FFFD', '#F25AA8'], ['#FFD66B', '#f4efe6']];
  const skin = tinted();
  const fish = skins.map(([a, b], i) => {
    const body = new THREE.SphereGeometry(0.5, 12, 8).scale(1.15, 0.24, 0.3);
    paint(body, (x, y, z) => [Math.sin(x * 9 + i * 2) + Math.cos(z * 14 + i) > 0.55 ? b : a, 0.3 + y * 0.5]);
    const tail = new THREE.ConeGeometry(0.26, 0.5, 4).rotateZ(-Math.PI / 2).scale(1, 0.2, 1).translate(-0.72, 0, 0);
    paint(tail, () => [b, 0.3]);
    const fin = new THREE.ConeGeometry(0.2, 0.36, 3).rotateX(Math.PI / 2).scale(1, 0.15, 2.6);
    paint(fin, () => [b, 0.28]);
    const m = new THREE.Mesh(mergeGeometries([body, tail, fin]), skin);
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
        float k = fract(position.x * 7.31 + position.z * 3.7); float bad = k > .82 ? .45 + .55 * step(.25, fract(sin(floor(time * 9.) * 12.9 + k * 78.) * 4375.)) * step(.2, fract(time * .13 + k)) + .1 : 1.; c = tint * bad * (.92 + .08 * sin(time * 2.1 + k * 60.)); gl_PointSize = min(size * px * projectionMatrix[1][1] / -q.z, 700.); }`,
    fragmentShader: 'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(1. - d, 0.), 2.6) * .5 + pow(max(1. - d, 0.), 9.) * .7; gl_FragColor = vec4(c * a, a); }',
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
        vec3 c = mix(vec3(.10, .12, .14), vec3(.26, .31, .35), clamp(.55 + p.y - p.x, 0., 1.)); gl_FragColor = vec4(c, b * a); }`,
  }));
  p.frustumCulled = false;
  return p;
}

/** Hooded figures doing the rounds with lanterns. One draw call for all of them. */
export function people(data, groundAt, count = 18) {
  const lines = data.paths.map((p) => p.map(([x, y]) => new THREE.Vector2(x, y)));
  const part = (geo, fn, leg = 0) => {
    const g = paint(geo.index ? geo.toNonIndexed() : geo, fn);
    g.setAttribute('leg', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(leg), 1));
    return g;
  };
  const coat = (x, y) => ['#2c3238', 0.35 + 0.35 * y];
  const geo = mergeGeometries([
    part(new THREE.CylinderGeometry(0.15, 0.36, 1.05, 9).translate(0, 0.95, 0), coat),
    part(new THREE.SphereGeometry(0.2, 10, 8).scale(1, 1.15, 1.1).translate(0, 1.58, 0), coat),
    part(new THREE.SphereGeometry(0.12, 8, 6).translate(0, 1.56, 0.12), () => ['#0a0b0c', 0.5]),
    part(new THREE.CapsuleGeometry(0.06, 0.4, 2, 6).rotateX(1.25).translate(0.26, 1.2, 0.22), coat),
    part(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 6).translate(0.26, 0.98, 0.46), () => ['#ffb45e', 1.25]),
    part(new THREE.CylinderGeometry(0.03, 0.1, 0.06, 6).translate(0.26, 1.11, 0.46), () => ['#101214', 1]),
    ...[-1, 1].map((s) => part(new THREE.CapsuleGeometry(0.075, 0.42, 2, 6).translate(s * 0.1, 0.3, 0), () => ['#14171b', 0.8], s)),
  ]);
  const gait = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  geo.setAttribute('gait', gait);
  const mesh = new THREE.InstancedMesh(geo, tinted({ defines: { LEGS: 1 } }), count);
  mesh.frustumCulled = false;
  const glow = halos(Array.from({ length: count }, () => ({ at: new THREE.Vector3(0, -50, 0), col: '#ff9d4a', size: 2.4 })), air.time);
  const walkers = Array.from({ length: count }, (_, i) => {
    const line = lines[i % lines.length];
    const len = [0];
    for (let k = 1; k < line.length; k++) len.push(len[k - 1] + line[k].distanceTo(line[k - 1]));
    return { line, len, total: len.at(-1), speed: 0.55 + (i % 4) * 0.12, off: i * 13.7, side: i % 2 ? 0.75 : -0.75, size: 0.95 + (i % 5) * 0.05 };
  });
  const o = new THREE.Object3D();
  const hand = new THREE.Vector3();
  return {
    mesh, glow,
    update(t) {
      walkers.forEach((w, i) => {
        const loop = (w.off + t * w.speed) % (w.total * 2);
        const back = loop > w.total;
        const d = back ? w.total * 2 - loop : loop;
        let k = 1;
        while (k < w.len.length - 1 && w.len[k] < d) k++;
        const a = w.line[k - 1], b = w.line[k], l = w.len[k] - w.len[k - 1];
        const f = (d - w.len[k - 1]) / l, dx = (b.x - a.x) / l, dy = (b.y - a.y) / l;
        const x = a.x + (b.x - a.x) * f - dy * w.side, y = a.y + (b.y - a.y) * f + dx * w.side;
        const s = Math.sin(t * w.speed * 5.6 + w.off);
        const gy = groundAt(x, -y);
        o.position.set(x, gy > 1.2 ? gy + Math.abs(s) * 0.04 : -50, -y); // not on the footbridge or in a building's steps
        o.rotation.y = Math.atan2(dx, -dy) + (back ? Math.PI : 0);
        o.scale.setScalar(w.size);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
        gait.setX(i, s);
        hand.set(0.26, 0.98, 0.46).applyMatrix4(o.matrix).toArray(glow.geometry.attributes.position.array, i * 3);
      });
      mesh.instanceMatrix.needsUpdate = gait.needsUpdate = glow.geometry.attributes.position.needsUpdate = true;
    },
  };
}

/** Fine rain, wrapped around the camera. The GPU does all the moving. */
export function rain(count) {
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(count * 6), e = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const v = [Math.random() * 44, Math.random() * 26, Math.random() * 44];
    p.set([...v, ...v], i * 6);
    e[i * 2 + 1] = 1;
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('end', new THREE.BufferAttribute(e, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...air },
    vertexShader: `attribute float end; uniform float time; varying float a;
      void main(){ vec3 box = vec3(44., 26., 44.); vec3 q = mod(position - vec3(time * 1.6, time * 19., time * .7) - cameraPosition, box) - box * .5;
        a = smoothstep(22., 6., length(q)) * smoothstep(.6, 2.5, length(q)) * (1. - end * .8);
        q += cameraPosition + vec3(.045, .55, .02) * end; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(.42, .52, .58) * a * .4, 1.); }',
  }));
  m.frustumCulled = false;
  return m;
}

export function birds(count = 13) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.35, 0, 0, -0.35, -1.1, 0, -0.1, 0, 0, 0.35, 1.1, 0, -0.1, 0, 0, -0.35]), 3));
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { time: { value: 0 } },
    vertexShader: 'uniform float time; void main(){ vec3 p = position; float o = instanceMatrix[3].x; p.y += abs(p.x) * sin(time * 8. + o) * .6; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.); }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(.03, .04, .05, 1.); }',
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
  paint(hull, (x, y) => (y > 0.3 ? ['#efe6d0', 0.12] : ['#CC0074', 0.08 + y * 0.08]));
  const deck = paint(new THREE.CylinderGeometry(0.82, 0.82, 0.04, 16).scale(1, 1, 2.3).translate(0, 0.42, 0), () => ['#9a6a43', 0.12]);
  const mast = paint(new THREE.CylinderGeometry(0.05, 0.05, 4, 6).translate(0, 2.3, 0.2), () => ['#5d3d28', 0.12]);
  const s = new THREE.BufferGeometry();
  s.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.9, 0.1, 0, 4.2, 0.1, 0.5, 0.95, -1.9, 0, 0.9, 0.1, 0.5, 0.95, -1.9, 0, 4.2, 0.1]), 3));
  s.computeVertexNormals();
  paint(s, (x, y) => ['#b9c7d6', 0.08 + y * 0.02]);
  const all = mergeGeometries([hull, deck, mast].map((q) => q.toNonIndexed()).concat(s));
  return new THREE.Mesh(all, tinted());
}

export function beam() {
  const g = new THREE.CylinderGeometry(0.5, 7, 60, 24, 1, true).translate(0, -30, 0).rotateZ(Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float k, e; void main(){ k = length(position) / 60.; vec3 q = (modelViewMatrix * vec4(position, 1.)).xyz; e = abs(dot(normalize(normalMatrix * normal), normalize(q))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float k, e; void main(){ gl_FragColor = vec4(vec3(1., .88, .6) * pow(max(1. - k, 0.), 1.4) * e * e * .42, 1.); }',
  });
  const a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, m);
  b.rotation.y = Math.PI;
  const r = new THREE.Group();
  r.add(a, b);
  return r;
}
