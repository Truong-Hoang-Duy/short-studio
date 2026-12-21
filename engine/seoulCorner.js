import * as THREE from 'three';
import { canvasTexture, clamp01, easeOutCubic, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, texMat } from './nycWalkup.js';
import { tree } from './nycEntrance.js';
import { glowTexture } from './rooftop.js';
import { subwaySignTexture } from './sets.js';

// S05: one city block near Anguk Station, Seoul, at night. A closed 360° set in world coordinates
// (cast slot "origin"), +x = east, +z = south (toward the usual camera side).
//
//            north road
//     west   N sidewalk            east
//     bank   +---------------+     road
//     canal  |  the block    |==== side street (crosswalk + walk signals)
//     ====   |               |
//   footbridge S sidewalk: EXIT 3 (sign faces east) ... 24 MART on the south-east corner
//            south road
//
// Everyone walks at y 0; `heightAt` only drops inside the stairs of Exit 3.
export const SEOUL = {
  block: 4.5, // half size of the block of buildings
  walk: 7.7, // outer edge of the sidewalks
  road: 12.2, // outer edge of the roads
  far: 14.6, // fronts of the buildings across the roads
  canal: { x0: -8.2, x1: -5.4, water: -0.95 },
  bridge: { z0: 4.95, z1: 7.05 }, // the south footbridge (the north one mirrors it)
  side: 1.3, // half width of the side street on the east side
  exit: { x0: -1.95, x1: -0.2, z: 6.75, half: 0.55, run: 0.25, rise: 0.19, n: 7, signY: 2.78 },
  signal: { x: 7.4, z: 1.62 },
};

const FONT = '"Be Vietnam Pro", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

function fillText(ctx, text, x, y, size, color, { weight = 900, max = undefined, align = 'center' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y, max);
}

// ------------------------------------------------------------------ painted surfaces

// Grey interlocking pavers with the yellow guiding strip that runs along every Seoul sidewalk
function paverTexture(w, d, { strip = null } = {}) {
  const px = 128;
  return canvasTexture(Math.min(2048, Math.round(w * px)), Math.min(2048, Math.round(d * px)), (ctx, cw, ch) => {
    const sx = cw / w;
    const sy = ch / d;
    ctx.fillStyle = '#9aa0ab';
    ctx.fillRect(0, 0, cw, ch);
    const bw = 0.4;
    const bh = 0.2;
    for (let r = 0; r * bh < d; r++) {
      for (let c = -1; c * bw < w; c++) {
        const k = hash(r * 17 + c * 5 + 3);
        ctx.fillStyle = k > 0.8 ? '#8c929d' : k < 0.2 ? '#a7adb7' : '#9aa0ab';
        ctx.fillRect((c * bw + (r % 2 ? bw / 2 : 0)) * sx + 1, r * bh * sy + 1, bw * sx - 2, bh * sy - 2);
      }
    }
    for (const s of strip ? [strip] : []) {
      const [axis, at] = s;
      ctx.fillStyle = '#e8b923';
      if (axis === 'x') ctx.fillRect(0, (at - 0.15) * sy, cw, 0.3 * sy);
      else ctx.fillRect((at - 0.15) * sx, 0, 0.3 * sx, ch);
      ctx.fillStyle = 'rgba(120,80,0,0.45)';
      const n = Math.floor((axis === 'x' ? w : d) / 0.075);
      for (let i = 0; i < n; i++) {
        const p = (i + 0.5) * 0.075;
        for (const off of [-0.09, 0, 0.09]) {
          if (axis === 'x') ctx.fillRect((p - 0.022) * sx, (at + off - 0.025) * sy, 0.044 * sx, 0.05 * sy);
          else ctx.fillRect((at + off - 0.025) * sx, (p - 0.022) * sy, 0.05 * sx, 0.044 * sy);
        }
      }
    }
  });
}

function asphaltTexture(repeat) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3b3f4d';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(0.02 + hash(i) * 0.05).toFixed(3)})`;
      ctx.fillRect(hash(i + 7) * w, hash(i + 13) * h, 2, 2);
    }
  }, { repeat });
}

function stoneTexture(w, h) {
  return canvasTexture(512, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#7d8491';
    ctx.fillRect(0, 0, cw, ch);
    for (let r = 0; r < 4; r++) {
      for (let c = -1; c < 6; c++) {
        const k = hash(r * 9 + c * 4 + 1);
        ctx.fillStyle = k > 0.6 ? '#8b93a1' : k < 0.25 ? '#6d7480' : '#7d8491';
        ctx.fillRect(c * 86 + (r % 2 ? 43 : 0) + 3, r * 64 + 3, 80, 58);
      }
    }
  }, { repeat: [w / 2.6, h / 1.3] });
}

