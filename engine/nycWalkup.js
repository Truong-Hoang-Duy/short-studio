import * as THREE from 'three';
import { canvasTexture, easeOutBack, flatMat, inked, toonMat } from './toon.js';

// New York walk-up, 3rd floor, built all the way round (360°) so the camera can stand anywhere,
// walk with the characters and follow them through the door. World units ≈ metres, y up.
// The hallway runs along z (stairs at +z, a small window at the -z end). Door 3B is in the
// right-hand wall (x = +hallX, z 0..1); the tiny studio behind it runs on toward +x and ends at
// a window over the elevated train. Cast use the "origin" slot: x / z in a beat are world coords.
export const NYC = {
  hallX: 1.3, // hallway half width
  hallZ0: -2.6, // end wall with the little window
  hallZ1: 7.6, // stairwell end
  ceil: 3.1,
  doorZ: 0.5, // centre of door 3B in the right wall
  doorW: 1.0,
  doorH: 2.45,
  wallT: 0.1,
  roomHalfW: 0.9, // studio half width (a stickman's arm span: he can touch both walls)
  roomDepth: 3.6, // from the door wall to the window wall
  bulb: [0, 2.72, 2.2],
};
// Studio local frame -> world: local x across the room (world z), local -z into the room (world +x)
const roomToWorld = (lx, y, lz) => [NYC.hallX - lz, y, NYC.doorZ + lx];

const fract = (v) => v - Math.floor(v);
export const hash = (n) => fract(Math.sin(n * 12.9898) * 43758.5453);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ------------------------------------------------------------------ painted textures

export function wallpaperTexture(w, h) {
  // Faded green damask stripes, an old building that has seen many tenants
  return canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#b9c9a3';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#a9bb92';
    for (let i = 0; i < 4; i++) ctx.fillRect(i * 64 + 24, 0, 16, ch);
    ctx.fillStyle = 'rgba(122,146,104,0.55)';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const cx = i * 64 + (j % 2 ? 0 : 32);
        const cy = j * 64 + 32;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 9, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // water stain
    ctx.fillStyle = 'rgba(140,110,60,0.08)';
    ctx.beginPath();
    ctx.ellipse(180, 60, 60, 38, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }, { repeat: [w / 0.9, h / 0.9] });
}

