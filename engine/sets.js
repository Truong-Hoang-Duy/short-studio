import * as THREE from 'three';
import { canvasTexture, flatMat, inked, toonMat } from './toon.js';
import { concreteTexture, glowTexture, nightSkyTexture, skylineTexture } from './rooftop.js';
import { oldPhotoTexture } from './oldPhoto.js';

// Sets for episode 1 of "Tòa nhà nhỏ ở Seoul": Hanoi at dawn, Nội Bài departures, Incheon
// immigration, the flight, a Seoul alley at night, the stairwell, and the café after closing.
// Same stage layout as the other sets: actors near the origin, back wall around z = -2.4,
// camera on the +z side.

const BACK_Z = -2.4;

function plane(w, h, tex, { x = 0, y = 0, z = 0, basic = true } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? flatMat(0xffffff, { map: tex }) : toonMat(0xffffff, { map: tex }));
  m.position.set(x, y, z);
  return m;
}

function box(w, h, d, color, x, y, z, outline = 0.004) {
  const m = inked(new THREE.BoxGeometry(w, h, d), color, { outline });
  m.position.set(x, y, z);
  return m;
}

function floorPlane(scene, tex) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), toonMat(0xffffff, { map: tex }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2;
  floor.receiveShadow = true;
  scene.add(floor);
  return floor;
}

function gradientSky(stops) {
  return canvasTexture(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    for (const [at, c] of stops) g.addColorStop(at, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function tileTexture(c1, c2, grout, n = 8) {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const s = w / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? c1 : c2;
        ctx.fillRect(i * s, j * s, s, s);
      }
    }
    ctx.strokeStyle = grout;
    ctx.lineWidth = 4;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, { repeat: [6, 5] });
}

function signTexture(lines, { bg = '#0f172a', fg = '#f8fafc', w = 1024, h = 256, accent = null } = {}) {
  return canvasTexture(w, h, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (accent) {
      ctx.fillStyle = accent;
      ctx.fillRect(0, h - 14, w, 14);
    }
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((ln, i) => {
      const [text, size] = Array.isArray(ln) ? ln : [ln, Math.round(h * 0.42 / n * 1.5)];
      ctx.font = `800 ${size}px "Be Vietnam Pro", sans-serif`;
      ctx.fillText(text, w / 2, (h / (n + 1)) * (i + 1));
    });
  });
}

function pot(color, plantColor, scale = 1) {
  const g = new THREE.Group();
  const p = inked(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 14), color, { outline: 0.004 });
  p.position.y = 0.13;
  g.add(p);
  for (const [x, y, z, r] of [[0, 0.42, 0, 0.17], [0.1, 0.36, 0.06, 0.12], [-0.1, 0.38, -0.04, 0.13]]) {
    const leaf = inked(new THREE.SphereGeometry(r, 12, 10), plantColor, { outline: 0.004 });
    leaf.position.set(x, y, z);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

function powerLines(scene, from, to, count, sag, color = 0x111827) {
  for (let k = 0; k < count; k++) {
    const pts = [];
    const a = from.clone().add(new THREE.Vector3(0, -k * 0.09, k * 0.05));
    const b = to.clone().add(new THREE.Vector3(0, -k * 0.11, -k * 0.04));
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const p = a.clone().lerp(b, t);
      p.y -= Math.sin(Math.PI * t) * (sag + k * 0.07);
      pts.push(p);
    }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 5), flatMat(color));
    scene.add(tube);
  }
}

// ---------------------------------------------------------------------------------------------
// Hà Nội, 5 a.m.: in front of Minh's family house
// ---------------------------------------------------------------------------------------------
function tubeHouseTexture(wall, seed) {
  return canvasTexture(256, 640, (ctx, w, h) => {
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);
    let r = seed;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let f = 0; f < 4; f++) {
      const y = 40 + f * 150;
      // balcony + window with shutters
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(30, y, w - 60, 90);
      ctx.fillStyle = rnd() > 0.5 ? '#ffd27a' : '#2b3150';
      ctx.fillRect(60, y + 10, w - 120, 70);
      ctx.fillStyle = '#3f6d5a';
      ctx.fillRect(40, y + 10, 20, 70);
      ctx.fillRect(w - 60, y + 10, 20, 70);
      ctx.fillStyle = '#1f2937';
      for (let i = 0; i < 9; i++) ctx.fillRect(30 + i * ((w - 60) / 8), y + 90, 4, 34);
      ctx.fillRect(30, y + 90, w - 60, 5);
      if (rnd() > 0.5) {
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(w - 80, y + 96, 44, 28); // AC unit
      }
    }
  });
}

function createMotorbike(color = 0xb91c1c) {
  const g = new THREE.Group();
  for (const x of [-0.42, 0.42]) {
    const wheel = inked(new THREE.TorusGeometry(0.2, 0.05, 10, 24), 0x111111, { outline: 0.003 });
    wheel.position.set(x, 0.24, 0);
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10).rotateX(Math.PI / 2), flatMat(0x9ca3af));
    hub.position.set(x, 0.24, 0);
    g.add(hub);
  }
  const body = inked(new THREE.CapsuleGeometry(0.15, 0.55, 6, 12).rotateZ(Math.PI / 2), color, { outline: 0.004 });
  body.position.set(0.02, 0.46, 0);
  body.scale.set(1, 0.9, 0.8);
  g.add(body);
  const seat = inked(new THREE.BoxGeometry(0.5, 0.08, 0.22), 0x1f2937, { outline: 0.003 });
  seat.position.set(-0.12, 0.62, 0);
  g.add(seat);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), flatMat(0x374151));
  neck.position.set(0.4, 0.6, 0);
  neck.rotation.z = -0.35;
  g.add(neck);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8).rotateX(Math.PI / 2), flatMat(0x111827));
  bar.position.set(0.48, 0.86, 0);
  g.add(bar);
  const lamp = inked(new THREE.SphereGeometry(0.07, 12, 10), 0xfef3c7, { outline: 0.003 });
  lamp.position.set(0.55, 0.78, 0);
  g.add(lamp);
  return g;
}

function plasticStool(color) {
  const g = new THREE.Group();
  const s = inked(new THREE.CylinderGeometry(0.15, 0.17, 0.32, 14), color, { outline: 0.004 });
  s.position.y = 0.16;
  g.add(s);
  return g;
}

