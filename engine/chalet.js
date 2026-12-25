import * as THREE from 'three';
import { canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, plankTexture, texMat } from './nycWalkup.js';
import { BIKE, bikeBox, bikeFrame, bikeFront, bikeSaddle, bikeWheel, bike, blobBeard, bow, christmasTree, giftBox, hairbrush, jewelBox, lootSack, manualSheet, reindeer, ribbonSpool, screwdriver, sleigh } from './christmasItems.js';

// S07: a log cabin in the snow on Christmas Eve, two 360° sets in world coordinates (slot "origin").
// `chalet_room`: the living room. Fireplace on the back wall (-z), tree in the back left corner, the
// window Felix climbs through on the left wall (-x), the stairs behind a doorway on the right (+x).
// `chalet_front`: the same house from outside, snow falling, and later the sleigh.
// The floor plans (walk obstacles) are in stage_layout.json: keep them in step with these numbers.
export const ROOM = {
  x0: -3.4, x1: 3.4, z0: -2.8, z1: 4.4, ceil: 3.3,
  fire: { x: 0.75, w: 2.5, d: 0.5, openW: 1.5, openH: 1.3, mantelY: 1.62 },
  window: { z: 1.15, w: 1.6, y0: 0.78, y1: 2.5 },
  stairs: { z: 0.1, w: 1.15, h: 2.35 },
  tree: [-2.15, -1.6],
  bike: [-0.35, 0.5],
  pouf: [1.02, 0.42],
  clock: [2.62, 2.05],
};
const trim = { outline: 0.002, shadow: false };
const FONT = '"Be Vietnam Pro", sans-serif';

// Horizontal logs, one log = 0.28 m
function logTexture(w, h, { base = '#b9824d', dark = '#8a5a30', light = '#cf9a63' } = {}) {
  return canvasTexture(512, 256, (ctx, cw, ch) => {
    const n = 4;
    const lh = ch / n;
    for (let i = 0; i < n; i++) {
      const y = i * lh;
      ctx.fillStyle = base;
      ctx.fillRect(0, y, cw, lh);
      ctx.fillStyle = light;
      ctx.fillRect(0, y + lh * 0.14, cw, lh * 0.24);
      ctx.fillStyle = dark;
      ctx.fillRect(0, y + lh * 0.8, cw, lh * 0.2);
      ctx.fillStyle = '#4a2d17';
      ctx.fillRect(0, y + lh - 5, cw, 5);
      ctx.strokeStyle = 'rgba(74,45,23,0.35)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const gx = hash(i * 7 + k * 3) * cw;
        const gy = y + lh * (0.35 + hash(i + k * 5) * 0.4);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 50 + hash(k + i) * 60, gy + 2);
        ctx.stroke();
      }
    }
  }, { repeat: [w / 2.2, h / 1.12] });
}

function stoneTexture(w, h) {
  return canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#5b5f68';
    ctx.fillRect(0, 0, cw, ch);
    const cols = ['#9aa0aa', '#868c97', '#aeb3bb', '#7b818c', '#a19c96'];
    for (let r = 0; r < 4; r++) {
      let x = -20 - hash(r) * 30;
      for (let i = 0; x < cw; i++) {
        const bw = 44 + hash(r * 9 + i) * 44;
        ctx.fillStyle = cols[Math.floor(hash(r * 5 + i * 3) * cols.length)];
        ctx.beginPath();
        ctx.roundRect(x + 3, r * 64 + 3, bw - 6, 58, 14);
        ctx.fill();
        x += bw;
      }
    }
  }, { repeat: [w / 1.1, h / 1.1] });
}

