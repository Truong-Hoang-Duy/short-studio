import * as THREE from 'three';
import { canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, texMat } from './nycWalkup.js';
import { ringBox, romaSuitcase, bouquet } from './partyItems.js';
import { brandPlaque } from './brandMark.js';

// S08: the lift of an apartment building in Sydney. The cabin has the same world coordinates in the
// ground floor set (`sydney_lift`) and on the roof (`sydney_rooftop`), so a cut never moves anybody:
// doors in the plane z 0, floor x -1.7..1.7, z 0..2.6. The walls are one-sided: a camera behind the
// back wall (z > 2.6) looks straight in at the doors.
export const LIFT = { x: 1.7, z1: 2.6, h: 3.15, door: 1.1, doorH: 2.68, out: -0.26 };
const trim = { outline: 0.002, shadow: false };
const FONT = '"Be Vietnam Pro", sans-serif';
const TEAL = '#1c8a86';

// `[[at, value, dur], ...]`: holds each value, easing to the next one from `at` over `dur` seconds
export function eased(v, t, dflt = 0) {
  if (v === undefined || v === null) return dflt;
  if (!Array.isArray(v)) return v;
  let cur = v[0][1];
  for (const [t0, a, d = 0.6] of v.slice(1)) {
    const k = clamp01((t - t0) / d);
    cur += (a - cur) * k * k * (3 - 2 * k);
  }
  return cur;
}
const stepped = (v, t, dflt) => {
  if (v === undefined) return dflt;
  if (!Array.isArray(v)) return v;
  let cur = v[0][1];
  for (const [t0, a] of v) if (t >= t0) cur = a;
  return cur;
};

function panelTexture(w, h, n) {
  return canvasTexture(1024, 768, (ctx, cw, ch) => {
    ctx.fillStyle = TEAL;
    ctx.fillRect(0, 0, cw, ch);
    const pw = cw / n;
    for (let i = 0; i < n; i++) {
      for (const [y0, y1] of [[0.05, 0.6], [0.66, 0.93]]) {
        ctx.fillStyle = '#23a09a';
        ctx.fillRect(i * pw + 22, ch * y0, pw - 44, ch * (y1 - y0));
        ctx.strokeStyle = '#d9ae45';
        ctx.lineWidth = 7;
        ctx.strokeRect(i * pw + 22, ch * y0, pw - 44, ch * (y1 - y0));
      }
    }
    ctx.fillStyle = '#0f5c5a';
    ctx.fillRect(0, ch * 0.955, cw, ch * 0.045);
  });
}

function floorDisplay() {
  const cache = {};
  const tex = (s) =>
    (cache[s] ??= canvasTexture(320, 150, (ctx, w, h) => {
      ctx.fillStyle = '#160c08';
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = s === '--' ? '#ff4d3d' : '#ffb02e';
      ctx.font = `900 ${s.length > 5 ? 78 : 104}px ${FONT}`;
      ctx.fillText(s, w / 2, h / 2 + 8);
    }));
  const mat = flatMat(0xffffff, { map: tex('G') });
  return { mat, set: (s) => (mat.map = tex(String(s))) };
}