export function buildVnHome(scene) {
  const sky = plane(40, 22, gradientSky([[0, '#2b3a7a'], [0.5, '#8a6fb5'], [0.78, '#f4a28c'], [1, '#ffd8a8']]), { y: 6, z: -16 });
  scene.add(sky);
  // Row of narrow tube houses behind
  const walls = ['#f2c94c', '#9fd3b8', '#f4a6a6', '#c7d2fe', '#f6d6a8', '#b8e0d2'];
  walls.forEach((c, i) => {
    const w = 1.5 + (i % 3) * 0.3;
    const h = 6.5 + ((i * 7) % 4) * 0.6;
    const house = plane(w, h, tubeHouseTexture(c, i * 31 + 7), { x: -5.5 + i * 2.05, y: h / 2, z: -6.2 - (i % 2) * 0.4, basic: false });
    scene.add(house);
  });
  // Minh's house front: yellow wall, open folding iron gate, warm porch lamp
  const wall = plane(16, 8, canvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f0c75e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(120,80,20,0.12)';
    for (let i = 0; i < 40; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 30, 6);
  }), { y: 4, z: BACK_Z, basic: false });
  scene.add(wall);
  const doorway = box(2.2, 2.4, 0.1, 0x3b2a1a, 0.1, 1.2, BACK_Z + 0.02, 0);
  scene.add(doorway);
  const inside = box(2.0, 2.2, 0.05, 0xffd58a, 0.1, 1.1, BACK_Z + 0.07, 0);
  inside.material = flatMat(0xffd58a);
  scene.add(inside);
  for (let i = 0; i < 9; i++) {
    const bar = box(0.04, 2.3, 0.04, 0x1f5f5b, -1.15 + i * 0.09 + (i > 4 ? 1.7 : 0), 1.15, BACK_Z + 0.15, 0.002);
    scene.add(bar);
  }
  const lintel = box(2.6, 0.18, 0.2, 0x1f5f5b, 0.1, 2.48, BACK_Z + 0.12);
  scene.add(lintel);
  const lamp = inked(new THREE.SphereGeometry(0.12, 14, 10), 0xfff1c2, { outline: 0.004 });
  lamp.position.set(1.55, 2.45, BACK_Z + 0.25);
  scene.add(lamp);
  const lampLight = new THREE.PointLight(0xffc27a, 3.2, 6, 1.6);
  lampLight.position.set(1.4, 2.3, BACK_Z + 0.9);
  scene.add(lampLight);
  // House number plate (blue, as on every Hanoi house)
  const plate = plane(0.42, 0.26, signTexture([['SỐ 18', 110]], { bg: '#1d4ed8', w: 256, h: 160 }), { x: -1.55, y: 2.1, z: BACK_Z + 0.03 });
  scene.add(plate);
  // Motorbike, stools, pots
  const bike = createMotorbike();
  bike.position.set(-2.45, 0, -1.2);
  bike.rotation.y = 0.35;
  scene.add(bike);
  const s1 = plasticStool(0xdc2626);
  s1.position.set(2.2, 0, -1.4);
  const s2 = plasticStool(0x2563eb);
  s2.position.set(2.55, 0, -1.1);
  scene.add(s1, s2);
  for (const [x, z, c] of [[-1.55, -1.95, 0x9a3412], [1.75, -1.95, 0x7c2d12], [2.9, -1.8, 0x92400e]]) {
    const pp = pot(c, 0x2f855a, 1.1);
    pp.position.set(x, 0, z);
    scene.add(pp);
  }
  powerLines(scene, new THREE.Vector3(-8, 5.2, -3.4), new THREE.Vector3(8, 4.6, -3.6), 5, 0.7);
  floorPlane(scene, tileTexture('#c0623e', '#b4593a', '#8a4029', 6));
  return {
    update() {},
    lighting: {
      background: 0x6d6aa8,
      hemi: { sky: 0xffd9c2, ground: 0x6b4e5e, intensity: 1.5 },
      key: { color: 0xffc49a, intensity: 1.7, position: [4.5, 3.2, 3.5] },
      fill: { color: 0x9fb0ff, intensity: 0.6, position: [-3, 2.5, 3] },
      palettes: {
        neutral: { key: 0xffc49a, hemi: 0xffd9c2, accent: 0xffb36b, accentPower: 0 },
        sad: { key: 0xd6b8c8, hemi: 0xc9b6d6, accent: 0x8b7bd8, accentPower: 1.2 },
        romance: { key: 0xffd6e0, hemi: 0xffe0ea, accent: 0xff9fc0, accentPower: 1.6 },
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Nội Bài departures
// ---------------------------------------------------------------------------------------------
function departureBoardTexture() {
  return canvasTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#0b1324';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.font = '800 54px "Be Vietnam Pro", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('KHỞI HÀNH · DEPARTURES', 40, 60);
    const rows = [
      ['06:10', 'TP HỒ CHÍ MINH', 'ĐÃ BAY', '#94a3b8'],
      ['06:40', 'SEOUL / INCHEON', 'BOARDING', '#22c55e'],
      ['07:05', 'BANGKOK', 'ĐÚNG GIỜ', '#e2e8f0'],
      ['07:30', 'ĐÀ NẴNG', 'ĐÚNG GIỜ', '#e2e8f0'],
      ['08:15', 'TOKYO / NARITA', 'TRỄ', '#f87171'],
    ];
    ctx.font = '700 46px "Courier New", monospace';
    rows.forEach(([t, city, st, c], i) => {
      const y = 150 + i * 95;
      if (i === 1) {
        ctx.fillStyle = 'rgba(250,204,21,0.16)';
        ctx.fillRect(20, y - 40, w - 40, 80);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(t, 40, y);
      ctx.fillText(city, 220, y);
      ctx.fillStyle = c;
      ctx.fillText(st, 740, y);
    });
  });
}

function windowViewTexture(stops, plane = false) {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    for (const [at, c] of stops) g.addColorStop(at, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
    if (plane) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.66, 260, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.66);
      ctx.lineTo(w * 0.42, h * 0.86);
      ctx.lineTo(w * 0.36, h * 0.86);
      ctx.lineTo(w * 0.44, h * 0.66);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.64);
      ctx.lineTo(w * 0.27, h * 0.44);
      ctx.lineTo(w * 0.33, h * 0.44);
      ctx.lineTo(w * 0.38, h * 0.62);
      ctx.fill();
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(w * 0.42, h * 0.645, 360, 10);
    }
  });
}