// Upper floors of a Seoul walk-up: tiled wall, sliding windows (some lit), air conditioners
function upperTexture(seed, w, h, wall) {
  return canvasTexture(512, Math.round((512 * h) / w), (ctx, cw, ch) => {
    const s = cw / w;
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < ch; y += 0.12 * s) ctx.fillRect(0, y, cw, 1);
    const cols = Math.max(1, Math.round(w / 1.5));
    const rows = Math.max(1, Math.floor((h - 0.3) / 1.75));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = ((c + 0.5) / cols) * cw;
        const y = ch - (0.35 + r * 1.75 + 1.25) * s;
        const ww = 1.0 * s;
        const hh = 1.05 * s;
        const k = hash(seed * 3.7 + r * 11 + c * 5);
        ctx.fillStyle = '#d7dbe4';
        ctx.fillRect(cx - ww / 2 - 0.05 * s, y - 0.05 * s, ww + 0.1 * s, hh + 0.1 * s);
        ctx.fillStyle = k > 0.62 ? '#ffdf9a' : k > 0.5 ? '#cfe6ff' : '#26304f';
        ctx.fillRect(cx - ww / 2, y, ww, hh);
        if (k > 0.62) {
          ctx.fillStyle = 'rgba(160,96,40,0.35)'; // curtain
          ctx.fillRect(cx - ww / 2, y, ww * 0.24, hh);
          ctx.fillRect(cx + ww / 2 - ww * 0.24, y, ww * 0.24, hh);
        }
        ctx.fillStyle = '#8b93a5';
        ctx.fillRect(cx - 0.02 * s, y, 0.04 * s, hh);
        if (k < 0.2) {
          ctx.fillStyle = '#e8eaef';
          ctx.fillRect(cx - 0.35 * s, y + hh + 0.08 * s, 0.7 * s, 0.32 * s);
          ctx.fillStyle = '#9aa3b4';
          ctx.beginPath();
          ctx.arc(cx + 0.12 * s, y + hh + 0.24 * s, 0.12 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  });
}

// Buildings across the roads: upper floors plus a strip of glowing signs over dark shop fronts
const SIGNS = [
  ['약국', 'PHARMACY', '#16a34a'], ['노래방', 'KARAOKE', '#7c3aed'], ['삼겹살', 'BBQ', '#dc2626'], ['미용실', 'HAIR', '#db2777'],
  ['분식', 'SNACKS', '#ea580c'], ['서점', 'BOOKS', '#1d4ed8'], ['꽃집', 'FLOWERS', '#e11d48'], ['PC방', 'PC ZONE', '#0f766e'],
];
function farTexture(seed, w, h) {
  const walls = ['#5a5f7c', '#6b5a70', '#4f6378', '#75675f', '#5e6b62'];
  const up = upperTexture(seed, w, h, walls[seed % walls.length]);
  const img = up.image;
  const ctx = img.getContext('2d');
  const s = img.width / w;
  const base = img.height;
  ctx.fillStyle = '#20263f';
  ctx.fillRect(0, base - 3.0 * s, img.width, 3.0 * s);
  const n = Math.max(1, Math.round(w / 2.4));
  for (let i = 0; i < n; i++) {
    const x = (i / n) * img.width;
    const bw = img.width / n;
    const [ko, en, c] = SIGNS[(seed * 3 + i) % SIGNS.length];
    ctx.fillStyle = hash(seed + i * 3) > 0.45 ? '#ffe9b8' : '#2b3454';
    ctx.fillRect(x + 0.15 * s, base - 2.2 * s, bw - 0.3 * s, 2.0 * s);
    ctx.fillStyle = c;
    ctx.fillRect(x + 0.08 * s, base - 2.95 * s, bw - 0.16 * s, 0.68 * s);
    fillText(ctx, ko, x + bw * 0.33, base - 2.6 * s, 0.44 * s, '#ffffff', { max: bw * 0.46 });
    fillText(ctx, en, x + bw * 0.76, base - 2.6 * s, 0.2 * s, '#ffffff', { weight: 800, max: bw * 0.34 });
  }
  up.needsUpdate = true;
  return up;
}

// Lit inside of a shop seen through the glass
function interiorTexture(kind, seed) {
  return canvasTexture(768, 512, (ctx, w, h) => {
    const bg = { store: ['#ffffff', '#e4f7ec'], cafe: ['#ffe4b5', '#f0b36a'], food: ['#ffd9a0', '#e98f4a'], pharmacy: ['#f3fffa', '#cdeedd'], karaoke: ['#7c3aed', '#1e1147'], hotel: ['#ffe9c7', '#c98f58'] }[kind];
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg[0]);
    g.addColorStop(1, bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const pal = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7', '#14b8a6', '#facc15'];
    if (kind === 'store' || kind === 'pharmacy') {
      for (let r = 0; r < 4; r++) {
        const y = 110 + r * 96;
        ctx.fillStyle = '#c7d0da';
        ctx.fillRect(20, y + 66, w - 40, 10);
        for (let x = 30; x < w - 40; ) {
          const k = hash(seed + r * 31 + x);
          const bw = 14 + k * 20;
          const bh = 34 + hash(x + r) * 30;
          ctx.fillStyle = kind === 'pharmacy' ? ['#ffffff', '#86efac', '#93c5fd', '#fde68a'][Math.floor(k * 4)] : pal[Math.floor(k * pal.length)];
          ctx.fillRect(x, y + 66 - bh, bw, bh);
          x += bw + 5;
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 4; i++) ctx.fillRect(40 + i * 180, 26, 120, 12); // ceiling tubes
    } else {
      for (let i = 0; i < 4; i++) {
        const x = 100 + i * 190;
        ctx.strokeStyle = '#4a2c17';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 70);
        ctx.stroke();
        ctx.fillStyle = kind === 'karaoke' ? pal[(i + 4) % pal.length] : '#fff6d8';
        ctx.beginPath();
        ctx.arc(x, 88, 28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = kind === 'karaoke' ? '#150a33' : '#7a4a26';
      for (let i = 0; i < 3; i++) ctx.fillRect(60 + i * 250, 380, 160, 18);
      for (let i = 0; i < 5; i++) {
        const x = 90 + i * 145;
        ctx.fillStyle = `rgba(70,40,20,${kind === 'karaoke' ? 0.8 : 0.5})`;
        ctx.beginPath();
        ctx.arc(x, 300, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x - 32, 322, 64, 90);
      }
    }
  });
}

function signFaceTexture(ko, en, bg, fg, wide) {
  return canvasTexture(1024, Math.round(1024 / wide), (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    fillText(ctx, ko, w * (en ? 0.34 : 0.5), h * 0.54, h * 0.62, fg, { max: w * 0.55 });
    if (en) fillText(ctx, en, w * 0.76, h * 0.55, h * 0.34, fg, { weight: 800, max: w * 0.38 });
  });
}

// A lit shop front, `w` metres wide, facing +z in its own frame (origin at the wall foot)
function shopFront(w, { ko, en, bg = '#b45309', fg = '#fff7ed', kind = 'cafe', awning = null, seed = 1, door = 0.5 }) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.24, 2.2), flatMat(0xffffff, { map: interiorTexture(kind, seed) }));
  glass.position.set(0, 1.22, 0.03);
  g.add(glass);
  const frame = 0x2b2f3a;
  for (const [fw, fh, x, y] of [[w - 0.14, 0.07, 0, 2.35], [w - 0.14, 0.12, 0, 0.08], [0.07, 2.3, -w / 2 + 0.1, 1.2], [0.07, 2.3, w / 2 - 0.1, 1.2], [0.05, 2.3, (door - 0.5) * w - 0.42, 1.2], [0.05, 2.3, (door - 0.5) * w + 0.42, 1.2]]) {
    g.add(box(fw, fh, 0.07, frame, x, y, 0.05, { outline: 0.002, shadow: false }));
  }
  const band = box(w - 0.06, 0.62, 0.16, 0x1f2430, 0, 2.78, 0.09, { outline: 0.004, shadow: false });
  g.add(band);
  const text = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, 0.56), flatMat(0xffffff, { map: signFaceTexture(ko, en, bg, fg, (w - 0.12) / 0.56) }));
  text.position.set(0, 2.78, 0.172);
  g.add(text);
  if (awning) {
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.55), toonMat(0xffffff, { map: canvasTexture(256, 64, (ctx, cw, ch) => {
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#ffffff' : awning;
        ctx.fillRect((i / 12) * cw, 0, cw / 12 + 1, ch);
      }
    }), side: THREE.DoubleSide }));
    cloth.position.set(0, 2.42, 0.36);
    cloth.rotation.x = -1.3;
    g.add(cloth);
  }
  return g;
}