export function buildLiftCabin(stage, { sign = 'LIFT' } = {}) {
  const scene = new THREE.Group(); // the cabin itself (`"no_lift": true` takes it away for shots out on the roof)
  stage.add(scene);
  const { x: X, z1: Z, h: H, door: DW, doorH: DH } = LIFT;
  const wall = panelTexture(Z, H, 3);
  scene.add(face(Z, H, texMat(wall), { x: -X, y: H / 2, z: Z / 2, normal: '+x' }));
  scene.add(face(Z, H, texMat(wall), { x: X, y: H / 2, z: Z / 2, normal: '-x' }));
  scene.add(face(2 * X, H, texMat(panelTexture(2 * X, H, 4)), { y: H / 2, z: Z, normal: '-z' }));
  scene.add(face(2 * X, Z, toonMat(0xe9ddc4), { y: H, z: Z / 2, normal: '-y' }));
  scene.add(
    face(2 * X, Z, texMat(canvasTexture(680, 520, (ctx, w, h) => {
      ctx.fillStyle = '#d9c7a3';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b3263c';
      ctx.fillRect(54, 54, w - 108, h - 108);
      ctx.strokeStyle = '#e7bd57';
      ctx.lineWidth = 10;
      ctx.strokeRect(78, 78, w - 156, h - 156);
      ctx.fillStyle = '#c4354c';
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
        ctx.save();
        ctx.translate(124 + i * 54, 124 + j * 54);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-10, -10, 20, 20);
        ctx.restore();
      }
    })), { y: 0.001, z: Z / 2, normal: '+y' })
  );
  // floor and ceiling run on behind the back wall, under a camera that stands outside it
  scene.add(face(2 * X + 3, 4.5, toonMat(0xd9c7a3), { y: 0, z: Z + 2.25, normal: '+y' }));
  scene.add(face(2 * X + 3, 4.5, toonMat(0xe9ddc4), { y: H, z: Z + 2.25, normal: '-y' }));
  // ceiling light
  const lampMat = flatMat(0xfff6d8);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.9), lampMat);
  lamp.position.set(0, H - 0.03, Z / 2);
  scene.add(lamp);

  // front: inner wall | sliding doors | outer wall
  const jamb = X - DW;
  const innerMat = 0x1c8a86;
  for (const s of [-1, 1]) {
    scene.add(box(jamb, DH, 0.05, innerMat, s * (DW + jamb / 2), DH / 2, 0.025, { outline: 0.003, shadow: false }));
    scene.add(box(0.07, DH + 0.07, 0.08, 0xd9ae45, s * (DW + 0.0), DH / 2, 0.035, trim));
  }
  scene.add(box(2 * X, H - DH, 0.05, innerMat, 0, (H + DH) / 2, 0.025, { outline: 0.003, shadow: false }));
  scene.add(box(2 * DW + 0.14, 0.07, 0.08, 0xd9ae45, 0, DH + 0.035, 0.035, trim));
  scene.add(box(2 * DW, 0.012, 0.3, 0xb8bcc8, 0, 0.003, -0.13, { outline: 0, shadow: false }));
  const OUT = 0x4a4f86;
  for (const s of [-1, 1]) {
    scene.add(box(1.9, 3.5, 0.14, OUT, s * (DW + 0.95), 1.75, -0.19, { outline: 0.004, shadow: false }));
    scene.add(box(0.12, DH + 0.12, 0.06, 0xe7e2f3, s * (DW + 0.06), DH / 2 + 0.06, -0.28, trim));
  }
  scene.add(box(2 * DW, 3.5 - DH, 0.14, OUT, 0, (3.5 + DH) / 2, -0.19, { outline: 0.004, shadow: false }));
  scene.add(box(2 * DW + 0.24, 0.12, 0.06, 0xe7e2f3, 0, DH + 0.06, -0.28, trim));
  const doorTex = canvasTexture(256, 640, (ctx, w, h) => {
    ctx.fillStyle = '#d7dbe6';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = i % 2 ? '#ffffff' : '#9aa2b8';
      ctx.fillRect(hash(i) * w, 0, 3 + hash(i * 3) * 8, h);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#aab1c4';
    ctx.lineWidth = 8;
    ctx.strokeRect(26, 30, w - 52, h - 60);
  });
  const doors = [-1, 1].map((s) => {
    const d = box(DW + 0.01, DH, 0.05, 0xffffff, (s * DW) / 2, DH / 2, -0.06, { map: doorTex, shadow: false });
    scene.add(d);
    return d;
  });

  // floor number inside and outside, button panel on the left wall
  const display = floorDisplay();
  for (const [z, ry] of [[0.075, 0], [-0.325, Math.PI]]) {
    scene.add(box(0.62, 0.32, 0.05, 0x2b2330, 0, 2.93, z - Math.sign(z) * 0.03, trim));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.25), display.mat);
    p.position.set(0, 2.93, z);
    p.rotation.y = ry;
    scene.add(p);
  }
  const signTex = canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1f2358';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `900 76px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sign, w / 2, h / 2 + 5);
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225), flatMat(0xffffff, { map: signTex }));
  signMesh.position.set(1.85, 2.2, -0.265);
  signMesh.rotation.y = Math.PI;
  scene.add(signMesh);

  // the building's sign beside the doors, on both sides
  for (const s of [-1, 1]) {
    const plaque = brandPlaque(0.42);
    plaque.position.set(s * (DW + 0.32), 2.16, 0.07);
    scene.add(plaque);
  }

  const PANEL = [-X + 0.035, 1.28, 0.8];
  scene.add(box(0.07, 1.0, 0.5, 0xd7dbe6, ...PANEL, { shadow: false }));
  const buttons = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      const m = toonMat(0xf8fafc).clone();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 18).rotateZ(Math.PI / 2), m);
      b.position.set(-X + 0.082, 0.92 + r * 0.165, 0.69 + c * 0.22);
      scene.add(b);
      buttons.push({ b, m, k: r * 2 + c });
    }
  }
  // the top button: ROOF, where the party is
  const roofMat = flatMat(0xffffff, { map: canvasTexture(320, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f2358';
    ctx.font = `900 92px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ROOF', w / 2, h / 2 + 8);
  }) });
  const ROOF_BTN = [-X + 0.085, 1.595, 0.8];
  const roofBtn = box(0.035, 0.15, 0.38, 0xf8fafc, ...ROOF_BTN, { outline: 0.003, shadow: false });
  const roofFace = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.135), roofMat);
  roofFace.rotation.y = Math.PI / 2;
  roofFace.position.set(ROOF_BTN[0] + 0.0185, ROOF_BTN[1], ROOF_BTN[2]);
  scene.add(roofBtn, roofFace);
  const alarm = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 18).rotateZ(Math.PI / 2), 0xdc2626, trim);
  alarm.position.set(-X + 0.082, 1.73, 0.8);
  scene.add(alarm);
  // brass handrail on the other wall
  const rail = inked(new THREE.CylinderGeometry(0.025, 0.025, Z - 0.7, 12).rotateX(Math.PI / 2), 0xd9ae45, { outline: 0.003, shadow: false });
  rail.position.set(X - 0.08, 0.98, Z / 2 + 0.1);
  scene.add(rail);

  // things people bring in
  const suitcase = romaSuitcase();
  const fallen = ringBox(1.6);
  const roses = bouquet(); // Theo's bouquet once it is out of his hand
  roses.scale.setScalar(1.35);
  stage.add(suitcase, fallen, roses);
  const petals = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.034, 10).scale(0.75, 1.15, 1), flatMat(i % 3 ? 0xf43f5e : 0xfff1f2, { side: THREE.DoubleSide }));
    stage.add(p);
    petals.push(p);
  }
  // the button being hit at time t: about four a second
  const hit = (t) => {
    const k = Math.floor(t * 4.4);
    return { k, i: [7, 4, 1, 2, 5, 0, 3, 6][((k % 8) + 8) % 8], u: t * 4.4 - k };
  };

  // how far the suitcase has tipped over, in radians
  const caseTilt = (beat, t) => {
    const cf = beat.case_fall === undefined ? -1 : beat.case_fall < 0 ? 9 : t - beat.case_fall;
    if (cf <= 0) return 0;
    const u = clamp01(cf / 0.62);
    const hop = cf > 0.62 && cf < 0.86 ? Math.sin(((cf - 0.62) / 0.24) * Math.PI) * 0.09 : 0;
    const k = beat.case_up === undefined ? 0 : clamp01((t - beat.case_up) / 0.6);
    return ((u * u * u * 0.8 + u * 0.2) * (Math.PI / 2 - 0.07) - hop) * (1 - k * k * (3 - 2 * k));
  };

  return {
    points: { panel: [-X, 1.5, 0.8], display: [0, 2.93, 0.1], floor_box: [-0.3, 0.1, 1.75], doors: [0, 1.6, -0.3] },
    // `"grab": {"r": "buttons"}`: the hand jabs at one button after another
    grips(beat, t = 0) {
      const h = hit(t);
      const b = buttons[h.i].b.position;
      const back = 0.05 + 0.13 * Math.sin(h.u * Math.PI) ** 2;
      const n = buttons[hit(t + 0.2273).i].b.position;
      const e = clamp01((h.u - 0.35) / 0.6);
      const g = { roof: [ROOF_BTN[0] + 0.07, ROOF_BTN[1] - 0.02, ROOF_BTN[2] + 0.02], buttons: [b.x + back, b.y + (n.y - b.y) * e, b.z + (n.z - b.z) * e] };
      g.door = [eased(beat.doors, t, 0) * (DW - 0.03) + 0.02, 1.2, 0.03]; // the edge of the right-hand door
      if (beat.suitcase) {
        const a = caseTilt(beat, t); // the pull-out handle of the suitcase
        const [hx, hy] = [0.25, 1.1];
        g.case = [beat.suitcase[0] - 0.25 + hx * Math.cos(a) - hy * Math.sin(a), hx * Math.sin(a) + hy * Math.cos(a), beat.suitcase[1] - 0.05];
      }
      // `"points": {name: [x, y, z]}`: any other point two people hold on to
      for (const [k, v] of Object.entries(beat.points || {})) g[k] = v;
      return g;
    },
    update({ timeSec = 0, beatLocalTime: t = 0, beat = {} }) {
      scene.visible = !beat.no_lift;
      const open = eased(beat.doors, t, 0); // 0 shut, 1 open
      doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (DW / 2 + open * (DW - 0.03))));
      const stuck = stepped(beat.floor, t, 'G');
      display.set(stuck);
      // `"mash": [from, to]`: the buttons light up as they are hit
      const m = beat.mash && t >= beat.mash[0] && t <= beat.mash[1] ? hit(t).i : -1;
      buttons.forEach(({ m: mat, k }) => mat.color.set(k === m ? 0xffb02e : 0xf8fafc));
      roofMat.color.set(t >= (beat.roof_at ?? -1) ? 0xffb02e : 0xffffff); // `"roof_at": s`: pressed s seconds into the beat
      lampMat.color.set(0xfff6d8).multiplyScalar(0.35 + 0.65 * liftLight(beat.flicker, t));
      // `"suitcase": [x, z, turn]`; `"case_fall": s` tips it over to the left from s seconds on, `"case_fall": -1`: it lies there
      // (`"case_up": s`: until it is stood up again)
      const at = beat.suitcase;
      suitcase.visible = Boolean(at);
      if (at) {
        const a = caseTilt(beat, t);
        // it turns over its bottom left edge
        suitcase.position.set(at[0] - 0.25 + 0.25 * Math.cos(a), 0.25 * Math.sin(a), at[1]);
        suitcase.rotation.set(0, a > 0 ? 0 : at[2] || 0, a);
        suitcase.userData.swing(a);
      }
      // `"drop_flowers": {at, from: [x, y, z], to: [x, z], crush}`: the bouquet flies out of a hand, lands flat and is
      // squashed at `crush`; `"crushed": [x, z, turn]`: it lies there, squashed
      const fl = beat.drop_flowers;
      const flat = beat.crushed;
      const ft = fl ? t - fl.at : -1;
      roses.visible = Boolean(flat) || ft >= 0;
      if (roses.visible) {
        const F = 0.5;
        const u = flat ? 1 : clamp01(ft / F);
        const q = flat || t >= fl.crush ? 1 : 0;
        const [x1, z1, turn = 0.25] = flat || fl.to;
        const [x0, y0, z0] = fl ? fl.from : [x1, 0, z1];
        const rest = q ? 0.055 : 0.2;
        const hop = u >= 1 && !flat && ft < F + 0.18 ? 0.07 * Math.sin(((ft - F) / 0.18) * Math.PI) : 0;
        roses.position.set(x0 + (x1 - x0) * u, y0 * (1 - u) + rest * u + 0.35 * Math.sin(u * Math.PI) + hop, z0 + (z1 - z0) * u);
        roses.rotation.set((Math.PI / 2) * u, 0, -turn * u);
        roses.scale.set(1.35 * (q ? 1.12 : 1), 1.35, 1.35 * (q ? 0.3 : 1));
      }
      // `"box_fall": {at, from: [x, y, z], to: [x, z]}`: the ring box drops, bounces and springs open
      const bf = beat.box_fall;
      const dt = bf ? t - bf.at : -1;
      fallen.visible = Boolean(bf) && dt >= 0;
      if (fallen.visible) {
        const T = Math.sqrt(bf.from[1] / 4.9);
        const T2 = 0.34;
        const u = clamp01(dt / (T + T2));
        const y = dt < T ? bf.from[1] - 4.9 * dt * dt : dt < T + T2 ? 0.26 * Math.sin(((dt - T) / T2) * Math.PI) : 0;
        fallen.position.set(bf.from[0] + (bf.to[0] - bf.from[0]) * u, Math.max(0, y), bf.from[2] + (bf.to[1] - bf.from[2]) * u);
        const s = 1 - u;
        fallen.rotation.set(s * 7, (bf.turn || 0) + s * 2, s * 4);
        const k = clamp01((dt - T - T2 + 0.06) / 0.22);
        fallen.userData.open(k * (1 + 0.25 * Math.sin(k * Math.PI)));
      }
      // `"petals": {at, from: [x, y, z], burst}`: petals flutter down, or (`burst`) spray out to both sides
      const pt = beat.petals;
      petals.forEach((p, i) => {
        const q = pt ? t - pt.at - (pt.burst ? 0 : i * 0.05) : -1;
        p.visible = q >= 0;
        if (!p.visible) return;
        const y = pt.burst ? Math.max(0.012, pt.from[1] + (1.3 + hash(i) * 1.5) * q - 3.4 * q * q) : Math.max(0.012, pt.from[1] + 0.1 * Math.sin(Math.min(1, q * 4) * Math.PI) - q * (0.55 + hash(i) * 0.35));
        const w = y > 0.013 ? 1 : 0;
        p.position.set(pt.from[0] + (hash(i * 3) - 0.5) * 0.75 * clamp01(q * 1.4) + w * Math.sin(q * 5 + i) * 0.04, y, pt.from[2] + 0.1 + hash(i * 5) * 0.35 * clamp01(q * 1.4));
        if (pt.burst) p.position.x = pt.from[0] + (i % 2 ? 1 : -1) * (0.25 + hash(i * 3) * 0.75) * (1 - Math.exp(-3.2 * q));
        p.rotation.set(w ? q * 4 + i : -Math.PI / 2, w ? q * 3 : 0, i);
      });
    },
  };
}

// Failing light, `"flicker": [[from, to], ...]` (seconds into the beat): 1 = full, 0.25 = almost out
export function liftLight(spans, t) {
  for (const [a, b] of spans || []) {
    if (t < a || t > b) continue;
    return [0.3, 1, 0.25, 0.8, 0.3, 0.3, 1, 0.45][Math.floor((t - a) * 15) % 8];
  }
  return 1;
}

// Ground floor: the lobby outside the doors, seen while they close (S08 opening)
export function buildSydneyLift(scene) {
  const tile = canvasTexture(512, 512, (ctx, w) => {
    ctx.fillStyle = '#f0e8da';
    ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = '#d9cbb4';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) ctx.fillRect(i * 128, j * 128, 128, 128);
  }, { repeat: [3, 3] });
  const [W, Z0] = [3.2, -8];
  scene.add(face(2 * W, -Z0, texMat(tile), { z: Z0 / 2 + LIFT.out, normal: '+y' }));
  scene.add(face(2 * W, -Z0, toonMat(0xf5e6c8), { y: 3.5, z: Z0 / 2, normal: '-y' }));
  scene.add(face(-Z0, 3.5, toonMat(0xf0b9a0), { x: -W, y: 1.75, z: Z0 / 2, normal: '+x' }));
  scene.add(face(-Z0, 3.5, toonMat(0xf0b9a0), { x: W, y: 1.75, z: Z0 / 2, normal: '-x' }));
  // the street door and the summer night outside
  scene.add(
    face(2 * W, 3.5, flatMat(0xffffff, { map: canvasTexture(1024, 560, (ctx, w, h) => {
      ctx.fillStyle = '#f0b9a0';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 60, 0, h);
      g.addColorStop(0, '#1b2162');
      g.addColorStop(1, '#a05a94');
      ctx.fillStyle = g;
      ctx.fillRect(250, 70, 524, h - 70);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = ['#ffd98a', '#ff8fa8', '#8fd8ff'][i % 3];
        ctx.beginPath();
        ctx.arc(262 + hash(i) * 500, 330 + hash(i * 3) * 170, 5 + hash(i * 7) * 8, 0, 7);
        ctx.fill();
      }
      ctx.strokeStyle = '#3b3f5c';
      ctx.lineWidth = 16;
      ctx.strokeRect(250, 70, 262, h - 60);
      ctx.strokeRect(512, 70, 262, h - 60);
    }) }), { y: 1.75, z: Z0, normal: '+z' })
  );
  const poster = face(1.1, 1.5, flatMat(0xffffff, { map: canvasTexture(330, 450, (ctx, w, h) => {
    ctx.fillStyle = '#1f2358';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.font = `900 50px ${FONT}`;
    ctx.fillText('NEW YEAR’S', w / 2, 120);
    ctx.fillText('EVE', w / 2, 180);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 42px ${FONT}`;
    ctx.fillText('ROOFTOP', w / 2, 290);
    ctx.fillText('PARTY', w / 2, 340);
  }) }), { x: -W + 0.02, y: 1.75, z: -3.4, normal: '+x' });
  scene.add(poster);
  for (const [x, z] of [[-2.55, -5.6], [2.55, -4.4]]) {
    const pot = inked(new THREE.CylinderGeometry(0.26, 0.2, 0.44, 20), 0x2563eb, { outline: 0.005 });
    pot.position.set(x, 0.22, z);
    scene.add(pot);
    for (let i = 0; i < 9; i++) {
      const leaf = inked(new THREE.SphereGeometry(0.42, 12, 8).scale(0.16, 1, 0.07).translate(0, 0.4, 0), i % 2 ? 0x1f9a5a : 0x27b06a, { outline: 0.004 });
      leaf.position.set(x, 0.42, z);
      leaf.rotation.set(0, (i / 9) * Math.PI * 2, 0);
      leaf.rotateX(0.35 + hash(i) * 0.5);
      scene.add(leaf);
    }
  }
  const lift = buildLiftCabin(scene, { sign: 'LIFT' });
  return {
    points: lift.points,
    grips: lift.grips,
    update: lift.update,
    lighting: {
      background: 0x14302f,
      hemi: { sky: 0xfff4e0, ground: 0x8a7a70, intensity: 1.55 },
      key: { color: 0xfff1dc, intensity: 1.6, position: [1.6, 6.5, 6.5], target: [0, 0, 0.6], shadow: { left: -4, right: 4, top: 4.5, bottom: -4, near: 1, far: 18 } },
      fill: { color: 0xc4f1ee, intensity: 0.45, position: [-4, 3, 3] },
      palettes: { romance: { key: 0xffe3d6, hemi: 0xffe6ee, accent: 0xff9a7a, accentPower: 1.8 } },
    },
  };
}
