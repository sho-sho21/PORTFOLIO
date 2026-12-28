// The night itself: sky, moon, fog, wet ground, torch and film grade, shared by every
// material. The heavy light (moon, lamps, bounce) is baked in Blender; this adds what has
// to move with the visitor. No shadow maps and no post-processing passes, so it stays cheap.
import * as THREE from 'three';

export const MOON = new THREE.Vector3(-0.612, 0.654, -0.443).normalize();
const LAMPS = 5;

/** One object, referenced by every material, so a value set here reaches them all. */
export const air = {
  time: { value: 0 },
  flash: { value: 0 }, // distant lightning, 0..1
  torch: { value: 0 },
  torchAt: { value: new THREE.Vector3() },
  torchDir: { value: new THREE.Vector3(0, 0, -1) },
  lamps: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -99, 0, 0)) },
};

export const NOISE = /* glsl */ `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`;

export const AIR = /* glsl */ `
  uniform float time, flash, torch; uniform vec3 torchAt, torchDir; uniform vec4 lamps[${LAMPS}];
  const vec3 MOON = vec3(${MOON.toArray().map((v) => v.toFixed(4)).join(',')});
  ${NOISE}
  vec3 skyBase(vec3 d){
    float h = max(d.y, 0.);
    vec3 c = mix(vec3(.034, .058, .072), vec3(.0065, .012, .018), smoothstep(0., .55, h));
    float m = max(dot(d, MOON), 0.);
    c += vec3(.10, .15, .19) * (pow(m, 6.) * .35 + pow(m, 40.) * .8);
    return c + vec3(.10, .14, .19) * flash * (1. - h);
  }
  // Fog that pools low and drifts, and glows where the moon is behind it.
  vec3 fogged(vec3 c, vec3 w){
    vec3 v = w - cameraPosition; float d = length(v); v /= d;
    float low = exp(-max(w.y - 1., 0.) * .26);
    float drift = noise(w.xz * .045 + vec2(time * .05, time * .02)) * .7 + noise(w.xz * .13 - time * .06) * .3;
    float layer = min(d, 9. / max(abs(v.y), .03)); // how much of the ray is really inside the low bank
    float f = 1. - exp(-(d * .0007 + layer * low * .021 * drift * drift));
    return mix(c, skyBase(normalize(vec3(v.x, .03, v.z))) * 1.15, min(f, .97));
  }
  // The torch: a real spotlight with a soft edge, used on foot.
  vec3 torchlight(vec3 w, vec3 n, vec3 albedo){
    vec3 l = torchAt - w; float d = length(l); l /= d;
    float s = dot(-l, torchDir);
    float cone = smoothstep(.86, .975, s) + smoothstep(.55, .95, s) * .12;
    return albedo * vec3(1., .93, .8) * (torch * cone * max(dot(n, l), 0.) * 5. / (1. + .32 * d + .055 * d * d));
  }
  // Film grade: cold shadows, soft shoulder, a dither that keeps dark gradients from banding.
  vec4 graded(vec3 c){
    c *= 1. + flash * .5;
    float l = dot(c, vec3(.3, .59, .11));
    c = mix(vec3(l), c, 1.1);
    c = c * (1. + .15 * c) / (1. + .22 * c);
    c = pow(max(c, 0.), vec3(1. / 2.2));
    c += vec3(-.006, .003, .008) * (1. - smoothstep(0., .4, l));
    return vec4(c + (hash(gl_FragCoord.xy + fract(time) * 61.) - .5) * .018, 1.);
  }`;

const VERT = 'varying vec2 u; varying vec3 w; varying vec3 n; varying vec3 a;';

/** Painted surfaces: baked light from a texture, plus live torch, fog and flicker. */
export const building = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, ...air },
  vertexColors: true,
  side: THREE.DoubleSide,
  vertexShader: `${VERT} void main(){ u = uv; a = color.rgb; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 u; varying vec3 w; varying vec3 a; ${AIR}
    void main(){
      vec3 c = pow(texture2D(map, u).rgb, vec3(2.2));
      vec3 n = normalize(cross(dFdx(w), dFdy(w)));
      float glow = step(a.r + a.g + a.b, .0005);
      // lit glass is never flat: brighter low down, uneven, and a few rooms have a bad bulb
      vec3 v = cameraPosition - w; float d = length(v); v /= d;
      float close = exp(-d * .035);
      vec2 wall = vec2(dot(w, normalize(cross(n, vec3(0., 1., .001)))), w.y);
      float upright = step(abs(n.y), .4);
      // brick courses, stone grain and rain streaks, computed here so they stay sharp at any distance
      float red = smoothstep(2.4, 3.4, a.r / (a.g + .001)) * step(.1, a.r) * upright * (1. - glow);
      vec2 b = wall / vec2(.44, .155); b.x += .5 * mod(floor(b.y), 2.); vec2 bf = abs(fract(b) - .5);
      vec2 fw = fwidth(wall / vec2(.44, .155)) + .015;
      float mortar = max(smoothstep(.47 - fw.x, .47 + fw.x, bf.x), smoothstep(.43 - fw.y, .43 + fw.y, bf.y));
      float brick = mix(.72 + .5 * hash(floor(b)), .42, mortar);
      vec2 flat2 = mix(w.xz, wall, upright);
      float grain = noise(flat2 * vec2(5., 5.)) * .5 + noise(flat2 * vec2(19., 17.)) * .5;
      float streak = noise(vec2(wall.x * 3.2, wall.y * .28));
      float detail = mix(1., mix(.62 + .76 * grain, brick * (.8 + .4 * grain), red) * mix(1., .72 + .5 * streak, upright), max(close, red * .75));
      c *= mix(detail * 1.28, 1., glow);
      float room = noise(vec2(w.x + w.z, w.y) * .9);
      float curtain = noise(vec2(wall.x * 5.5, wall.y * .5));
      float bulb = hash(floor(w.xz * .5)); 
      float bad = bulb > .93 ? .72 + .28 * step(.35, noise(vec2(time * 7., bulb * 90.))) : 1.;
      c *= mix(1., (.42 + .7 * room + .42 * curtain) * bad, glow);
      float rim = pow(1. - max(dot(n, v), 0.), 4.) * max(dot(n, MOON), 0.);
      c += vec3(.10, .14, .2) * rim * (1. - glow);
      if (torch > 0.) c += torchlight(w, n, (a * .75 + .012) * detail) * (1. - glow);
      gl_FragColor = graded(fogged(c, w));
    }`,
});

