// On foot (keys, drag, thumb stick) and in a headset (WebXR). Same legs for both.
import * as THREE from 'three';

const EYE = 1.65;
const down = new THREE.Vector3(0, -1, 0);

export function createWalker(world, camera, rig) {
  const ray = new THREE.Raycaster();
  const pos = new THREE.Vector3(0, 0, 45);
  const vel = new THREE.Vector2();
  const box = new THREE.Box3();
  let yaw = 0, pitch = 0, bob = 0;
  const { solid, terrainAt, places, data } = world;
  const [pdx, pdy, pr] = data.pond;

  const near = (p) => solid.filter((m) => box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).expandByScalar(1).containsPoint(p));
  const floorAt = (x, z, y) => {
    let g = terrainAt(x, z);
    const o = new THREE.Vector3(x, y + 1.1, z);
    ray.set(o, down);
    ray.far = 4;
    const hit = ray.intersectObjects(near(o), false)[0];
    if (hit && hit.point.y > g && hit.point.y - y < 0.75) g = hit.point.y;
    return g;
  };
  const blocked = (dx, dz) => {
    const o = new THREE.Vector3(pos.x, pos.y + 0.95, pos.z);
    const d = new THREE.Vector3(dx, 0, dz);
    const len = d.length();
    if (!len) return true;
    ray.set(o, d.normalize());
    ray.far = len + 1.2; // stop with the wall still in view
    if (ray.intersectObjects(near(o), false).length) return true;
    const g = floorAt(pos.x + dx, pos.z + dz, pos.y);
    if (g < 0.35 || g - pos.y > 0.8) return true;
    return Math.hypot(pos.x + dx - pdx, -pos.z - dz - pdy) < pr + 0.6 && g < 1.3;
  };

  /** Ease away from walls that sliding sideways has brought too close. */
  const clear = () => {
    const o = new THREE.Vector3(pos.x, pos.y + 0.95, pos.z), d = new THREE.Vector3(), list = near(o);
    let x = 0, z = 0;
    for (let i = 0; list.length && i < 8; i++) {
      d.set(Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4));
      ray.set(o, d);
      ray.far = 0.95;
      const hit = ray.intersectObjects(list, false)[0];
      if (hit) { x -= d.x * (0.95 - hit.distance); z -= d.z * (0.95 - hit.distance); }
    }
    if ((x || z) && !blocked(x * 0.3, z * 0.3)) { pos.x += x * 0.3; pos.z += z * 0.3; }
  };

  return {
    pos,
    get yaw() { return yaw; },
    start(p, facing) {
      pos.set(p.x, 0, p.z);
      pos.y = terrainAt(p.x, p.z);
      yaw = facing;
      pitch = 0;
      vel.set(0, 0);
    },
    look(dx, dy) {
      yaw += dx;
      pitch = THREE.MathUtils.clamp(pitch + dy, -1.1, 1.1);
    },
    turn(a) { yaw += a; },
    /** move: x = strafe, y = forward, each -1..1. heading = direction the body faces. */
    step(dt, move, fast, heading = yaw) {
      const sp = fast ? 9 : 5;
      const s = Math.sin(heading), c = Math.cos(heading);
      const tx = (move.x * c - move.y * s) * sp, tz = (-move.x * s - move.y * c) * sp;
      const k = 1 - Math.exp(-dt * 10);
      vel.x += (tx - vel.x) * k;
      vel.y += (tz - vel.y) * k;
      if (vel.length() > 0.02) {
        if (!blocked(vel.x * dt, 0)) pos.x += vel.x * dt;
        if (!blocked(0, vel.y * dt)) pos.z += vel.y * dt;
        clear();
        bob += vel.length() * dt;
      }
      pos.y += (floorAt(pos.x, pos.z, pos.y) - pos.y) * (1 - Math.exp(-dt * 12));
    },
    apply(reduced) {
      camera.position.set(pos.x, pos.y + EYE + (reduced ? 0 : Math.sin(bob * 2.4) * 0.035), pos.z);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    },
    applyRig() {
      rig.position.copy(pos);
      rig.rotation.y = yaw;
    },
    nearest(max = 7.5) {
      let best = null, d = max;
      for (const p of Object.values(places)) {
        const q = Math.hypot(p.door.x - pos.x, p.door.z - pos.z);
        if (q < d) { d = q; best = p; }
      }
      return best;
    },
  };
}

/** A readable board beside each door, drawn from the same text as the cards. */
export function fillBoards(world) {
  if (world.boards.children.length) return;
  for (const p of Object.values(world.places)) {
    const card = document.querySelector(`[data-card="${p.id}"]`);
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 640;
    const g = c.getContext('2d');
    g.fillStyle = '#20221B';
    g.fillRect(0, 0, 1024, 640);
    g.fillStyle = p.lamp;
    g.fillRect(0, 0, 1024, 14);
    const wrap = (text, y, font, col, lh, max) => {
      g.font = font;
      g.fillStyle = col;
      let line = '', n = 0;
      for (const w of text.split(' ')) {
        if (g.measureText(line + w).width > 900 && line) {
          g.fillText(line, 62, y + n * lh);
          line = '';
          if (++n >= max) return y + n * lh;
        }
        line += w + ' ';
      }
      g.fillText(line, 62, y + n * lh);
      return y + (n + 1) * lh;
    };
    let y = wrap(card.querySelector('h2').textContent, 128, '600 76px "Geist Variable", sans-serif', '#D6FFFD', 82, 2);
    y = wrap(card.querySelector('.card__role').textContent, y + 4, '500 38px "Geist Variable", sans-serif', p.lamp, 48, 2);
    wrap(card.querySelector('.card__line').textContent, y + 34, '400 44px "Geist Variable", sans-serif', '#c9d4de', 58, 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const b = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.875), new THREE.MeshBasicMaterial({ map: t }));
    face.position.y = 1.95;
    const wood = new THREE.MeshBasicMaterial({ color: '#4a3324' });
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.16, 2.03, 0.08), wood);
    back.position.set(0, 1.95, -0.06);
    b.add(face, back);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), wood);
      post.position.set(s * 1.3, 0.8, -0.1);
      b.add(post);
    }
    b.position.copy(p.at).addScaledVector(p.out, p.pad * 0.98).addScaledVector(p.right, p.door.clone().sub(p.at).dot(p.right) + 3.6);
    b.position.y = world.terrainAt(b.position.x, b.position.z);
    b.rotation.y = p.rot - 0.25;
    world.boards.add(b);
  }
}

/** Thumb sticks: left walks where you look, right turns in steps. */
export function vrInput(session, state) {
  const move = { x: 0, y: 0 };
  let turn = 0;
  for (const src of session.inputSources) {
    const a = src.gamepad?.axes;
    if (!a) continue;
    const x = a.length > 2 ? a[2] : a[0], y = a.length > 2 ? a[3] : a[1];
    if (src.handedness === 'right') {
      if (Math.abs(x) > 0.7 && !state.turned) { turn = -Math.sign(x) * (Math.PI / 6); state.turned = true; }
      if (Math.abs(x) < 0.3) state.turned = false;
    } else if (Math.hypot(x, y) > 0.15) {
      move.x = x;
      move.y = -y;
    }
  }
  return { move, turn };
}
