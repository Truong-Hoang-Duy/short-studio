import * as THREE from 'three';
import { canvasTexture, clamp01, easeOutBack, flatMat, inked, toonMat } from './toon.js';
import { box, brickTexture, face, facadeTexture, hash, plankTexture, skyTexture, texMat } from './nycWalkup.js';
import { pavingTexture, tree } from './nycEntrance.js';
import { CUP, takeCup } from './cafeItems.js';

// A self-serve café in the US, built all the way round (`us_cafe`), and its street front
// (`us_cafe_front`). World coordinates, cast slot "origin". Guests come in from +z, the counter
// is across the room, staff stand behind it (z < -2), the kitchen door is at the back on the
// right and the iced coffee dispenser stands against the right wall.
export const CAFE = {
  x: 3.9, z0: -3.5, z1: 4.3, ceil: 3.5,
  counter: { z: -1.6, w: 3.2, d: 0.7, top: 1.02 },
  bar: { z: -3.2, w: 3.0, d: 0.5, top: 0.98 },
  station: { x: 3.385, z: 0.9, w: 0.97, d: 2.0, top: 0.92 },
  pos: [0.3, 1.02, -1.5],
  tap: [3.08, 1.36, 1.0],
  kitchen: { x: 2.3, w: 1.1, h: 2.5 },
};
const FONT = '"Be Vietnam Pro", sans-serif';
const trim = { outline: 0.002, shadow: false };
const sign = (w, h, draw) => flatMat(0xffffff, { map: canvasTexture(w, h, (ctx, cw, ch) => {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  draw(ctx, cw, ch);
}) });

function subwayTile(w, h) {
  return canvasTexture(256, 256, (ctx, cw, ch) => {
    ctx.fillStyle = '#cfd8d3';
    ctx.fillRect(0, 0, cw, ch);
    for (let r = 0; r < 8; r++) {
      for (let c = -1; c < 5; c++) {
        ctx.fillStyle = hash(r * 17 + ((c + 4) % 4) * 5 + 2) > 0.75 ? '#eef3ef' : '#f8faf7';
        ctx.fillRect(c * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28);
      }
    }
  }, { repeat: [w, h] });
}

