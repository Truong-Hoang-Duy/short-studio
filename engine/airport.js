import * as THREE from 'three';
import { canvasTexture, clamp01, easeOutBack, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, texMat } from './nycWalkup.js';
import { CASE, HAT_COLORS, JACKET_COLORS, TRAY, bigSuitcase, jacketHeap, securityTray, zipPullLocal } from './airportItems.js';

// Two 360° airport sets in world coordinates (cast slot "origin"):
//   `airport_checkin`  the check-in hall: desk across the hall at z -1.6 (agent behind it), the baggage
//                      scale at its left end (x -1.6, the guest's right), the queue lane toward +z, the way
//                      to security through an opening on the +x wall.
//   `airport_security` the checkpoint: tray belt along x at z -0.65 with the officer behind it, the walk-
//                      through scanner arch at x 1.3, the waiting line toward -x.
// The floor plans (walk obstacles) are in stage_layout.json: keep them in step with these numbers.
export const CHECKIN = {
  x0: -4.2, x1: 4.2, z0: -3.4, z1: 4.2, ceil: 3.9,
  desk: { z: -1.6, w: 2.4, d: 0.7, top: 1.05 },
  scale: { x: -1.6, z: -1.5, w: 0.75, d: 0.85, top: 0.2 },
  // [x, z, yaw] of the suitcase: upright on the scale; upright on the floor at the right hand of Minh
  // standing at (-1.2, -0.8) facing the scale; the bend of its lift path (outward of Minh)
  bagUp: [-1.62, -1.4, 0.3],
  bagFloor: [-1.56, -0.58, -1.03],
  bagVia: [-1.95, -0.85],
  // [x, z, yaw] lying flat in the queue with Minh sitting on its front edge (beat prop `bag_floor`)
  bagSit: [-0.55, 0.17, -1.07],
  exit: { z0: -1.3, z1: 0.7 },
};
export const SECURITY = {
  x0: -4.4, x1: 4.2, z0: -2.6, z1: 3.2, ceil: 3.6,
  belt: { x0: -2.7, x1: 0.3, z: -0.65, d: 0.55, top: 0.78 },
  tunnel: { x: -0.3, w: 0.9, d: 0.75, h: 1.45 },
  arch: { x: 1.3, z0: -0.92, z1: 0.52, h: 2.15 },
  stack: [-3.0, -0.65],
  // the newest tray stops in front of Minh (load point); older ones move on into the x-ray tunnel
  trayLoad: -1.75,
  trayGap: 0.56,
};
const FONT = '"Be Vietnam Pro", sans-serif';
const trim = { outline: 0.002, shadow: false };
const sign = (w, h, draw) => flatMat(0xffffff, { map: canvasTexture(w, h, (ctx, cw, ch) => {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  draw(ctx, cw, ch);
}) });

// Big pale terrazzo tiles
function terrazzo(w, d, { base = '#e6e2da', grout = '#cfc9be' } = {}) {
  return canvasTexture(512, 512, (ctx, cw, ch) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = ['#b8b0a3', '#f6f3ee', '#a8a093', '#d9d2c6'][i % 4];
      const r = 1 + hash(i * 3.1) * 2.5;
      ctx.beginPath();
      ctx.arc(hash(i * 1.7) * cw, hash(i * 2.3) * ch, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, cw, 4);
    ctx.fillRect(0, 0, 4, ch);
  }, { repeat: [w / 1.2, d / 1.2] });
}

// The apron outside the glass wall: sky, a parked plane, the tarmac
function apronView() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    g.addColorStop(0, '#5b9be6');
    g.addColorStop(1, '#cfe4f7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y, s] of [[150, 90, 1], [620, 60, 1.3], [880, 140, 0.8]]) {
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * 34 * s, y + (k % 2) * 8, 42 * s, 22 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = '#f8fafc';
    for (let x = 0; x < w; x += 90) ctx.fillRect(x, h * 0.8, 50, 6);
    // a parked plane, nose to the left
    const py = h * 0.52;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(500, py, 300, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(230, py + 4, 560, 14);
    ctx.beginPath();
    ctx.moveTo(740, py - 30);
    ctx.lineTo(830, py - 170);
    ctx.lineTo(870, py - 170);
    ctx.lineTo(800, py - 20);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(430, py + 20);
    ctx.lineTo(600, py + 20);
    ctx.lineTo(700, py + 90);
    ctx.lineTo(640, py + 90);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(300 + i * 30, py - 12, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#334155';
    for (const x of [400, 560, 620]) ctx.fillRect(x, py + 40, 10, 40);
  });
}

function airlineLogo(ctx, x, y, s) {
  // a little paper plane in a circle
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.moveTo(-24, 4);
  ctx.lineTo(26, -18);
  ctx.lineTo(4, 24);
  ctx.lineTo(-2, 8);
  ctx.fill();
  ctx.restore();
}

// Yellow wayfinding sign, black text
const wayfinding = (rows, w = 1024, h = 256) => sign(w, h, (ctx, cw, ch) => {
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#111827';
  ctx.font = `900 ${Math.round(ch * 0.5)}px ${FONT}`;
  rows.forEach(([text, align, x]) => {
    ctx.textAlign = align;
    ctx.fillText(text, x * cw, ch / 2 + 6);
  });
});