export function buildAirport(scene) {
  const view = plane(16, 6, windowViewTexture([[0, '#7aa2e3'], [0.6, '#f9c8a0'], [0.78, '#fde3c4']], true), { y: 3, z: BACK_Z - 0.6 });
  scene.add(view);
  // Glass wall mullions
  for (let x = -7; x <= 7; x += 1.4) scene.add(box(0.08, 6, 0.08, 0x94a3b8, x, 3, BACK_Z - 0.3, 0.002));
  scene.add(box(16, 0.1, 0.1, 0x94a3b8, 0, 0.1, BACK_Z - 0.3, 0.002));
  // Departure board on a pillar
  const pillar = box(0.5, 5, 0.5, 0xe5e7eb, -1.45, 2.5, -1.6);
  scene.add(pillar);
  const board = plane(1.6, 1.0, departureBoardTexture(), { x: -1.45, y: 2.75, z: -1.33 });
  scene.add(board);
  scene.add(box(1.7, 1.1, 0.06, 0x1f2937, -1.45, 2.75, -1.37, 0.003));
  // Gate sign
  const gate = plane(1.1, 0.38, signTexture([['Cửa 24 · Gate 24', 112]], { bg: '#facc15', fg: '#111827', w: 1024, h: 352 }), { x: 1.15, y: 3.1, z: -1.6 });
  scene.add(gate);
  // Rows of blue seats
  for (const z of [-0.9, -1.5]) {
    for (let i = 0; i < 4; i++) {
      const seat = inked(new THREE.BoxGeometry(0.42, 0.08, 0.42), 0x2563eb, { outline: 0.003 });
      seat.position.set(1.2 + i * 0.46, 0.45, z);
      const back = inked(new THREE.BoxGeometry(0.42, 0.45, 0.06), 0x1d4ed8, { outline: 0.003 });
      back.position.set(1.2 + i * 0.46, 0.68, z - 0.2);
      scene.add(seat, back);
    }
    scene.add(box(1.9, 0.05, 0.05, 0x9ca3af, 1.89, 0.25, z, 0.002));
  }
  floorPlane(scene, tileTexture('#e5e7eb', '#d1d5db', '#c4c8cf', 8));
  // Check-in desk between the two slots (beat prop `checkin`): counter, sign, baggage scale in
  // front, and the traveller's suitcase on the scale (beat prop `bag_on_scale`).
  const checkin = new THREE.Group();
  checkin.add(box(0.55, 1.0, 1.15, 0xe2e8f0, 0.16, 0.5, -0.2));
  checkin.add(box(0.6, 0.05, 1.2, 0x0f766e, 0.16, 1.02, -0.2, 0.003));
  checkin.add(box(0.56, 0.1, 1.16, 0x14b8a6, 0.16, 0.86, -0.2, 0.002));
  const monitor = box(0.06, 0.26, 0.36, 0x1f2937, 0.3, 1.2, -0.35, 0.003);
  checkin.add(monitor);
  const checkSign = plane(1.25, 0.3, signTexture([['Check-in · Làm thủ tục', 78]], { bg: '#0f766e', fg: '#ffffff', w: 1024, h: 230 }), { x: 0.16, y: 2.55, z: -1.25 });
  checkin.add(checkSign);
  checkin.add(box(0.03, 0.55, 0.03, 0x64748b, -0.3, 2.95, -1.25, 0.002));
  checkin.add(box(0.03, 0.55, 0.03, 0x64748b, 0.62, 2.95, -1.25, 0.002));
  // Baggage scale: a low steel platform in front of the counter
  checkin.add(box(0.62, 0.14, 0.5, 0x94a3b8, -0.08, 0.07, 0.72));
  checkin.add(box(0.58, 0.02, 0.46, 0x475569, -0.08, 0.15, 0.72, 0.002));
  scene.add(checkin);
  const bag = new THREE.Group();
  bag.add(box(0.5, 0.36, 0.3, 0x0f766e, 0, 0.18, 0, 0.005));
  bag.add(box(0.51, 0.05, 0.31, 0x115e59, 0, 0.27, 0, 0.003));
  bag.add(box(0.14, 0.1, 0.01, 0xfacc15, 0.12, 0.16, 0.155, 0.002));
  bag.add(box(0.16, 0.04, 0.04, 0x1f2937, 0, 0.38, 0, 0.002));
  bag.position.set(-0.08, 0.16, 0.72);
  bag.rotation.y = 0.15;
  scene.add(bag);
  return {
    update({ props = [] } = {}) {
      checkin.visible = props.includes('checkin');
      bag.visible = props.includes('bag_on_scale');
    },
    lighting: {
      background: 0xdbe4f5,
      hemi: { sky: 0xffffff, ground: 0xb7c0d0, intensity: 1.7 },
      key: { color: 0xfff1dc, intensity: 1.8, position: [2.2, 5.0, 4.4] },
      fill: { color: 0xdbeafe, intensity: 0.6, position: [-3, 2.5, 3] },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Incheon immigration
// ---------------------------------------------------------------------------------------------
export function buildImmigration(scene) {
  const wall = plane(16, 8, canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e8edf5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d5dde9';
    for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 2);
  }, { repeat: [8, 4] }), { y: 4, z: BACK_Z, basic: false });
  scene.add(wall);
  // Both signs sized to stay whole inside a 9:16 two-shot
  const sign = plane(2.7, 0.5, signTexture([['입국심사 · IMMIGRATION', 74]], { bg: '#0f2a5f', fg: '#f8fafc', w: 1024, h: 190, accent: '#38bdf8' }), { y: 2.95, z: BACK_Z + 0.05 });
  scene.add(sign);
  const welcome = plane(1.2, 0.2, signTexture([['Welcome to Korea', 84]], { bg: '#ffffff', fg: '#0f2a5f', w: 1024, h: 170 }), { x: -1.4, y: 2.38, z: BACK_Z + 0.05 });
  scene.add(welcome);
  // Officer booth: desk between the two characters, glass panel, lamp
  const desk = box(0.55, 1.05, 1.2, 0xcbd5e1, 0.12, 0.525, 0.0);
  scene.add(desk);
  scene.add(box(0.6, 0.05, 1.25, 0x64748b, 0.12, 1.07, 0.0, 0.003));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.55, 1.1), new THREE.MeshBasicMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.25 }));
  glass.position.set(0.12, 1.36, 0.0);
  scene.add(glass);
  const booth = box(1.8, 2.4, 0.1, 0x94a3b8, 0.9, 1.2, -1.3);
  scene.add(booth);
  const boothSign = plane(0.9, 0.3, signTexture([['3', 120]], { bg: '#38bdf8', fg: '#0f172a', w: 256, h: 128 }), { x: 0.9, y: 2.2, z: -1.24 });
  scene.add(boothSign);
  // Queue posts with a belt
  for (const x of [-2.4, -1.7, -1.0]) {
    const post = inked(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 10), 0x9ca3af, { outline: 0.003 });
    post.position.set(x, 0.48, -1.3);
    scene.add(post);
  }
  scene.add(box(1.4, 0.06, 0.02, 0xdc2626, -1.7, 0.85, -1.3, 0.002));
  floorPlane(scene, tileTexture('#dfe6f1', '#d3dbe8', '#c3ccdb', 8));
  return {
    update() {},
    lighting: {
      background: 0xe8edf5,
      hemi: { sky: 0xffffff, ground: 0xaeb8cc, intensity: 1.75 },
      key: { color: 0xf3f6ff, intensity: 1.7, position: [2.2, 5.0, 4.4] },
      fill: { color: 0xdbeafe, intensity: 0.6, position: [-3, 2.5, 3] },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// The flight: plane crossing above the clouds
// ---------------------------------------------------------------------------------------------
function createPlane() {
  const g = new THREE.Group();
  const body = inked(new THREE.CapsuleGeometry(0.32, 2.6, 8, 18).rotateZ(Math.PI / 2), 0xf8fafc, { outline: 0.006 });
  g.add(body);
  const nose = inked(new THREE.SphereGeometry(0.32, 16, 12), 0xf8fafc, { outline: 0.006 });
  nose.scale.set(1.3, 0.9, 0.95);
  nose.position.x = 1.55;
  g.add(nose);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 2.4, 18, 1, true).rotateZ(Math.PI / 2), flatMat(0x1d4ed8, { side: THREE.DoubleSide }));
  stripe.scale.set(1, 0.25, 1);
  stripe.position.y = -0.08;
  g.add(stripe);
  const wing = inked(new THREE.BoxGeometry(0.9, 0.06, 3.4), 0xe5e7eb, { outline: 0.005 });
  wing.position.set(0.1, -0.1, 0);
  wing.rotation.y = 0.35;
  g.add(wing);
  const tail = inked(new THREE.BoxGeometry(0.6, 0.9, 0.06), 0x1d4ed8, { outline: 0.005 });
  tail.position.set(-1.4, 0.5, 0);
  tail.rotation.z = 0.35;
  g.add(tail);
  const stab = inked(new THREE.BoxGeometry(0.45, 0.05, 1.3), 0xe5e7eb, { outline: 0.004 });
  stab.position.set(-1.45, 0.05, 0);
  g.add(stab);
  for (let i = 0; i < 9; i++) {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), flatMat(0x1e293b));
    w.position.set(1.0 - i * 0.26, 0.1, 0.33);
    g.add(w);
  }
  for (const z of [-0.85, 0.85]) {
    const eng = inked(new THREE.CylinderGeometry(0.14, 0.12, 0.5, 14).rotateZ(Math.PI / 2), 0x9ca3af, { outline: 0.004 });
    eng.position.set(0.25, -0.3, z);
    g.add(eng);
  }
  return g;
}