// Sign that sticks out from the wall, readable from both ways along the street
function bladeSign(ko, en, bg, fg = '#ffffff') {
  const g = new THREE.Group();
  const w = 0.6;
  const h = 1.9;
  g.add(box(w, h, 0.14, 0x1f2430, 0, 0, 0, { outline: 0.004, shadow: false }));
  const tex = canvasTexture(256, 810, (ctx, cw, ch) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, cw - 20, ch - 20);
    const chars = [...ko];
    const step = Math.min(190, 640 / chars.length);
    chars.forEach((c, i) => fillText(ctx, c, cw / 2, 120 + i * step, Math.min(170, step * 0.92), fg));
    if (en) fillText(ctx, en, cw / 2, ch - 70, 52, fg, { weight: 800, max: cw - 40 });
  });
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), flatMat(0xffffff, { map: tex }));
    p.position.z = s * 0.072;
    if (s < 0) p.rotation.y = Math.PI;
    g.add(p);
  }
  return g;
}

function walkManTexture(color, walking) {
  return canvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0b0f1a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(64, 26, 13, 0, Math.PI * 2);
    ctx.fill();
    const line = (pts) => {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const p of pts.slice(1)) ctx.lineTo(...p);
      ctx.stroke();
    };
    line([[64, 46], [64, 78]]);
    if (walking) {
      line([[64, 78], [46, 112]]);
      line([[64, 78], [82, 94], [86, 114]]);
      line([[64, 50], [42, 68]]);
      line([[64, 50], [88, 62]]);
    } else {
      line([[64, 78], [56, 112]]);
      line([[64, 78], [72, 112]]);
      line([[64, 50], [48, 78]]);
      line([[64, 50], [80, 78]]);
    }
  });
}