// Snow on the roof: soft drift shadows, with a few rows of shingles where it has slid off
function roofSnowTexture(w, h) {
  return canvasTexture(2048, Math.round((2048 * h) / w), (ctx, cw, ch) => {
    ctx.fillStyle = '#f4f8ff';
    ctx.fillRect(0, 0, cw, ch);
    const u = cw / w; // px per metre
    for (let i = 0; i < 26; i++) {
      const x = hash(i * 3 + 1) * cw;
      const y = (0.08 + hash(i * 5 + 2) * 0.84) * ch;
      const rx = (0.35 + hash(i * 7) * 0.6) * u;
      ctx.fillStyle = i % 3 ? '#dfe8fb' : '#d2def6';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4f8ff';
      ctx.beginPath();
      ctx.ellipse(x, y - rx * 0.07, rx * 1.02, rx * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // bare patches: [x, y in metres from the top left, width, rows]
    for (const [px, py, pw, rows] of [[0.7, 1.75, 1.5, 3], [3.3, 0.75, 1.25, 2], [4.35, 2.1, 1.35, 3], [6.9, 1.3, 1.2, 3], [1.9, 0.5, 0.8, 2]]) {
      const rh = 0.2 * u;
      const blob = new Path2D();
      const n = 22;
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * Math.PI * 2;
        const wob = 0.86 + hash(Math.floor(px * 10) + (k % n)) * 0.2;
        const x = (px + pw / 2) * u + Math.cos(a) * (pw / 2) * u * wob;
        const y = py * u + (rows * rh) / 2 + Math.sin(a) * ((rows * rh) / 2) * wob;
        k ? blob.lineTo(x, y) : blob.moveTo(x, y);
      }
      ctx.save();
      ctx.clip(blob);
      for (let r = 0; r < rows; r++) {
        for (let c = -1; c < (pw * u) / (0.22 * u) + 1; c++) {
          const x = px * u + (c + (r % 2) / 2) * 0.22 * u;
          ctx.fillStyle = ['#8a5a3a', '#7a4d30', '#966544'][Math.floor(hash(r * 11 + c * 3 + px * 7) * 3)];
          ctx.fillRect(x, py * u + r * rh, 0.21 * u, rh - 3);
          ctx.fillStyle = '#54331f';
          ctx.fillRect(x, py * u + (r + 1) * rh - 5, 0.21 * u, 5);
        }
      }
      ctx.restore();
      ctx.lineWidth = 0.05 * u;
      ctx.strokeStyle = '#c3d1ef';
      ctx.lineJoin = 'round';
      ctx.stroke(blob);
    }
  });
}

// Night sky with stars, a big moon and snowy mountains: wraps all the way round
function nightPanorama() {
  return canvasTexture(4096, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0b1437');
    g.addColorStop(0.6, '#23357a');
    g.addColorStop(0.85, '#4a5aa8');
    g.addColorStop(1, '#6f7fc4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.4 + hash(i) * 0.6})`;
      const r = 1.2 + hash(i * 3.3) * 2.6;
      ctx.beginPath();
      ctx.arc(hash(i * 1.7) * w, hash(i * 2.9) * h * 0.62, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const mx of [w * 0.12, w * 0.62]) {
      ctx.fillStyle = 'rgba(255,246,213,0.18)';
      ctx.beginPath();
      ctx.arc(mx, h * 0.3, 104, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6d5';
      ctx.beginPath();
      ctx.arc(mx, h * 0.3, 72, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [col, snow, base, amp, seed] of [['#5566b0', '#8ea0da', 0.72, 0.24, 2], ['#36458a', '#c4d0f4', 0.84, 0.17, 11]]) {
      const step = w / 16;
      const peaks = [];
      for (let i = 0; i <= 16; i++) peaks.push(h * (base - amp * (0.35 + 0.65 * hash((i % 16) + seed))));
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < 16; i++) {
        ctx.lineTo(i * step, h * (base + 0.02));
        ctx.lineTo((i + 0.5) * step, peaks[i]);
      }
      ctx.lineTo(w, h * (base + 0.02));
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.fillStyle = snow;
      for (let i = 0; i < 16; i++) {
        const px = (i + 0.5) * step;
        const py = peaks[i];
        const d = (h * (base + 0.02) - py) * 0.36;
        const k = (step / 2) * 0.36;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + k, py + d);
        ctx.lineTo(px + k * 0.4, py + d * 0.72);
        ctx.lineTo(px, py + d * 1.1);
        ctx.lineTo(px - k * 0.45, py + d * 0.75);
        ctx.lineTo(px - k, py + d);
        ctx.fill();
      }
    }
  });
}

// Snow falling in a box of air, positions computed from the time alone
function snowfall(n, [x0, x1], [y0, y1], [z0, z1], size = 0.026) {
  const mat = flatMat(0xffffff);
  // a flake right in front of the lens would fill the picture: drop anything closer than 2.6 m
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  if (-(modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z < 2.6) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);');
  };
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 6, 5), mat, n);
  m.frustumCulled = false;
  const o = new THREE.Object3D();
  m.userData.update = (t) => {
    for (let i = 0; i < n; i++) {
      const v = 0.45 + hash(i * 5.1) * 0.4;
      const fall = (hash(i * 3.7) + (t * v) / (y1 - y0)) % 1;
      o.position.set(
        x0 + hash(i * 1.3) * (x1 - x0) + Math.sin(t * 0.9 + i) * 0.16,
        y1 - fall * (y1 - y0),
        z0 + hash(i * 2.1) * (z1 - z0) + Math.cos(t * 0.7 + i * 1.7) * 0.12
      );
      o.scale.setScalar(0.6 + hash(i * 7.9) * 0.9);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// A string of coloured bulbs hanging between points; returns { group, twinkle }
export function lightString(points, bulbs, r = 0.032) {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, bulbs * 3, 0.007, 5, false), flatMat(0x14532d)));
  const items = [];
  for (let i = 0; i < bulbs; i++) {
    const c = new THREE.Color([0xff5a5a, 0xffd84d, 0x5ad1ff, 0x7dff9b][i % 4]);
    const m = flatMat(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8).scale(0.85, 1.25, 0.85), m);
    b.position.copy(curve.getPoint((i + 0.5) / bulbs)).add(new THREE.Vector3(0, -r * 1.1, 0));
    g.add(b);
    items.push({ m, c, i });
  }
  const off = new THREE.Color(0x4b3b2a);
  return { group: g, twinkle: (t) => items.forEach(({ m, c, i }) => m.color.copy(off).lerp(c, clamp01(0.7 + 0.45 * Math.sin(t * 2.6 + (i % 4) * 1.6)))) };
}

// A beat value that switches in time: `true`, or [[0, true], [1.2, false]]
const switched = (v, t, dflt) => {
  if (v === undefined) return dflt;
  if (!Array.isArray(v)) return v;
  let cur = dflt;
  for (const [t0, a] of v) if (t >= t0) cur = a;
  return cur;
};

const NIGHT_PALETTES = {
  // `mood`: "dark" = the house asleep, lit by the tree and the moon; "neutral" = lamp on
  dark: { key: 0x8ea2ea, hemi: 0x6678c8, accent: 0xffb347, accentPower: 1.6 },
  neutral: { key: 0xffe7c2, hemi: 0xfff0d8, accent: 0xffc27a, accentPower: 1.2 },
  celebrate: { key: 0xfff0cf, hemi: 0xfff6e6, accent: 0xffd166, accentPower: 2.6 },
};