function cloud(scale = 1) {
  const g = new THREE.Group();
  for (const [x, y, r] of [[0, 0, 0.6], [0.6, 0.1, 0.5], [-0.6, 0.05, 0.45], [0.25, 0.35, 0.45], [-0.25, 0.3, 0.4]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), toonMat(0xffffff));
    s.position.set(x, y, 0);
    g.add(s);
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildSkyFlight(scene) {
  scene.add(plane(60, 30, gradientSky([[0, '#3b82f6'], [0.6, '#93c5fd'], [1, '#e0f2fe']]), { y: 4, z: -20 }));
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const c = cloud(0.6 + (i % 4) * 0.35);
    const layer = i % 3;
    c.position.set(-9 + ((i * 3.7) % 18), 0.2 + layer * 1.3 + ((i * 1.3) % 1.2), -3 - layer * 3);
    c.userData.speed = 0.6 + layer * -0.15;
    scene.add(c);
    clouds.push(c);
  }
  const jet = createPlane();
  jet.rotation.y = -0.25;
  jet.rotation.z = 0.06;
  scene.add(jet);
  return {
    update({ beatLocalTime = 0, timeSec = 0 }) {
      const t = beatLocalTime;
      jet.position.set(-3.2 + t * 1.9, 2.2 + t * 0.25 + Math.sin(timeSec * 2) * 0.04, -0.5);
      for (const c of clouds) {
        c.position.x = ((c.position.x + 9 - c.userData.speed * 0.02) % 18 + 18) % 18 - 9;
      }
    },
    lighting: {
      background: 0x93c5fd,
      hemi: { sky: 0xffffff, ground: 0x9fb7d8, intensity: 1.8 },
      key: { color: 0xfff6e0, intensity: 1.6, position: [3, 6, 4] },
      fill: { color: 0xdbeafe, intensity: 0.7, position: [-3, 2.5, 3] },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Seoul alley at 11 p.m.: the little 4-storey building, its café closed on the ground floor
// ---------------------------------------------------------------------------------------------
function brickTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6b3a2e';
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 32; row++) {
      for (let i = -1; i < 9; i++) {
        const x = i * 64 + (row % 2) * 32;
        const tone = 120 + ((row * 7 + i * 13) % 5) * 9;
        ctx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.52)}, ${Math.round(tone * 0.4)})`;
        ctx.fillRect(x + 2, row * 16 + 2, 60, 12);
      }
    }
  }, { repeat: [3, 6] });
}

function facadeWindowsTexture() {
  return canvasTexture(512, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const lit = [[0, 0], [1, 1], [0, 2]];
    for (let f = 0; f < 3; f++) {
      for (let i = 0; i < 2; i++) {
        const x = 60 + i * 230;
        const y = 70 + f * 300;
        const on = lit.some(([a, b]) => a === i && b === f);
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(x - 12, y - 12, 184, 184);
        ctx.fillStyle = on ? '#ffd27a' : '#1e2340';
        ctx.fillRect(x, y, 160, 160);
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(x + 76, y, 8, 160);
        ctx.fillStyle = '#374151';
        ctx.fillRect(x - 12, y + 176, 184, 14);
      }
    }
  });
}

// Seoul subway entrance (beat prop `subway_exit`): stairs going down under a glass canopy, low
// granite walls with rails, and the lit station sign "안국역 Anguk" with the yellow exit number.
// Floor plan in stage_layout.json ("seoul_street", obstacle "subway entrance").
const SUBWAY_EXIT = { x: -2.0, z: -0.75 };

export function subwaySignTexture() {
  return canvasTexture(1024, 400, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ef7c1c';
    ctx.fillRect(0, h - 26, w, 26);
    // Line 3 roundel
    ctx.fillStyle = '#ef7c1c';
    ctx.beginPath();
    ctx.arc(130, 175, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 132px "Be Vietnam Pro", sans-serif';
    ctx.fillText('3', 130, 184);
    // Station name
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    ctx.font = '800 118px "Be Vietnam Pro", sans-serif';
    ctx.fillText('안국역', 262, 132);
    ctx.font = '800 78px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Anguk', 266, 262);
    // Exit number: yellow square
    ctx.fillStyle = '#facc15';
    ctx.fillRect(742, 52, 236, 236);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.strokeRect(742, 52, 236, 236);
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.font = '900 190px "Be Vietnam Pro", sans-serif';
    ctx.fillText('3', 860, 182);
    ctx.font = '800 56px "Be Vietnam Pro", sans-serif';
    ctx.fillText('EXIT · 출구', 860, 336);
  });
}

function buildSubwayExit(glowTex) {
  const g = new THREE.Group();
  const W = 1.1; // opening width (x)
  const D = 1.6; // depth (z), stairs run down toward the back
  // Dark stairwell opening with lit step edges
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(W, D), flatMat(0x0b1020));
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = 0.006;
  g.add(hole);
  for (let i = 0; i < 7; i++) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, 0.035), flatMat(i < 3 ? 0xfacc15 : 0x334155));
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(0, 0.008, D / 2 - 0.12 - i * 0.2);
    g.add(edge);
  }
  // Low granite walls on three sides + steel rail on top
  for (const sx of [-1, 1]) {
    g.add(box(0.14, 0.9, D, 0x9ca3af, sx * (W / 2 + 0.07), 0.45, 0, 0.004));
    g.add(box(0.06, 0.06, D, 0x475569, sx * (W / 2 + 0.07), 0.95, 0, 0.003));
  }
  g.add(box(W + 0.28, 0.9, 0.14, 0x9ca3af, 0, 0.45, -D / 2 - 0.07, 0.004));
  // Glass canopy on four posts, sloping down toward the back
  for (const [px, pz, ph] of [[-1, 1, 2.35], [1, 1, 2.35], [-1, -1, 1.95], [1, -1, 1.95]]) {
    g.add(box(0.06, ph, 0.06, 0x334155, px * (W / 2 + 0.07), ph / 2, pz * (D / 2 - 0.05), 0.003));
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.04, D + 0.2), new THREE.MeshBasicMaterial({ color: 0x9fd8f5, transparent: true, opacity: 0.35, depthWrite: false }));
  roof.position.set(0, 2.16, 0);
  roof.rotation.x = Math.atan2(0.4, D);
  g.add(roof);
  g.add(box(W + 0.42, 0.06, 0.06, 0x334155, 0, 2.36, D / 2 + 0.05, 0.003));
  // Lit station sign across the front of the canopy, facing the street
  const sign = plane(1.3, 0.51, subwaySignTexture(), { x: 0, y: 2.66, z: D / 2 + 0.06 });
  g.add(sign);
  g.add(box(1.36, 0.57, 0.05, 0x1f2937, 0, 2.66, D / 2 + 0.02, 0.003));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff1c2, transparent: true, depthWrite: false, opacity: 0.55 }));
  halo.scale.set(2.2, 1.3, 1);
  halo.position.set(0, 2.66, D / 2 - 0.05);
  g.add(halo);
  const light = new THREE.PointLight(0xfff1c2, 3, 4, 1.5);
  light.position.set(0, 2.2, D / 2 + 0.4);
  g.add(light);
  // Unlit until the reveal (beat prop `subway_lit`): dim sign, no glow
  g.userData.setLit = (on) => {
    sign.material.color.setHex(on ? 0xffffff : 0x3a4060);
    halo.visible = on;
    light.visible = on;
  };
  return g;
}

export function buildSeoulStreet(scene) {
  const glowTex = glowTexture();
  scene.add(plane(40, 22, nightSkyTexture(), { y: 6.5, z: -16 }));
  const far = plane(36, 7.5, skylineTexture(13, '#2e2a5e', '#f7d58a', 0.18), { y: 2.6, z: -13 });
  far.material.transparent = true;
  far.material.depthWrite = false;
  scene.add(far);
  // The building: brick facade, 4 floors, café front on the ground floor
  const facade = plane(4.6, 10, brickTexture(), { x: 0.2, y: 5, z: BACK_Z - 0.05, basic: false });
  scene.add(facade);
  const windows = plane(4.0, 7.2, facadeWindowsTexture(), { x: 0.2, y: 6.4, z: BACK_Z });
  windows.material.transparent = true;
  scene.add(windows);
  for (const sx of [-1, 1]) scene.add(box(0.2, 10, 0.3, 0x57534e, 0.2 + sx * 2.3, 5, BACK_Z, 0.003));
  // Café front (closed): dark glass, unlit sign, shutter half down
  scene.add(box(3.2, 2.5, 0.12, 0x3b2a1a, -0.3, 1.25, BACK_Z + 0.05));
  const glassFront = box(2.9, 2.0, 0.04, 0x1a2238, -0.3, 1.1, BACK_Z + 0.12, 0.002);
  glassFront.material = flatMat(0x1a2238);
  scene.add(glassFront);
  const shutter = plane(2.9, 0.9, canvasTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6b7280';
    for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 2);
  }), { x: -0.3, y: 1.7, z: BACK_Z + 0.15, basic: false });
  scene.add(shutter);
  // Faded shop sign: the same LAN CAFÉ as in grandma's 1996 photo
  const cafeSign = plane(1.8, 0.48, signTexture([['LAN CAFÉ', 92], ['란 카페', 42]], { bg: '#3b2616', fg: '#cbb994', w: 768, h: 200 }), { x: -0.3, y: 2.75, z: BACK_Z + 0.12 });
  scene.add(cafeSign);
  // Entrance to the stairs (right), house number, intercom light
  scene.add(box(0.95, 2.2, 0.1, 0x111827, 1.75, 1.1, BACK_Z + 0.05));
  const entryLight = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.0), flatMat(0xfff4d6));
  entryLight.position.set(1.75, 1.05, BACK_Z + 0.11);
  scene.add(entryLight);
  const num = plane(0.42, 0.24, signTexture([['37', 120]], { bg: '#1d4ed8', w: 256, h: 150 }), { x: 1.75, y: 2.45, z: BACK_Z + 0.12 });
  scene.add(num);
  // Streetlight with a warm pool where Mr. Park waits
  const pole = inked(new THREE.CylinderGeometry(0.05, 0.06, 4.2, 10), 0x374151, { outline: 0.004 });
  pole.position.set(2.6, 2.1, -0.9);
  scene.add(pole);
  const arm = inked(new THREE.BoxGeometry(0.9, 0.06, 0.08), 0x374151, { outline: 0.003 });
  arm.position.set(2.2, 4.15, -0.9);
  scene.add(arm);
  const head = inked(new THREE.BoxGeometry(0.4, 0.1, 0.22), 0x1f2937, { outline: 0.003 });
  head.position.set(1.85, 4.08, -0.9);
  scene.add(head);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffcf80, transparent: true, depthWrite: false, opacity: 0.9 }));
  halo.scale.set(1.6, 1.6, 1);
  halo.position.set(1.85, 3.95, -0.85);
  scene.add(halo);
  const pool = new THREE.SpotLight(0xffc98a, 18, 9, 0.6, 0.55, 1.3);
  pool.position.set(1.85, 4.0, -0.9);
  pool.target.position.set(1.2, 0, 0.3);
  scene.add(pool, pool.target);
  // Electric pole + wires, trash bags at the curb, a scooter, convenience store glow at the left
  const epole = inked(new THREE.CylinderGeometry(0.09, 0.11, 6, 10), 0x6b7280, { outline: 0.004 });
  epole.position.set(-2.9, 3, -1.7);
  scene.add(epole);
  powerLines(scene, new THREE.Vector3(-2.9, 5.6, -1.7), new THREE.Vector3(8, 5.2, -3), 4, 0.5);
  powerLines(scene, new THREE.Vector3(-2.9, 5.5, -1.7), new THREE.Vector3(-9, 5.0, -2), 4, 0.4);
  // Curb clutter (trash bags, scooter): cleared when the subway entrance stands there
  const curb = new THREE.Group();
  for (const [x, z, s, c] of [[-2.4, -1.4, 1, 0xf8fafc], [-2.05, -1.55, 0.8, 0x1f2937], [-2.7, -1.15, 0.7, 0xf8fafc]]) {
    const bag = inked(new THREE.SphereGeometry(0.28, 14, 10), c, { outline: 0.004 });
    bag.scale.set(s, s * 0.85, s);
    bag.position.set(x, 0.22 * s, z);
    curb.add(bag);
  }
  const scooter = createMotorbike(0xf8fafc);
  scooter.scale.setScalar(0.85);
  scooter.position.set(-1.6, 0, -1.6);
  scooter.rotation.y = -0.2;
  curb.add(scooter);
  scene.add(curb);
  const subway = buildSubwayExit(glowTex);
  subway.position.set(SUBWAY_EXIT.x, 0, SUBWAY_EXIT.z);
  scene.add(subway);
  const store = plane(2.4, 2.4, canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(120,220,255,0)');
    g.addColorStop(1, 'rgba(120,220,255,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }), { x: -4.4, y: 1.2, z: -1.0 });
  store.material.transparent = true;
  store.rotation.y = 0.9;
  scene.add(store);
  // Soft warm fill from the shop windows across the street, so faces outside the lamp pool read
  const shopFill = new THREE.PointLight(0xffe0c2, 2.2, 6, 1.4);
  shopFill.position.set(-0.9, 2.0, 2.0);
  scene.add(shopFill);
  const coolLight = new THREE.PointLight(0x7dd3fc, 2.5, 6, 1.5);
  coolLight.position.set(-4, 1.5, -0.5);
  scene.add(coolLight);
  floorPlane(scene, canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3a3d4a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 300; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }, { repeat: [8, 7] }));
  return {
    update({ props = [] } = {}) {
      subway.visible = props.includes('subway_exit');
      subway.userData.setLit(props.includes('subway_lit'));
      curb.visible = !subway.visible;
    },
    lighting: {
      background: 0x141a45,
      hemi: { sky: 0xb8c0ff, ground: 0x4a4368, intensity: 1.6 },
      key: { color: 0xe2e7ff, intensity: 1.5, position: [-2.6, 5.2, 4.2] },
      fill: { color: 0xffc58a, intensity: 0.8, position: [3, 2.5, 3] },
      palettes: {
        neutral: { key: 0xd4dcff, hemi: 0xaab4ff, accent: 0xffb36b, accentPower: 0 },
        sad: { key: 0x9fb0e6, hemi: 0x7d88c4, accent: 0x6b8cff, accentPower: 1.5 },
        error: { key: 0xffc2cc, hemi: 0xc7a3c8, accent: 0xff3b5c, accentPower: 4.0 },
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Stairwell: narrow stairs rising to the right, no lift. Step height = STAIR_RISE per STAIR_RUN.
// Actors on the stairs use y = stairHeight(x).
// ---------------------------------------------------------------------------------------------
export const STAIR_RUN = 0.4;
export const STAIR_RISE = 0.17;
export const STAIR_X0 = -2.0;
export function stairHeight(x) {
  return Math.max(0, Math.min(12, Math.floor((x - STAIR_X0) / STAIR_RUN) + 1)) * STAIR_RISE;
}

export function buildStairwell(scene) {
  // Wall 16 x 8 m (x -8..8, y 0..8): mint dado that climbs with the stairs, cream above
  const wallTex = canvasTexture(1024, 512, (ctx, w, h) => {
    const X = (x) => ((x + 8) / 16) * w;
    const Y = (y) => h - (y / 8) * h;
    ctx.fillStyle = '#e9e2d2';
    ctx.fillRect(0, 0, w, h);
    const top = 12 * STAIR_RISE;
    const dado = (x) => Math.max(0, Math.min(top, ((x - STAIR_X0) / (12 * STAIR_RUN)) * top)) + 1.0;
    ctx.fillStyle = '#7fb8a4';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = -8; x <= 8; x += 0.25) ctx.lineTo(X(x), Y(dado(x)));
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.strokeStyle = '#4f8f79';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = -8; x <= 8; x += 0.25) ctx[x === -8 ? 'moveTo' : 'lineTo'](X(x), Y(dado(x)));
    ctx.stroke();
    // scuffs and a water stain
    ctx.fillStyle = 'rgba(90,80,60,0.08)';
    for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % w, (i * 53) % (h * 0.7), 40, 4);
    ctx.fillStyle = 'rgba(120,100,60,0.12)';
    ctx.beginPath();
    ctx.ellipse(X(1.4), Y(5.6), 60, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  const wall = plane(16, 8, wallTex, { y: 4, z: -0.95, basic: false });
  scene.add(wall);
  // Ceiling above the flight
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 3), toonMat(0xd6d0c2));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 4.6, 0.4);
  scene.add(ceil);
  // Steps
  for (let i = 0; i < 12; i++) {
    const x = STAIR_X0 + i * STAIR_RUN + STAIR_RUN / 2;
    const h = (i + 1) * STAIR_RISE;
    const step = inked(new THREE.BoxGeometry(STAIR_RUN, h, 1.7), 0xbfb8ad, { outline: 0.004, matOpts: { map: concreteTexture() } });
    step.position.set(x, h / 2, -0.05);
    scene.add(step);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 1.7), flatMat(0x57534e));
    nosing.position.set(x - STAIR_RUN / 2 + 0.03, h + 0.005, -0.05);
    scene.add(nosing);
  }
  // Top landing
  scene.add(box(4, 12 * STAIR_RISE, 1.7, 0xbfb8ad, STAIR_X0 + 12 * STAIR_RUN + 2, (12 * STAIR_RISE) / 2, -0.05));
  // Handrail on the wall, parallel to the stairs
  const len = 12 * STAIR_RUN;
  const rail = inked(new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(len, 12 * STAIR_RISE), 8), 0x8b5a2b, { outline: 0.003 });
  rail.rotation.z = Math.PI / 2 - Math.atan2(12 * STAIR_RISE, len);
  rail.position.set(STAIR_X0 + len / 2, 0.95 + (12 * STAIR_RISE) / 2, -0.85);
  scene.add(rail);
  // Fluorescent tube, floor sign, meter boxes, flyers, small window
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.08), flatMat(0xf0fbff));
  tube.position.set(0.6, 4.2, -0.85);
  scene.add(tube);
  const tubeLight = new THREE.PointLight(0xe8f6ff, 2.5, 7, 1.6);
  tubeLight.position.set(0.6, 3.9, -0.3);
  scene.add(tubeLight);
  const floorSign = plane(0.5, 0.36, signTexture([['3F', 130]], { bg: '#ef4444', w: 256, h: 180 }), { x: 2.2, y: 3.4, z: -0.93 });
  scene.add(floorSign);
  for (let i = 0; i < 3; i++) scene.add(box(0.34, 0.44, 0.1, 0xd6d3d1, -2.6 + i * 0.42, 2.0, -0.9, 0.003));
  for (const [x, y, c, r] of [[-0.4, 2.1, '#fde68a', 0.08], [0.0, 2.35, '#bfdbfe', -0.06], [-0.15, 1.85, '#fecaca', 0.04]]) {
    const flyer = plane(0.28, 0.36, signTexture([['원룸', 60], ['010-', 44]], { bg: c, fg: '#1f2937', w: 160, h: 200 }), { x, y, z: -0.92 });
    flyer.rotation.z = r;
    scene.add(flyer);
  }
  const win = plane(0.7, 0.7, gradientSky([[0, '#141a45'], [1, '#3b3a7a']]), { x: 2.9, y: 3.9, z: -0.93 });
  scene.add(win);
  scene.add(box(0.8, 0.8, 0.04, 0xe5e7eb, 2.9, 3.9, -0.95, 0.003));
  floorPlane(scene, concreteTexture());
  return {
    update() {},
    lighting: {
      background: 0x1d2433,
      hemi: { sky: 0xe3ecf5, ground: 0x6b7280, intensity: 1.15 },
      key: { color: 0xeaf2fb, intensity: 1.1, position: [1.0, 5.0, 4.0] },
      fill: { color: 0xc7d2fe, intensity: 0.5, position: [-3, 2.5, 3] },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Café after closing: dark room, one desk lamp, and the framed photo on the table
// ---------------------------------------------------------------------------------------------
export function addCafeNight(scene) {
  // Night outside the big window
  const night = plane(1.7, 1.9, nightSkyTexture(), { x: 0.05, y: 2.25, z: BACK_Z + 0.03 });
  scene.add(night);
  // Framed photo standing on the round table, facing the camera
  const frame = new THREE.Group();
  frame.position.set(0.18, 1.08, 0.62);
  frame.rotation.y = -0.15;
  const border = inked(new THREE.BoxGeometry(0.42, 0.33, 0.03), 0x6b4423, { outline: 0.004 });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.27), flatMat(0xffffff, { map: oldPhotoTexture() }));
  pic.position.z = 0.017;
  frame.add(border, pic);
  frame.rotation.x = -0.12;
  scene.add(frame);
  // Desk lamp
  const lamp = new THREE.Group();
  lamp.position.set(-0.22, 0.98, 0.5);
  const base = inked(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 14), 0x1f2937, { outline: 0.003 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), flatMat(0x1f2937));
  stem.position.y = 0.17;
  const shade = inked(new THREE.ConeGeometry(0.11, 0.13, 16, 1, true), 0x166534, { outline: 0.003, matOpts: { side: THREE.DoubleSide } });
  shade.position.set(0.04, 0.34, 0);
  shade.rotation.z = -0.5;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flatMat(0xfff1c2));
  bulb.position.set(0.06, 0.31, 0);
  lamp.add(base, stem, shade, bulb);
  scene.add(lamp);
  const warm = new THREE.PointLight(0xffc27a, 7, 4.5, 1.6);
  warm.position.set(-0.05, 1.35, 0.7);
  scene.add(warm);
  return {
    lighting: {
      background: 0x101425,
      hemi: { sky: 0x4a5380, ground: 0x241c2a, intensity: 0.75 },
      key: { color: 0x8a96c8, intensity: 0.55, position: [-2.6, 5.2, 4.2] },
      fill: { color: 0xffb36b, intensity: 0.9, position: [1.5, 1.6, 2.5] },
      palettes: {
        neutral: { key: 0x8a96c8, hemi: 0x4a5380, accent: 0xffb36b, accentPower: 0 },
        sad: { key: 0x7d88c4, hemi: 0x3c4470, accent: 0xffa860, accentPower: 1.6 },
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Care home room (bà Lan): bed on the left, bedside table with the LAN CAFÉ photo, wheelchair by
// the window, wall handrail. Afternoon light. Floor plan in stage_layout.json ("care_home").
// ---------------------------------------------------------------------------------------------
export const WHEELCHAIR_AT = { x: 0.42, z: -1.25, rot: -0.35 };

function createWheelchair() {
  const g = new THREE.Group();
  const metal = 0x9ca3af;
  g.add(box(0.46, 0.06, 0.44, 0x334155, 0, 0.38, 0, 0.003)); // seat
  g.add(box(0.46, 0.5, 0.05, 0x334155, 0, 0.66, -0.23, 0.003)); // backrest
  for (const sx of [-1, 1]) {
    const wheel = inked(new THREE.TorusGeometry(0.27, 0.025, 8, 28), 0x1f2937, { outline: 0.003 });
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(sx * 0.27, 0.29, -0.04);
    g.add(wheel);
    const rim = inked(new THREE.TorusGeometry(0.22, 0.01, 6, 24), metal, { outline: 0 });
    rim.rotation.y = Math.PI / 2;
    rim.position.set(sx * 0.3, 0.29, -0.04);
    g.add(rim);
    const caster = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), 0x1f2937, { outline: 0.002 });
    caster.rotation.z = Math.PI / 2;
    caster.position.set(sx * 0.2, 0.05, 0.26);
    g.add(caster);
    g.add(box(0.03, 0.03, 0.4, metal, sx * 0.25, 0.55, 0.0, 0.002)); // armrest
    g.add(box(0.03, 0.42, 0.03, metal, sx * 0.21, 0.22, 0.3, 0.002)); // leg rest bar
    const handle = inked(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), 0x111827, { outline: 0.002 });
    handle.rotation.x = Math.PI / 2;
    handle.position.set(sx * 0.2, 0.92, -0.32);
    g.add(handle);
  }
  g.add(box(0.4, 0.025, 0.16, 0x334155, 0, 0.1, 0.42, 0.002)); // footrest
  return g;
}

export function buildCareHome(scene) {
  const wall = plane(16, 8, canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dcefe6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 10, h);
  }), { y: 4, z: BACK_Z, basic: false });
  scene.add(wall);
  scene.add(box(16, 1.0, 0.05, 0xc8b79a, 0, 0.5, BACK_Z + 0.03, 0.002)); // wainscot
  // handrail along the wall (care home)
  scene.add(box(16, 0.05, 0.06, 0xa16207, 0, 0.92, BACK_Z + 0.1, 0.002));
  // window with an afternoon tree outside
  const view = plane(1.6, 1.5, canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9fd2f5');
    g.addColorStop(1, '#fde7c2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5b8f3a';
    for (const [x, y, r] of [[70, 150, 70], [150, 120, 80], [210, 170, 60]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(140, 180, 18, 80);
  }), { x: 0.55, y: 2.05, z: BACK_Z + 0.02 });
  scene.add(view);
  for (const [w, h, x, y] of [[1.74, 0.08, 0.55, 2.8], [1.74, 0.1, 0.55, 1.3], [0.08, 1.6, -0.27, 2.05], [0.08, 1.6, 1.37, 2.05], [0.05, 1.5, 0.55, 2.05]]) {
    scene.add(box(w, h, 0.06, 0xf8fafc, x, y, BACK_Z + 0.05, 0.003));
  }
  for (const sx of [-1, 1]) scene.add(box(0.36, 1.8, 0.04, 0xf5d0a9, 0.55 + sx * 1.02, 2.0, BACK_Z + 0.08, 0.002)); // curtains
  // calendar
  scene.add(plane(0.5, 0.62, signTexture([['10', 120], ['THÁNG', 40]], { bg: '#ffffff', fg: '#dc2626', w: 256, h: 320 }), { x: 2.2, y: 2.3, z: BACK_Z + 0.03 }));
  // bed
  const bed = new THREE.Group();
  bed.position.set(-1.95, 0, -1.6);
  bed.add(box(1.05, 0.42, 1.9, 0xe5e7eb, 0, 0.21, 0, 0.004));
  bed.add(box(1.0, 0.14, 1.85, 0xffffff, 0, 0.49, 0, 0.003));
  bed.add(box(1.02, 0.08, 1.15, 0x93c5fd, 0, 0.58, 0.35, 0.003)); // blanket
  bed.add(box(0.6, 0.12, 0.3, 0xf8fafc, 0, 0.62, -0.72, 0.003)); // pillow
  bed.add(box(1.1, 0.95, 0.06, 0xd6c4a8, 0, 0.48, -0.96, 0.003)); // headboard
  scene.add(bed);
  // bedside table with flowers and the LAN CAFÉ photo (she kept it too)
  scene.add(box(0.45, 0.6, 0.4, 0xd6c4a8, -0.95, 0.3, -2.05, 0.003));
  const frame = new THREE.Group();
  frame.position.set(-1.02, 0.74, -2.0);
  frame.rotation.y = 0.35;
  frame.add(box(0.26, 0.2, 0.025, 0x6b4a2b, 0, 0, 0, 0.003));
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), flatMat(0xffffff, { map: oldPhotoTexture() }));
  pic.position.z = 0.014;
  frame.add(pic);
  scene.add(frame);
  const vase = inked(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 12), 0xf8fafc, { outline: 0.003 });
  vase.position.set(-0.82, 0.68, -2.1);
  scene.add(vase);
  for (const [dx, c] of [[-0.03, 0xf472b6], [0.03, 0xfacc15], [0, 0xf97316]]) {
    const fl = inked(new THREE.SphereGeometry(0.04, 10, 8), c, { outline: 0.002 });
    fl.position.set(-0.82 + dx, 0.82 + Math.abs(dx) * 0.6, -2.1);
    scene.add(fl);
  }
  // wheelchair by the window
  const chair = createWheelchair();
  chair.position.set(WHEELCHAIR_AT.x, 0, WHEELCHAIR_AT.z);
  chair.rotation.y = WHEELCHAIR_AT.rot;
  scene.add(chair);
  const plantPot = pot(0x9a3412, 0x2f855a, 1.4);
  plantPot.position.set(2.45, 0, -1.85);
  scene.add(plantPot);
  floorPlane(scene, tileTexture('#e7dccb', '#ddd0bb', '#c8b79a', 8));
  const sun = new THREE.PointLight(0xffd59e, 4, 5, 1.4);
  sun.position.set(0.6, 2.2, -1.2);
  scene.add(sun);
  return {
    update() {},
    lighting: {
      background: 0xdbe7e0,
      hemi: { sky: 0xfff6e6, ground: 0xb9a98e, intensity: 1.55 },
      key: { color: 0xffe2b8, intensity: 1.9, position: [2.8, 4.6, 3.8] },
      fill: { color: 0xd8e8ff, intensity: 0.55, position: [-3, 2.5, 3] },
      palettes: {
        neutral: { key: 0xffe2b8, hemi: 0xfff6e6, accent: 0xffd59e, accentPower: 0 },
        sad: { key: 0xd6d4e8, hemi: 0xd8dde8, accent: 0x8ea2e8, accentPower: 1.0 },
        romance: { key: 0xffe4d0, hemi: 0xfff0e4, accent: 0xffb38a, accentPower: 1.4 },
      },
    },
  };
}