// Walk signal on a pole: red man on top, green man below, on the front and the back
function walkSignal() {
  const g = new THREE.Group();
  const pole = inked(new THREE.CylinderGeometry(0.05, 0.06, 2.75, 10), 0x4b5563, { outline: 0.004 });
  pole.position.y = 1.375;
  g.add(pole);
  g.add(box(0.42, 0.86, 0.24, 0x111827, 0, 2.35, 0, { outline: 0.005 }));
  const red = walkManTexture('#ff3b3b', false);
  const green = walkManTexture('#39ff7a', true);
  const lamps = { red: [], green: [] };
  for (const s of [1, -1]) {
    for (const [name, tex, y] of [['red', red, 2.56], ['green', green, 2.14]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), flatMat(0xffffff, { map: tex }));
      m.position.set(0, y, s * 0.122);
      if (s < 0) m.rotation.y = Math.PI;
      g.add(m);
      lamps[name].push(m);
      const hood = box(0.38, 0.03, 0.12, 0x111827, 0, y + 0.19, s * 0.17, { outline: 0.002, shadow: false });
      g.add(hood);
    }
  }
  g.userData.set = (state) => {
    for (const name of ['red', 'green']) for (const m of lamps[name]) m.material.color.setHex(state === name ? 0xffffff : 0x2a2f3d);
  };
  return g;
}

function streetLamp(glowTex) {
  const g = new THREE.Group();
  const pole = inked(new THREE.CylinderGeometry(0.045, 0.06, 3.7, 10), 0x334155, { outline: 0.004 });
  pole.position.y = 1.85;
  g.add(pole);
  g.add(box(0.75, 0.05, 0.07, 0x334155, 0.32, 3.68, 0, { outline: 0.003 }));
  g.add(box(0.36, 0.09, 0.2, 0x1f2937, 0.66, 3.63, 0, { outline: 0.003 }));
  const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), flatMat(0xffe9b8));
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(0.66, 3.58, 0);
  g.add(bulb);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd590, transparent: true, depthWrite: false, opacity: 0.8 }));
  halo.scale.set(1.3, 1.3, 1);
  halo.position.set(0.66, 3.52, 0);
  g.add(halo);
  return g;
}

// ------------------------------------------------------------------ Exit 3: stairs that go down for real

function subwayEntrance(glowTex) {
  const { x0, x1, z, half, run, rise, n, signY } = SEOUL.exit;
  const g = new THREE.Group();
  const depth = n * rise;
  const len = x1 - x0;
  const mid = (x0 + x1) / 2;
  // steps going down to the west, then a lit landing
  for (let i = 0; i < n; i++) {
    const top = -(i + 1) * rise + rise;
    const cx = x1 - run * (i + 0.5);
    g.add(box(run + 0.02, 0.1, half * 2, 0xb8bfca, cx, top - 0.05, z, { outline: 0.002, shadow: false }));
    g.add(box(0.04, 0.02, half * 2, 0xfacc15, cx + run / 2 - 0.02, top + 0.005, z, { outline: 0, shadow: false }));
  }
  const tile = texMat(canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dfe8ee';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b4c3cf';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 32);
      ctx.lineTo(w, i * 32);
      ctx.moveTo(i * 32, 0);
      ctx.lineTo(i * 32, h);
      ctx.stroke();
    }
  }));
  const wallH = depth + 0.4;
  g.add(face(len, wallH, tile, { x: mid, y: 0.35 - wallH / 2 + 0.05, z: z - half, normal: '+z' }));
  g.add(face(len, wallH, tile, { x: mid, y: 0.35 - wallH / 2 + 0.05, z: z + half, normal: '-z' }));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, wallH), flatMat(0xfff3cf));
  inside.rotation.y = Math.PI / 2;
  inside.position.set(x0 + 0.01, 0.35 - wallH / 2, z);
  g.add(inside);
  // granite walls with rails around the opening
  for (const s of [-1, 1]) {
    g.add(box(len + 0.14, 0.92, 0.14, 0x9ca3af, mid - 0.07, 0.46, z + s * (half + 0.07), { outline: 0.004 }));
    g.add(box(len + 0.14, 0.05, 0.06, 0x475569, mid - 0.07, 0.98, z + s * (half + 0.07), { outline: 0.003, shadow: false }));
  }
  g.add(box(0.14, 0.92, half * 2 + 0.28, 0x9ca3af, x0 - 0.07, 0.46, z, { outline: 0.004 }));
  // glass canopy on posts, sloping down toward the back
  for (const [px, ph] of [[x1 - 0.04, 2.36], [x0 + 0.04, 1.96]]) {
    for (const s of [-1, 1]) g.add(box(0.06, ph, 0.06, 0x334155, px, ph / 2, z + s * (half + 0.07), { outline: 0.003 }));
  }
  const roofLen = Math.hypot(len + 0.3, 0.4);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.04, half * 2 + 0.44), new THREE.MeshBasicMaterial({ color: 0xa8dcf7, transparent: true, opacity: 0.32, depthWrite: false }));
  roof.position.set(mid, 2.18, z);
  roof.rotation.z = Math.atan2(0.4, len);
  g.add(roof);
  g.add(box(0.06, 0.06, half * 2 + 0.46, 0x334155, x1 + 0.06, 2.38, z, { outline: 0.003 }));
  // the station sign, lit, facing east along the sidewalk
  const sx = x1 + 0.1;
  g.add(box(0.06, 0.6, 1.42, 0x1f2937, sx - 0.02, signY, z, { outline: 0.004 }));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.54), flatMat(0xffffff, { map: subwaySignTexture() }));
  sign.rotation.y = Math.PI / 2;
  sign.position.set(sx + 0.012, signY, z);
  g.add(sign);
  // a flat glow behind the sign (not a sprite: seen from the side it would cut in front of the lettering)
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xfff1c2, transparent: true, depthWrite: false, opacity: 0.35 }));
  halo.rotation.y = Math.PI / 2;
  halo.position.set(sx - 0.07, signY, z);
  g.add(halo);
  g.userData.glow = (k) => {
    halo.scale.set(2.3 + k * 1.5, 1.4 + k * 1.1, 1);
    halo.material.opacity = 0.35 + 0.5 * k;
  };
  return g;
}

