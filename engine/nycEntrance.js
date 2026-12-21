import * as THREE from 'three';
import { canvasTexture, easeOutBack, flatMat, inked, toonMat } from './toon.js';
import { box, brickTexture, bulbFixture, face, facadeTexture, hash, paintTexture, plankTexture, skyTexture, texMat, wallpaperTexture } from './nycWalkup.js';

// The way up to the walk-up apartment of nycWalkup.js: the street front with its stoop and a
// "for rent" board (`nyc_street`), and the flight of stairs inside (`nyc_stairs`).
// Both are 360° sets in world coordinates (cast slot "origin"). `heightAt(x, z)` gives the ground
// height, so people climb steps just by walking over them.

const clamp01 = (v) => Math.max(0, Math.min(1, v));
// Height on a flight after `d` metres of it: each step is climbed in the first half of its tread
function stepHeight(d, run, rise, n) {
  if (d <= 0) return 0;
  if (d >= run * n) return rise * n;
  const i = Math.floor(d / run);
  const k = clamp01((d / run - i) / 0.6);
  return rise * (i + k * k * (3 - 2 * k));
}

// ------------------------------------------------------------------ street front

export const STOOP = { half: 1.0, top: 0.9, z0: 1.4, run: 0.28, rise: 0.18, n: 5 };
export const SIGN = { x: 2.7, y: 1.72, z: 0.9, w: 1.36, h: 1.5 };

function signTexture() {
  return canvasTexture(1088, 1200, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, w, 290);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 190px "Be Vietnam Pro", sans-serif';
    ctx.fillText('FOR RENT', w / 2, 155, w - 70);
    ctx.fillStyle = '#1c1512';
    ctx.font = '900 92px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Studio, 3rd floor', w / 2, 372);
    const pill = (text, cx, cy, pw) => {
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1c1512';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2, cy - 68, pw, 136, 68);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1c1512';
      ctx.font = '900 92px "Be Vietnam Pro", sans-serif';
      ctx.fillText(text, cx, cy + 6, pw - 60);
    };
    pill('Cozy', 280, 535, 400);
    pill('Vintage', 772, 535, 480);
    pill('Close to everything', w / 2, 710, 960);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 830, w, h - 830);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 88px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Call the owner, Linda', w / 2, 920, w - 80);
    ctx.font = '900 142px "Be Vietnam Pro", sans-serif';
    ctx.fillText('212-555-0142', w / 2, 1070, w - 80);
  });
}

export function pavingTexture(w, d) {
  return canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#c9c5bb';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.02 + hash(i) * 0.04})`;
      ctx.fillRect(hash(i + 5) * cw, hash(i + 9) * ch, 8, 5);
    }
    ctx.strokeStyle = '#8f8b82';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, cw, ch);
  }, { repeat: [w / 1.4, d / 1.4] });
}

export function tree() {
  const g = new THREE.Group();
  g.add(box(1.0, 0.04, 1.0, 0x5b4636, 0, 0.02, 0, { outline: 0.003, shadow: false }));
  const trunk = inked(new THREE.CylinderGeometry(0.09, 0.13, 2.8, 10), 0x6b4a32, { outline: 0.005 });
  trunk.position.y = 1.4;
  g.add(trunk);
  for (const [x, y, z, r] of [[0, 3.5, 0, 0.95], [0.6, 3.1, 0.2, 0.65], [-0.6, 3.2, -0.2, 0.7], [0.1, 4.2, 0.1, 0.6]]) {
    const leaf = inked(new THREE.SphereGeometry(r, 16, 12), 0x4ca65a, { outline: 0.008 });
    leaf.position.set(x, y, z);
    g.add(leaf);
  }
  return g;
}