export function buildChaletRoom(scene) {
  const { x0, x1, z0, z1, ceil, fire, window: win, stairs } = ROOM;
  const W = x1 - x0;
  const D = z1 - z0;
  const xm = (x0 + x1) / 2;
  const zm = (z0 + z1) / 2;
  const wallX = texMat(logTexture(W, ceil));
  const wallZ = texMat(logTexture(D, ceil));

  // ---- shell
  scene.add(face(W, D, texMat(plankTexture(W, D, { base: '#a9713d', dark: '#8c5a2e', light: '#bd8650' })), { x: xm, z: zm, normal: '+y' }));
  scene.add(face(W, D, toonMat(0xc99c68), { x: xm, y: ceil, z: zm, normal: '-y' }));
  for (let k = 0; k < 4; k++) scene.add(box(W, 0.2, 0.18, 0x7a4a22, xm, ceil - 0.11, z0 + 0.9 + k * 1.85, { outline: 0.004, shadow: false }));
  scene.add(face(W, ceil, wallX, { x: xm, y: ceil / 2, z: z0 }));
  scene.add(face(W, ceil, wallX, { x: xm, y: ceil / 2, z: z1, normal: '-z' }));

  // left wall with the window opening
  const wz0 = win.z - win.w / 2;
  const wz1 = win.z + win.w / 2;
  const logFace = (w, h) => texMat(logTexture(w, h));
  scene.add(face(wz0 - z0, ceil, logFace(wz0 - z0, ceil), { x: x0, y: ceil / 2, z: (z0 + wz0) / 2, normal: '+x' }));
  scene.add(face(z1 - wz1, ceil, logFace(z1 - wz1, ceil), { x: x0, y: ceil / 2, z: (wz1 + z1) / 2, normal: '+x' }));
  scene.add(face(win.w, win.y0, logFace(win.w, win.y0), { x: x0, y: win.y0 / 2, z: win.z, normal: '+x' }));
  scene.add(face(win.w, ceil - win.y1, logFace(win.w, ceil - win.y1), { x: x0, y: (ceil + win.y1) / 2, z: win.z, normal: '+x' }));
  // wall thickness round the opening, white casing, a deep sill with snow blown in
  const frame = 0xfaf5ea;
  scene.add(box(0.24, 0.05, win.w, frame, x0 - 0.1, win.y1 + 0.02, win.z, { outline: 0, shadow: false }));
  for (const z of [wz0, wz1]) scene.add(box(0.24, win.y1 - win.y0, 0.05, frame, x0 - 0.1, (win.y0 + win.y1) / 2, z, { outline: 0, shadow: false }));
  scene.add(box(0.05, 0.11, win.w + 0.26, frame, x0 + 0.03, win.y1 + 0.08, win.z, trim));
  for (const s of [-1, 1]) scene.add(box(0.05, win.y1 - win.y0 + 0.02, 0.11, frame, x0 + 0.03, (win.y0 + win.y1) / 2, win.z + s * (win.w / 2 + 0.075), trim));
  scene.add(box(0.42, 0.06, win.w + 0.26, frame, x0 + 0.02, win.y0 - 0.03, win.z, trim));
  const sash = [];
  for (const s of [-1, 1]) {
    // two casements hinged on the outer edges, swinging in
    const hinge = new THREE.Group();
    hinge.position.set(x0 - 0.02, (win.y0 + win.y1) / 2, win.z + s * (win.w / 2 - 0.04));
    const w2 = win.w / 2 - 0.05;
    const h2 = win.y1 - win.y0 - 0.06;
    for (const [w, h, z, y] of [[w2, 0.06, -s * w2 / 2, h2 / 2 - 0.03], [w2, 0.06, -s * w2 / 2, -h2 / 2 + 0.03], [0.06, h2, -s * 0.03, 0], [0.06, h2, -s * (w2 - 0.03), 0], [w2, 0.035, -s * w2 / 2, 0]]) {
      hinge.add(box(0.045, h, w, frame, 0, y, z, { outline: 0.002, shadow: false }));
    }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w2 - 0.1, h2 - 0.1), flatMat(0xbfdbfe, { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    glass.rotation.y = Math.PI / 2;
    glass.position.z = -s * w2 / 2;
    hinge.add(glass);
    scene.add(hinge);
    sash.push({ hinge, s });
    // curtain, tied back
    const c = inked(new THREE.CylinderGeometry(0.1, 0.17, win.y1 + 0.12 - 0.3, 12), 0xb91c1c, { outline: 0.004 });
    c.scale.x = 0.55;
    c.position.set(x0 + 0.14, (win.y1 + 0.42) / 2, win.z + s * (win.w / 2 + 0.3));
    scene.add(c, box(0.14, 0.05, 0.3, 0xfacc15, x0 + 0.14, 1.25, win.z + s * (win.w / 2 + 0.3), trim));
  }
  const rod = inked(new THREE.CylinderGeometry(0.02, 0.02, win.w + 1.1, 10), 0x4a2d17, { outline: 0.002, shadow: false });
  rod.rotation.x = Math.PI / 2;
  rod.position.set(x0 + 0.14, win.y1 + 0.22, win.z);
  scene.add(rod);
  // the night outside, seen through the opening
  const out = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.4), flatMat(0xffffff, { map: nightPanorama() }));
  out.material.map.repeat.set(0.3, 1);
  out.material.map.offset.set(0.01, 0);
  out.rotation.y = Math.PI / 2;
  out.position.set(x0 - 6, 2.1, win.z);
  scene.add(out);
  scene.add(face(6, 14, toonMat(0xdfe8fb), { x: x0 - 3.15, y: -0.02, z: win.z, normal: '+y' }));
  for (const [x, z, h] of [[-7.4, -0.6, 2.6], [-8.2, 2.9, 3.2], [-6.9, 3.4, 2.0]]) {
    const t = christmasTree(h, { snow: true, decor: false });
    t.position.set(x, 0, z);
    scene.add(t);
  }
  const snowOut = snowfall(90, [x0 - 4.5, x0 - 0.35], [0, 4], [win.z - 2.6, win.z + 2.6]);
  scene.add(snowOut);

  // right wall with the doorway to the stairs
  const sz0 = stairs.z - stairs.w / 2;
  const sz1 = stairs.z + stairs.w / 2;
  scene.add(face(sz0 - z0, ceil, logFace(sz0 - z0, ceil), { x: x1, y: ceil / 2, z: (z0 + sz0) / 2, normal: '-x' }));
  scene.add(face(z1 - sz1, ceil, logFace(z1 - sz1, ceil), { x: x1, y: ceil / 2, z: (sz1 + z1) / 2, normal: '-x' }));
  scene.add(face(stairs.w, ceil - stairs.h, logFace(stairs.w, ceil - stairs.h), { x: x1, y: (ceil + stairs.h) / 2, z: stairs.z, normal: '-x' }));
  scene.add(box(0.06, 0.13, stairs.w + 0.26, 0x7a4a22, x1 - 0.03, stairs.h + 0.065, stairs.z, trim));
  for (const s of [-1, 1]) scene.add(box(0.06, stairs.h, 0.13, 0x7a4a22, x1 - 0.03, stairs.h / 2, stairs.z + s * (stairs.w / 2 + 0.065), trim));
  // hall behind it: steps going up, warm wall
  scene.add(face(3.2, 5, toonMat(0xa97b4a), { x: x1 + 1.6, y: 2.5, z: sz0 - 0.02, normal: '+z' }), face(3.2, 5, toonMat(0xa97b4a), { x: x1 + 1.6, y: 2.5, z: sz1 + 0.02, normal: '-z' }));
  scene.add(face(stairs.w + 0.1, 5, toonMat(0x8c6238), { x: x1 + 3.1, y: 2.5, z: stairs.z, normal: '-x' }));
  for (let k = 0; k < 9; k++) scene.add(box(0.3, 0.19 * (k + 1), stairs.w - 0.02, k % 2 ? 0x8a5a30 : 0x9a6838, x1 + 0.55 + k * 0.28, (0.19 * (k + 1)) / 2, stairs.z, { outline: 0.003, shadow: false }));
  scene.add(face(0.6, stairs.w, toonMat(0x8c5a2e), { x: x1 + 0.2, y: 0.001, z: stairs.z, normal: '+y' }));
  scene.add(box(0.02, 0.13, 0.09, 0xfaf5ea, x1 - 0.02, 1.15, sz1 + 0.32, trim), box(0.02, 0.05, 0.03, 0xfacc15, x1 - 0.036, 1.15, sz1 + 0.32, { outline: 0, shadow: false }));

  // ---- fireplace
  const fz = z0 + fire.d; // front face of the chimney breast
  const stone = (w, h) => texMat(stoneTexture(w, h));
  // off, with the wall and the picture, for a shot from inside the chimney (beat `through_wall`)
  const chimney = new THREE.Group();
  scene.add(chimney);
  const block = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, fire.d), stone(w, h));
    m.position.set(x, y, z0 + fire.d / 2 + 0.005);
    m.receiveShadow = m.castShadow = true;
    chimney.add(m);
  };
  const side = (fire.w - fire.openW) / 2;
  for (const s of [-1, 1]) block(side, fire.openH, fire.x + s * (fire.openW / 2 + side / 2), fire.openH / 2);
  block(fire.w, ceil - fire.openH, fire.x, fire.openH + (ceil - fire.openH) / 2);
  chimney.add(box(fire.w + 0.04, 0.04, 0.02, 0x3f3a37, fire.x, fire.openH + 0.005, fz + 0.012, { outline: 0, shadow: false }));
  const soot = flatMat(0x241d1b);
  scene.add(face(fire.openW, fire.openH, soot, { x: fire.x, y: fire.openH / 2, z: z0 + 0.05 }));
  for (const s of [-1, 1]) scene.add(face(fire.d, fire.openH, flatMat(0x352b27), { x: fire.x + s * fire.openW / 2 - s * 0.004, y: fire.openH / 2, z: z0 + fire.d / 2, normal: s > 0 ? '-x' : '+x' }));
  scene.add(box(fire.w + 0.3, 0.09, 0.72, 0x868c97, fire.x, 0.045, fz + 0.3, { outline: 0.004 }));
  scene.add(box(fire.w + 0.28, 0.12, 0.42, 0x7a4a22, fire.x, fire.mantelY - 0.06, fz + 0.16, { outline: 0.004 }));
  const embers = [];
  for (let i = 0; i < 3; i++) {
    const log = inked(new THREE.CylinderGeometry(0.075, 0.08, 0.8 - i * 0.12, 12), 0x4a2d17, { outline: 0.004 });
    log.rotation.set(0, i * 0.5 - 0.4, Math.PI / 2);
    log.position.set(fire.x + (i - 1) * 0.12, 0.17 + (i === 2 ? 0.12 : 0), z0 + 0.3);
    scene.add(log);
  }
  for (let i = 0; i < 9; i++) {
    const m = flatMat(0xff7a1a);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.04 + hash(i) * 0.025, 8, 6), m);
    e.position.set(fire.x - 0.42 + i * 0.105, 0.12, z0 + 0.38 + hash(i * 3) * 0.08);
    scene.add(e);
    embers.push({ m, i });
  }
  const glow = new THREE.PointLight(0xff9a4a, 3.2, 5, 1.5);
  glow.position.set(fire.x, 0.55, fz + 0.5);
  scene.add(glow);
  // garland, lights and stockings on the mantel
  const gl = [];
  for (let k = 0; k <= 12; k++) gl.push([fire.x - 1.32 + k * 0.22, fire.mantelY - 0.02 - Math.abs(Math.sin((k / 12) * Math.PI * 3)) * 0.13, fz + 0.4]);
  const garland = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gl.map((p) => new THREE.Vector3(...p))), 70, 0.045, 8, false), toonMat(0x1f8a4c));
  scene.add(garland);
  const mantelLights = lightString(gl.map(([x, y, z]) => [x, y - 0.02, z + 0.045]), 20, 0.026);
  scene.add(mantelLights.group);
  [[-0.98, 0xdc2626], [0.98, 0x16a34a]].forEach(([dx, c]) => {
    for (const k of dx < 0 ? [0] : [0, 1]) {
      const st = new THREE.Group();
      const col = k ? 0x2563eb : c;
      const leg = inked(new THREE.CapsuleGeometry(0.062, 0.2, 6, 12).scale(1, 1, 0.6), col, { outline: 0.003 });
      const foot = inked(new THREE.CapsuleGeometry(0.058, 0.1, 6, 12).rotateZ(Math.PI / 2).scale(1, 1, 0.6), col, { outline: 0.003 });
      foot.position.set(0.055, -0.14, 0);
      const cuff = inked(new THREE.BoxGeometry(0.16, 0.075, 0.09), 0xffffff, { outline: 0.003 });
      cuff.position.y = 0.13;
      st.add(leg, foot, cuff);
      st.position.set(fire.x + dx + k * 0.24 - (dx > 0 ? 0.12 : 0), fire.mantelY - 0.36, fz + 0.09);
      scene.add(st);
    }
  });
  // on the mantel: the jewellery box and two candles
  const jewels = jewelBox();
  jewels.position.set(fire.x - 0.1, fire.mantelY + 0.003, fz + 0.2);
  scene.add(jewels);
  const junk = [hairbrush(), ribbonSpool()]; // thrown out of it (beat `toss`)
  scene.add(...junk);
  for (const s of [-1, 1]) {
    const c = inked(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 14), 0xfef3c7, { outline: 0.003 });
    c.position.set(fire.x + s * 0.75, fire.mantelY + 0.09, fz + 0.18);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8).scale(1, 1.8, 1), flatMat(0xffc53d));
    f.position.set(fire.x + s * 0.75, fire.mantelY + 0.22, fz + 0.18);
    scene.add(c, f);
  }
  // mountain picture over the mantel
  chimney.add(box(1.0, 0.7, 0.05, 0x7a4a22, fire.x, 2.5, fz + 0.03, { outline: 0.004 }));
  chimney.add(face(0.88, 0.58, flatMat(0xffffff, { map: canvasTexture(440, 290, (ctx, w, h) => {
    ctx.fillStyle = '#f9c58d';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(320, 92, 34, 0, Math.PI * 2);
    ctx.fill();
    for (const [c, pts] of [['#7c8fc9', [[0, 200], [110, 70], [220, 200]]], ['#5e72b5', [[150, 210], [280, 50], [440, 210]]], ['#f8fafc', [[0, 205], [140, 178], [300, 212], [440, 184], [440, 290], [0, 290]]]]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.fill();
    }
  }) }), { x: fire.x, y: 2.5, z: fz + 0.062 }));

  // ---- the tree, presents, the wall clock that tells how long the night gets
  const tree = christmasTree(2.55);
  tree.position.set(ROOM.tree[0], 0, ROOM.tree[1]);
  scene.add(tree);
  [[0.34, 0.24, 0.3, 0xfacc15, 0xdc2626, -2.7, -0.62, 0.3], [0.26, 0.3, 0.26, 0x2563eb, 0xffffff, -2.25, -0.5, -0.2], [0.4, 0.16, 0.3, 0xdb2777, 0xfef08a, -1.05, -2.05, 0.4]].forEach(([w, h, d, c, r, x, z, ry]) => {
    const p = giftBox(w, h, d, c, r);
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    scene.add(p);
  });
  const carton = bikeBox();
  carton.position.set(-1.02, 0.02, -1.3);
  carton.rotation.set(-0.16, 0.35, 0);
  scene.add(carton);
  const [cx, cy] = ROOM.clock;
  const wc = new THREE.Group();
  wc.position.set(cx, cy, z0 + 0.05);
  const rim = inked(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 34).rotateX(Math.PI / 2), 0x7a4a22, { outline: 0.005 });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.28, 34), flatMat(0xffffff, { map: canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f2937';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 34px ${FONT}`;
    for (let k = 1; k <= 12; k++) ctx.fillText(String(k), 128 + Math.sin((k / 6) * Math.PI) * 100, 130 - Math.cos((k / 6) * Math.PI) * 100);
  }) }));
  dial.position.z = 0.045;
  const hand = (len, w, c, z) => {
    const p = new THREE.Group();
    p.add(box(w, len, 0.008, c, 0, len / 2 - 0.02, 0, { outline: 0, shadow: false }));
    p.position.z = z;
    return p;
  };
  const hh = hand(0.15, 0.028, 0x1f2937, 0.055);
  const mh = hand(0.23, 0.018, 0xdc2626, 0.065);
  wc.add(rim, dial, hh, mh);
  scene.add(wc);

  // ---- furniture: rug, pouf, armchair, front door
  const rugMat = texMat(canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, w, h);
    for (const [r, c] of [[238, '#fef3c7'], [222, '#b91c1c'], [168, '#166534'], [152, '#fef3c7'], [140, '#b91c1c']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.05, 0.012, 0.6);
  rug.receiveShadow = true;
  scene.add(rug);
  const [px, pz] = ROOM.pouf;
  const pouf = inked(new THREE.CylinderGeometry(0.27, 0.29, 0.4, 28), 0x2f6f5e, { outline: 0.005 });
  pouf.position.set(px, 0.21, pz);
  const top = inked(new THREE.SphereGeometry(0.27, 26, 12).scale(1, 0.22, 1), 0x3b8a75, { outline: 0.004 });
  top.position.set(px, 0.41, pz);
  scene.add(pouf, top);
  const chair = new THREE.Group();
  chair.add(box(0.95, 0.42, 0.85, 0xc2703d, 0, 0.27, 0), box(0.95, 0.75, 0.22, 0xb5642f, 0, 0.8, 0.36));
  for (const s of [-1, 1]) chair.add(box(0.2, 0.32, 0.85, 0xb5642f, s * 0.42, 0.6, 0));
  chair.add(box(0.5, 0.36, 0.1, 0xfef3c7, 0, 0.66, 0.2, { outline: 0.003 }));
  chair.position.set(2.5, 0, 2.6);
  chair.rotation.y = 0.75;
  scene.add(chair);
  // front door: painted on a one-sided face, so a camera may stand outside and shoot through it
  scene.add(face(1.05, 2.15, flatMat(0xffffff, { map: canvasTexture(256, 524, (ctx, w, h) => {
    ctx.fillStyle = '#4a2d17';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(12, 12, w - 24, h - 12);
    ctx.fillStyle = '#663c1a';
    for (const y of [40, 290]) ctx.fillRect(44, y, w - 88, 190);
    ctx.strokeStyle = '#1f8a4c';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(w / 2, 140, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w / 2, 188, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(28, 270, 10, 0, Math.PI * 2);
    ctx.fill();
  }) }), { x: 0.6, y: 1.075, z: z1 - 0.02, normal: '-z' }));
  const eaves = [];
  for (let k = 0; k <= 10; k++) eaves.push([x0 + 0.06, 3.02 - (k % 2 ? 0.12 : 0), z0 + 0.2 + k * 0.68]);
  const wallLights = lightString(eaves, 22, 0.034);
  scene.add(wallLights.group);

  // ---- the bike: in pieces, half built with the front end upside down, or finished
  const [bx, bz] = ROOM.bike;
  const stages = {};
  {
    const parts = new THREE.Group();
    const fr = bikeFrame();
    fr.rotation.set(-Math.PI / 2, 0, 0);
    fr.position.set(-0.1, 0.05, 0.42);
    const w1 = bikeWheel();
    w1.rotation.x = -Math.PI / 2;
    w1.position.set(0.5, 0.045, 0.42);
    const w2 = bikeWheel();
    w2.rotation.set(-1.15, 0.3, 0);
    w2.position.set(-0.62, 0.14, 0.05);
    const fo = bikeFront();
    fo.rotation.set(-Math.PI / 2, 0, 0.7);
    fo.position.set(0.35, 0.18, 0.18);
    const sa = bikeSaddle();
    sa.position.set(0.12, -0.44, 0.62);
    parts.add(fr, w1, w2, fo, sa);
    const sheet = manualSheet();
    sheet.rotation.set(-Math.PI / 2, 0, 0.4);
    sheet.position.set(-0.72, 0.02, 0.62);
    const sd = screwdriver();
    sd.rotation.set(Math.PI / 2, 0, 1.1);
    sd.position.set(0.72, 0.045, 0.0);
    parts.add(sheet, sd);
    for (let i = 0; i < 9; i++) {
      const s = inked(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 6), 0xd4d4d8, { outline: 0.002, shadow: false });
      s.position.set(-0.3 + hash(i) * 1.1, 0.025, 0.55 + hash(i * 3) * 0.32);
      parts.add(s);
    }
    stages.parts = parts;

    const mkHalf = (upsideDown, frontWheel) => {
      const g = new THREE.Group();
      const back = bikeWheel();
      back.position.set(BIKE.back, BIKE.wheel, 0);
      g.add(bikeFrame(), bikeSaddle(), back);
      const f = new THREE.Group();
      const inner = bikeFront();
      inner.position.set(-0.235, -0.48, 0);
      f.add(inner);
      f.position.set(0.235, 0.48, 0);
      if (upsideDown) f.rotation.z = Math.PI;
      g.add(f);
      const fw = bikeWheel();
      if (frontWheel) fw.position.set(BIKE.front, BIKE.wheel, 0);
      else {
        fw.rotation.x = -Math.PI / 2 + 0.12;
        fw.position.set(0.72, 0.05, 0.42);
      }
      g.add(fw);
      return g;
    };
    stages.upside_down = mkHalf(true, false);
    stages.nearly = mkHalf(false, true);
    // the false beard, chewed up by the chain
    const stuck = blobBeard({ rows: 3, r: 0.078, width: 0.35 });
    stuck.scale.setScalar(0.72);
    stuck.rotation.set(0.1, 0, 0.5);
    stuck.position.set(-0.12, 0.34, -0.12);
    stages.nearly.add(stuck);
    stages.done = bike();
  }
  for (const g of Object.values(stages)) {
    g.position.set(bx, 0.015, bz);
    scene.add(g);
  }
  stages.done.rotation.y = -0.25;
  const floorSack = lootSack({ pearls: true });
  floorSack.scale.setScalar(1.0);
  scene.add(floorSack);

  // ---- soot cloud bursting out of the chimney (beat `soot_at`)
  const cloud = new THREE.Group();
  const puffs = [];
  for (let i = 0; i < 40; i++) {
    const m = inked(new THREE.SphereGeometry(0.27 + hash(i) * 0.2, 14, 10), i % 3 ? 0x57504c : 0x7a716b, { outline: 0.005, shadow: false });
    cloud.add(m);
    puffs.push({ m, a: hash(i * 2.3) * Math.PI, v: 0.5 + hash(i * 4.7) * 0.9, i });
  }
  scene.add(cloud);

  const _w = new THREE.Vector3();
  return {
    points: {
      window: [x0, 1.6, win.z],
      fireplace: [fire.x, 0.9, fz],
      mantel: [fire.x, fire.mantelY + 0.2, fz + 0.18],
      wall_clock: [cx, cy, z0],
      stairs: [x1 + 0.4, 2.2, stairs.z],
      upstairs: [x1 - 0.4, ceil, stairs.z],
      bike: [bx, 0.45, bz],
      parts: [bx, 0.1, bz + 0.3],
      tree: [ROOM.tree[0], 1.3, ROOM.tree[1]],
    },
    grips(beat, t = 0) {
      // two hands digging through the jewellery box, one down while the other comes up
      const dig = (s) => [
        fire.x - 0.1 + s * 0.12 + 0.025 * Math.sin(t * 9 + s),
        fire.mantelY + 0.18 + s * 0.045 * Math.sin(t * 14),
        fz + 0.25 + 0.03 * Math.cos(t * 11 + s * 2),
      ];
      // the hand that finds the necklace lifts it out, up beside the face
      const found = Array.isArray(beat.necklace) ? beat.necklace.find((k) => k[1] === false) : null;
      const k = found ? clamp01((t - found[0]) / 0.45) : 0;
      const lift = k * k * (3 - 2 * k);
      const held = [fire.x + 0.47, fire.mantelY + 0.46, fz + 0.55];
      const g = stages[beat.bike] || stages.done;
      g.updateWorldMatrix(true, true);
      const at = (x, y, z) => g.localToWorld(_w.set(x, y, z)).toArray();
      return {
        jewels_r: dig(1).map((v, i) => v + (held[i] - v) * lift + (i === 1 ? 0.12 * Math.sin(k * Math.PI) : 0)),
        jewels_l: dig(-1),
        bike_fork: at(0.2, 0.62, -0.06),
        bike_seat: at(-0.14, 0.54, -0.07),
        bike_chain: at(0.0, 0.3, -0.1),
        bike_bar: at(0.22, 0.68, -0.1),
        sill_front: [x0 + 0.1, win.y0 + 0.08, win.z + 0.44],
        sill_back: [x0 + 0.1, win.y0 + 0.08, win.z - 0.44],
      };
    },
    update({ timeSec = 0, beatLocalTime: t = 0, mood = 'neutral', beat = {} }) {
      const dark = mood === 'dark';
      tree.userData.twinkle(timeSec);
      mantelLights.twinkle(timeSec);
      wallLights.twinkle(timeSec + 1);
      snowOut.userData.update(timeSec);
      glow.intensity = (dark ? 3.4 : 2.0) * (0.88 + 0.12 * Math.sin(timeSec * 7.1) * Math.sin(timeSec * 3.3));
      embers.forEach(({ m, i }) => m.color.setHex(0xff7a1a).lerp(new THREE.Color(0xffc04d), 0.5 + 0.5 * Math.sin(timeSec * 3 + i * 1.4)));
      jewels.userData.necklace.visible = switched(beat.necklace, t, true);
      chimney.visible = !beat.through_wall;
      junk.forEach((m, i) => {
        const u = beat.toss && beat.toss[i] !== undefined ? t - beat.toss[i] : -1;
        const s = i % 2 ? -1 : 1;
        // straight up past the face, and only above the hat does it go back over the shoulder
        m.position.set(fire.x - 0.05 + s * (0.2 + 0.35 * u), fire.mantelY + 0.25 + 4.5 * u - 4.9 * u * u, fz + 0.3 + 2.2 * Math.max(0, u - 0.25));
        m.rotation.set(u * 9, u * 3, s * u * 7);
        m.visible = u >= 0 && m.position.y > 0.1;
      });
      const open = beat.window_open === undefined ? 1 : beat.window_open;
      sash.forEach(({ hinge, s }) => (hinge.rotation.y = s * (0.06 + 1.62 * open)));
      const h = beat.clock_time ?? 0.2; // hours after midnight
      hh.rotation.z = -(h / 12) * Math.PI * 2;
      mh.rotation.z = -(h % 1) * Math.PI * 2;
      const st = switched(beat.bike, t, null);
      for (const [k, g] of Object.entries(stages)) g.visible = k === st;
      const sk = beat.floor_sack;
      floorSack.visible = Boolean(sk);
      if (sk) floorSack.position.set(sk[0], 0.61, sk[1]);
      const at = beat.soot_at;
      cloud.visible = at !== undefined && t >= at && t < at + 2.4;
      if (cloud.visible) {
        const u = t - at;
        for (const { m, a, v, i } of puffs) {
          const d = v * (1 - Math.exp(-u * 3.2)) * 1.5;
          m.position.set(fire.x + Math.cos(a) * d * 0.95, 0.35 + Math.sin(a) * d * 1.15 + u * 0.12, fz + 0.15 + (0.3 + hash(i * 9)) * d * 0.6);
          m.scale.setScalar(Math.max(0.001, Math.min(1, u * 7) * (1 - clamp01((u - 0.7) / 1.7))));
        }
      }
    },
    lighting: {
      background: 0x131c47,
      hemi: { sky: 0xfff0d8, ground: 0x7d5c3f, intensity: 1.45 },
      key: { color: 0xffe7c2, intensity: 1.45, position: [1.6, 7.5, 4.6], target: [-0.3, 0, 0], shadow: { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 20 } },
      fill: { color: 0xffd9a8, intensity: 0.45, position: [-3, 2.5, 3] },
      palettes: NIGHT_PALETTES,
    },
  };
}