// ------------------------------------------------------------------ canal and footbridges

function footbridge(zc) {
  const { x0, x1 } = SEOUL.canal;
  const g = new THREE.Group();
  const w = SEOUL.bridge.z1 - SEOUL.bridge.z0;
  const cx = (x0 + x1) / 2;
  const span = x1 - x0 + 0.3;
  const deck = face(span, w, texMat(paverTexture(span, w)), { x: cx, y: 0.002, z: zc, normal: '+y' });
  g.add(deck);
  for (const s of [-1, 1]) {
    // stone side with the arch cut out of it
    const shape = new THREE.Shape();
    shape.moveTo(-span / 2, -1.1);
    shape.lineTo(-span / 2, 0.02);
    shape.lineTo(span / 2, 0.02);
    shape.lineTo(span / 2, -1.1);
    shape.lineTo(span / 2 - 0.25, -1.1);
    shape.absellipse(0, -1.1, span / 2 - 0.25, 0.85, 0, Math.PI, false);
    shape.lineTo(-span / 2, -1.1);
    const side = inked(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }), 0xa9b0bc, { outline: 0.004 });
    side.position.set(cx, 0, zc + s * (w / 2) - 0.07);
    g.add(side);
    // low stone balustrade
    const zr = zc + s * (w / 2 + 0.02);
    g.add(box(span + 0.1, 0.1, 0.16, 0xc3c9d3, cx, 0.62, zr, { outline: 0.004 }));
    for (let i = 0; i <= 6; i++) {
      const px = cx - span / 2 + (i * span) / 6;
      const tall = i % 3 === 0;
      g.add(box(tall ? 0.18 : 0.1, tall ? 0.78 : 0.58, tall ? 0.18 : 0.1, 0xb4bbc7, px, tall ? 0.39 : 0.29, zr, { outline: 0.003 }));
    }
  }
  return g;
}

// ------------------------------------------------------------------ the set