export function buildNycStreet(scene) {
  const { half, top, z0, run, rise, n } = STOOP;
  const stone = 0xe7d8c0;
  const W = 11;
  const H = 13;
  const dw = 0.6; // half width of the street door
  const dh = 2.5;

  // brick front (z = 0, faces the street) with the door opening
  const brick = (x0, x1, y0, y1) => scene.add(face(x1 - x0, y1 - y0, texMat(brickTexture(x1 - x0, y1 - y0, x0 + W, y0)), { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: 0 }));
  brick(-W, -dw, 0, H);
  brick(dw, W, 0, H);
  brick(-dw, dw, top + dh, H);
  brick(-dw, dw, 0, top);
  scene.add(box(W * 2, 0.2, 0.14, stone, 0, 4.15, 0.07, { outline: 0.004, shadow: false }));
  scene.add(box(W * 2, 0.5, 0.6, 0x7c3a2a, 0, H, 0.3, { outline: 0.006, shadow: false }));

  // windows
  const win = (x, y, lit) => {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), flatMat(lit ? 0xfde68a : 0x2c4a6e));
    gl.position.set(x, y + 0.7, 0.015);
    scene.add(gl);
    for (const s of [-1, 1]) scene.add(box(0.07, 1.44, 0.05, 0xf8fafc, x + s * 0.585, y + 0.7, 0.03, { outline: 0.002, shadow: false }));
    scene.add(box(1.1, 0.05, 0.04, 0xf8fafc, x, y + 0.7, 0.035, { outline: 0.002, shadow: false }));
    scene.add(box(1.4, 0.16, 0.1, stone, x, y + 1.52, 0.055, { outline: 0.003, shadow: false }));
    scene.add(box(1.32, 0.07, 0.16, stone, x, y - 0.035, 0.085, { outline: 0.003, shadow: false }));
  };
  for (let f = 0; f < 4; f++) {
    for (let c = -3; c <= 3; c++) {
      if (f === 0 && c === 0) continue;
      win(c * 2.6, 1.6 + f * 3.0 + (f ? 0.2 : 0), hash(f * 11 + c * 5 + 2) > 0.8);
    }
  }

  // doorway: stone surround, the hall behind it, a green door hinged on the left
  for (const s of [-1, 1]) scene.add(box(0.2, dh + 0.1, 0.16, stone, s * (dw + 0.1), top + dh / 2, 0.08, { outline: 0.004, shadow: false }));
  scene.add(box(1.75, 0.28, 0.24, stone, 0, top + dh + 0.14, 0.12, { outline: 0.004, shadow: false }));
  const hall = texMat(wallpaperTexture(1.6, dh));
  for (const s of [-1, 1]) scene.add(face(1.8, dh, hall, { x: s * dw, y: top + dh / 2, z: -0.9, normal: s < 0 ? '+x' : '-x' }));
  scene.add(face(dw * 2, dh, hall, { x: 0, y: top + dh / 2, z: -1.8 }));
  scene.add(face(dw * 2, 1.8, texMat(plankTexture(1.2, 1.8)), { y: top, z: -0.9, normal: '+y' }));
  scene.add(face(dw * 2, 1.8, flatMat(0xe7dcc8), { y: top + dh, z: -0.9, normal: '-y' }));
  const door = new THREE.Group();
  door.position.set(-dw + 0.02, top, -0.06);
  door.add(box(dw * 2 - 0.06, dh - 0.03, 0.06, 0x14532d, dw - 0.02, dh / 2, 0, { outline: 0.004 }));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.1), flatMat(0x9cc3d9));
  pane.position.set(dw - 0.02, 1.65, 0.035);
  door.add(pane);
  door.add(box(0.7, 0.6, 0.02, 0x0f3d21, dw - 0.02, 0.55, 0.035, { outline: 0.002, shadow: false }));
  const knob = inked(new THREE.SphereGeometry(0.05, 12, 10), 0xd4a72c, { outline: 0.003 });
  knob.position.set(dw * 2 - 0.18, 1.05, 0.08);
  door.add(knob);
  scene.add(door);

  // stoop: landing, steps, iron railings
  scene.add(box(half * 2, top, z0, 0xbfa58a, 0, top / 2, z0 / 2, { outline: 0.004 }));
  for (let i = 0; i < n - 1; i++) {
    const h = top - rise * (i + 1);
    scene.add(box(half * 2, h, run, i % 2 ? 0xbfa58a : 0xc9b196, 0, h / 2, z0 + run * (i + 0.5), { outline: 0.003 }));
  }
  const iron = 0x1f2937;
  const zEnd = z0 + run * (n - 1);
  for (const s of [-1, 1]) {
    const x = s * (half - 0.05);
    scene.add(box(0.045, 0.045, z0 - 0.1, iron, x, top + 0.85, z0 / 2 + 0.05, { outline: 0.002 }));
    const len = Math.hypot(zEnd - z0, top - rise);
    const rail = box(0.045, 0.045, len, iron, x, (top + rise) / 2 + 0.85, (z0 + zEnd) / 2, { outline: 0.002 });
    rail.rotation.x = Math.atan2(top - rise, zEnd - z0);
    scene.add(rail);
    for (const z of [0.15, 0.6, 1.05]) scene.add(box(0.03, 0.85, 0.03, iron, x, top + 0.425, z, { outline: 0.002, shadow: false }));
    for (let i = 0; i < n; i++) scene.add(box(0.03, 0.85, 0.03, iron, x, top - rise * i + 0.425, z0 + run * i, { outline: 0.002, shadow: false }));
  }

  // the board
  const sign = new THREE.Group();
  sign.position.set(SIGN.x, 0, SIGN.z);
  for (const s of [-1, 1]) sign.add(box(0.07, SIGN.y + SIGN.h / 2 + 0.06, 0.07, 0xf8fafc, s * (SIGN.w / 2 + 0.035), (SIGN.y + SIGN.h / 2 + 0.06) / 2, 0, { outline: 0.004 }));
  sign.add(box(SIGN.w, SIGN.h, 0.05, 0xfffdf5, 0, SIGN.y, 0, { outline: 0.004 }));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(SIGN.w, SIGN.h), flatMat(0xffffff, { map: signTexture() }));
  board.position.set(0, SIGN.y, 0.032);
  sign.add(board);
  scene.add(sign);

  // sidewalk, kerb, road, the far side
  scene.add(face(W * 2, 4.4, texMat(pavingTexture(W * 2, 4.4)), { z: 2.2, normal: '+y' }));
  scene.add(box(W * 2, 0.16, 0.2, 0x9ca3af, 0, -0.08, 4.5, { outline: 0.003, shadow: false }));
  scene.add(face(W * 2, 6, toonMat(0x52565e), { y: -0.14, z: 7.6, normal: '+y' }));
  for (let i = -4; i <= 4; i++) scene.add(face(1.2, 0.12, flatMat(0xf3d56b), { x: i * 2.4, y: -0.13, z: 7.6, normal: '+y' }));
  scene.add(face(W * 2, 3, texMat(pavingTexture(W * 2, 3)), { z: 12.1, normal: '+y' }));
  for (let i = -2; i <= 2; i++) {
    const h = 11 + hash(i + 4) * 4;
    const wall = ['#9a4b32', '#7c4a3a', '#b45c3c', '#a16207', '#8a5a44'][i + 2];
    scene.add(face(5.2, h, flatMat(0xffffff, { map: facadeTexture(i * 3 + 8, { wall }) }), { x: i * 5.2, y: h / 2, z: 13.6, normal: '-z' }));
  }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 45), flatMat(0xffffff, { map: skyTexture() }));
  sky.position.set(0, 10, 32);
  sky.rotation.y = Math.PI;
  scene.add(sky);
  for (const x of [-3.6, 5.6]) {
    const t = tree();
    t.position.set(x, 0, 3.8);
    scene.add(t);
  }
  const hydrant = new THREE.Group();
  const hy = inked(new THREE.CylinderGeometry(0.13, 0.15, 0.6, 12), 0xdc2626, { outline: 0.004 });
  hy.position.y = 0.3;
  const cap = inked(new THREE.SphereGeometry(0.14, 12, 8), 0xdc2626, { outline: 0.004 });
  cap.position.y = 0.62;
  hydrant.add(hy, cap, box(0.42, 0.12, 0.12, 0xb91c1c, 0, 0.42, 0, { outline: 0.003 }));
  hydrant.position.set(-1.9, 0, 3.9);
  scene.add(hydrant);

  return {
    points: { sign: [SIGN.x, SIGN.y + 0.1, SIGN.z], street_door: [0, top + 1.5, 0] },
    heightAt: (x, z) => {
      if (Math.abs(x) > half) return 0;
      return stepHeight(z0 + run * n - z, run, rise, n);
    },
    update({ beatLocalTime = 0, beat = {} }) {
      // `"door": { "state": "closed|burst|open", "open_at": 0.2 }`
      const d = beat.door || {};
      let a = 0;
      if (d.state === 'open') a = 1.5;
      if (d.state === 'burst' && beatLocalTime >= (d.open_at ?? 0.2)) a = 1.5 * Math.min(1.03, easeOutBack(clamp01((beatLocalTime - (d.open_at ?? 0.2)) / 0.45), 1.2));
      door.rotation.y = a;
    },
    lighting: {
      background: 0xa9cdf2,
      hemi: { sky: 0xfff8ec, ground: 0xa8957c, intensity: 1.9 },
      key: { color: 0xfff1dc, intensity: 1.7, position: [-6, 11, 10], target: [1, 0, 1.5], shadow: { left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 34 } },
      fill: { color: 0xdbeafe, intensity: 0.5, position: [5, 3, -2] },
    },
  };
}