function queuePost(x, z) {
  const g = new THREE.Group();
  const pole = inked(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 12), 0xcbd5e1, { outline: 0.003 });
  pole.position.y = 0.475;
  const base = inked(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 20), 0x64748b, { outline: 0.003 });
  base.position.y = 0.02;
  const cap = inked(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), 0x475569, { outline: 0.003 });
  cap.position.y = 0.95;
  g.add(pole, base, cap);
  g.position.set(x, 0, z);
  return g;
}

function plant(h = 1) {
  const g = new THREE.Group();
  const pot = inked(new THREE.CylinderGeometry(0.24, 0.2, 0.5, 18), 0xf1f5f9, { outline: 0.004 });
  pot.position.y = 0.25;
  g.add(pot);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    const leaf = inked(new THREE.SphereGeometry(0.17, 12, 8).scale(0.45, 1.6, 0.2), i % 2 ? 0x3f9b57 : 0x2f7d46, { outline: 0.004 });
    leaf.position.set(Math.sin(a) * 0.18, 0.75 + hash(i) * 0.45 * h, Math.cos(a) * 0.18);
    leaf.rotation.set(Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5);
    g.add(leaf);
  }
  return g;
}

function bench(n = 3) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.55;
    g.add(box(0.5, 0.06, 0.46, 0x1d4ed8, x, 0.45, 0, { outline: 0.003 }));
    const back = box(0.5, 0.42, 0.05, 0x1d4ed8, x, 0.7, -0.22, { outline: 0.003 });
    back.rotation.x = -0.12;
    g.add(back);
  }
  g.add(box(n * 0.55, 0.05, 0.08, 0x475569, 0, 0.36, 0, trim));
  for (const s of [-1, 1]) g.add(box(0.06, 0.36, 0.4, 0x475569, s * (n * 0.55) / 2.2, 0.18, 0, trim));
  return g;
}

// The scale read-out: same numbers as the HUD card (`scale_screen` in the beat)
function scaleReading(sc, t) {
  const limit = sc.limit ?? 23;
  let kg = sc.kg ?? 0;
  let counting = false;
  if (typeof sc.from === 'number') {
    const raw = clamp01((t - 0.15) / (sc.count || 0.9));
    kg = sc.from + (kg - sc.from) * (1 - Math.pow(1 - raw, 3));
    counting = raw < 1;
  }
  for (const [t0, v] of sc.steps || []) if (t >= t0) kg = v;
  return { kg, limit, over: kg > limit + 0.001, counting };
}