function chalkMenu(title, rows) {
  return sign(640, 480, (ctx, w, h) => {
    ctx.fillStyle = '#233a33';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fde68a';
    ctx.font = `900 74px ${FONT}`;
    ctx.fillText(title, w / 2, 70);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 54px ${FONT}`;
    rows.forEach(([a, b], i) => {
      const y = 170 + i * 82;
      ctx.textAlign = 'left';
      ctx.fillText(a, 48, y);
      ctx.textAlign = 'right';
      ctx.fillText(b, w - 48, y);
    });
  });
}

// The tip question on the point-of-sale tablet
const tipMat = () => sign(640, 440, (ctx, w, h) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 68px ${FONT}`;
  ctx.fillText('Add a tip?', w / 2, 72);
  ['20%', '25%', '30%'].forEach((t, i) => {
    const x = 34 + i * 196;
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.roundRect(x, 138, 180, 186, 26);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 76px ${FONT}`;
    ctx.fillText(t, x + 90, 234);
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('no tip', w - 76, h - 44);
});

// What the cashier sees on the same tablet
const orderMat = () => sign(640, 440, (ctx, w, h) => {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, w, 104);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 58px ${FONT}`;
  ctx.fillText('ORDER', w / 2, 56);
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 56px ${FONT}`;
  ctx.fillText('Iced coffee', w / 2, 190);
  ctx.font = `900 130px ${FONT}`;
  ctx.fillText('$5.00', w / 2, 320);
});

// The far side of the street, seen through the windows or behind the sidewalk
function backdrop(scene, z, { road = true } = {}) {
  const W = 12;
  scene.add(face(W * 2, 3.2, texMat(pavingTexture(W * 2, 3.2)), { y: -0.02, z: z + 1.6, normal: '+y' }));
  if (road) scene.add(face(W * 2, 5, toonMat(0x52565e), { y: -0.08, z: z + 5.7, normal: '+y' }));
  for (let i = -2; i <= 2; i++) {
    const h = 9 + hash(i + 4) * 3;
    const wall = ['#b45c3c', '#8a5a44', '#c08457', '#9a4b32', '#7c4a3a'][i + 2];
    scene.add(face(5, h, flatMat(0xffffff, { map: facadeTexture(i * 3 + 5, { wall }) }), { x: i * 5, y: h / 2, z: z + 8.4, normal: '-z' }));
  }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), flatMat(0xffffff, { map: skyTexture() }));
  sky.position.set(0, 10, z + 24);
  sky.rotation.y = Math.PI;
  scene.add(sky);
}

function plant(h = 1) {
  const g = new THREE.Group();
  const pot = inked(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 16), 0xe2e8f0, { outline: 0.004 });
  pot.position.y = 0.17;
  g.add(pot);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const leaf = inked(new THREE.SphereGeometry(0.16, 12, 8).scale(0.45, 1.5, 0.2), i % 2 ? 0x3f9b57 : 0x2f7d46, { outline: 0.004 });
    leaf.position.set(Math.sin(a) * 0.17, 0.5 + hash(i) * 0.4 * h, Math.cos(a) * 0.17);
    leaf.rotation.set(Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5);
    g.add(leaf);
  }
  return g;
}

function pendant(x, z, y = 2.75) {
  const g = new THREE.Group();
  g.add(box(0.015, CAFE.ceil - y, 0.015, 0x1f2937, 0, (CAFE.ceil - y) / 2, 0, { outline: 0, shadow: false }));
  const shade = inked(new THREE.CylinderGeometry(0.07, 0.24, 0.22, 24, 1, true), 0x0f766e, { outline: 0.004, shadow: false, matOpts: { side: THREE.DoubleSide } });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), flatMat(0xfff3c4));
  bulb.position.y = -0.07;
  g.add(shade, bulb);
  g.position.set(x, y, z);
  return g;
}

export function buildUsCafe(scene) {
  const { x: X, z0, z1, ceil, counter, bar, station, kitchen, tap } = CAFE;
  const D = z1 - z0;
  const zm = (z0 + z1) / 2;
  const cream = toonMat(0xf6e7cf);

  // ---- shell
  scene.add(face(X * 2, D, texMat(plankTexture(X * 2, D, { base: '#c79a6b', dark: '#b98a5b', light: '#d6ad80' })), { z: zm, normal: '+y' }));
  scene.add(face(X * 2, D, flatMat(0xf7efe2), { y: ceil, z: zm, normal: '-y' }));
  // back wall: white tile, with the kitchen doorway on the right
  const kx0 = kitchen.x - kitchen.w / 2;
  const kx1 = kitchen.x + kitchen.w / 2;
  const tile = (a, b, y0, y1) => scene.add(face(b - a, y1 - y0, texMat(subwayTile(b - a, y1 - y0)), { x: (a + b) / 2, y: (y0 + y1) / 2, z: z0 }));
  tile(-X, kx0, 0, ceil);
  tile(kx1, X, 0, ceil);
  tile(kx0, kx1, kitchen.h, ceil);
  scene.add(face(kitchen.w, kitchen.h, toonMat(0xb8c4c9), { x: kitchen.x, y: kitchen.h / 2, z: z0 - 1.2 }));
  scene.add(face(kitchen.w, 1.2, toonMat(0x94a3b8), { x: kitchen.x, z: z0 - 0.6, normal: '+y' }));
  for (const s of [-1, 1]) {
    scene.add(face(1.2, kitchen.h, toonMat(0xcbd5d9), { x: kitchen.x + (s * kitchen.w) / 2, y: kitchen.h / 2, z: z0 - 0.6, normal: s < 0 ? '+x' : '-x' }));
    scene.add(box(0.1, kitchen.h + 0.1, 0.1, 0x0f766e, kitchen.x + s * (kitchen.w / 2 + 0.05), (kitchen.h + 0.1) / 2, z0 + 0.05, trim));
  }
  scene.add(box(kitchen.w, 0.1, 0.1, 0x0f766e, kitchen.x, kitchen.h + 0.05, z0 + 0.05, trim));
  // swing door to the kitchen, with a round window
  const kdoor = new THREE.Group();
  kdoor.position.set(kx1 - 0.02, 0, z0 - 0.04);
  const kmid = -(kitchen.w - 0.04) / 2;
  kdoor.add(box(kitchen.w - 0.08, kitchen.h - 0.06, 0.05, 0x14b8a6, kmid, kitchen.h / 2, 0, { outline: 0 }));
  for (const s of [1, -1]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 28), flatMat(0xe2e8f0));
    const pane = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), flatMat(0xfde9b8));
    for (const m of [ring, pane]) {
      m.position.set(kmid, 1.8, s * 0.04);
      if (s < 0) m.rotation.y = Math.PI;
      kdoor.add(m);
    }
  }
  scene.add(kdoor);
  // side walls: brick on the left, warm cream on the right with a teal dado
  scene.add(face(D, ceil, texMat(brickTexture(D, ceil)), { x: -X, y: ceil / 2, z: zm, normal: '+x' }));
  scene.add(face(D, ceil, cream, { x: X, y: ceil / 2, z: zm, normal: '-x' }));
  scene.add(box(0.03, 0.86, D, 0x2a8f86, X - 0.015, 0.43, zm, { outline: 0, shadow: false }));
  scene.add(box(0.05, 0.05, D, 0xf8fafc, X - 0.025, 0.885, zm, { outline: 0, shadow: false }));
  // front wall: two big windows and a glass door, the street behind them
  const wallZ = (a, b, y0, y1) => scene.add(face(b - a, y1 - y0, cream, { x: (a + b) / 2, y: (y0 + y1) / 2, z: z1, normal: '-z' }));
  const dw = 0.62;
  const dh = 2.65;
  const wx0 = 1.05;
  const wx1 = 3.5;
  wallZ(-X, X, dh, ceil);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-wx1, -wx0] : [wx0, wx1];
    wallZ(a, b, 0, 0.8);
    wallZ(...(s < 0 ? [-X, -wx1] : [wx1, X]), 0, dh);
    wallZ(...(s < 0 ? [-wx0, -dw] : [dw, wx0]), 0, dh);
    for (const x of [a, (a + b) / 2, b]) scene.add(box(0.07, dh - 0.8, 0.07, 0x1f2937, x, (dh + 0.8) / 2, z1 - 0.02, trim));
    for (const y of [0.8, dh]) scene.add(box(b - a + 0.07, 0.07, 0.09, 0x1f2937, (a + b) / 2, y, z1 - 0.02, trim));
    scene.add(box(0.08, dh, 0.08, 0x1f2937, s * dw, dh / 2, z1 - 0.02, trim));
  }
  scene.add(box(dw * 2, 0.08, 0.08, 0x1f2937, 0, dh - 0.04, z1 - 0.02, trim));
  scene.add(box(0.05, 0.5, 0.05, 0xd4a72c, dw - 0.16, 1.15, z1 - 0.06, trim));
  scene.add(face(0.6, 0.3, sign(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText('OPEN', w / 2, h / 2 + 4);
  }), { x: 0, y: 1.9, z: z1 - 0.03, normal: '-z' }));
  backdrop(scene, z1 + 0.1);

  // ---- counter: wood front, pale stone on top
  const cz1 = counter.z + counter.d / 2;
  scene.add(box(counter.w - 0.08, counter.top - 0.06, counter.d - 0.08, 0x8f5a36, 0, (counter.top - 0.06) / 2, counter.z, { outline: 0.005 }));
  scene.add(box(counter.w, 0.06, counter.d, 0xf1ece2, 0, counter.top - 0.03, counter.z, { outline: 0.004 }));
  for (let i = 0; i < 12; i++) scene.add(box(0.2, 0.78, 0.02, i % 2 ? 0xa86c43 : 0x9b6139, -1.43 + i * 0.26, 0.48, cz1 - 0.028, trim));
  scene.add(box(counter.w - 0.06, 0.1, 0.03, 0x3f2614, 0, 0.05, cz1 - 0.02, trim));
  // pastry case on the left end
  const pastry = new THREE.Group();
  pastry.position.set(-1.12, counter.top, counter.z);
  pastry.add(box(0.78, 0.04, 0.5, 0x1f2937, 0, 0.02, 0, trim), box(0.78, 0.03, 0.5, 0x1f2937, 0, 0.45, 0, trim));
  pastry.add(box(0.72, 0.015, 0.44, 0xe2e8f0, 0, 0.23, 0, { outline: 0, shadow: false }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pastry.add(box(0.025, 0.42, 0.025, 0x1f2937, sx * 0.375, 0.23, sz * 0.235, { outline: 0, shadow: false }));
  for (let i = 0; i < 8; i++) {
    const top = i > 3;
    const bun = i % 2
      ? inked(new THREE.TorusGeometry(0.055, 0.028, 10, 18).rotateX(Math.PI / 2), top ? 0xf472b6 : 0x7c4a25, { outline: 0.003, shadow: false })
      : inked(new THREE.SphereGeometry(0.065, 14, 10).scale(1.15, 0.7, 0.9), 0xe0a04a, { outline: 0.003, shadow: false });
    bun.position.set(-0.27 + (i % 4) * 0.18, top ? 0.27 : 0.08, 0.07);
    pastry.add(bun);
  }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.4, 0.47), new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.16, depthWrite: false }));
  glass.position.y = 0.235;
  pastry.add(glass);
  scene.add(pastry);
  // stack of empty cups by the till
  for (let i = 0; i < 4; i++) {
    const c = takeCup();
    c.position.set(1.2, counter.top + CUP.h / 2 + 0.01 + i * 0.05, counter.z - 0.08);
    scene.add(c);
  }

  // point of sale: a tablet on a round base that swivels from the staff side to the guest
  const pos = new THREE.Group();
  pos.position.set(...CAFE.pos);
  const foot = inked(new THREE.CylinderGeometry(0.11, 0.13, 0.03, 24), 0x334155, { outline: 0.003 });
  foot.position.y = 0.015;
  const head = new THREE.Group();
  head.position.y = 0.14;
  const slab = new THREE.Group();
  slab.rotation.x = -0.62;
  slab.add(box(0.46, 0.33, 0.03, 0x1e293b, 0, 0, 0, { outline: 0.004 }));
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.289), tipMat());
  const tipScreen = lcd.material;
  const orderScreen = orderMat();
  lcd.position.z = 0.018;
  slab.add(lcd);
  head.add(slab);
  pos.add(foot, box(0.05, 0.12, 0.05, 0x334155, 0, 0.07, 0, trim), head);
  scene.add(pos);

  // ---- back bar: espresso machine, shelves with cups, menu boards
  scene.add(box(bar.w, bar.top, bar.d, 0x2a8f86, 0, bar.top / 2, bar.z, { outline: 0.005 }));
  scene.add(box(bar.w + 0.06, 0.05, bar.d + 0.03, 0xf1ece2, 0, bar.top + 0.025, bar.z, { outline: 0.003 }));
  for (let i = 0; i < 4; i++) scene.add(box(0.64, 0.62, 0.015, 0x237a72, -1.1 + i * 0.735, 0.5, bar.z + bar.d / 2 + 0.01, trim));
  const m = new THREE.Group();
  m.position.set(-0.55, bar.top + 0.05, bar.z);
  m.add(box(0.95, 0.12, 0.42, 0x334155, 0, 0.06, 0), box(0.95, 0.3, 0.2, 0xdc2626, 0, 0.27, -0.1), box(0.95, 0.15, 0.42, 0xdc2626, 0, 0.49, 0), box(0.95, 0.03, 0.42, 0xe2e8f0, 0, 0.58, 0, trim));
  for (const x of [-0.25, 0.25]) {
    m.add(box(0.1, 0.06, 0.1, 0xcbd5e1, x, 0.385, 0.1, trim), box(0.03, 0.03, 0.16, 0x1f2937, x, 0.365, 0.2, trim));
    const mug = inked(new THREE.CylinderGeometry(0.045, 0.038, 0.07, 14), 0xffffff, { outline: 0.002, shadow: false });
    mug.position.set(x, 0.157, 0.1);
    m.add(mug);
  }
  scene.add(m);
  const grinder = new THREE.Group();
  grinder.position.set(0.35, bar.top + 0.05, bar.z);
  const hopper = inked(new THREE.CylinderGeometry(0.12, 0.07, 0.2, 18), 0x7c4a25, { outline: 0.003, shadow: false });
  hopper.position.y = 0.45;
  grinder.add(box(0.2, 0.35, 0.24, 0x1f2937, 0, 0.175, 0), hopper);
  scene.add(grinder);
  for (const [k, y] of [1.86, 2.22].entries()) {
    scene.add(box(2.7, 0.04, 0.24, 0x8f5a36, -0.05, y, z0 + 0.13, { outline: 0.003 }));
    for (let i = 0; i < 12; i++) {
      const c = inked(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), [0xf8fafc, 0xfacc15, 0x14b8a6, 0xf8fafc, 0xf97316][(i + k * 2) % 5], { outline: 0.0025, shadow: false });
      c.position.set(-1.28 + i * 0.224, y + 0.082, z0 + 0.13);
      scene.add(c);
    }
  }
  [
    chalkMenu('COFFEE', [['Iced coffee', '$5'], ['Latte', '$6'], ['Cold brew', '$6']]),
    chalkMenu('BAKERY', [['Croissant', '$4'], ['Donut', '$3'], ['Muffin', '$4']]),
  ].forEach((mat, i) => {
    const x = -0.72 + i * 1.36;
    scene.add(box(1.26, 0.92, 0.04, 0x6b4226, x, 2.92, z0 + 0.05, { outline: 0.004, shadow: false }));
    scene.add(face(1.18, 0.84, mat, { x, y: 2.92, z: z0 + 0.08 }));
  });
  for (const x of [-1.75, 1.75]) scene.add(pendant(x, counter.z + 0.1, 2.95));
  for (const z of [-0.4, 1.8]) scene.add(pendant(-2.6, z, 2.8));

  // ---- self-serve station on the right
  const sx0 = station.x - station.w / 2;
  scene.add(box(station.w, station.top - 0.05, station.d, 0x8f5a36, station.x, (station.top - 0.05) / 2, station.z, { outline: 0.005 }));
  scene.add(box(station.w + 0.04, 0.05, station.d + 0.04, 0xf1ece2, station.x, station.top - 0.025, station.z, { outline: 0.004 }));
  for (let i = 0; i < 3; i++) scene.add(box(0.015, 0.66, 0.58, 0xa86c43, sx0 - 0.008, 0.46, station.z - 0.64 + i * 0.64, trim));
  const tank = new THREE.Group();
  tank.position.set(3.52, station.top, tap[2]);
  const baseT = inked(new THREE.CylinderGeometry(0.2, 0.22, 0.26, 26), 0x334155, { outline: 0.004 });
  baseT.position.y = 0.13;
  const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.5, 26), flatMat(0x5b2f16));
  brew.position.y = 0.52;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.66, 26, 1, true), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.14, depthWrite: false }));
  shell.position.y = 0.6;
  const lid = inked(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 26), 0xe2e8f0, { outline: 0.004 });
  lid.position.y = 0.955;
  const knob = inked(new THREE.SphereGeometry(0.045, 14, 10), 0x334155, { outline: 0.003 });
  knob.position.y = 1.02;
  tank.add(baseT, brew, shell, lid, knob);
  for (let i = 0; i < 6; i++) {
    const ice = inked(new THREE.BoxGeometry(0.09, 0.09, 0.09), 0xdbeafe, { outline: 0.003, shadow: false });
    ice.position.set(Math.sin(i * 1.05) * 0.1, 0.78 + (i % 2) * 0.03, Math.cos(i * 1.05) * 0.1);
    ice.rotation.set(i, i * 0.6, 0.4);
    tank.add(ice);
  }
  scene.add(tank);
  // tap and lever (the lever tips toward the guest when pulled)
  const tapG = new THREE.Group();
  tapG.position.set(...tap);
  tapG.add(box(0.28, 0.045, 0.045, 0xcbd5e1, 0.13, 0, 0, trim), box(0.045, 0.1, 0.045, 0xcbd5e1, 0, -0.03, 0, trim));
  const lever = new THREE.Group();
  lever.position.y = 0.025;
  const ball = inked(new THREE.SphereGeometry(0.035, 14, 10), 0xdc2626, { outline: 0.003, shadow: false });
  ball.position.y = 0.14;
  lever.add(box(0.025, 0.13, 0.025, 0x1f2937, 0, 0.065, 0, trim), ball);
  tapG.add(lever);
  scene.add(tapG);
  // sign over the station, ice bucket, napkins
  scene.add(box(0.04, 0.62, 1.7, 0x0f766e, X - 0.03, 2.86, station.z, { outline: 0.004, shadow: false }));
  scene.add(face(1.62, 0.54, sign(960, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 138px ${FONT}`;
    ctx.fillText('SELF-SERVE', w / 2, 118);
    ctx.fillStyle = '#fde68a';
    ctx.font = `800 82px ${FONT}`;
    ctx.fillText('ICED COFFEE', w / 2, 244);
  }), { x: X - 0.055, y: 2.86, z: station.z, normal: '-x' }));
  const bucket = inked(new THREE.CylinderGeometry(0.16, 0.13, 0.2, 22), 0xcbd5e1, { outline: 0.004 });
  bucket.position.set(3.55, station.top + 0.1, 1.55);
  scene.add(bucket);
  for (let i = 0; i < 7; i++) {
    const ice = inked(new THREE.BoxGeometry(0.075, 0.075, 0.075), 0xe0f2fe, { outline: 0.003, shadow: false });
    ice.position.set(3.55 + Math.sin(i * 2.1) * 0.08, station.top + 0.21 + (i === 6 ? 0.05 : 0), 1.55 + Math.cos(i * 2.1) * 0.08);
    ice.rotation.set(i * 0.8, i, 0.2);
    scene.add(ice);
  }
  scene.add(box(0.2, 0.12, 0.2, 0xffffff, 3.62, station.top + 0.06, 0.16, { outline: 0.003 }));

  // what the story does to the station
  const myCup = takeCup({ full: true });
  myCup.position.set(3.14, station.top + CUP.h / 2 + 0.01, 0.5);
  scene.add(myCup);
  const spill = new THREE.Group();
  for (const [dx, dz, r] of [[0, 0, 0.13], [-0.02, -0.17, 0.08], [0.03, 0.2, 0.09], [0.06, -0.3, 0.045], [-0.05, 0.33, 0.04]]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 22), flatMat(0x6b3a1c));
    p.rotation.x = -Math.PI / 2;
    p.position.set(3.12 + dx, station.top + 0.004, tap[2] + dz);
    spill.add(p);
  }
  scene.add(spill);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 1, 10), flatMat(0x6b3a1c));
  scene.add(stream);
  const drops = [];
  for (let i = 0; i < 26; i++) {
    const d = inked(new THREE.SphereGeometry(0.018 + hash(i) * 0.02, 8, 6), 0x6b3a1c, { outline: 0.002, shadow: false });
    scene.add(d);
    drops.push(d);
  }

  // ---- tables by the brick wall, pictures, plants
  for (const z of [-0.2, 1.6]) {
    const t = new THREE.Group();
    t.position.set(-2.6, 0, z);
    const top = inked(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 30), 0xf1ece2, { outline: 0.005 });
    top.position.y = 0.76;
    const leg = inked(new THREE.CylinderGeometry(0.035, 0.035, 0.74, 10), 0x1f2937, { outline: 0.003 });
    leg.position.y = 0.37;
    const ft = inked(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 20), 0x1f2937, { outline: 0.003 });
    ft.position.y = 0.015;
    const c = takeCup({ full: true });
    c.position.set(0.1, 0.79 + CUP.h / 2, 0.08);
    t.add(top, leg, ft, c);
    scene.add(t);
  }
  for (const [z, a, b] of [[-0.6, '#facc15', '#f97316'], [0.7, '#14b8a6', '#fde68a'], [2.0, '#f472b6', '#4f46e5']]) {
    scene.add(box(0.04, 1.0, 0.76, 0x1f2937, -X + 0.03, 1.95, z, { outline: 0.003, shadow: false }));
    scene.add(face(0.68, 0.92, sign(256, 340, (ctx, w, h) => {
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.arc(w / 2, 130, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b;
      ctx.fillRect(60, 190, w - 120, 96);
    }), { x: -X + 0.06, y: 1.95, z, normal: '+x' }));
  }
  for (const [x, z, h] of [[-3.3, 3.6, 1.3], [3.35, 3.5, 1.2], [-3.3, -2.9, 1.1]]) {
    const p = plant(h);
    p.position.set(x, 0, z);
    scene.add(p);
  }

  // how far the lever is pulled (0..1) at `t` seconds into the beat
  const pull = (beat, t) => {
    let a = 0;
    for (const t0 of beat.dispenser?.pull_at || []) {
      const dt = t - t0;
      const hold = beat.dispenser.pour ? beat.dispenser.pour[1] - t0 : 0.35;
      a = Math.max(a, clamp01(dt / 0.14) * (1 - clamp01((dt - hold) / 0.18)));
    }
    return a;
  };
  return {
    points: {
      pos: [CAFE.pos[0], CAFE.pos[1] + 0.15, CAFE.pos[2] + 0.05],
      dispenser: [tap[0], tap[1] + 0.05, tap[2]],
      menu: [0, 2.9, z0],
    },
    grips(beat, t) {
      const a = pull(beat, t) * 0.75;
      return {
        // hovering just over the tiny "no tip" button, creeping closer, never touching
        pos_no_tip: [CAFE.pos[0] + 0.17, CAFE.pos[1] + 0.21 - 0.035 * clamp01((t - 0.3) / 0.9), CAFE.pos[2] + 0.2],
        pos_tip_20: [CAFE.pos[0] - 0.13, CAFE.pos[1] + 0.22, CAFE.pos[2] + 0.12],
        dispenser_lever: [tap[0] - 0.14 * Math.sin(a) - 0.03, tap[1] + 0.055 + 0.14 * Math.cos(a), tap[2]],
        dispenser_cup: [tap[0] - 0.115, tap[1] - 0.24, tap[2] - 0.02],
      };
    },
    update({ beatLocalTime: t = 0, beat = {} }) {
      // `"pos_screen": { "facing": "customer|staff", "turn_at": 0.05 }`
      const ps = beat.pos_screen || {};
      let yaw = ps.facing === 'customer' ? 0 : Math.PI;
      if (typeof ps.turn_at === 'number') yaw = Math.PI * (1 - easeOutBack(clamp01((t - ps.turn_at) / 0.4), 1.3));
      head.rotation.y = yaw;
      lcd.material = ps.facing === 'customer' || typeof ps.turn_at === 'number' ? tipScreen : orderScreen;

      // `"kitchen_door": { "open_at": 0 }`: swings toward the room and flaps shut
      const kt = beat.kitchen_door ? t - (beat.kitchen_door.open_at || 0) : -1;
      kdoor.rotation.y = kt > 0 ? 1.15 * Math.exp(-kt * 1.5) * Math.cos(kt * 4.2) : 0;

      // `"dispenser": { pull_at: [..], spurt_at, spurt_dur, spill_at, spill_wiped: [from, to], pour: [from, to] }`
      const dp = beat.dispenser || {};
      lever.rotation.z = pull(beat, t) * 0.75;
      const yT = tap[1] - 0.08;
      const yCup = tap[1] - 0.24;
      stream.visible = Boolean(dp.pour && t >= dp.pour[0] && t <= dp.pour[1]);
      stream.scale.y = yT - yCup;
      stream.position.set(tap[0], (yT + yCup) / 2, tap[2]);
      const sAge = typeof dp.spurt_at === 'number' ? t - dp.spurt_at : -1;
      drops.forEach((d, i) => {
        const dt = sAge - (i / drops.length) * (dp.spurt_dur || 0.7);
        const a = hash(i + 7) * Math.PI * 2;
        const v = 0.5 + hash(i + 21) * 0.8;
        const y = yT + (0.9 + hash(i + 3) * 1.1) * dt - 4.9 * dt * dt;
        d.visible = sAge >= 0 && dt >= 0 && y > station.top;
        d.position.set(tap[0] - Math.abs(Math.cos(a)) * v * dt * 0.55, y, tap[2] + Math.sin(a) * v * dt);
      });
      let sk = 0;
      if (typeof dp.spill_at === 'number') sk = clamp01((t - dp.spill_at) / 0.5);
      if (dp.spill_wiped) sk = 1 - clamp01((t - dp.spill_wiped[0]) / (dp.spill_wiped[1] - dp.spill_wiped[0]));
      spill.visible = sk > 0.01;
      spill.children.forEach((c) => c.scale.setScalar(Math.max(0.01, sk)));
      myCup.visible = beat.station_cup === 'full';
    },
    lighting: {
      background: 0xa9cdf2,
      hemi: { sky: 0xfff8ec, ground: 0xc9a47c, intensity: 2.1 },
      key: { color: 0xfff1dc, intensity: 1.35, position: [2.6, 11, -0.4], target: [0.4, 0, 0.2], shadow: { left: -7, right: 7, top: 7, bottom: -6, near: 1, far: 30 } },
      fill: { color: 0xffedd5, intensity: 0.75, position: [-5, 3, 1.5] },
    },
  };
}