// ------------------------------------------------------------------ the stairs inside

export const FLIGHT = { half: 1.15, z0: 2.0, run: 0.3, rise: 0.18, n: 14 };

export function buildNycStairs(scene) {
  const { half, z0, run, rise, n } = FLIGHT;
  const topY = rise * n;
  const zTop = z0 - run * n;
  const zBack = zTop - 2.8;
  const zFront = z0 + 2.6;
  const len = zFront - zBack;
  const H = topY + 3.1;
  const mid = (zFront + zBack) / 2;
  const paper = texMat(wallpaperTexture(len, H));
  scene.add(face(len, H, paper, { x: -half, y: H / 2, z: mid, normal: '+x' }));
  scene.add(face(len, H, paper, { x: half, y: H / 2, z: mid, normal: '-x' }));
  scene.add(face(half * 2, H, texMat(wallpaperTexture(half * 2, H)), { y: H / 2, z: zFront, normal: '-z' }));
  scene.add(face(half * 2, H, texMat(wallpaperTexture(half * 2, H)), { y: H / 2, z: zBack }));
  scene.add(face(half * 2, len, texMat(paintTexture('#efe6d2', half * 2, len, 5)), { y: H, z: mid, normal: '-y' }));
  scene.add(face(half * 2, zFront - z0, texMat(plankTexture(half * 2, zFront - z0)), { z: (zFront + z0) / 2, normal: '+y' }));
  scene.add(face(half * 2, zTop - zBack, texMat(plankTexture(half * 2, zTop - zBack)), { y: topY, z: (zTop + zBack) / 2, normal: '+y' }));
  for (let i = 0; i < n; i++) {
    const z = z0 - run * (i + 0.5);
    const y = rise * (i + 1);
    scene.add(box(half * 2 - 0.02, rise - 0.04, run, 0x6b4226, 0, y - 0.04 - (rise - 0.04) / 2, z, { outline: 0, shadow: false }));
    scene.add(box(half * 2 - 0.02, 0.04, run + 0.03, i % 2 ? 0x9a6238 : 0x8f5a33, 0, y - 0.02, z + 0.015, { outline: 0.003 }));
    // a worn red runner down the middle
    scene.add(box(1.1, 0.012, run - 0.02, 0x9f1239, 0, y + 0.006, z, { outline: 0, shadow: false }));
  }
  // handrails and skirting that climb with the steps
  const slope = Math.atan2(topY, run * n);
  const railLen = Math.hypot(topY, run * n);
  for (const s of [-1, 1]) {
    const rail = box(0.06, 0.07, railLen, 0x4a2c17, s * (half - 0.07), topY / 2 + 0.95, (z0 + zTop) / 2, { outline: 0.004, shadow: false });
    rail.rotation.x = slope;
    scene.add(rail);
    const skirt = box(0.03, 0.26, railLen, 0x4a2c17, s * (half - 0.015), topY / 2 + 0.16, (z0 + zTop) / 2, { outline: 0.002, shadow: false });
    skirt.rotation.x = slope;
    scene.add(skirt);
  }
  // street door at the bottom, letting daylight in
  scene.add(box(1.2, 2.5, 0.06, 0x14532d, 0, 1.25, zFront - 0.04, { outline: 0.004, shadow: false }));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.2), flatMat(0xe0f2fe));
  pane.position.set(0, 1.65, zFront - 0.08);
  pane.rotation.y = Math.PI;
  scene.add(pane);
  for (const [y, z] of [[H - 0.42, zTop - 0.6], [H - 0.42, z0 - 0.4]]) {
    const b = bulbFixture();
    b.group.position.set(0, y, z);
    scene.add(b.group);
    const l = new THREE.PointLight(0xffd59a, 3.4, 8, 1.2);
    l.position.set(0, y - 0.3, z);
    scene.add(l);
  }

  return {
    points: { top: [0, topY + 1.5, zTop - 1] },
    // 0.3 m ahead of the body, so the leading foot lands on its tread instead of sinking into it
    heightAt: (x, z) => stepHeight(z0 - z + 0.3, run, rise, n),
    update() {},
    lighting: {
      background: 0xd9c9a8,
      hemi: { sky: 0xfff4e0, ground: 0x8a6a4a, intensity: 1.7 },
      key: { color: 0xfff1dc, intensity: 1.3, position: [-3, 11, -7], target: [0, 1, 0.5], shadow: { left: -6, right: 6, top: 7, bottom: -7, near: 1, far: 28 } },
      fill: { color: 0xffe7c2, intensity: 0.6, position: [0, 5, -6] },
    },
  };
}
