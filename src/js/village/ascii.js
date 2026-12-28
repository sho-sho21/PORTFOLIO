// The Asoterik opening: the live village drawn in glowing characters. As you zoom,
// a six-petal aperture (their flower) opens and the real 3D shows through.
import * as THREE from 'three';

const RAMP = ' .·:-+=*o#%@';

function glyphAtlas(cell) {
  const [w, h] = cell;
  const c = document.createElement('canvas');
  c.width = w * RAMP.length;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round(h * 0.86)}px "JetBrains Mono Variable", ui-monospace, monospace`;
  [...RAMP].forEach((ch, i) => g.fillText(ch, (i + 0.5) * w, h * 0.54));
  const t = new THREE.CanvasTexture(c);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

export function createAscii(renderer) {
  const cell = [8, 14];
  const target = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tScene: { value: target.texture },
      tGlyph: { value: null },
      grid: { value: new THREE.Vector2() },
      open: { value: 0 },
      centre: { value: new THREE.Vector2(0.5, 0.5) },
      aspect: { value: 1 },
      time: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D tScene, tGlyph; uniform vec2 grid, centre; uniform float open, aspect, time; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 id = floor(vUv * grid), f = fract(vUv * grid), uv = (id + .5) / grid;
        // six-petal aperture, evaluated per character so its edge is made of characters
        vec2 d = (uv - centre) * vec2(aspect, 1.);
        float a = atan(d.y, d.x) + open * 1.4;
        float petal = mix(.34 + .66 * pow(abs(cos(a * 3.)), .7), 1., smoothstep(.55, 1., open));
        float r = length(d) / max(open * open * 2.6 * petal, 1e-4);
        r += (hash(id) - .5) * .22;
        if (open > .001 && r < 1.) discard;
        vec4 px = texture2D(tScene, uv);
        vec3 c = pow(px.rgb, vec3(.8)) * 1.45; // the scene is dark; characters need more light than pixels do
        float l = dot(c, vec3(.3, .59, .11));
        float m = dot(px.rgb, vec3(.3, .59, .11));
        float e = abs(m - dot(texture2D(tScene, uv + vec2(1.2, 0.) / grid).rgb, vec3(.3, .59, .11)))
                + abs(m - dot(texture2D(tScene, uv + vec2(0., 1.2) / grid).rgb, vec3(.3, .59, .11)));
        float v = clamp((l - .1) * 1.35 + e * 2., .09, 1.);
        v += .05 * sin(time * 1.3 + hash(id) * 6.28);
        v *= px.a;
        float star = hash(id + 7.); // stray dots and plus signs drifting in the dark
        if (px.a < .5) { v = 0.; if (star > .9925) { v = star > .9975 ? .37 : .1; c = vec3(.42, .5, .5) * (.7 + .5 * sin(time + star * 900.)); } }
        float n = ${RAMP.length}., gi = clamp(floor(v * n), 0., n - 1.);
        float g = texture2D(tGlyph, vec2((gi + clamp(f.x, .04, .96)) / n, f.y)).r;
        vec3 carbon = vec3(.1255, .1333, .1059);
        vec3 ink = c * 1.7 + .05;
        float rim = open > .001 ? smoothstep(1.35, 1., r) : 0.;
        ink = mix(ink, vec3(.95, .353, .659), rim * .9);
        vec3 glow = carbon + c * c * .34 * px.a;
        gl_FragColor = vec4(mix(glow, ink, g), 1.);
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const cam = new THREE.Camera();
  document.fonts?.load('600 12px "JetBrains Mono Variable"').catch(() => {}).then(() => { mat.uniforms.tGlyph.value = glyphAtlas([cell[0] * 3, cell[1] * 3]); });

  return {
    resize(w, h) {
      const cols = Math.ceil(w / cell[0]);
      const rows = Math.ceil(h / cell[1]);
      target.setSize(cols * 2, rows * 2);
      mat.uniforms.grid.value.set(w / cell[0], h / cell[1]);
      mat.uniforms.aspect.value = w / h;
    },
    /** open: 0 = all characters, 1 = fully 3D */
    render(world, camera, open, time, centre, hide) {
      mat.uniforms.open.value = open;
      mat.uniforms.time.value = time;
      mat.uniforms.centre.value.copy(centre);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      for (const o of hide) o.visible = false;
      renderer.render(world, camera);
      for (const o of hide) o.visible = true;
      renderer.setRenderTarget(null);
      renderer.autoClear = false;
      renderer.render(scene, cam);
      renderer.autoClear = true;
    },
  };
}