// ------------------------------------------------------------------ street front

export const BOARD = { x: 1.75, z: 1.35 };

export function buildUsCafeFront(scene) {
  const W = 11;
  const H = 8;
  const green = 0x0f766e;
  const tr = { outline: 0.003, shadow: false };
  const brick = (a, b, y0, y1) => scene.add(face(b - a, y1 - y0, texMat(brickTexture(b - a, y1 - y0, a + W, y0)), { x: (a + b) / 2, y: (y0 + y1) / 2, z: 0 }));
  const dw = 0.62;
  const dh = 2.7;
  const SW = 4.3;
  brick(-W, -SW, 0, H);
  brick(SW, W, 0, H);
  brick(-SW, SW, 3.7, H);
  // shop front: teal frame, two windows with the warm café inside, glass door
  const inside = flatMat(0xffffff, { map: canvasTexture(512, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f2cf93');
    g.addColorStop(1, '#b98552');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#233a33';
    ctx.fillRect(60, 60, 150, 88);
    ctx.fillRect(250, 60, 150, 88);
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(0, 262, w, 122);
    ctx.fillStyle = '#f1ece2';
    ctx.fillRect(0, 250, w, 14);
    for (const x of [110, 260, 410]) {
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(x - 10, 0);
      ctx.lineTo(x + 10, 0);
      ctx.lineTo(x + 30, 34);
      ctx.lineTo(x - 30, 34);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(x, 40, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(300, 0);
    ctx.lineTo(390, 0);
    ctx.lineTo(210, h);
    ctx.lineTo(120, h);
    ctx.fill();
  }) });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-SW + 0.1, -dw - 0.25] : [dw + 0.25, SW - 0.1];
    const c = (a + b) / 2;
    scene.add(face(b - a, 2.06, inside, { x: c, y: 1.71, z: 0.02 }));
    scene.add(box(b - a + 0.14, 0.68, 0.14, green, c, 0.34, 0.07, tr));
    scene.add(box(b - a - 0.2, 0.4, 0.03, 0x0c5f58, c, 0.36, 0.16, tr));
    for (const x of [a, c, b]) scene.add(box(0.09, 2.06, 0.1, green, x, 1.71, 0.07, tr));
    scene.add(box(0.14, 2.8, 0.14, green, s * (dw + 0.11), 1.4, 0.07, tr));
  }
  scene.add(box(SW * 2 + 0.1, 1.0, 0.16, green, 0, 3.25, 0.08, { outline: 0.004, shadow: false }));
  scene.add(face(3.6, 0.6, sign(1200, 200, (ctx, w, h) => {
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff7e0';
    ctx.font = `900 148px ${FONT}`;
    ctx.fillText('CORNER CAFÉ', w / 2, h / 2 + 8, w - 40);
  }), { x: 0, y: 3.42, z: 0.18 }));
  scene.add(box(dw * 2 - 0.02, dh, 0.06, 0x134e4a, 0, dh / 2, 0.04, tr));
  scene.add(face(0.92, 2.1, inside, { x: 0, y: 1.45, z: 0.09 }));
  scene.add(box(0.05, 0.55, 0.06, 0xd4a72c, 0.5, 1.2, 0.13, tr));
  // striped awning
  for (let i = 0; i < 18; i++) {
    const w = (SW * 2) / 18;
    const color = i % 2 ? 0xfff7e0 : 0xe2574c;
    const s = box(w, 0.04, 1.0, color, -SW + w * (i + 0.5), 2.86, 0.6, { outline: 0, shadow: false });
    s.rotation.x = 0.42;
    scene.add(s, box(w, 0.18, 0.03, color, -SW + w * (i + 0.5), 2.58, 1.07, { outline: 0, shadow: false }));
  }
  for (let c = -4; c <= 4; c++) {
    const x = c * 2.3;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), flatMat(hash(c + 9) > 0.7 ? 0xfde68a : 0x2c4a6e));
    gl.position.set(x, 5.6, 0.02);
    scene.add(gl, box(1.2, 0.12, 0.1, 0xe7d8c0, x, 6.4, 0.06, tr), box(1.2, 0.08, 0.14, 0xe7d8c0, x, 4.85, 0.08, tr));
  }

  // A-frame chalk board
  const ab = new THREE.Group();
  ab.position.set(BOARD.x, 0, BOARD.z);
  ab.rotation.y = 0.12;
  for (const s of [1, -1]) {
    const leaf = new THREE.Group();
    leaf.position.set(0, 0.62, s * 0.1);
    leaf.rotation.x = -s * 0.16;
    leaf.add(box(0.92, 1.24, 0.035, 0x8f5a36, 0, 0, 0, { outline: 0.004 }));
    if (s > 0) {
      leaf.add(face(0.8, 1.06, sign(640, 848, (ctx, w, h) => {
        ctx.fillStyle = '#22332e';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f8fafc';
        ctx.font = `900 128px ${FONT}`;
        ctx.fillText('ICED', w / 2, 110);
        ctx.fillText('COFFEE', w / 2, 240);
        ctx.fillStyle = '#fde047';
        ctx.font = `900 330px ${FONT}`;
        ctx.fillText('$5', w / 2, 500);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = `700 62px ${FONT}`;
        ctx.fillText('tax included', w / 2, 750);
      }), { z: 0.022 }));
    }
    ab.add(leaf);
  }
  scene.add(ab);

  // sidewalk, kerb, road, far side
  scene.add(face(W * 2, 4.5, texMat(pavingTexture(W * 2, 4.5)), { z: 2.25, normal: '+y' }));
  scene.add(box(W * 2, 0.14, 0.2, 0x9ca3af, 0, -0.07, 4.6, tr));
  scene.add(face(W * 2, 6, toonMat(0x52565e), { y: -0.14, z: 7.7, normal: '+y' }));
  backdrop(scene, 10.6, { road: false });
  for (const [x, z] of [[-3.4, 3.9], [5.2, 3.9]]) {
    const t = tree();
    t.position.set(x, 0, z);
    scene.add(t);
  }
  for (const x of [-1.15, 4.0]) {
    const p = plant(1.1);
    p.position.set(x, 0, 0.62);
    scene.add(p);
  }
  return {
    points: { board: [BOARD.x, 0.85, BOARD.z + 0.15], door: [0, 1.6, 0] },
    update() {},
    lighting: {
      background: 0xa9cdf2,
      hemi: { sky: 0xfff8ec, ground: 0xa8957c, intensity: 1.9 },
      key: { color: 0xfff1dc, intensity: 1.7, position: [-6, 11, 10], target: [1, 0, 1.5], shadow: { left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 34 } },
      fill: { color: 0xdbeafe, intensity: 0.5, position: [5, 3, -2] },
    },
  };
}