export function paintTexture(base, w, h, seed = 1) {
  // Room paint, a little uneven
  return canvasTexture(128, 128, (ctx, cw, ch) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.015 + hash(seed + i) * 0.02})`;
      ctx.fillRect(hash(seed * 3 + i) * cw, hash(seed * 7 + i) * ch, 20, 14);
    }
  }, { repeat: [w / 1.6, h / 1.6] });
}

export function plankTexture(w, d, { base = '#8a5a33', dark = '#6f4526', light = '#a06c3f', along = 'z' } = {}) {
  // Old wooden floorboards (one board = 0.16 m)
  const tex = canvasTexture(512, 512, (ctx, cw, ch) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, cw, ch);
    const n = 8;
    const bw = cw / n;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = [base, light, dark, base, light, base, dark, light][i];
      ctx.globalAlpha = 0.55;
      ctx.fillRect(i * bw, 0, bw, ch);
      ctx.globalAlpha = 1;
      // butt joints at staggered heights
      const j = hash(i + 3) * ch;
      ctx.fillStyle = '#3f2614';
      ctx.fillRect(i * bw, j, bw, 3);
      ctx.fillRect(i * bw, (j + ch / 2) % ch, bw, 3);
      // grain
      ctx.strokeStyle = 'rgba(60,35,18,0.25)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        const x = i * bw + bw * (0.25 + g * 0.25);
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 4, ch * 0.3, x - 4, ch * 0.6, x + 2, ch);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#3f2614';
    for (let i = 0; i <= n; i++) ctx.fillRect(i * bw - 1.5, 0, 3, ch);
  });
  // boards run along z (or x): 8 boards per 1.28 m
  if (along === 'z') tex.repeat.set(w / 1.28, d / 2.6);
  else tex.repeat.set(d / 1.28, w / 2.6);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function plateTexture(text, { bg = '#d4a72c', fg = '#1c1512' } = {}) {
  return canvasTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7c5a12';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = fg;
    ctx.font = '900 104px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 6);
  });
}

export function facadeTexture(seed, { wall = '#9a4b32', win = '#1e293b', lit = '#fde68a' } = {}) {
  // Brick apartment block across the street: rows of windows with lintels, fire escapes painted on
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 1.5);
    const cols = 4;
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 40 + c * 118;
        const y = 30 + r * 98;
        ctx.fillStyle = '#e7d8c0';
        ctx.fillRect(x - 6, y - 10, 70, 10);
        ctx.fillStyle = hash(seed + r * 7 + c) > 0.8 ? lit : win;
        ctx.fillRect(x, y, 58, 64);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x + 4, y + 4, 22, 56);
        ctx.fillStyle = '#e7d8c0';
        ctx.fillRect(x - 4, y + 64, 66, 6);
      }
    }
    // fire escape (black ladders and landings)
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    for (let r = 0; r < rows; r++) {
      const y = 104 + r * 98;
      ctx.strokeRect(150, y - 8, 120, 10);
      ctx.beginPath();
      ctx.moveTo(170, y);
      ctx.lineTo(250, y - 90);
      ctx.stroke();
    }
  });
}

// Red brick for the building's street front. One tile = 1.2 m; (x0, y0) is the plane's lower
// left corner in metres, so neighbouring planes keep their courses lined up.
export function brickTexture(w, h, x0 = 0, y0 = 0) {
  const tile = 1.2;
  const tex = canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#b5523a';
    ctx.fillRect(0, 0, cw, ch);
    const rows = 16;
    const rh = ch / rows;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? 16 : 0;
      for (let c = -1; c < 9; c++) {
        const k = hash(r * 31 + c * 7 + 3);
        ctx.fillStyle = k > 0.7 ? '#a34a33' : k < 0.2 ? '#c2614a' : '#b5523a';
        ctx.fillRect(c * 32 + off + 1.5, r * rh + 1.5, 29, rh - 3);
      }
    }
    ctx.fillStyle = 'rgba(214,203,182,0.9)';
    for (let r = 0; r <= rows; r++) ctx.fillRect(0, r * rh - 1, cw, 2);
  }, { repeat: [w / tile, h / tile] });
  tex.offset.set(x0 / tile, y0 / tile);
  return tex;
}

export function skyTexture() {
  return canvasTexture(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5b9be6');
    g.addColorStop(0.55, '#a9cdf2');
    g.addColorStop(1, '#f3e3c6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// ------------------------------------------------------------------ building blocks

export function box(w, h, d, color, x, y, z, { outline = 0.004, shadow = true, map = null } = {}) {
  const m = inked(new THREE.BoxGeometry(w, h, d), color, { outline, shadow, matOpts: map ? { map } : {} });
  m.position.set(x, y, z);
  return m;
}

// A flat wall / floor / ceiling face (one-sided, faces `normal`). Never casts shadows:
// the room is closed all round, so the sun must reach the characters through it.
export function face(w, h, mat, { x = 0, y = 0, z = 0, normal = '+z' } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  const rot = { '+z': [0, 0, 0], '-z': [0, Math.PI, 0], '+x': [0, Math.PI / 2, 0], '-x': [0, -Math.PI / 2, 0], '+y': [-Math.PI / 2, 0, 0], '-y': [Math.PI / 2, 0, 0] }[normal];
  m.rotation.set(...rot);
  m.receiveShadow = true;
  m.castShadow = false;
  return m;
}

export function texMat(tex) {
  return toonMat(0xffffff, { map: tex });
}

// Wainscot: wooden panelling on the lower metre of a wall, with a chair rail and a baseboard
function wainscot(group, length, { along = 'z', at = 0, from = 0, side = 1, color = 0x6b4226 }) {
  const t = 0.04;
  const off = side * (t / 2);
  const mk = (h, y, extra = 0, c = color) => {
    const m = along === 'z' ? box(t + extra, h, length, c, at - off, y, from + length / 2, { outline: 0.003, shadow: false }) : box(length, h, t + extra, c, from + length / 2, y, at - off, { outline: 0.003, shadow: false });
    group.add(m);
  };
  mk(0.95, 0.475);
  mk(0.06, 0.98, 0.03, 0x4a2c17); // chair rail
  mk(0.14, 0.07, 0.025, 0x3f2614); // baseboard
  // panel frames
  const n = Math.max(1, Math.round(length / 0.8));
  for (let i = 0; i < n; i++) {
    const c = from + (i + 0.5) * (length / n);
    const pw = length / n - 0.16;
    const frame = along === 'z' ? box(0.012, 0.6, pw, 0x5a361d, at - side * (t + 0.004), 0.52, c, { outline: 0.002, shadow: false }) : box(pw, 0.6, 0.012, 0x5a361d, c, 0.52, at - side * (t + 0.004), { outline: 0.002, shadow: false });
    group.add(frame);
  }
}

function hallDoor(number, { color = 0x7c2d12 } = {}) {
  // Apartment door with panels, brass number plate, knob and peephole (faces +z, centre at x 0)
  const g = new THREE.Group();
  g.add(box(1.0, 2.43, 0.06, color, 0, 1.215, 0));
  for (const [y, h] of [[1.75, 0.8], [0.7, 0.9]]) {
    g.add(box(0.7, h, 0.02, color === 0x7c2d12 ? 0x6b2410 : 0x334155, 0, y, 0.04, { outline: 0.002, shadow: false }));
  }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), flatMat(0xffffff, { map: plateTexture(number) }));
  plate.position.set(0, 2.05, 0.055);
  g.add(plate);
  const knob = inked(new THREE.SphereGeometry(0.045, 12, 10), 0xd4a72c, { outline: 0.003 });
  knob.position.set(-0.38, 1.05, 0.07);
  g.add(knob);
  const peep = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), flatMat(0x1c1512));
  peep.position.set(0, 1.62, 0.052);
  g.add(peep);
  // frame
  for (const s of [-1, 1]) g.add(box(0.08, 2.5, 0.1, 0xe7dcc8, s * 0.54, 1.25, -0.01, { outline: 0.003, shadow: false }));
  g.add(box(1.16, 0.1, 0.1, 0xe7dcc8, 0, 2.5, -0.01, { outline: 0.003, shadow: false }));
  return g;
}

export function bulbFixture() {
  // Bare bulb on a short cord under a small ceiling rose
  const g = new THREE.Group();
  g.add(box(0.16, 0.03, 0.16, 0xe7dcc8, 0, 0.36, 0, { outline: 0.003, shadow: false }));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), flatMat(0x1c1512));
  cord.position.y = 0.2;
  g.add(cord);
  g.add(box(0.05, 0.06, 0.05, 0x9ca3af, 0, 0.06, 0, { outline: 0.002, shadow: false }));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  glass.scale.y = 1.25;
  glass.position.y = -0.03;
  g.add(glass);
  return { group: g, glass };
}

function radiator(len = 0.7) {
  const g = new THREE.Group();
  const n = Math.round(len / 0.07);
  for (let i = 0; i < n; i++) g.add(box(0.05, 0.6, 0.14, 0xd6d3c4, -len / 2 + (i + 0.5) * (len / n), 0.4, 0, { outline: 0.002, shadow: false }));
  g.add(box(len, 0.04, 0.16, 0xc4c0ae, 0, 0.12, 0, { outline: 0.002, shadow: false }));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), toonMat(0xb9b5a3));
  pipe.position.set(len / 2 + 0.06, 0.25, -0.02);
  g.add(pipe);
  return g;
}

function plant(scale = 1) {
  const g = new THREE.Group();
  g.add(box(0.16, 0.14, 0.16, 0xc2410c, 0, 0.07, 0, { outline: 0.003 }));
  for (const [x, y, z, r] of [[0, 0.24, 0, 0.11], [0.07, 0.2, 0.04, 0.08], [-0.07, 0.22, -0.03, 0.08]]) {
    const leaf = inked(new THREE.SphereGeometry(r, 10, 8), 0x3f9b4f, { outline: 0.003 });
    leaf.position.set(x, y, z);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

function trainCar(color = 0xc0c7cf) {
  // Elevated subway car: stainless body, windows band, purple stripe (built along x, 8 m long)
  const g = new THREE.Group();
  g.add(box(8.0, 1.6, 1.5, color, 0, 0.8, 0, { outline: 0.006 }));
  g.add(box(8.02, 0.12, 1.52, 0x7e22ce, 0, 0.5, 0, { outline: 0, shadow: false }));
  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), flatMat(0x1e293b));
    w.position.set(-3.2 + i * 1.28, 1.05, 0.76);
    g.add(w);
  }
  g.add(box(8.0, 0.2, 1.3, 0x52525b, 0, -0.08, 0, { outline: 0.004, shadow: false }));
  return g;
}

// ------------------------------------------------------------------ the set

export function buildNycWalkup(scene) {
  const { hallX, hallZ0, hallZ1, ceil, doorZ, doorW, doorH, wallT, roomHalfW: rx, roomDepth } = NYC;
  const hallLen = hallZ1 - hallZ0;
  const hallMid = (hallZ0 + hallZ1) / 2;
  const dz0 = doorZ - doorW / 2;
  const dz1 = doorZ + doorW / 2;

  // ================= hallway (world coordinates)
  // floor stops at the stairwell on the right; the landing on the left runs on to the end wall
  const stairZ = hallZ1 - 0.9;
  const floorLen = stairZ - hallZ0;
  scene.add(face(hallX * 2, floorLen, texMat(plankTexture(hallX * 2, floorLen)), { y: 0, z: hallZ0 + floorLen / 2, normal: '+y' }));
  scene.add(face(hallX, hallZ1 - stairZ, texMat(plankTexture(hallX, hallZ1 - stairZ)), { x: -hallX / 2, y: 0, z: (stairZ + hallZ1) / 2, normal: '+y' }));
  scene.add(face(hallX * 2, hallLen, texMat(paintTexture('#efe6d2', hallX * 2, hallLen, 3)), { y: ceil, z: hallMid, normal: '-y' }));
  // left wall (whole)
  scene.add(face(hallLen, ceil, texMat(wallpaperTexture(hallLen, ceil)), { x: -hallX, y: ceil / 2, z: hallMid, normal: '+x' }));
  wainscot(scene, hallLen, { along: 'z', at: -hallX, from: hallZ0, side: -1 });
  // right wall with the opening of door 3B
  const segA = dz0 - hallZ0;
  const segB = hallZ1 - dz1;
  scene.add(face(segA, ceil, texMat(wallpaperTexture(segA, ceil)), { x: hallX, y: ceil / 2, z: hallZ0 + segA / 2, normal: '-x' }));
  scene.add(face(segB, ceil, texMat(wallpaperTexture(segB, ceil)), { x: hallX, y: ceil / 2, z: dz1 + segB / 2, normal: '-x' }));
  scene.add(face(doorW, ceil - doorH, texMat(wallpaperTexture(doorW, ceil - doorH)), { x: hallX, y: doorH + (ceil - doorH) / 2, z: doorZ, normal: '-x' }));
  // the panelling stops inside the door casing: ending flush with it made the two faces flicker
  wainscot(scene, segA - 0.04, { along: 'z', at: hallX, from: hallZ0, side: 1 });
  wainscot(scene, segB - 0.04, { along: 'z', at: hallX, from: dz1 + 0.04, side: 1 });
  // the wall's thickness inside the opening
  for (const z of [dz0, dz1]) scene.add(face(wallT, doorH, flatMat(0xe7dcc8), { x: hallX + wallT / 2, y: doorH / 2, z, normal: z < doorZ ? '+z' : '-z' }));
  scene.add(face(wallT, doorW, flatMat(0xe7dcc8), { x: hallX + wallT / 2, y: doorH, z: doorZ, normal: '-y' }));
  // door frame and number plate of 3B (hall side)
  // casing sits on the wall face (x < hallX), never inside the opening's own faces; no ink hull:
  // it grows with distance and flickered against the opening's faces in the long shots
  for (const z of [dz0 - 0.04, dz1 + 0.04]) scene.add(box(0.1, doorH + 0.05, 0.08, 0xe7dcc8, hallX - 0.05, (doorH + 0.05) / 2, z, { outline: 0, shadow: false }));
  scene.add(box(0.1, 0.1, doorW + 0.16, 0xe7dcc8, hallX - 0.05, doorH + 0.05, doorZ, { outline: 0.003, shadow: false }));
  const plate3b = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), flatMat(0xffffff, { map: plateTexture('3B') }));
  plate3b.position.set(hallX - 0.005, doorH + 0.25, doorZ);
  plate3b.rotation.y = -Math.PI / 2;
  scene.add(plate3b);
  // crown moulding
  for (const s of [-1, 1]) scene.add(box(0.08, 0.1, hallLen, 0xe7dcc8, s * (hallX - 0.04), ceil - 0.05, hallMid, { outline: 0.003, shadow: false }));

  // end wall (-z) with a small frosted window
  const endMat = texMat(wallpaperTexture(hallX * 2, ceil));
  scene.add(face(hallX * 2, ceil, endMat, { y: ceil / 2, z: hallZ0, normal: '+z' }));
  wainscot(scene, hallX * 2, { along: 'x', at: hallZ0, from: -hallX, side: -1 });
  const endWin = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), flatMat(0xdbeafe));
  endWin.position.set(0, 1.85, hallZ0 + 0.012);
  scene.add(endWin);
  for (const x of [-0.37, 0.37]) scene.add(box(0.06, 1.1, 0.06, 0xf8fafc, x, 1.85, hallZ0 + 0.03, { outline: 0.003, shadow: false }));
  for (const y of [1.33, 2.37, 1.85]) scene.add(box(0.8, 0.06, 0.06, 0xf8fafc, 0, y, hallZ0 + 0.03, { outline: 0.003, shadow: false }));

  // stairwell end: banister, newel post, the top steps going down, a window on the landing
  scene.add(face(hallX * 2, ceil + 3, texMat(wallpaperTexture(hallX * 2, ceil + 3)), { y: (ceil - 3) / 2, z: hallZ1, normal: '-z' }));
  for (let i = 0; i < 6; i++) scene.add(box(hallX, 0.18, 0.28, 0x7a4b2a, hallX / 2, -0.09 - i * 0.18, stairZ + 0.2 + i * 0.28, { outline: 0.003 }));
  scene.add(face(hallX, 1.8, flatMat(0x2b1d16), { x: hallX / 2, y: -1.1, z: stairZ + 0.9, normal: '+y' }));
  scene.add(box(0.12, 1.15, 0.12, 0x4a2c17, -0.02, 0.575, stairZ, { outline: 0.004 }));
  scene.add(box(0.08, 0.06, 0.88, 0x4a2c17, -0.02, 1.0, stairZ + 0.44, { outline: 0.004 }));
  for (let i = 0; i < 4; i++) scene.add(box(0.03, 0.95, 0.03, 0x5a361d, -0.02, 0.5, stairZ + 0.15 + i * 0.22, { outline: 0.002, shadow: false }));
  const landingWin = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), flatMat(0xcfe5fb));
  landingWin.position.set(-0.6, 1.9, hallZ1 - 0.012);
  landingWin.rotation.y = Math.PI;
  scene.add(landingWin);

  // neighbours' doors, radiator, doormat, a framed print
  const d3a = hallDoor('3A');
  d3a.position.set(-hallX + 0.06, 0, 3.4);
  d3a.rotation.y = Math.PI / 2;
  scene.add(d3a);
  const d3c = hallDoor('3C', { color: 0x1e3a5f });
  d3c.position.set(hallX - 0.06, 0, 4.3);
  d3c.rotation.y = -Math.PI / 2;
  scene.add(d3c);
  const rad = radiator(0.8);
  rad.position.set(-hallX + 0.12, 0, 5.7);
  rad.rotation.y = Math.PI / 2;
  scene.add(rad);
  scene.add(box(0.45, 0.015, 0.7, 0x9f1239, -hallX + 0.3, 0.008, 3.4, { outline: 0.002, shadow: false }));
  scene.add(box(0.45, 0.015, 0.7, 0x166534, hallX - 0.3, 0.008, doorZ, { outline: 0.002, shadow: false }));
  scene.add(box(0.04, 0.5, 0.4, 0x3f2614, -hallX + 0.03, 1.75, 0.6, { outline: 0.003, shadow: false }));
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), flatMat(0x7aa2c8));
  art.position.set(-hallX + 0.055, 1.75, 0.6);
  art.rotation.y = Math.PI / 2;
  scene.add(art);

  // ceiling bulbs: the one over the middle of the hall flickers
  const bulbA = bulbFixture();
  bulbA.group.position.set(NYC.bulb[0], ceil - 0.42, NYC.bulb[2]);
  scene.add(bulbA.group);
  for (const z of [5.4, -1.3]) {
    const b = bulbFixture();
    b.group.position.set(0, ceil - 0.42, z);
    scene.add(b.group);
    const l = new THREE.PointLight(0xffd59a, 2.4, 6.0, 1.3);
    l.position.set(0, ceil - 0.6, z);
    scene.add(l);
  }
  const lightA = new THREE.PointLight(0xffd59a, 3.2, 6.5, 1.3);
  lightA.position.set(NYC.bulb[0], NYC.bulb[1] - 0.15, NYC.bulb[2]);
  scene.add(lightA);

  // ================= the studio behind 3B, built in its own frame and turned into place:
  // local x across the room (-rx..rx), local z = 0 on the hall face of the wall, -roomDepth at the window
  const room = new THREE.Group();
  room.rotation.y = -Math.PI / 2;
  room.position.set(hallX, 0, doorZ);
  scene.add(room);
  const z0 = -wallT; // room side of the door wall
  const z1 = -roomDepth; // window wall
  const rLen = z0 - z1;
  const rMid = (z0 + z1) / 2;
  const dx0 = -doorW / 2;
  const dx1 = doorW / 2;
  room.add(face(rx * 2, rLen, texMat(plankTexture(rx * 2, rLen, { base: '#9a6a3e', light: '#b07b49', dark: '#7a5230' })), { y: 0.001, z: rMid, normal: '+y' }));
  room.add(face(rx * 2, rLen, texMat(paintTexture('#f1ead8', rx * 2, rLen, 5)), { y: ceil, z: rMid, normal: '-y' }));
  const paint = texMat(paintTexture('#f3dfae', rLen, ceil, 9));
  room.add(face(rLen, ceil, paint, { x: -rx, y: ceil / 2, z: rMid, normal: '+x' }));
  room.add(face(rLen, ceil, paint, { x: rx, y: ceil / 2, z: rMid, normal: '-x' }));
  const dw = texMat(paintTexture('#f3dfae', rx * 2, ceil, 11));
  room.add(face(rx + dx0, ceil, dw, { x: (-rx + dx0) / 2, y: ceil / 2, z: z0, normal: '-z' }));
  room.add(face(rx - dx1, ceil, dw, { x: (rx + dx1) / 2, y: ceil / 2, z: z0, normal: '-z' }));
  room.add(face(dx1 - dx0, ceil - doorH, dw, { x: 0, y: doorH + (ceil - doorH) / 2, z: z0, normal: '-z' }));
  for (const sx of [-1, 1]) room.add(box(0.025, 0.12, rLen, 0xe7dcc8, sx * (rx - 0.0125), 0.06, rMid, { outline: 0.002, shadow: false }));

  // window wall with the opening (x -0.55..0.55, y 1.05..2.45)
  const wx = 0.55;
  const wy0 = 1.05;
  const wy1 = 2.45;
  const ww = texMat(paintTexture('#f3dfae', rx * 2, ceil, 13));
  room.add(face(rx - wx, ceil, ww, { x: -(rx + wx) / 2, y: ceil / 2, z: z1, normal: '+z' }));
  room.add(face(rx - wx, ceil, ww, { x: (rx + wx) / 2, y: ceil / 2, z: z1, normal: '+z' }));
  room.add(face(wx * 2, wy0, ww, { x: 0, y: wy0 / 2, z: z1, normal: '+z' }));
  room.add(face(wx * 2, ceil - wy1, ww, { x: 0, y: wy1 + (ceil - wy1) / 2, z: z1, normal: '+z' }));
  for (const x of [-wx, wx]) room.add(box(0.07, wy1 - wy0 + 0.07, 0.14, 0xf8fafc, x, (wy0 + wy1) / 2, z1, { outline: 0.003, shadow: false }));
  // the window is wide open (no sash bars): faces stay clear from outside and the ending flies through
  for (const y of [wy0, wy1]) room.add(box(wx * 2 + 0.07, 0.06, 0.12, 0xf8fafc, 0, y, z1, { outline: 0.003, shadow: false }));
  room.add(box(wx * 2 + 0.2, 0.05, 0.22, 0xf8fafc, 0, wy0 - 0.03, z1 + 0.09, { outline: 0.003 }));
  // brass lift handle on the bottom rail (comes off in a hand: beat "window_handle")
  const sashHandle = new THREE.Group();
  sashHandle.add(box(0.16, 0.03, 0.03, 0xd4a72c, 0, 0.065, 0, { outline: 0.003, shadow: false }));
  for (const x of [-0.065, 0.065]) sashHandle.add(box(0.025, 0.05, 0.025, 0xb8901f, x, 0.035, 0, { outline: 0.002, shadow: false }));
  sashHandle.position.set(-0.18, wy0, z1 + 0.075);
  room.add(sashHandle);
  const handleTug = (beat, t) => {
    const wh = beat.window_handle;
    if (!wh || typeof wh.pull_at !== 'number') return { y: 0, z: 0, tilt: 0 };
    const k = clamp01((Math.min(t, wh.off_at) - wh.pull_at) / (wh.off_at - wh.pull_at));
    const shake = Math.sin(Math.max(0, t - wh.pull_at) * 34) * k;
    return { y: 0.03 * k * k + 0.004 * shake, z: 0.02 * k * k, tilt: 0.16 * k * k + 0.05 * shake };
  };
  const sillPlant = plant(0.9);
  sillPlant.position.set(0.42, wy0, z1 + 0.1); // clear of the lift handle
  room.add(sillPlant);
  for (const sx of [-1, 1]) room.add(box(0.22, 1.75, 0.06, 0xd97706, sx * (wx + 0.14), 1.62, z1 + 0.1, { outline: 0.003, shadow: false }));
  room.add(box(1.6, 0.03, 0.03, 0x3f2614, 0, 2.55, z1 + 0.1, { outline: 0.002, shadow: false }));
  const rad2 = radiator(0.6);
  rad2.position.set(-0.45, 0, z1 + 0.12);
  room.add(rad2);

  // ================= the building's street front (seen from outside in the train and ending
  // shots): brick with a grid of windows, AC units, a cornice and a water tank on the roof.
  // One-sided like every wall, so from inside the studio it is invisible.
  const fz = z1 - wallT; // outer face of the window wall
  const fW = 12;
  const fY0 = -9;
  const fY1 = 9.6;
  const brickFace = (x0, x1, y0, y1) => room.add(face(x1 - x0, y1 - y0, texMat(brickTexture(x1 - x0, y1 - y0, x0 + fW, y0 - fY0)), { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: fz, normal: '-z' }));
  brickFace(-fW, -wx, fY0, fY1);
  brickFace(wx, fW, fY0, fY1);
  brickFace(-wx, wx, fY0, wy0);
  brickFace(-wx, wx, wy1, fY1);
  // the opening's own faces through the wall's thickness
  const revMat = flatMat(0xd9ccb4);
  for (const sx of [-1, 1]) room.add(face(wallT, wy1 - wy0, revMat, { x: sx * wx, y: (wy0 + wy1) / 2, z: z1 - wallT / 2, normal: sx < 0 ? '+x' : '-x' }));
  room.add(face(wx * 2, wallT, revMat, { y: wy1, z: z1 - wallT / 2, normal: '-y' }));
  room.add(face(wx * 2, wallT, revMat, { y: wy0, z: z1 - wallT / 2, normal: '+y' }));
  const stone = 0xe7d8c0;
  const winGroup = (cx, y0, { glass = true, lit = false, ac = false } = {}) => {
    const g = new THREE.Group();
    g.position.set(cx, y0, fz);
    if (glass) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), flatMat(lit ? 0xfde68a : 0x2c4a6e));
      gl.rotation.y = Math.PI;
      gl.position.set(0, 0.7, -0.015); // just in front of the brick plane
      g.add(gl);
      g.add(box(1.1, 0.05, 0.04, 0xf8fafc, 0, 0.7, -0.01, { outline: 0.002, shadow: false }));
      g.add(box(0.04, 1.4, 0.04, 0xf8fafc, 0, 0.7, -0.01, { outline: 0.002, shadow: false }));
      for (const sx of [-1, 1]) g.add(box(0.07, 1.44, 0.05, 0xf8fafc, sx * 0.585, 0.7, -0.015, { outline: 0.002, shadow: false }));
    }
    g.add(box(1.4, 0.16, 0.1, stone, 0, 1.52, -0.05, { outline: 0.003, shadow: false })); // lintel
    g.add(box(1.32, 0.07, 0.16, stone, 0, -0.035, -0.08, { outline: 0.003, shadow: false })); // sill
    if (ac) {
      g.add(box(0.62, 0.4, 0.46, 0xd1d5db, 0.12, 0.2, -0.24, { outline: 0.004, shadow: false }));
      g.add(box(0.5, 0.26, 0.02, 0x9ca3af, 0.12, 0.2, -0.475, { outline: 0, shadow: false }));
    }
    room.add(g);
  };
  winGroup(0, wy0, { glass: false }); // ours: open, frame already built from the inside
  for (let f = -2; f <= 2; f++) {
    for (let c = -4; c <= 4; c++) {
      if (f === 0 && c === 0) continue;
      const k = hash(f * 13 + c * 7 + 5);
      winGroup(c * 2.3, wy0 + f * 3.2, { lit: k > 0.8, ac: k < 0.3 && c !== 0 });
    }
  }
  room.add(box(fW * 2, 0.45, 0.55, 0x7c3a2a, 0, fY1 - 0.22, fz - 0.27, { outline: 0.005, shadow: false })); // cornice
  room.add(box(fW * 2, 0.16, 0.22, stone, 0, fY1 - 0.62, fz - 0.11, { outline: 0.003, shadow: false }));
  // water tank on the roof, a little back from the front
  const tank = new THREE.Group();
  tank.position.set(2.6, fY1, fz + 2.6);
  for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) tank.add(box(0.14, 1.6, 0.14, 0x3f3f46, a, 0.8, b, { outline: 0.004, shadow: false }));
  tank.add(box(2.0, 0.12, 2.0, 0x3f3f46, 0, 1.6, 0, { outline: 0.004, shadow: false }));
  const barrel = inked(new THREE.CylinderGeometry(1.05, 1.05, 2.1, 20), 0x8b5a2b, { outline: 0.006, shadow: false });
  barrel.position.y = 2.7;
  tank.add(barrel);
  for (const y of [2.0, 2.7, 3.4]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 1.07, 0.06, 20), toonMat(0x27272a));
    band.position.y = y;
    tank.add(band);
  }
  const cone = inked(new THREE.ConeGeometry(1.15, 0.8, 20), 0x52525b, { outline: 0.006, shadow: false });
  cone.position.y = 4.15;
  tank.add(cone);
  room.add(tank);

  // bed along the right wall at the back
  const bed = new THREE.Group();
  bed.add(box(0.85, 0.28, 1.9, 0x5b3a22, 0, 0.14, 0, { outline: 0.004 }));
  bed.add(box(0.82, 0.18, 1.86, 0xf8fafc, 0, 0.37, 0, { outline: 0.004 }));
  bed.add(box(0.84, 0.08, 1.34, 0x2563eb, 0, 0.48, 0.28, { outline: 0.004 }));
  const pillow = inked(new THREE.CapsuleGeometry(0.11, 0.45, 6, 10).rotateZ(Math.PI / 2), 0xfef3c7, { outline: 0.004 });
  pillow.position.set(0, 0.52, -0.72);
  bed.add(pillow);
  bed.add(box(0.85, 0.75, 0.06, 0x5b3a22, 0, 0.38, -0.95, { outline: 0.004 }));
  bed.position.set(rx - 0.43, 0, z1 + 0.96);
  room.add(bed);

  // kitchenette along the left wall: base cabinet, sink, 2-burner stove, upper cabinet, mini fridge
  const kz0 = -1.3;
  const kz1 = -2.4;
  const kLen = kz0 - kz1;
  const kz = (kz0 + kz1) / 2;
  room.add(box(0.55, 0.88, kLen, 0xf5f5f4, -rx + 0.275, 0.44, kz, { outline: 0.004 }));
  room.add(box(0.58, 0.04, kLen + 0.02, 0x57534e, -rx + 0.29, 0.9, kz, { outline: 0.003 }));
  for (let i = 0; i < 2; i++) room.add(box(0.012, 0.7, 0.5, 0xd6d3d1, -rx + 0.555, 0.44, kz0 - 0.28 - i * 0.55, { outline: 0.002, shadow: false }));
  room.add(box(0.36, 0.02, 0.4, 0x94a3b8, -rx + 0.3, 0.925, kz0 - 0.3, { outline: 0.003, shadow: false }));
  const tap = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI), toonMat(0xcbd5e1));
  tap.position.set(-rx + 0.1, 0.99, kz0 - 0.3);
  tap.rotation.y = Math.PI / 2;
  room.add(tap);
  for (const d of [-0.18, 0.18]) {
    const burner = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.08, 16), flatMat(0x1c1917));
    burner.rotation.x = -Math.PI / 2;
    burner.position.set(-rx + 0.3, 0.925, kz1 + 0.3 + d);
    room.add(burner);
  }
  room.add(box(0.32, 0.55, 0.55, 0xf5f5f4, -rx + 0.16, 2.25, kz1 + 0.28, { outline: 0.004, shadow: false }));
  const kettle = inked(new THREE.CylinderGeometry(0.07, 0.09, 0.16, 12), 0xdc2626, { outline: 0.003 });
  kettle.position.set(-rx + 0.3, 1.0, kz1 + 0.12);
  room.add(kettle);
  room.add(box(0.5, 0.95, 0.5, 0xf8fafc, -rx + 0.27, 0.475, kz1 - 0.28, { outline: 0.004 }));
  room.add(box(0.02, 0.3, 0.03, 0x94a3b8, -rx + 0.53, 0.7, kz1 - 0.1, { outline: 0.002, shadow: false }));
  room.add(box(0.03, 0.42, 0.32, 0x3f2614, rx - 0.02, 1.85, z1 + 0.9, { outline: 0.003, shadow: false }));
  const printArt = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.36), flatMat(0xf59e0b));
  printArt.position.set(rx - 0.04, 1.85, z1 + 0.9);
  printArt.rotation.y = -Math.PI / 2;
  room.add(printArt);
  room.add(box(0.36, 0.07, 0.36, 0xfef3c7, 0, ceil - 0.05, rMid, { outline: 0.003, shadow: false }));
  room.add(box(0.55, 0.01, 0.8, 0x0f766e, -0.05, 0.006, -1.2, { outline: 0.002, shadow: false }));

  // door 3B: leaf hinged at the +x edge of the opening, swings into the room
  const door = new THREE.Group();
  door.position.set(dx1, 0, z0 + 0.02);
  const leaf = new THREE.Group();
  leaf.position.x = -doorW / 2;
  // 2 cm short of each jamb so its ink hull never touches the opening's faces
  leaf.add(box(doorW - 0.04, doorH - 0.02, 0.05, 0x7c2d12, 0, (doorH - 0.02) / 2, 0));
  for (const [y, h] of [[1.75, 0.8], [0.7, 0.9]]) {
    for (const z of [0.033, -0.033]) leaf.add(box(0.7, h, 0.015, 0x6b2410, 0, y, z, { outline: 0.002, shadow: false }));
  }
  const plateLeaf = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), flatMat(0xffffff, { map: plateTexture('3B') }));
  plateLeaf.position.set(0, 2.05, 0.043);
  leaf.add(plateLeaf);
  for (const z of [0.06, -0.06]) {
    const k = inked(new THREE.SphereGeometry(0.045, 12, 10), 0xd4a72c, { outline: 0.003 });
    k.position.set(-0.4, 1.05, z);
    leaf.add(k);
  }
  door.add(leaf);
  room.add(door);

  // ================= outside the window (also in the studio frame): el train, the block across, sky
  const outside = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), flatMat(0xffffff, { map: skyTexture() }));
  sky.position.set(0, 6, -40);
  outside.add(sky);
  for (let i = -3; i <= 3; i++) {
    const h = 14 + hash(i + 9) * 6;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(7.6, h), flatMat(0xffffff, { map: facadeTexture(i * 5 + 2, { wall: ['#9a4b32', '#b45c3c', '#7c4a3a', '#a16207'][(i + 3) % 4] }) }));
    f.position.set(i * 7.8, h / 2 - 9, -15 - hash(i) * 1.5);
    outside.add(f);
  }
  const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), flatMat(0x52525b));
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, -9, -10);
  outside.add(street);
  const trackY = 1.3;
  const tz = z1 - 2.7; // middle of the el, 2.7 m beyond the window
  for (const d of [-1.1, 1.1]) outside.add(box(40, 0.55, 0.3, 0x3f5f4a, 0, trackY - 0.3, tz + d, { outline: 0.005, shadow: false }));
  for (let x = -18; x <= 18; x += 4.5) {
    for (const d of [-1.1, 1.1]) outside.add(box(0.35, 10, 0.35, 0x3f5f4a, x, trackY - 5.5, tz + d, { outline: 0.005, shadow: false }));
    outside.add(box(0.3, 0.3, 2.6, 0x35503e, x, trackY - 0.45, tz, { outline: 0.004, shadow: false }));
  }
  for (let x = -19.5; x <= 19.5; x += 0.6) outside.add(box(0.14, 0.08, 2.4, 0x57534e, x, trackY, tz, { outline: 0, shadow: false }));
  for (const d of [-0.5, 0.5]) outside.add(box(40, 0.07, 0.07, 0x9ca3af, 0, trackY + 0.07, tz + d, { outline: 0, shadow: false }));
  const train = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const car = trainCar();
    car.position.x = i * 8.3;
    train.add(car);
  }
  train.position.set(-30, trackY + 0.12, tz);
  train.visible = false;
  outside.add(train);
  room.add(outside);

  return {
    points: {
      bulb: NYC.bulb,
      door: [hallX, 1.55, doorZ],
      window: roomToWorld(0, 1.75, z1),
      window_handle: roomToWorld(-0.18, wy0 + 0.065, z1 + 0.075),
      bed: roomToWorld(rx - 0.43, 0.5, z1 + 0.96),
      kitchen: roomToWorld(-rx + 0.3, 1.0, kz),
    },
    // where a hand's centre sits to hold a prop, following the prop as it moves (beat "grab")
    grips(beat, t) {
      const g = handleTug(beat, t);
      return { window_handle: roomToWorld(-0.18, wy0 + 0.085 + g.y, z1 + 0.115 + g.z) };
    },
    update({ timeSec = 0, beatLocalTime = 0, beat = {} }) {
      // flickering bulb: `"bulb_flicker": [from, to]` seconds into the beat
      const fl = beat.bulb_flicker;
      let on = 1;
      if (Array.isArray(fl) && beatLocalTime >= fl[0] && beatLocalTime <= fl[1]) {
        const k = Math.floor(timeSec * 15);
        on = hash(k * 1.7 + 3) > 0.42 ? 1 : 0.08;
      }
      lightA.intensity = 3.2 * on;
      bulbA.glass.material.color.set(on > 0.5 ? 0xfff3c4 : 0x9ca3af);

      // door 3B: `"door": { "state": "closed|stuck|burst|open", "bump_at": [...], "open_at": 0.2 }`
      const d = beat.door || {};
      const state = d.state || 'closed';
      let a = 0;
      for (const b of d.bump_at || []) {
        const dt = beatLocalTime - b;
        if (dt >= 0 && dt < 0.5) a -= 0.035 * Math.sin((Math.min(1, dt / 0.06) * Math.PI) / 2) * Math.exp(-dt * 9) * Math.cos(dt * 40);
      }
      const OPEN = -1.88; // wide open against the wall, clear of big hair in the studio
      if (state === 'open') a = OPEN;
      if (state === 'burst') {
        const t0 = d.open_at ?? 0.2;
        if (beatLocalTime >= t0) a = OPEN * Math.min(1.04, easeOutBack(clamp01((beatLocalTime - t0) / 0.5), 1.4));
      }
      door.rotation.y = a;

      // window handle: `"window_handle": { "off_at": 2.1 }` pulls off then, "gone" keeps it off;
      // `pull_at`: from then on it gives and rattles under the hand that pulls it
      const wh = beat.window_handle;
      const tug = handleTug(beat, beatLocalTime);
      sashHandle.position.set(-0.18, wy0 + tug.y, z1 + 0.075 + tug.z);
      sashHandle.rotation.set(0, 0, tug.tilt);
      sashHandle.visible = !(wh === 'gone' || (wh && typeof wh.off_at === 'number' && beatLocalTime >= wh.off_at));

      // train passing outside: `"train": { "at": 0.3, "dur": 2.4, "dir": 1 }`
      const tr = beat.train;
      if (tr && beatLocalTime >= (tr.at || 0)) {
        const k = (beatLocalTime - (tr.at || 0)) / (tr.dur || 2.4);
        train.visible = k <= 1;
        train.position.x = (tr.dir || 1) > 0 ? -42 + k * 60 : 18 - k * 60;
      } else {
        train.visible = false;
      }
    },
    lighting: {
      background: 0xa9cdf2,
      hemi: { sky: 0xfff4e0, ground: 0x8a6a4a, intensity: 1.6 },
      // morning sun from the window side (+x), high, covering the hall and the studio
      key: {
        color: 0xfff1dc,
        intensity: 1.5,
        position: [12, 10, 4],
        target: [1.8, 0, 2.2],
        shadow: { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 34 },
      },
      fill: { color: 0xffe7c2, intensity: 0.6, position: [-2, 2.5, 6] },
    },
  };
}
