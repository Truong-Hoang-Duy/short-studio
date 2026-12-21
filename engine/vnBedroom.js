import * as THREE from 'three';
import { canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, texMat } from './nycWalkup.js';
import { CASE, bigSuitcase, jacketHeap, noodlePack, zipPullLocal } from './airportItems.js';

// `vn_bedroom`: Minh's bedroom in Vietnam the night before the flight, a 360° set in world
// coordinates (cast slot "origin"). The suitcase lies on its back on the floor at the same spot and
// angle as `bagSit` in the check-in hall used to, so Minh sitting on it to force the zip keeps the
// same hand paths. Window and desk on the back wall (-z), wardrobe on the left (-x), bed on the right.
// The floor plan (walk obstacles) is in stage_layout.json: keep it in step with these numbers.
export const BEDROOM = {
  x0: -3.0, x1: 2.8, z0: -2.2, z1: 4.6, ceil: 2.9,
  bag: [-0.55, 0.17, -1.07],
  bed: { x: 1.9, z: 0.25, w: 1.8, d: 1.5, top: 0.48 },
  desk: { x: 1.0, z: -1.9, w: 1.1, d: 0.5, top: 0.75 },
  wardrobe: { x: -2.72, z: -1.1, w: 1.15, d: 0.55, h: 2.05 },
  window: { x: -0.7, y: 1.55, w: 1.5, h: 1.25 },
};
const FONT = '"Be Vietnam Pro", sans-serif';
const trim = { outline: 0.002, shadow: false };

function tiles(w, d) {
  return canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#efe2cc';
    ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(170,140,100,0.10)' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(hash(i * 1.3) * cw, hash(i * 2.7) * ch, 3 + hash(i) * 6, 2);
    }
    ctx.fillStyle = '#cdb898';
    ctx.fillRect(0, 0, cw, 3);
    ctx.fillRect(0, 0, 3, ch);
  }, { repeat: [w / 0.6, d / 0.6] });
}

// Night outside the window: tube houses with lit windows, a moon, a power line
function nightView() {
  return canvasTexture(1024, 768, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0f1b3d');
    g.addColorStop(0.7, '#2a3470');
    g.addColorStop(1, '#4a3f7a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff6d5';
    ctx.beginPath();
    ctx.arc(800, 150, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i++) ctx.fillRect(hash(i * 4.1) * w, hash(i * 5.3) * h * 0.45, 3, 3);
    const cols = ['#33416e', '#3d3566', '#2c3a5e', '#40375f', '#36436b'];
    let x = -20;
    for (let i = 0; x < w; i++) {
      const bw = 140 + hash(i * 7.7) * 90;
      const top = 300 + hash(i * 3.3) * 220;
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(x, top, bw - 8, h - top);
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 2; c++) {
          const lit = hash(i * 13 + r * 5 + c) > 0.45;
          ctx.fillStyle = lit ? '#ffd27a' : '#232b4a';
          ctx.fillRect(x + 22 + c * (bw / 2 - 10), top + 30 + r * 70, bw / 2 - 40, 38);
        }
      }
      x += bw;
    }
    ctx.strokeStyle = '#11162b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.quadraticCurveTo(w / 2, 330, w, 230);
    ctx.stroke();
  });
}