export function buildSeoulCorner(scene) {
  const { block: B, walk: W, road: R, far: F, canal, bridge, side, exit, signal } = SEOUL;
  const glowTex = glowTexture();

  // sky: a dome with a violet glow at the horizon, stars and a moon
  const dome = new THREE.Mesh(new THREE.SphereGeometry(48, 32, 20), flatMat(0xffffff, {
    side: THREE.BackSide,
    map: canvasTexture(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0d1233');
      g.addColorStop(0.36, '#1b2257');
      g.addColorStop(0.5, '#4a3a7d');
      g.addColorStop(0.56, '#1b1e3d');
      g.addColorStop(1, '#141830');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(0.25 + hash(i) * 0.6).toFixed(2)})`;
        ctx.fillRect(hash(i + 3) * w, hash(i + 11) * h * 0.4, 1.6, 1.6);
      }
    }),
  }));
  scene.add(dome);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.0, 32), flatMat(0xfff6d8));
  moon.position.set(-22, 24, -30);
  moon.lookAt(0, 0, 0);
  scene.add(moon);

  // ground: roads, sidewalks, the side street (level with the sidewalk where people cross it)
  const G = 26;
  // (nothing under the block: the stairs of Exit 3 go down through there)
  const road = (xa, xb, za, zb) =>
    scene.add(face(xb - xa, zb - za, toonMat(0xffffff, { map: asphaltTexture([(xb - xa) / 3, (zb - za) / 3]) }), { x: (xa + xb) / 2, y: -0.1, z: (za + zb) / 2, normal: '+y' }));
  road(canal.x1, G, W, G);
  road(canal.x1, G, -G, -W);
  road(W, G, -W, W);
  scene.add(face(G + canal.x0, G * 2, texMat(paverTexture(6, 8)), { x: (canal.x0 - G) / 2, y: 0, z: 0, normal: '+y' }));
  // sidewalks around the block, as slabs with their kerbs; the south one leaves room for the stairs of Exit 3
  const slab = (xa, xb, za, zb, strip) => {
    const w = xb - xa;
    const d = zb - za;
    scene.add(box(w, 0.12, d, 0xaab0ba, (xa + xb) / 2, -0.062, (za + zb) / 2, { outline: 0.003, shadow: false }));
    const top = face(w, d, texMat(paverTexture(w, d, { strip })), { x: (xa + xb) / 2, y: 0.001, z: (za + zb) / 2, normal: '+y' });
    scene.add(top);
  };
  const cx1 = canal.x1;
  slab(cx1, exit.x0 - 0.14, B, W, ['x', 1.35]);
  slab(exit.x0 - 0.14, exit.x1, B, exit.z - exit.half - 0.14, ['x', 1.35]);
  slab(exit.x0 - 0.14, exit.x1, exit.z + exit.half + 0.14, W);
  slab(exit.x1, W, B, W, ['x', 1.35]);
  slab(B, W, side, B, ['z', 1.6]);
  slab(B, W, -B, -side, ['z', 1.6]);
  slab(cx1, W, -W, -B, ['x', 1.6]);
  slab(cx1, -B, -B, B);
  const lane = toonMat(0xffffff, { map: asphaltTexture([2.2, 0.9]) });
  scene.add(face(W - 1.2, side * 2, lane, { x: (W + 1.2) / 2, y: 0.0, z: 0, normal: '+y' }));
  const paint = flatMat(0xe8ecf4);
  const yellow = flatMat(0xe5b93a);
  for (let i = 0; i < 4; i++) scene.add(face(2.5, 0.32, paint, { x: 6.1, y: 0.004, z: -0.96 + i * 0.64, normal: '+y' }));
  // lane marks: yellow centre lines and white edges on the roads
  for (const r of [(W + R) / 2, -(W + R) / 2]) {
    scene.add(face(R - cx1, 0.1, yellow, { x: (R + cx1) / 2, y: -0.095, z: r, normal: '+y' }));
  }
  scene.add(face(0.1, R * 2, yellow, { x: (W + R) / 2, y: -0.095, z: 0, normal: '+y' }));

  // the block: shops at street level, flats above, one building per colour
  const walls = { sw: '#c99a78', se: '#e2ddd3', ne: '#8f7b9c', nw: '#9db0a2' };
  const H = { sw: 8.4, se: 7.2, ne: 9.6, nw: 8.0 };
  const place = (obj, x, z, ry) => {
    obj.position.x = x;
    obj.position.z = z;
    obj.rotation.y = ry;
    scene.add(obj);
    return obj;
  };
  const upper = (key, w, x, z, normal, seed) => {
    const h = H[key] - 3.1;
    scene.add(face(w, h, texMat(upperTexture(seed, w, h, walls[key])), { x, y: 3.1 + h / 2, z, normal }));
    scene.add(face(w, 3.1, toonMat(new THREE.Color(walls[key]).multiplyScalar(0.8).getHex()), { x, y: 1.55, z, normal }));
  };
  // south side, west to east: café, fried chicken, 24 MART on the corner
  upper('sw', 5.4, -1.8, B, '+z', 1);
  upper('se', 3.6, 2.7, B, '+z', 2);
  place(shopFront(2.7, { ko: '카페 봄', en: 'CAFÉ', bg: '#7c4a26', kind: 'cafe', awning: '#c2410c', seed: 3, door: 0.75 }), -3.1, B, 0);
  place(shopFront(2.6, { ko: '치킨', en: 'CHICKEN', bg: '#d97706', kind: 'food', seed: 5, door: 0.3 }), -0.45, B, 0);
  place(bladeSign('치킨호프', null, '#dc2626'), -1.78, B + 0.42, Math.PI / 2).position.y = 4.4;
  place(bladeSign('게스트하우스', null, '#1d4ed8'), 0.92, B + 0.42, Math.PI / 2).position.y = 4.6;
  // 24 MART: two bright fronts and a sign that turns the corner
  place(shopFront(3.55, { ko: '24 MART', en: '편의점', bg: '#0f9d58', kind: 'store', seed: 11, door: 0.3 }), 2.7, B, 0);
  place(shopFront(3.15, { ko: '24 MART', en: '편의점', bg: '#0f9d58', kind: 'store', seed: 12, door: 0.8 }), B, 2.9, Math.PI / 2);
  scene.add(box(0.14, 3.1, 0.14, 0x1f2430, B - 0.02, 1.55, B - 0.02, { outline: 0.003, shadow: false }));
  const pylon = new THREE.Group();
  pylon.add(box(0.06, 0.06, 0.6, 0x334155, 0, 3.45, -0.35, { outline: 0.003, shadow: false })); // bracket to the corner
  const cube = new THREE.Group();
  cube.position.y = 3.55;
  cube.add(box(0.86, 0.86, 0.22, 0x0b6b3b, 0, 0, 0, { outline: 0.006 }));
  const cubeTex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0f9d58';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    fillText(ctx, '24', w / 2, h * 0.33, 270, '#ffffff');
    fillText(ctx, 'MART', w / 2, h * 0.81, 130, '#0f9d58');
  });
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), flatMat(0xffffff, { map: cubeTex }));
    p.position.z = s * 0.113;
    if (s < 0) p.rotation.y = Math.PI;
    cube.add(p);
  }
  pylon.add(cube);
  place(pylon, 5.0, 5.0, Math.PI / 4);
  // east side
  upper('se', B - side, B, (B + side) / 2, '+x', 2);
  upper('ne', B - side, B, -(B + side) / 2, '+x', 4);
  place(shopFront(3.1, { ko: '국밥', en: 'RICE SOUP', bg: '#b91c1c', kind: 'food', awning: '#7f1d1d', seed: 21, door: 0.5 }), B, -2.95, Math.PI / 2);
  place(bladeSign('노래방', null, '#7c3aed'), B + 0.42, -1.62, 0).position.y = 4.5;
  // north side
  upper('ne', 4.5, 2.25, -B, '-z', 5);
  upper('nw', 4.5, -2.25, -B, '-z', 6);
  place(shopFront(2.9, { ko: '분식', en: 'SNACKS', bg: '#ea580c', kind: 'food', seed: 31 }), 2.7, -B, Math.PI);
  place(shopFront(3.0, { ko: '약국', en: 'PHARMACY', bg: '#15803d', kind: 'pharmacy', seed: 32 }), -0.8, -B, Math.PI);
  place(shopFront(1.9, { ko: '꽃집', en: '', bg: '#be185d', kind: 'cafe', seed: 33 }), -3.4, -B, Math.PI);
  // west side, over the canal walk
  upper('nw', 4.5, -B, -2.25, '-x', 7);
  upper('sw', 4.5, -B, 2.25, '-x', 8);
  place(shopFront(3.0, { ko: '한옥 찻집', en: 'TEA', bg: '#3f6212', kind: 'hotel', seed: 41 }), -B, 2.5, -Math.PI / 2);
  place(shopFront(3.0, { ko: '서점', en: 'BOOKS', bg: '#1e40af', kind: 'hotel', seed: 42 }), -B, -2.0, -Math.PI / 2);
  // the side street runs in between two blind walls to a lit doorway
  for (const s of [-1, 1]) scene.add(face(B - 1.2, 9, toonMat(s < 0 ? 0x6f5f7d : 0xb7b2a8), { x: (B + 1.2) / 2, y: 4.5, z: s * side, normal: s < 0 ? '+z' : '-z' }));
  scene.add(face(side * 2, 9, toonMat(0x7f7466), { x: 1.2, y: 4.5, z: 0, normal: '+x' }));
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.0), flatMat(0xffd89a));
  doorway.rotation.y = Math.PI / 2;
  doorway.position.set(1.22, 1.0, 0.2);
  scene.add(doorway);
  place(bladeSign('곱창', null, '#ea580c'), 3.0, -side + 0.4, 0).position.y = 3.2;
  // roofs, so nobody sees into the block from a high camera
  for (const [w, d, x, z, h] of [[5.4, 9, -1.8, 0, 8.4], [3.6, 3.2, 2.7, 2.9, 7.2], [3.6, 3.2, 2.7, -2.9, 9.6]]) {
    scene.add(face(w, d, flatMat(0x23284a), { x, y: h, z, normal: '+y' }));
  }

  // buildings across the roads and across the canal
  const farRow = (n, w, at, seed) => {
    for (let i = 0; i < n; i++) {
      const h = 8 + hash(seed + i * 7) * 6;
      at(i, w, h, texMat(farTexture(seed + i, w, h)));
    }
  };
  farRow(7, 5, (i, w, h, m) => scene.add(face(w, h, m, { x: -10 + i * 5, y: h / 2 - 0.1, z: F, normal: '-z' })), 10);
  farRow(7, 5, (i, w, h, m) => scene.add(face(w, h, m, { x: -10 + i * 5, y: h / 2 - 0.1, z: -F, normal: '+z' })), 30);
  farRow(6, 5, (i, w, h, m) => scene.add(face(w, h, m, { x: F, y: h / 2 - 0.1, z: -12.5 + i * 5, normal: '-x' })), 50);
  farRow(6, 5, (i, w, h, m) => scene.add(face(w, h, m, { x: -12.4, y: h / 2, z: -12.5 + i * 5, normal: '+x' })), 70);

  // canal: stone banks, moving water with the lights of the street in it, railings, two footbridges
  const cz = 15;
  const stone = texMat(stoneTexture(cz * 2, 1.3));
  scene.add(face(cz * 2, 1.3, stone, { x: canal.x1, y: -0.64, z: 0, normal: '-x' }));
  scene.add(face(cz * 2, 1.3, stone, { x: canal.x0, y: -0.64, z: 0, normal: '+x' }));
  const waterTex = canvasTexture(256, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#14345c');
    g.addColorStop(0.5, '#1d4f7e');
    g.addColorStop(1, '#14345c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const cols = ['rgba(255,214,140,0.6)', 'rgba(130,220,255,0.55)', 'rgba(255,140,170,0.4)', 'rgba(150,255,190,0.4)'];
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = cols[i % 4];
      const y = hash(i + 2) * h;
      const len = 26 + hash(i + 5) * 60;
      ctx.beginPath();
      ctx.ellipse(hash(i + 8) * w, y, len / 2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: [1, 5] });
  const water = face(canal.x1 - canal.x0, cz * 2, flatMat(0xffffff, { map: waterTex }), { x: (canal.x0 + canal.x1) / 2, y: canal.water, z: 0, normal: '+y' });
  scene.add(water);
  const inBridge = (z) => Math.abs(Math.abs(z) - (bridge.z0 + bridge.z1) / 2) < (bridge.z1 - bridge.z0) / 2 + 0.1;
  for (const x of [canal.x1 + 0.08, canal.x0 - 0.08]) {
    for (let z = -13.5; z <= 13.5; z += 0.9) {
      if (inBridge(z) || inBridge(z + 0.9)) continue;
      scene.add(box(0.12, 0.62, 0.12, 0xb4bbc7, x, 0.31, z, { outline: 0.003, shadow: false }));
      scene.add(box(0.07, 0.07, 0.9, 0xc3c9d3, x, 0.56, z + 0.45, { outline: 0.003, shadow: false }));
      scene.add(box(0.05, 0.05, 0.9, 0xc3c9d3, x, 0.3, z + 0.45, { outline: 0.002, shadow: false }));
    }
  }
  const mid = (bridge.z0 + bridge.z1) / 2;
  scene.add(footbridge(mid), footbridge(-mid));
  for (const [x, z] of [[-9.6, 2.6], [-9.7, 9.6], [-9.6, -3.4], [-9.5, -9.4]]) {
    const t = tree();
    t.position.set(x, 0, z);
    t.scale.setScalar(0.85);
    scene.add(t);
  }

  // Exit 3
  const entrance = subwayEntrance(glowTex);
  scene.add(entrance);

  // walk signals on both sides of the side street
  const signals = [walkSignal(), walkSignal()];
  signals[0].position.set(signal.x, 0, signal.z);
  signals[1].position.set(signal.x, 0, -signal.z);
  scene.add(...signals);

  // street lamps along the kerbs, and a table in front of the store
  for (const [x, z, ry] of [[5.6, 7.45, Math.PI / 2], [7.45, 5.4, Math.PI], [7.45, -4.6, Math.PI], [0.5, -7.45, -Math.PI / 2], [-8.9, 7.6, 0]]) {
    const l = streetLamp(glowTex);
    l.position.set(x, 0, z);
    l.rotation.y = ry;
    scene.add(l);
  }
  const table = new THREE.Group();
  const top = inked(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 20), 0xf8fafc, { outline: 0.004 });
  top.position.y = 0.68;
  const leg = inked(new THREE.CylinderGeometry(0.04, 0.05, 0.68, 8), 0xcbd5e1, { outline: 0.003 });
  leg.position.y = 0.34;
  table.add(top, leg);
  for (const a of [0.6, 3.6]) {
    const stool = inked(new THREE.CylinderGeometry(0.15, 0.19, 0.42, 12), 0x2563eb, { outline: 0.004 });
    stool.position.set(Math.cos(a) * 0.62, 0.21, Math.sin(a) * 0.62);
    table.add(stool);
  }
  table.position.set(5.25, 0, 2.55);
  scene.add(table);

  // light pools: the store, the exit sign, a lamp over the start spot, the bridge, the crossing
  const pools = [
    [0xe6fff2, 4, [5.3, 2.4, 5.5], 5],
    [0xfff1c2, 3, [0.7, 2.5, 6.3], 4.5],
    [0xffd9a0, 5, [2.0, 3.3, 7.0], 6],
    [0xffd9a0, 5, [-4.6, 3.0, 6.6], 6.5],
    [0xffe2b8, 11, [6.0, 2.8, -3.4], 8],
    [0xfff0d0, 2.2, [-1.9, -0.4, exit.z], 2.2],
  ];
  for (const [color, power, pos, dist] of pools) {
    const l = new THREE.PointLight(color, power, dist, 1.4);
    l.position.set(...pos);
    scene.add(l);
  }

  const exitHeight = (x, z) => {
    if (Math.abs(z - exit.z) > exit.half + 0.02 || x > exit.x1 || x < exit.x0) return 0;
    const d = (exit.x1 - x) / exit.run;
    const i = Math.min(exit.n - 1, Math.floor(d));
    const k = clamp01((d - i) / 0.6);
    return -exit.rise * Math.min(exit.n - 1, i + k * k * (3 - 2 * k));
  };

  return {
    points: {
      sign: [exit.x1 + 0.12, exit.signY, exit.z],
      store: [B, 2.8, B],
      signal: [signal.x, 2.2, -signal.z],
      signal_s: [signal.x, 2.2, signal.z],
      canal: [(canal.x0 + canal.x1) / 2, 0.1, 3.0],
      stairs: [exit.x0, -0.6, exit.z],
    },
    heightAt: exitHeight,
    // `"walk_light": [[0, "red"], [0.9, "green"]]`; `"exit_glow": 0.2` (the sign lights up brighter from then)
    update({ timeSec = 0, beatLocalTime = 0, beat = {} }) {
      let state = 'red';
      const wl = beat.walk_light;
      if (Array.isArray(wl)) for (const [t0, s] of wl) if (beatLocalTime >= t0) state = s;
      if (typeof wl === 'string') state = wl;
      signals.forEach((s) => s.userData.set(state));
      const g = beat.exit_glow;
      entrance.userData.glow(typeof g === 'number' ? easeOutCubic((beatLocalTime - g) / 0.35) * (0.85 + 0.15 * Math.sin((beatLocalTime - g) * 6)) : 0);
      waterTex.offset.y = -timeSec * 0.035;
    },
    lighting: {
      background: 0x1b1e3d,
      hemi: { sky: 0xc4ccff, ground: 0x5a5272, intensity: 1.45 },
      key: { color: 0xfff0dc, intensity: 1.15, position: [7, 11, 13], target: [0, 0, 4], shadow: { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 36 } },
      fill: { color: 0xa9bcff, intensity: 0.85, position: [-8, 5, -8] },
    },
  };
}