/** The ground: baked light, fine grain up close, puddles that mirror the sky and the lamps. */
export const ground = (map, albedo, few) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, alb: { value: albedo }, ...air },
  defines: { NEAR: few ? 3 : LAMPS },
  vertexShader: `${VERT} void main(){ u = uv; n = normalize(mat3(modelMatrix) * normal); vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`,
  fragmentShader: `uniform sampler2D map, alb; varying vec2 u; varying vec3 w; varying vec3 n; ${AIR}
    void main(){
      vec3 c = pow(texture2D(map, u).rgb, vec3(2.2));
      vec3 v = cameraPosition - w; float d = length(v); v /= d;
      float near = exp(-d * .06);
      float g1 = noise(w.xz * 9.), g2 = noise(w.xz * 31.);
      float g3 = noise(w.xz * 3.1), fine = exp(-d * .22);
      float grit = (g3 - .5) * .5 + (g1 - .5) * .45 * near + (g2 - .5) * .45 * fine;
      c *= 1. + grit * min(near * 1.6, 1.);
      vec3 N = normalize(n + vec3(g1 - .5, 0., noise(w.zx * 9. + 40.) - .5) * .55 * near);
      // water lies where the ground is flat
      float pool = smoothstep(.52, .66, noise(w.xz * .42) * .75 + noise(w.xz * 1.7) * .25) * smoothstep(.985, .998, n.y) * step(w.y, 9.);
      vec3 M = normalize(mix(N, vec3(0., 1., 0.), pool * .93) + vec3(noise(w.xz * 5. + time * 1.6) - .5, 0., noise(w.xz * 5. - time * 1.4) - .5) * .05 * pool);
      vec3 r = reflect(-v, M); r.y = abs(r.y);
      float fr = .03 + .97 * pow(1. - max(dot(M, v), 0.), 5.);
      c = mix(c, c * .45 + skyBase(r) * 1.6, pool * clamp(fr * 1.6 + .12, 0., .85));
      float shine = mix(38., 420., pool), gain = mix(.05, 1.5, pool);
      c += vec3(.55, .72, 1.) * pow(max(dot(r, MOON), 0.), shine) * gain * .5;
      for (int i = 0; i < NEAR; i++) {
        vec3 l = lamps[i].xyz - w; float e = length(l); l /= e;
        c += vec3(1., .55, .22) * pow(max(dot(r, l), 0.), shine * .6) * gain * lamps[i].w * 3. / (1. + e * .35);
      }
      if (torch > 0.) { vec3 al = pow(texture2D(alb, u).rgb, vec3(2.2)); c += torchlight(w, N, al * .8 * (1. + grit * 1.2)) + torch * vec3(1., .93, .8) * pow(max(dot(r, normalize(torchAt - w)), 0.), shine) * pool * .4; }
      gl_FragColor = graded(fogged(c, w));
    }`,
});

/** Trees, rocks, lamps, people, fish: light per vertex. `flat` keeps the facets under the torch. */
export const tinted = (extra = {}) => new THREE.ShaderMaterial({
  uniforms: { ...air },
  vertexColors: true,
  ...extra,
  vertexShader: `varying vec3 c; varying vec3 w; attribute float leg; attribute float gait;
    void main(){ c = color.rgb; vec4 q = vec4(position, 1.);
      #ifdef USE_INSTANCING
        #ifdef LEGS
          float s = sin(leg * gait * .55), k = cos(leg * gait * .55); q.yz = leg == 0. ? q.yz : vec2((q.y - .56) * k - q.z * s + .56, (q.y - .56) * s + q.z * k);
        #endif
        q = instanceMatrix * q;
      #endif
      q = modelMatrix * q; w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`,
  fragmentShader: `varying vec3 c; varying vec3 w; ${AIR}
    void main(){ vec3 k = c;
      if (torch > 0.) { vec3 n = normalize(cross(dFdx(w), dFdy(w))); float m = max(max(c.r, c.g), max(c.b, .004)); k += torchlight(w, n, mix(vec3(.2), c / m * .3, .7) * step(m, .6)); }
      gl_FragColor = graded(fogged(k, w)); }`,
});

/** Point the wet-ground highlights at the lamps closest to what is being looked at. */
export function nearLamps(list, at) {
  const ranked = list.map((p) => [p.distanceToSquared(at), p]).sort((a, b) => a[0] - b[0]);
  const edge = Math.sqrt(ranked[LAMPS]?.[0] ?? 1e4);
  air.lamps.value.forEach((v, i) => {
    const [d2, p] = ranked[i];
    v.set(p.x, p.y, p.z, THREE.MathUtils.clamp((edge - Math.sqrt(d2)) / (edge * 0.35), 0, 1)); // fades in, never pops
  });
}