// ------------------------------------------------------------------ outside
export const FRONT = { w: 7.6, h: 2.9, window: { x: -1.3, w: 1.6, y0: 0.78, y1: 2.5 }, door: { x: 1.75, w: 1.05, h: 2.15 }, sleigh: [-0.3, 3.1] };

export function buildChaletFront(scene) {
  const { w: W, h: H, window: win, door } = FRONT;
  const pano = nightPanorama();
  pano.wrapS = THREE.RepeatWrapping;
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 24, 48, 1, true), flatMat(0xffffff, { map: pano, side: THREE.BackSide }));
  sky.position.y = 7.4;
  scene.add(sky);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(26, 48), toonMat(0xe8effd));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  for (const [x, z, r, h] of [[-5.6, 1.5, 1.8, 0.4], [5.4, 2.6, 2.2, 0.5], [-7, 7, 3, 0.6], [6.6, 8, 3, 0.55], [0.5, 12, 4, 0.6]]) {
    const d = inked(new THREE.SphereGeometry(r, 26, 14).scale(1, h / r, 0.8), 0xf4f8ff, { outline: 0.003 });
    d.position.set(x, 0, z);
    scene.add(d);
  }

  // ---- the house
  const logs = (w, h) => texMat(logTexture(w, h, { base: '#a8713f', dark: '#7a4c27', light: '#bd8650' }));
  const wl = win.x - win.w / 2;
  const wr = win.x + win.w / 2;
  scene.add(face(wl + W / 2, H, logs(wl + W / 2, H), { x: (wl - W / 2) / 2, y: H / 2, z: 0 }));
  scene.add(face(W / 2 - wr, H, logs(W / 2 - wr, H), { x: (wr + W / 2) / 2, y: H / 2, z: 0 }));
  scene.add(face(win.w, win.y0, logs(win.w, win.y0), { x: win.x, y: win.y0 / 2, z: 0 }));
  scene.add(face(win.w, H - win.y1, logs(win.w, H - win.y1), { x: win.x, y: (H + win.y1) / 2, z: 0 }));
  for (const s of [-1, 1]) {
    scene.add(face(5, H, logs(5, H), { x: (s * W) / 2, y: H / 2, z: -2.5, normal: s > 0 ? '+x' : '-x' }));
    for (let k = 0; k < 10; k++) {
      const end = inked(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 14).rotateX(Math.PI / 2), k % 2 ? 0xc99c68 : 0xb9824d, { outline: 0.004 });
      end.position.set(s * (W / 2 - 0.02), 0.15 + k * 0.28, 0.02);
      scene.add(end);
    }
  }
  // roof: two slopes with a thick quilt of snow, the front one hanging over the wall
  const roof = new THREE.Group();
  roof.position.set(0, H, 0);
  const slope = 0.62;
  const L = 3.5;
  const front = new THREE.Group();
  front.rotation.x = slope;
  front.add(box(W + 1.0, 0.12, L, 0x6b4226, 0, 0.02, -L / 2 + 0.75, { outline: 0.005 }));
  const quilt = inked(new THREE.CapsuleGeometry(0.17, W + 0.75, 8, 16).rotateZ(Math.PI / 2), 0xf8fbff, { outline: 0.005 });
  quilt.position.set(0, 0.16, 0.68);
  front.add(quilt, box(W + 1.04, 0.24, L - 0.1, 0xf8fbff, 0, 0.19, -L / 2 + 0.68, { outline: 0.005 }));
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.98, L - 0.45).rotateX(-Math.PI / 2), texMat(roofSnowTexture(W + 0.98, L - 0.45)));
  cover.position.set(0, 0.325, -L / 2 + 0.55);
  front.add(cover);
  roof.add(front);
  scene.add(roof);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.9, 0.7), texMat(stoneTexture(0.8, 1.9)));
  ch.position.set(1.9, H + 1.55, -1.3);
  ch.castShadow = true;
  const chSnow = inked(new THREE.SphereGeometry(0.5, 20, 10).scale(1.0, 0.28, 0.9), 0xf8fbff, { outline: 0.005 });
  chSnow.position.set(1.9, H + 2.52, -1.3);
  scene.add(ch, chSnow);
  for (let i = 0; i < 15; i++) {
    const ic = inked(new THREE.ConeGeometry(0.035, 0.16 + hash(i) * 0.2, 8).rotateX(Math.PI), 0xcfe3ff, { outline: 0.003, shadow: false });
    ic.position.set(-W / 2 - 0.2 + i * 0.57, H - 0.5 - hash(i) * 0.08, 0.68);
    scene.add(ic);
  }
  const pts = [];
  for (let k = 0; k <= 16; k++) pts.push([-W / 2 - 0.35 + (k * (W + 0.7)) / 16, H - 0.36 - (k % 2 ? 0.14 : 0), 0.79]);
  const lights = lightString(pts, 34, 0.045);
  scene.add(lights.group);

  // window: dark inside but for the tree; shutters with a heart
  const inside = new THREE.Group();
  inside.add(face(5, 3.2, flatMat(0x2a2348), { x: win.x, y: 1.6, z: -2.4 }), face(5, 2.4, flatMat(0x3a2a35), { x: win.x, y: 0, z: -1.2, normal: '+y' }));
  const tr = christmasTree(2.2);
  tr.position.set(win.x + 0.3, 0, -1.55);
  inside.add(tr);
  scene.add(inside);
  const litPane = new THREE.Mesh(new THREE.PlaneGeometry(win.w, win.y1 - win.y0), flatMat(0xffd98a));
  litPane.position.set(win.x, (win.y0 + win.y1) / 2, -0.35);
  scene.add(litPane);
  const frame = 0xfaf5ea;
  for (const [w, h, x, y] of [[win.w + 0.2, 0.1, win.x, win.y1 + 0.04], [0.1, win.y1 - win.y0, wl - 0.03, (win.y0 + win.y1) / 2], [0.1, win.y1 - win.y0, wr + 0.03, (win.y0 + win.y1) / 2]]) scene.add(box(w, h, 0.09, frame, x, y, 0.045, trim));
  scene.add(box(win.w + 0.3, 0.08, 0.3, frame, win.x, win.y0 - 0.04, 0.12, trim), box(win.w + 0.26, 0.07, 0.26, 0xf8fbff, win.x, win.y0 + 0.035, 0.13, trim));
  const bars = new THREE.Group();
  bars.add(box(0.06, win.y1 - win.y0, 0.05, frame, win.x, (win.y0 + win.y1) / 2, 0.01, trim), box(win.w, 0.05, 0.05, frame, win.x, 1.68, 0.01, trim));
  scene.add(bars);
  for (const s of [-1, 1]) {
    scene.add(box(0.5, win.y1 - win.y0 + 0.1, 0.05, 0x1f6f4a, win.x + s * (win.w / 2 + 0.36), (win.y0 + win.y1) / 2, 0.04, { outline: 0.004 }));
    for (const dy of [-0.4, 0.4]) scene.add(box(0.36, 0.05, 0.02, 0x15543a, win.x + s * (win.w / 2 + 0.36), 1.64 + dy, 0.075, { outline: 0, shadow: false }));
  }
  // door with a wreath, a step, a lantern
  scene.add(box(door.w + 0.2, door.h + 0.1, 0.08, frame, door.x, door.h / 2 + 0.05, 0.03, trim), box(door.w, door.h, 0.08, 0xb91c1c, door.x, door.h / 2, 0.07, { outline: 0.004 }));
  scene.add(box(0.05, 0.05, 0.08, 0xfacc15, door.x - 0.4, 1.02, 0.14, trim), box(1.5, 0.14, 0.7, 0x868c97, door.x, 0.07, 0.42), box(1.52, 0.05, 0.4, 0xf8fbff, door.x, 0.16, 0.24, trim));
  const wreath = inked(new THREE.TorusGeometry(0.2, 0.065, 10, 26), 0x1f8a4c, { outline: 0.004 });
  wreath.position.set(door.x, 1.62, 0.16);
  const wb = bow(0xfacc15, 1.1);
  wb.position.set(door.x, 1.42, 0.22);
  scene.add(wreath, wb);
  const lantern = new THREE.PointLight(0xffc27a, 7, 6, 1.5);
  lantern.position.set(door.x - 0.95, 1.95, 0.7);
  scene.add(lantern, box(0.16, 0.24, 0.16, 0xffe08a, door.x - 0.95, 1.95, 0.18, { outline: 0.004, shadow: false }), box(0.22, 0.05, 0.22, 0x27272a, door.x - 0.95, 2.09, 0.18, trim));

  // pines, and a trail of long footprints to the window
  for (const [x, z, h] of [[-5.4, -1.4, 3.8], [-6.8, 1.0, 3.0], [5.6, -1.0, 4.2], [7.2, 1.6, 3.2], [-5.0, 6.4, 3.0], [5.2, 6.6, 3.4], [-8.4, 4.4, 4.0], [8.6, 5.0, 4.2], [-2.6, 11, 3.8], [3.2, 11.5, 4.4], [0.3, 13.5, 3.6]]) {
    const t = christmasTree(h, { snow: true, decor: false });
    t.position.set(x, 0, z);
    scene.add(t);
  }
  for (let i = 0; i < 16; i++) {
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14).scale(0.75, 1.6, 1), flatMat(0xb4c2e6));
    f.rotation.set(-Math.PI / 2, 0, 0.5);
    f.position.set(1.7 - i * 0.17 + (i % 2 ? 0.1 : -0.1), 0.006, 7.4 - i * 0.36);
    scene.add(f);
  }

  // ---- the sleigh with forty more boxes (beat `sleigh`)
  const rig = new THREE.Group();
  const sl = sleigh();
  rig.add(sl);
  const pile = new THREE.Group();
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 4; k++) {
      const b = bikeBox(0.95, 0.52, 0.22);
      b.position.set(-0.52 + (hash(r * 4 + k) - 0.5) * 0.12, 0.79 + r * 0.53, -0.36 + k * 0.24);
      b.rotation.y = (hash(r * 7 + k) - 0.5) * 0.07;
      pile.add(b);
    }
  }
  pile.rotation.z = 0.03;
  rig.add(pile);
  const deer = [];
  [[2.35, -0.42, true], [2.35, 0.42, false]].forEach(([x, z, red]) => {
    const d = reindeer({ red });
    d.position.set(x, 0, z);
    rig.add(d);
    deer.push(d);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.75, 1.28, z * 0.4), new THREE.Vector3(1.6, 1.0, z * 0.8), new THREE.Vector3(x + 0.45, 1.2, z)]), 20, 0.014, 6, false), flatMat(0x4a2d17));
    rig.add(rein);
  });
  rig.position.set(FRONT.sleigh[0], 0, FRONT.sleigh[1]);
  scene.add(rig);
  // Felix stands outside the lantern's reach: a soft warm light on his side of the sleigh
  const sideLight = new THREE.PointLight(0xffe0bd, 5, 6, 1.4);
  sideLight.position.set(-2.1, 2.4, 6.6);
  scene.add(sideLight);

  const snow = snowfall(330, [-6.5, 6.5], [0, 6.5], [0.9, 10], 0.03);
  scene.add(snow);

  return {
    points: {
      window: [win.x, 1.6, 0],
      door: [door.x, 1.2, 0],
      pile: [FRONT.sleigh[0] - 0.5, 2.5, FRONT.sleigh[1]],
      chimney: [1.9, H + 2.2, -1.3],
    },
    update({ timeSec = 0, beat = {} }) {
      lights.twinkle(timeSec);
      tr.userData.twinkle(timeSec);
      snow.userData.update(timeSec);
      rig.visible = Boolean(beat.sleigh);
      sideLight.intensity = beat.sleigh ? 5 : 0;
      litPane.visible = Boolean(beat.house_lit);
      inside.visible = !beat.house_lit;
      deer.forEach((d, i) => (d.userData.head.rotation.z = Math.sin(timeSec * 1.6 + i * 1.7) * 0.07));
    },
    lighting: {
      background: 0x131c47,
      hemi: { sky: 0xcdd8ff, ground: 0x8b97c9, intensity: 1.55 },
      key: { color: 0xdfe7ff, intensity: 1.35, position: [-3.5, 8, 7.5], target: [0, 0, 1.5], shadow: { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 } },
      fill: { color: 0xffcf9a, intensity: 0.95, position: [1.5, 2.2, 9] },
      palettes: {
        neutral: { key: 0xdfe7ff, hemi: 0xcdd8ff, accent: 0xffffff, accentPower: 0 },
      },
    },
  };
}