// Small LCD on a stalk by the scale; the canvas is only redrawn when the text changes
function scaleDisplay() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let last = '';
  const draw = (text, state) => {
    const key = `${text}|${state}`;
    if (key === last) return;
    last = key;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = { over: '#450a0a', ok: '#052e16', idle: '#1f2937' }[state];
    ctx.fillRect(10, 10, 236, 108);
    ctx.fillStyle = { over: '#f87171', ok: '#4ade80', idle: '#e5e7eb' }[state];
    ctx.font = `900 74px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 68);
    tex.needsUpdate = true;
  };
  draw('0.0', 'idle');
  return { mat: flatMat(0xffffff, { map: tex }), draw };
}

export function buildAirportCheckin(scene) {
  const { x0, x1, z0, z1, ceil, desk, scale, exit } = CHECKIN;
  const W = x1 - x0;
  const D = z1 - z0;
  const xm = (x0 + x1) / 2;
  const zm = (z0 + z1) / 2;
  const wallMat = toonMat(0xf1f5f9);
  const navy = 0x1e3a8a;

  // ---- shell
  scene.add(face(W, D, texMat(terrazzo(W, D)), { x: xm, z: zm, normal: '+y' }));
  scene.add(face(W, D, flatMat(0xf8fafc), { x: xm, y: ceil, z: zm, normal: '-y' }));
  for (let i = 0; i < 4; i++) scene.add(box(0.3, 0.04, D - 0.6, 0xfffbeb, -3 + i * 2, ceil - 0.03, zm, { outline: 0, shadow: false }));
  // back wall: glass from 0.9 m up, the apron and a parked plane outside
  scene.add(face(W, 0.9, toonMat(0xcbd5e1), { x: xm, y: 0.45, z: z0 }));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(W + 6, 7), flatMat(0xffffff, { map: apronView() }));
  view.position.set(0, 3.4, z0 - 4);
  scene.add(view);
  for (let x = x0; x <= x1 + 0.01; x += 1.4) scene.add(box(0.07, ceil - 0.9, 0.08, 0x64748b, x, (ceil + 0.9) / 2, z0, trim));
  scene.add(box(W, 0.08, 0.1, 0x64748b, xm, 0.9, z0, trim), box(W, 0.06, 0.1, 0x64748b, xm, 2.4, z0, trim));
  // left wall: departures board, benches, a plant
  scene.add(face(D, ceil, wallMat, { x: x0, y: ceil / 2, z: zm, normal: '+x' }));
  scene.add(box(0.04, 1.35, 2.5, 0x0f172a, x0 + 0.03, 2.2, -0.2, { outline: 0.004, shadow: false }));
  scene.add(face(2.4, 1.25, sign(1024, 540, (ctx, w, h) => {
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.font = `900 64px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('DEPARTURES', 36, 56);
    const rows = [['10:45', 'SEOUL', 'ON TIME', '#4ade80'], ['11:20', 'HANOI', 'BOARDING', '#facc15'], ['12:05', 'NEW YORK', 'ON TIME', '#4ade80'], ['12:30', 'TOKYO', 'DELAYED', '#f87171'], ['13:15', 'SYDNEY', 'ON TIME', '#4ade80']];
    rows.forEach(([t, city, st, c], i) => {
      const y = 140 + i * 82;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `800 50px ${FONT}`;
      ctx.fillText(t, 36, y);
      ctx.fillText(city, 220, y);
      ctx.fillStyle = c;
      ctx.fillText(st, 640, y);
    });
  }), { x: x0 + 0.055, y: 2.2, z: -0.2, normal: '+x' }));
  const b1 = bench(3);
  b1.rotation.y = Math.PI / 2;
  b1.position.set(x0 + 0.45, 0, 2.2);
  scene.add(b1);
  // right wall: the opening to security, with a yellow sign over it
  const rw = (a, b, y0, y1) => scene.add(face(b - a, y1 - y0, wallMat, { x: x1, y: (y0 + y1) / 2, z: (a + b) / 2, normal: '-x' }));
  rw(z0, exit.z0, 0, ceil);
  rw(exit.z1, z1, 0, ceil);
  rw(exit.z0, exit.z1, 2.6, ceil);
  const ew = exit.z1 - exit.z0;
  const ezm = (exit.z0 + exit.z1) / 2;
  scene.add(face(4, ew, texMat(terrazzo(4, ew)), { x: x1 + 2, z: ezm, normal: '+y' }));
  scene.add(face(4, ew, flatMat(0xf8fafc), { x: x1 + 2, y: 2.6, z: ezm, normal: '-y' }));
  for (const [z, n] of [[exit.z0, '+z'], [exit.z1, '-z']]) scene.add(face(4, 2.6, wallMat, { x: x1 + 2, y: 1.3, z, normal: n }));
  scene.add(face(ew, 2.6, toonMat(0xdbeafe), { x: x1 + 4, y: 1.3, z: ezm, normal: '-x' }));
  scene.add(box(0.12, 0.12, ew + 0.24, 0x64748b, x1 - 0.06, 2.66, ezm, trim));
  for (const z of [exit.z0, exit.z1]) scene.add(box(0.12, 2.6, 0.12, 0x64748b, x1 - 0.06, 1.3, z, trim));
  const secSign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48), wayfinding([['Security', 'left', 0.06], ['→', 'right', 0.94]]));
  secSign.rotation.y = -Math.PI / 2;
  secSign.position.set(x1 - 0.14, 3.0, ezm);
  scene.add(secSign);
  // a hanging sign over the hall pointing the same way (seen from the desk)
  const hang = new THREE.Group();
  hang.position.set(2.4, 3.05, 0.6);
  hang.add(box(1.9, 0.48, 0.05, 0x111827, 0, 0, 0, { outline: 0.003, shadow: false }));
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.44), wayfinding([['←', 'left', 0.05], ['Security', 'center', 0.5], ['→', 'right', 0.95]].filter((r, i) => (s > 0 ? i !== 0 : i !== 2))));
    m.position.z = s * 0.027;
    if (s < 0) m.rotation.y = Math.PI;
    hang.add(m);
  }
  for (const x of [-0.8, 0.8]) hang.add(box(0.02, ceil - 3.05, 0.02, 0x64748b, x, (ceil - 3.05) / 2 + 0.24, 0, trim));
  scene.add(hang);
  // front wall: glass doors to the kerb
  scene.add(face(W, 0.9, toonMat(0xcbd5e1), { x: xm, y: 0.45, z: z1, normal: '-z' }));
  const out = new THREE.Mesh(new THREE.PlaneGeometry(W + 6, 7), flatMat(0xffffff, { map: apronView() }));
  out.position.set(0, 3.4, z1 + 4);
  out.rotation.y = Math.PI;
  scene.add(out);
  for (let x = x0; x <= x1 + 0.01; x += 1.4) scene.add(box(0.07, ceil - 0.9, 0.08, 0x64748b, x, (ceil + 0.9) / 2, z1, trim));
  scene.add(box(W, 0.08, 0.1, 0x64748b, xm, 0.9, z1, trim), box(W, 0.06, 0.1, 0x64748b, xm, 2.4, z1, trim));
  for (const [x, z] of [[x0 + 0.5, z0 + 0.5], [x1 - 0.5, z1 - 0.5], [x0 + 0.5, z1 - 0.6]]) {
    const p = plant(1.2);
    p.position.set(x, 0, z);
    scene.add(p);
  }

  // ---- check-in desk: white front with a blue band, stone top, the agent's side lower
  const dz1 = desk.z + desk.d / 2;
  scene.add(box(desk.w, desk.top - 0.05, desk.d, 0xf8fafc, 0, (desk.top - 0.05) / 2, desk.z, { outline: 0.005 }));
  scene.add(box(desk.w + 0.04, 0.05, desk.d + 0.04, 0xe2e8f0, 0, desk.top - 0.025, desk.z, { outline: 0.004 }));
  scene.add(box(desk.w - 0.02, 0.16, 0.02, navy, 0, 0.62, dz1 + 0.005, trim));
  scene.add(box(desk.w - 0.02, 0.06, 0.02, 0xfacc15, 0, 0.5, dz1 + 0.005, trim));
  scene.add(face(0.9, 0.22, sign(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    airlineLogo(ctx, 64, h / 2, 1.1);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 58px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('BLUE SKY AIR', 120, h / 2 + 4);
  }), { x: 0.55, y: 0.86, z: dz1 + 0.003 }));
  // two monitors facing the agent, a boarding pass printer, a little counter number on a stand
  for (const x of [-0.45, 0.55]) {
    const mon = new THREE.Group();
    mon.position.set(x, desk.top, desk.z - 0.05);
    mon.add(box(0.06, 0.18, 0.06, 0x334155, 0, 0.09, 0, trim), box(0.44, 0.28, 0.035, 0x1f2937, 0, 0.3, 0, { outline: 0.003 }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), flatMat(0x93c5fd));
    scr.position.set(0, 0.3, -0.019);
    scr.rotation.y = Math.PI;
    mon.add(scr);
    scene.add(mon);
  }
  scene.add(box(0.26, 0.12, 0.2, 0xe2e8f0, 0.05, desk.top + 0.06, desk.z - 0.12, { outline: 0.003 }));
  const num = new THREE.Group();
  num.position.set(-0.95, desk.top, desk.z + 0.1);
  num.add(box(0.02, 0.2, 0.02, 0x64748b, 0, 0.1, 0, trim), box(0.24, 0.24, 0.03, navy, 0, 0.32, 0, { outline: 0.003 }));
  num.add(face(0.2, 0.2, sign(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 84px ${FONT}`;
    ctx.fillText('12', w / 2, h / 2 + 4);
  }), { y: 0.32, z: 0.017 }));
  scene.add(num);
  // the airline's backdrop behind the agent and the lit sign above it
  scene.add(box(3.2, 2.2, 0.12, 0xf8fafc, 0, 1.1, z0 + 0.35, { outline: 0.004 }));
  scene.add(box(3.2, 0.5, 0.14, navy, 0, 2.45, z0 + 0.35, { outline: 0.004 }));
  scene.add(face(3.1, 0.44, sign(1400, 200, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    airlineLogo(ctx, 110, h / 2, 1.8);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 112px ${FONT}`;
    ctx.fillText('CHECK-IN  12', w * 0.58, h / 2 + 6);
  }), { y: 2.45, z: z0 + 0.43 }));
  scene.add(face(2.0, 0.5, sign(800, 200, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = `900 96px ${FONT}`;
    ctx.fillText('BLUE SKY AIR', w / 2, h / 2 + 4);
  }), { y: 1.65, z: z0 + 0.415 }));
  // the next desk along (empty, closed), so the hall reads as a row of desks
  scene.add(box(1.8, desk.top, desk.d, 0xf8fafc, 2.75, desk.top / 2, desk.z, { outline: 0.005 }));
  scene.add(box(1.8, 0.16, 0.02, navy, 2.75, 0.62, dz1 + 0.005, trim));
  scene.add(face(0.7, 0.18, sign(400, 100, (ctx, w, h) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#64748b';
    ctx.font = `900 58px ${FONT}`;
    ctx.fillText('CLOSED', w / 2, h / 2 + 4);
  }), { x: 2.75, y: desk.top + 0.2, z: desk.z }));
  scene.add(box(0.72, 0.22, 0.03, 0x94a3b8, 2.75, desk.top + 0.2, desk.z - 0.017, trim));

  // ---- baggage scale: a low belt with a kick plate, the read-out on a stalk facing the guest
  const sx0 = scale.x - scale.w / 2;
  scene.add(box(scale.w, scale.top - 0.03, scale.d, 0x94a3b8, scale.x, (scale.top - 0.03) / 2, scale.z, { outline: 0.004 }));
  scene.add(box(scale.w - 0.04, 0.03, scale.d - 0.04, 0x1f2937, scale.x, scale.top - 0.015, scale.z, { outline: 0.003 }));
  for (let i = 0; i < 6; i++) scene.add(box(scale.w - 0.06, 0.004, 0.01, 0x475569, scale.x, scale.top + 0.001, scale.z - 0.35 + i * 0.14, { outline: 0, shadow: false }));
  scene.add(box(0.06, 0.4, scale.d, 0xcbd5e1, sx0 - 0.03, 0.2, scale.z, { outline: 0.003 }));
  const stalk = new THREE.Group();
  stalk.position.set(sx0 - 0.03, 0, scale.z + scale.d / 2 - 0.08);
  stalk.add(box(0.05, 1.1, 0.05, 0x64748b, 0, 0.55, 0, trim));
  const lcdBox = new THREE.Group();
  lcdBox.position.y = 1.2;
  lcdBox.rotation.set(-0.25, 0.35, 0);
  lcdBox.add(box(0.36, 0.2, 0.06, 0x1e293b, 0, 0, 0, { outline: 0.003 }));
  const disp = scaleDisplay();
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), disp.mat);
  lcd.position.z = 0.031;
  lcdBox.add(lcd);
  stalk.add(lcdBox);
  scene.add(stalk);
  // queue lane: four posts with blue belts
  for (const x of [0.75, -1.55]) {
    for (const z of [0.3, 2.2]) scene.add(queuePost(x, z));
    scene.add(box(0.012, 0.05, 1.9, 0x1d4ed8, x, 0.88, 1.25, trim));
  }
  scene.add(face(0.6, 0.2, sign(300, 100, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 46px ${FONT}`;
    ctx.fillText('WAIT HERE', w / 2, h / 2 + 3);
  }), { x: -0.4, y: 0.003, z: 1.15, normal: '+y' }));

  // ---- Minh's suitcase. `holder` sits on the floor (or the scale) and turns; inside it the case
  // stands upright, or lies on its back (lid up, handle toward the holder's -z, lid hinge on its -x side).
  const holder = new THREE.Group();
  const bag = bigSuitcase();
  holder.add(bag);
  scene.add(holder);
  const place = (mode, x, y, z, yaw) => {
    holder.position.set(x, y, z);
    holder.rotation.set(0, yaw, 0);
    if (mode === 'flat') {
      bag.rotation.set(-Math.PI / 2, 0, 0);
      bag.position.set(0, CASE.d / 2, CASE.h / 2);
    } else {
      bag.rotation.set(0, 0, 0);
      bag.position.set(0, 0, 0);
    }
  };
  const [fx, fz, fyaw] = CHECKIN.bagFloor;
  const [ux, uz, uyaw] = CHECKIN.bagUp;
  // the case's state at `t` seconds into a beat
  const bagState = (beat, t) => {
    const props = beat.props || [];
    if (props.includes('bag_floor')) {
      const z = beat.bag_zip;
      return { where: 'sit', zip: z ? clamp01((t - z[0]) / (z[1] - z[0])) : 0 };
    }
    if (!props.includes('bag_on_scale')) return { where: 'none' };
    if (props.includes('bag_open')) return { where: 'open' };
    const lift = beat.bag_on_scale_at;
    if (typeof lift !== 'number' || t >= lift) return { where: 'scale' };
    const k = clamp01((t - (lift - 0.5)) / 0.5);
    return { where: k > 0 ? 'lift' : 'floor', k };
  };
  const placeBag = (s) => {
    if (s.where === 'sit') place('flat', CHECKIN.bagSit[0], 0, CHECKIN.bagSit[1], CHECKIN.bagSit[2]);
    else if (s.where === 'open') place('flat', scale.x + 0.02, scale.top, scale.z + 0.02, 0);
    else if (s.where === 'scale') place('up', ux, scale.top, uz, uyaw);
    else if (s.where === 'floor') place('up', fx, 0, fz, fyaw);
    else if (s.where === 'lift') {
      // up and round, outward of Minh, onto the scale
      const k = s.k * s.k * (3 - 2 * s.k);
      const [cx, cz] = CHECKIN.bagVia;
      const q = (a, c, b) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * c + k * k * b;
      place('up', q(fx, cx, ux), scale.top * k + Math.sin(Math.PI * k) * 0.25, q(fz, cz, uz), fyaw + (uyaw - fyaw) * k);
    }
  };
  // what is still in the open case: each jacket and hat leaves it as Minh starts putting it on
  const taken = (st, key, t) => (st?.[`${key}_on`] || []).filter(([t0]) => t >= t0).length + (st?.[key] || 0);
  const _v = new THREE.Vector3();
  const worldOf = (local) => bag.localToWorld(_v.copy(local)).toArray();

  return {
    points: {
      scale: [scale.x, 1.2, scale.z + 0.3],
      scale_screen: [sx0 - 0.03, 1.2, scale.z + scale.d / 2 - 0.08],
      bag: [CHECKIN.bagUp[0], 0.7, CHECKIN.bagUp[1]],
      security_sign: [x1 - 0.14, 3.0, ezm],
      desk: [0, 1.1, desk.z],
    },
    grips(beat, t) {
      const s = bagState(beat, t);
      placeBag(s);
      holder.updateMatrixWorld(true);
      const zip = s.where === 'sit' ? s.zip : 1;
      return {
        bag_handle: worldOf(new THREE.Vector3(0, CASE.h + 0.07, -0.02)),
        bag_side: worldOf(new THREE.Vector3(-CASE.w / 2 - 0.03, CASE.h * 0.6, 0)),
        zip_pull: worldOf(zipPullLocal(zip)),
        bag_press: worldOf(new THREE.Vector3(-0.05, CASE.h * 0.35, CASE.d / 2 + 0.08)),
      };
    },
    update({ beatLocalTime: t = 0, beat = {} }) {
      const s = bagState(beat, t);
      holder.visible = s.where !== 'none';
      placeBag(s);
      bag.userData.set({ open: s.where === 'open' ? 1 : 0, zip: s.where === 'sit' ? s.zip : 1 });
      const st = beat.minh || {};
      const nJ = taken(st, 'layers', t);
      bag.userData.jackets.forEach((j, i) => (j.visible = i >= nJ));
      const nH = taken(st, 'hats', t);
      bag.userData.beanie.visible = nH < 1;
      bag.userData.bucket.visible = nH < 2;
      bag.userData.noodles.visible = !(typeof beat.bag_take_noodles === 'number' && t >= beat.bag_take_noodles) && !beat.noodles_gone;

      // `"scale_screen"` also lights the little LCD by the scale (blank when no bag is on it)
      if (beat.scale_screen && (s.where === 'scale' || s.where === 'open')) {
        const r = scaleReading(beat.scale_screen, t);
        disp.draw(r.kg.toFixed(1), r.counting ? 'idle' : r.over ? 'over' : 'ok');
      } else disp.draw(s.where === 'scale' ? '…' : '0.0', 'idle');
    },
    lighting: {
      background: 0xa9cdf2,
      hemi: { sky: 0xffffff, ground: 0xc9c2b6, intensity: 2.0 },
      key: { color: 0xfff6e8, intensity: 1.3, position: [2.2, 11, 2.0], target: [-0.3, 0, -0.6], shadow: { left: -7, right: 7, top: 7, bottom: -6, near: 1, far: 30 } },
      fill: { color: 0xdbeafe, intensity: 0.7, position: [-5, 3, 2] },
    },
  };
}

// ------------------------------------------------------------------ security checkpoint

// Pictogram sign: "please put these in a tray"
const trayRules = () => sign(1024, 512, (ctx, w, h) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, w, 110);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 64px ${FONT}`;
  ctx.fillText('PLEASE USE A TRAY', w / 2, 58);
  const icons = [['JACKETS', '#dc2626'], ['HATS', '#2563eb'], ['BELTS', '#78350f'], ['LAPTOPS', '#334155']];
  icons.forEach(([label, c], i) => {
    const cx = 128 + i * 256;
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(cx, 250, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c;
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(cx - 40, 200); ctx.lineTo(cx - 70, 240); ctx.lineTo(cx - 52, 254); ctx.lineTo(cx - 40, 240);
      ctx.lineTo(cx - 40, 310); ctx.lineTo(cx + 40, 310); ctx.lineTo(cx + 40, 240); ctx.lineTo(cx + 52, 254);
      ctx.lineTo(cx + 70, 240); ctx.lineTo(cx + 40, 200); ctx.lineTo(cx + 14, 196); ctx.lineTo(cx, 214); ctx.lineTo(cx - 14, 196);
    } else if (i === 1) {
      ctx.arc(cx, 270, 56, Math.PI, 0);
      ctx.rect(cx - 74, 266, 148, 16);
    } else if (i === 2) {
      ctx.rect(cx - 74, 236, 148, 30);
    } else {
      ctx.rect(cx - 58, 196, 116, 76);
      ctx.rect(cx - 74, 276, 148, 16);
    }
    ctx.fill();
    if (i === 2) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 18, 230, 36, 42);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 44px ${FONT}`;
    ctx.fillText(label, cx, 400);
  });
});

export function buildAirportSecurity(scene) {
  const { x0, x1, z0, z1, ceil, belt, tunnel, arch, stack, trayLoad, trayGap } = SECURITY;
  const W = x1 - x0;
  const D = z1 - z0;
  const xm = (x0 + x1) / 2;
  const zm = (z0 + z1) / 2;
  const wallMat = toonMat(0xeef2f7);

  // ---- shell
  scene.add(face(W, D, texMat(terrazzo(W, D, { base: '#dfe3e8', grout: '#c3c9d1' })), { x: xm, z: zm, normal: '+y' }));
  scene.add(face(W, D, flatMat(0xf8fafc), { x: xm, y: ceil, z: zm, normal: '-y' }));
  for (let i = 0; i < 4; i++) scene.add(box(W - 0.6, 0.04, 0.3, 0xfffbeb, xm, ceil - 0.03, -1.8 + i * 1.4, { outline: 0, shadow: false }));
  scene.add(face(W, ceil, wallMat, { x: xm, y: ceil / 2, z: z0 }));
  scene.add(box(W, 0.12, 0.03, 0x1e3a8a, xm, 1.0, z0 + 0.015, { outline: 0, shadow: false }));
  scene.add(face(D, ceil, wallMat, { x: x0, y: ceil / 2, z: zm, normal: '+x' }));
  scene.add(face(D, ceil, wallMat, { x: x1, y: ceil / 2, z: zm, normal: '-x' }));
  scene.add(face(W, ceil, wallMat, { x: xm, y: ceil / 2, z: z1, normal: '-z' }));
  // big sign over the checkpoint and the tray rules board
  scene.add(box(3.6, 0.6, 0.06, 0x1e3a8a, -0.6, 2.85, z0 + 0.03, { outline: 0.003, shadow: false }));
  scene.add(face(3.5, 0.52, sign(1400, 210, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 120px ${FONT}`;
    ctx.fillText('SECURITY CHECK', w / 2, h / 2 + 6);
  }), { x: -0.6, y: 2.85, z: z0 + 0.065 }));
  scene.add(box(1.7, 0.86, 0.05, 0x1f2937, -2.6, 1.75, z0 + 0.03, { outline: 0.003, shadow: false }));
  scene.add(face(1.62, 0.8, trayRules(), { x: -2.6, y: 1.75, z: z0 + 0.06 }));
  scene.add(face(1.62, 0.8, trayRules(), { x: x0 + 0.03, y: 1.75, z: 1.2, normal: '+x' }));
  // way out, past the arch
  const outSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), wayfinding([['Gates', 'left', 0.08], ['→', 'right', 0.92]]));
  outSign.position.set(3.0, 2.7, z0 + 0.04);
  scene.add(outSign);
  const b = bench(3);
  b.position.set(3.0, 0, z0 + 0.45);
  scene.add(b);
  const p = plant(1.1);
  p.position.set(x1 - 0.45, 0, 2.6);
  scene.add(p);

  // ---- tray belt: steel frame, black rollers, the x-ray tunnel with flap curtains
  const bw = belt.x1 - belt.x0;
  const bxm = (belt.x0 + belt.x1) / 2;
  scene.add(box(bw, belt.top - 0.06, belt.d - 0.06, 0xcbd5e1, bxm, (belt.top - 0.06) / 2, belt.z, { outline: 0.004 }));
  scene.add(box(bw, 0.06, belt.d, 0x94a3b8, bxm, belt.top - 0.03, belt.z, { outline: 0.003 }));
  for (let x = belt.x0 + 0.08; x < belt.x1; x += 0.12) scene.add(box(0.05, 0.012, belt.d - 0.06, 0x1f2937, x, belt.top + 0.003, belt.z, { outline: 0, shadow: false }));
  for (const s of [-1, 1]) scene.add(box(bw, 0.05, 0.03, 0x64748b, bxm, belt.top + 0.03, belt.z + s * (belt.d / 2 - 0.015), trim));
  const tx0 = tunnel.x - tunnel.w / 2;
  const tx1 = tunnel.x + tunnel.w / 2;
  scene.add(box(tunnel.w, tunnel.h - belt.top - 0.45, tunnel.d, 0xe2e8f0, tunnel.x, (tunnel.h + belt.top + 0.45) / 2, belt.z, { outline: 0.005 }));
  for (const s of [-1, 1]) scene.add(box(tunnel.w, 0.45, 0.06, 0xe2e8f0, tunnel.x, belt.top + 0.225, belt.z + s * (tunnel.d / 2 - 0.03), { outline: 0.004 }));
  scene.add(box(tunnel.w + 0.02, 0.12, tunnel.d + 0.02, 0x1e3a8a, tunnel.x, tunnel.h - 0.2, belt.z, { outline: 0.003 }));
  for (const x of [tx0 - 0.005, tx1 + 0.005]) {
    for (let i = 0; i < 6; i++) scene.add(box(0.01, 0.42, 0.09, 0x111827, x, belt.top + 0.24, belt.z - 0.24 + i * 0.096, { outline: 0, shadow: false }));
  }
  scene.add(face(0.5, 0.2, sign(256, 100, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.font = `900 50px ${FONT}`;
    ctx.fillText('X-RAY', w / 2, h / 2 + 3);
  }), { x: tunnel.x, y: tunnel.h - 0.4, z: belt.z + tunnel.d / 2 + 0.002 }));
  // the officer's monitor at the far end of the tunnel
  const mon = new THREE.Group();
  mon.position.set(tx1 + 0.25, 0, belt.z - 0.6);
  mon.add(box(0.5, 0.9, 0.4, 0x94a3b8, 0, 0.45, 0, { outline: 0.004 }), box(0.06, 0.2, 0.06, 0x334155, 0, 1.0, 0, trim), box(0.4, 0.28, 0.04, 0x1f2937, 0, 1.22, 0, { outline: 0.003 }));
  scene.add(mon);
  // stack of trays on a little cart where the line starts
  scene.add(box(0.55, 0.62, 0.42, 0x64748b, stack[0], 0.31, stack[1], { outline: 0.004 }));
  for (let i = 0; i < 6; i++) {
    const tr = securityTray();
    tr.position.set(stack[0], 0.62 + i * 0.04, stack[1]);
    scene.add(tr);
  }
  // waiting line: posts with belts along the left
  for (const x of [-2.4, -3.8]) {
    for (const z of [0.85, -0.05 + 1.85]) scene.add(queuePost(x, z));
  }
  scene.add(box(1.4, 0.05, 0.012, 0x1d4ed8, -3.1, 0.88, 0.85, trim));

  // ---- walk-through scanner arch
  const archG = new THREE.Group();
  archG.position.set(arch.x, 0, 0);
  const pz0 = arch.z0;
  const pz1 = arch.z1;
  for (const z of [pz0, pz1]) {
    archG.add(box(0.25, arch.h, 0.2, 0xe2e8f0, 0, arch.h / 2, z, { outline: 0.005 }));
    archG.add(box(0.27, 0.06, 0.22, 0x1e3a8a, 0, 1.0, z, trim));
  }
  archG.add(box(0.3, 0.28, pz1 - pz0 + 0.2, 0xe2e8f0, 0, arch.h + 0.14, (pz0 + pz1) / 2, { outline: 0.005 }));
  archG.add(box(0.31, 0.08, pz1 - pz0 + 0.22, 0x1e3a8a, 0, arch.h + 0.05, (pz0 + pz1) / 2, trim));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), flatMat(0x22c55e));
  lamp.position.set(0, arch.h + 0.32, (pz0 + pz1) / 2);
  archG.add(lamp);
  scene.add(archG);
  // a square of floor mat through the arch
  scene.add(face(1.2, pz1 - pz0 - 0.2, toonMat(0x334155), { x: arch.x, y: 0.004, z: (pz0 + pz1) / 2, normal: '+y' }));

  // ---- trays that Minh fills on the belt: tray k holds jacket (2 - k), the last one both hats
  const trays = [0, 1, 2, 3].map((k) => {
    const g = securityTray();
    g.position.set(trayLoad, belt.top + 0.01, belt.z + 0.03);
    g.rotation.y = (hash(k + 2) - 0.5) * 0.12;
    let content;
    if (k < 3) content = jacketHeap(JACKET_COLORS[2 - k], 0.9);
    else {
      content = new THREE.Group();
      const beanie = inked(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), HAT_COLORS.beanie, { outline: 0.003 });
      beanie.position.set(-0.1, 0.02, 0);
      const crown = inked(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 18), HAT_COLORS.bucket, { outline: 0.003 });
      crown.position.set(0.1, 0.06, 0.02);
      const brim = inked(new THREE.CylinderGeometry(0.15, 0.15, 0.015, 20), HAT_COLORS.bucket, { outline: 0.003 });
      brim.position.set(0.1, 0.025, 0.02);
      content.add(beanie, crown, brim);
    }
    content.position.y = 0.02;
    g.add(content);
    scene.add(g);
    return { g, content };
  });
  // `"trays": n` or `[[t, n], ...]`: how many trays Minh has taken. The newest slides in from the
  // stack side and stops in front of him; the others move one place on toward the tunnel and vanish in it.
  const trayCount = (spec, t) => {
    if (typeof spec === 'number') return { n: spec, age: 9 };
    let n = 0;
    let age = 9;
    for (const [t0, k] of spec || []) if (t >= t0) { n = k; age = t - t0; }
    return { n, age };
  };
  // the moment each jacket / the last hat lands in its tray, from Minh's undressing times
  const filled = (st, t) => {
    const ends = (st?.layers_off || []).map(([t0, d]) => t0 + d);
    const hatEnds = (st?.hats_off || []).map(([t0, d]) => t0 + d);
    const out = [0, 1, 2].map((k) => ends[k] !== undefined && t >= ends[k] - 0.05);
    out.push(hatEnds.length > 0 && t >= hatEnds[hatEnds.length - 1] - 0.05);
    return out;
  };

  return {
    points: {
      arch: [arch.x, 1.6, (arch.z0 + arch.z1) / 2],
      belt: [-1.5, belt.top + 0.1, belt.z],
      rules: [-2.6, 1.75, z0],
    },
    grips(beat) {
      return { tray_drop: [trayLoad, belt.top + 0.25, belt.z + 0.1] };
    },
    update({ beatLocalTime: t = 0, beat = {} }) {
      const { n, age } = trayCount(beat.trays, t);
      const full = beat.trays_full ? [true, true, true, true] : filled(beat.minh, t);
      const move = easeOutBack(clamp01(age / 0.4), 1.2);
      trays.forEach(({ g, content }, k) => {
        // places from the load point: 0 = in front of Minh, 1, 2 ... further along
        const place = n - 1 - k - (1 - move);
        const x = trayLoad + place * trayGap;
        g.position.x = x;
        g.visible = k < n && x < tunnel.x - 0.05;
        content.visible = full[k];
      });
      const beepAt = beat.arch_beep;
      lamp.material.color.setHex(typeof beepAt === 'number' && t >= beepAt && t < beepAt + 1.2 && Math.floor((t - beepAt) * 6) % 2 === 0 ? 0xef4444 : 0x22c55e);
    },
    lighting: {
      background: 0xdbeafe,
      hemi: { sky: 0xffffff, ground: 0xb8c0cc, intensity: 2.0 },
      key: { color: 0xf8fafc, intensity: 1.25, position: [1.5, 10, 3.0], target: [-0.8, 0, -0.4], shadow: { left: -7, right: 7, top: 7, bottom: -6, near: 1, far: 30 } },
      fill: { color: 0xe0e7ff, intensity: 0.7, position: [4, 3, 3] },
    },
  };
}