// Wall calendar: December, the flight date circled in red
const calendar = () => flatMat(0xffffff, { map: canvasTexture(512, 640, (ctx, w, h) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, w, 130);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 64px ${FONT}`;
  ctx.fillText('THÁNG 12', w / 2, 68);
  ctx.fillStyle = '#1f2937';
  ctx.font = `700 34px ${FONT}`;
  for (let d = 1; d <= 31; d++) {
    const i = d + 1;
    ctx.fillText(String(d), 50 + (i % 7) * 69, 190 + Math.floor(i / 7) * 82);
  }
  const i = 23;
  const cx = 50 + (i % 7) * 69;
  const cy = 190 + Math.floor(i / 7) * 82;
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 36, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = `900 30px ${FONT}`;
  ctx.fillText('BAY!', cx, cy + 48);
}) });

// Wall clock at half past eleven
const clockFace = () => flatMat(0xffffff, { map: canvasTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#fffdf5';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8);
  }
  ctx.strokeStyle = '#1f2937';
  ctx.lineCap = 'round';
  const hand = (a, len, wd) => {
    ctx.lineWidth = wd;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len);
    ctx.stroke();
  };
  hand((11.5 / 12) * Math.PI * 2, 58, 12);
  hand(Math.PI, 88, 7);
}) });

// A paper gift bag with rope handles and a bit of tissue sticking out
function giftBag(color, tissue, s = 1) {
  const g = new THREE.Group();
  const body = inked(new THREE.BoxGeometry(0.32, 0.38, 0.16), color, { outline: 0.003 });
  body.position.y = 0.19;
  const band = box(0.322, 0.05, 0.162, 0xfacc15, 0, 0.3, 0, trim);
  g.add(body, band);
  for (const z of [-0.05, 0.05]) {
    const h = inked(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), 0x7c2d12, { outline: 0, shadow: false });
    h.position.set(0, 0.38, z);
    g.add(h);
  }
  for (let k = 0; k < 3; k++) {
    const t = inked(new THREE.ConeGeometry(0.05, 0.12, 5), tissue, { outline: 0.002, shadow: false });
    t.position.set(-0.07 + k * 0.07, 0.42, 0);
    t.rotation.z = (k - 1) * 0.4;
    g.add(t);
  }
  g.scale.setScalar(s);
  return g;
}

// A wrapped present: box, ribbon cross, bow
function present(w, h, d, color, ribbon) {
  const g = new THREE.Group();
  const b = inked(new THREE.BoxGeometry(w, h, d), color, { outline: 0.003 });
  b.position.y = h / 2;
  g.add(b, box(w + 0.004, h + 0.004, 0.035, ribbon, 0, h / 2, 0, trim), box(0.035, h + 0.004, d + 0.004, ribbon, 0, h / 2, 0, trim));
  for (const s of [-1, 1]) {
    const loop = inked(new THREE.TorusGeometry(0.035, 0.012, 6, 12), ribbon, { outline: 0.002, shadow: false });
    loop.position.set(s * 0.03, h + 0.025, 0);
    loop.rotation.set(0, Math.PI / 2, s * 0.5);
    g.add(loop);
  }
  return g;
}

function wardrobe() {
  const { w, d, h } = BEDROOM.wardrobe;
  const wood = 0x9a6b3f;
  const g = new THREE.Group();
  // hollow carcass facing +x: back, sides, top, bottom; dark inside, a rail with empty hangers
  g.add(box(0.03, h, w, wood, -d / 2 + 0.015, h / 2, 0));
  for (const s of [-1, 1]) g.add(box(d, h, 0.03, wood, 0, h / 2, s * (w / 2 - 0.015)));
  g.add(box(d, 0.03, w, wood, 0, h - 0.015, 0), box(d, 0.06, w, wood, 0, 0.03, 0));
  g.add(box(0.01, h - 0.1, w - 0.07, 0x5c3d22, -d / 2 + 0.035, h / 2, 0, trim));
  g.add(box(0.02, 0.02, w - 0.07, 0xcbd5e1, 0, h - 0.25, 0, trim));
  for (let k = 0; k < 4; k++) {
    const hanger = inked(new THREE.TorusGeometry(0.09, 0.008, 6, 3), 0xe5e7eb, { outline: 0, shadow: false });
    hanger.position.set(0, h - 0.36, -0.33 + k * 0.22);
    hanger.rotation.set(0, Math.PI / 2, Math.PI / 2);
    g.add(hanger);
  }
  // both doors swung wide open, hinged on the outer edges of the front
  for (const s of [-1, 1]) {
    const door = new THREE.Group();
    door.add(box(0.03, h - 0.06, w / 2 - 0.02, 0xa8774a, 0, 0, -s * (w / 4 - 0.01)));
    door.add(box(0.02, 0.18, 0.03, 0xfacc15, 0.025, 0, -s * (w / 2 - 0.1), trim));
    door.position.set(d / 2 + 0.015, h / 2, s * (w / 2));
    door.rotation.y = -s * 1.98;
    g.add(door);
  }
  // what is left: clothes spilling out at the bottom
  [[0x60a5fa, 0.1, -0.25], [0xf472b6, 0.25, 0.2], [0xa3e635, 0.42, -0.02]].forEach(([c, x, z]) => {
    const heap = jacketHeap(c, 0.9);
    heap.position.set(d / 2 + x - 0.15, 0.03, z);
    g.add(heap);
  });
  return g;
}

function bed() {
  const { w, d, top } = BEDROOM.bed;
  const g = new THREE.Group();
  g.add(box(w, 0.3, d, 0x8b5a2b, 0, 0.15, 0));
  g.add(box(w - 0.06, 0.16, d - 0.06, 0xf8fafc, 0, 0.38, 0, { outline: 0.003 }));
  g.add(box(0.08, 0.95, d, 0x7a4a22, w / 2 - 0.04, 0.48, 0));
  // pillow at the head end (+x, against the wall), a blanket folded at the foot
  const pillow = inked(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 0.35, 1.7), 0xbfdbfe, { outline: 0.003 });
  pillow.position.set(w / 2 - 0.3, top + 0.05, 0);
  const blanket = box(0.55, 0.12, d - 0.1, 0xf9a8d4, -w / 2 + 0.4, top + 0.03, 0, { outline: 0.003 });
  g.add(pillow, blanket);
  return g;
}

export function buildVnBedroom(scene) {
  const { x0, x1, z0, z1, ceil, desk, window: win } = BEDROOM;
  const W = x1 - x0;
  const D = z1 - z0;
  const xm = (x0 + x1) / 2;
  const zm = (z0 + z1) / 2;
  const wallMat = toonMat(0xf3e3b3);

  // ---- shell: tiled floor, pale yellow walls, a white ceiling with a round lamp
  scene.add(face(W, D, texMat(tiles(W, D)), { x: xm, z: zm, normal: '+y' }));
  scene.add(face(W, D, flatMat(0xfaf7ef), { x: xm, y: ceil, z: zm, normal: '-y' }));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24), flatMat(0xfff4d6));
  lamp.position.set(0.2, ceil - 0.03, 0.4);
  scene.add(lamp);
  scene.add(face(D, ceil, wallMat, { x: x0, y: ceil / 2, z: zm, normal: '+x' }));
  scene.add(face(D, ceil, wallMat, { x: x1, y: ceil / 2, z: zm, normal: '-x' }));
  scene.add(face(W, ceil, wallMat, { x: xm, y: ceil / 2, z: z1, normal: '-z' }));
  // front wall (behind the usual cameras): the room door and a poster
  scene.add(box(0.95, 2.1, 0.05, 0xb07a45, -1.6, 1.05, z1 - 0.03));
  scene.add(box(0.04, 0.04, 0.08, 0xfacc15, -1.25, 1.0, z1 - 0.07, trim));
  scene.add(face(0.6, 0.85, flatMat(0xffffff, { map: canvasTexture(256, 360, (ctx, cw, ch) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(cw / 2, ch * 0.42, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('SEOUL', cw / 2, ch * 0.85);
  }) }), { x: 0.6, y: 1.65, z: z1 - 0.012, normal: '-z' }));
  for (const [x, z, len, rot] of [[xm, z0 + 0.02, W, 0], [xm, z1 - 0.02, W, 0], [x0 + 0.02, zm, D, 1], [x1 - 0.02, zm, D, 1]]) {
    const skirt = box(len, 0.1, 0.03, 0xd6c39a, x, 0.05, z, trim);
    if (rot) skirt.rotation.y = Math.PI / 2;
    scene.add(skirt);
  }

  // ---- back wall with the window (iron grille, curtains) and the night street behind it
  const wl = win.x - win.w / 2;
  const wr = win.x + win.w / 2;
  const wb = win.y - win.h / 2;
  const wt = win.y + win.h / 2;
  scene.add(face(wl - x0, ceil, wallMat, { x: (x0 + wl) / 2, y: ceil / 2, z: z0 }));
  scene.add(face(x1 - wr, ceil, wallMat, { x: (wr + x1) / 2, y: ceil / 2, z: z0 }));
  scene.add(face(win.w, wb, wallMat, { x: win.x, y: wb / 2, z: z0 }));
  scene.add(face(win.w, ceil - wt, wallMat, { x: win.x, y: (wt + ceil) / 2, z: z0 }));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), flatMat(0xffffff, { map: nightView() }));
  view.position.set(win.x, 1.9, z0 - 2.5);
  scene.add(view);
  for (const [w, h, x, y] of [[win.w + 0.1, 0.07, win.x, wt], [win.w + 0.1, 0.07, win.x, wb], [0.07, win.h, wl, win.y], [0.07, win.h, wr, win.y]]) {
    scene.add(box(w, h, 0.1, 0xffffff, x, y, z0, trim));
  }
  scene.add(box(win.w + 0.22, 0.05, 0.22, 0xffffff, win.x, wb - 0.04, z0 + 0.08, trim));
  for (let k = 1; k < 7; k++) scene.add(box(0.025, win.h, 0.025, 0x1f5f5b, wl + (k * win.w) / 7, win.y, z0 + 0.06, { outline: 0, shadow: false }));
  scene.add(box(win.w, 0.025, 0.025, 0x1f5f5b, win.x, win.y, z0 + 0.06, { outline: 0, shadow: false }));
  scene.add(box(win.w + 0.9, 0.04, 0.04, 0x94a3b8, win.x, wt + 0.18, z0 + 0.14, trim));
  for (const s of [-1, 1]) {
    const c = inked(new THREE.BoxGeometry(0.34, win.h + 0.45, 0.06), 0x93c5fd, { outline: 0.003 });
    c.position.set(win.x + s * (win.w / 2 + 0.24), win.y - 0.04, z0 + 0.16);
    scene.add(c);
  }
  // calendar and clock
  scene.add(face(0.42, 0.52, calendar(), { x: -2.05, y: 1.6, z: z0 + 0.012 }));
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), clockFace());
  clock.position.set(1.0, 2.25, z0 + 0.03);
  scene.add(clock, box(0.44, 0.44, 0.03, 0x334155, 1.0, 2.25, z0 + 0.012, { outline: 0, shadow: false }));
  clock.scale.setScalar(1);

  // ---- desk under the right of the window: lamp, passport, printed ticket, a stack of snack boxes
  scene.add(box(desk.w, 0.05, desk.d, 0xb07a45, desk.x, desk.top, desk.z));
  for (const sx of [-1, 1]) scene.add(box(0.05, desk.top, desk.d - 0.06, 0x8b5a2b, desk.x + sx * (desk.w / 2 - 0.04), desk.top / 2, desk.z));
  scene.add(box(0.035, 0.32, 0.035, 0x334155, desk.x + 0.38, desk.top + 0.16, desk.z - 0.05, trim));
  const shade = inked(new THREE.ConeGeometry(0.14, 0.16, 18, 1, true), 0xfde68a, { outline: 0.003, shadow: false });
  shade.position.set(desk.x + 0.38, desk.top + 0.36, desk.z - 0.05);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flatMat(0xfff7d6));
  bulb.position.set(desk.x + 0.38, desk.top + 0.3, desk.z - 0.05);
  scene.add(shade, bulb);
  const deskLight = new THREE.PointLight(0xffc98a, 2.6, 4.5, 1.4);
  deskLight.position.set(desk.x + 0.3, desk.top + 0.5, desk.z + 0.3);
  scene.add(deskLight);
  scene.add(box(0.1, 0.014, 0.14, 0x7f1d1d, desk.x - 0.12, desk.top + 0.032, desk.z + 0.05, trim));
  scene.add(box(0.21, 0.004, 0.29, 0xffffff, desk.x - 0.32, desk.top + 0.027, desk.z, { outline: 0.001, shadow: false }));
  const p1 = present(0.3, 0.14, 0.22, 0xdc2626, 0xfacc15);
  p1.position.set(desk.x + 0.05, desk.top + 0.025, desk.z - 0.08);
  scene.add(p1);

  // ---- wardrobe on the left wall, doors open; the bed on the right
  const ward = wardrobe();
  ward.position.set(BEDROOM.wardrobe.x, 0, BEDROOM.wardrobe.z);
  scene.add(ward);
  const b = bed();
  b.position.set(BEDROOM.bed.x, 0, BEDROOM.bed.z);
  scene.add(b);
  // what did not fit: jackets, noodles and presents spread over the bed
  [[0x0ea5e9, 1.45, -0.05, 0.4], [0x7c3aed, 1.75, 0.55, -0.3]].forEach(([c, x, z, r]) => {
    const j = jacketHeap(c, 1.1);
    j.position.set(x, BEDROOM.bed.top + 0.02, z);
    j.rotation.y = r;
    scene.add(j);
  });
  for (let k = 0; k < 3; k++) {
    const n = noodlePack();
    n.position.set(1.3 + k * 0.18, BEDROOM.bed.top + 0.03, 0.75);
    n.rotation.y = 0.3 * k;
    scene.add(n);
  }
  const p2 = present(0.34, 0.2, 0.28, 0x16a34a, 0xfef08a);
  p2.position.set(2.15, BEDROOM.bed.top + 0.03, -0.25);
  scene.add(p2);

  // ---- on the floor around the case: gift bags, a present, a pair of sandals, a rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), toonMat(0xfca5a5));
  rug.rotation.x = -Math.PI / 2;
  rug.scale.set(1.3, 1, 1);
  rug.position.set(-0.5, 0.004, 0.4);
  rug.receiveShadow = true;
  scene.add(rug);
  [[0xdc2626, 0xfef3c7, -1.45, -0.55, 0.3, 1], [0xf59e0b, 0xfecaca, -1.1, -0.95, -0.2, 0.9], [0x2563eb, 0xfde68a, -1.75, 0.6, 1.2, 0.85]].forEach(([c, t, x, z, r, s]) => {
    const gb = giftBag(c, t, s);
    gb.position.set(x, 0, z);
    gb.rotation.y = r;
    scene.add(gb);
  });
  const p3 = present(0.36, 0.22, 0.3, 0xdb2777, 0xffffff);
  p3.position.set(0.35, 0, -0.75);
  p3.rotation.y = 0.5;
  scene.add(p3);
  const floorHeap = jacketHeap(0xfbbf24, 1.0);
  floorHeap.position.set(-1.95, 0, -0.15);
  scene.add(floorHeap);

  // ---- the suitcase, lying on its back; Minh sits on it to force the zip shut (beat `bag_zip`)
  const holder = new THREE.Group();
  const bag = bigSuitcase();
  holder.add(bag);
  scene.add(holder);
  const [bx, bz, byaw] = BEDROOM.bag;
  holder.position.set(bx, 0, bz);
  holder.rotation.set(0, byaw, 0);
  bag.rotation.set(-Math.PI / 2, 0, 0);
  bag.position.set(0, CASE.d / 2, CASE.h / 2);
  const zipAt = (beat, t) => {
    const z = beat.bag_zip;
    return z ? clamp01((t - z[0]) / (z[1] - z[0])) : 0;
  };
  const _v = new THREE.Vector3();
  const worldOf = (local) => bag.localToWorld(_v.copy(local)).toArray();

  return {
    points: {
      bag: [bx, 0.3, bz],
      window: [win.x, win.y, z0],
      desk: [desk.x, desk.top + 0.2, desk.z],
      bed: [BEDROOM.bed.x, 0.6, BEDROOM.bed.z],
    },
    grips(beat, t) {
      holder.updateMatrixWorld(true);
      return {
        zip_pull: worldOf(zipPullLocal(zipAt(beat, t))),
        bag_press: worldOf(new THREE.Vector3(-0.05, CASE.h * 0.35, CASE.d / 2 + 0.08)),
      };
    },
    update({ beatLocalTime: t = 0, beat = {} }) {
      bag.userData.set({ open: 0, zip: zipAt(beat, t) });
    },
    lighting: {
      background: 0x1c2550,
      hemi: { sky: 0xfff1d6, ground: 0x8a7a66, intensity: 1.7 },
      key: { color: 0xffe2b8, intensity: 1.25, position: [0.6, 8, 2.2], target: [-0.3, 0, 0], shadow: { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 } },
      fill: { color: 0xa5b4fc, intensity: 0.55, position: [-1.5, 2.5, -4] },
    },
  };
}
