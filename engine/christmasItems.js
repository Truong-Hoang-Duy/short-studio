import * as THREE from 'three';
import { INK, canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';

// Props of S07 (the thief dressed as Santa): what the characters hold, the bike in its three
// building steps, the tree, the sleigh and the reindeer. World units ~ metres. Everything is
// built once; what moves is driven by the set's update() or by the character that holds it.
const FONT = '"Be Vietnam Pro", sans-serif';
const thin = { outline: 0.002, shadow: false };

const mesh = (geo, color, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) => {
  const m = inked(geo, color, { outline: 0.003, ...opts });
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
};
const cyl = (r0, r1, h, color, pos, rot, opts) => mesh(new THREE.CylinderGeometry(r0, r1, h, 20), color, pos, rot, opts);
const cube = (w, h, d, color, pos, rot, opts) => mesh(new THREE.BoxGeometry(w, h, d), color, pos, rot, opts);
const ball = (r, color, pos, scale = [1, 1, 1], opts) => mesh(new THREE.SphereGeometry(r, 18, 14).scale(...scale), color, pos, [0, 0, 0], opts);
// a round bar between two points
const bar = (a, b, r, color, opts) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const m = cyl(r, r, va.distanceTo(vb), color, va.clone().add(vb).multiplyScalar(0.5).toArray(), [0, 0, 0], opts);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.sub(va).normalize());
  return m;
};

const PEARL = 0xfdf6e8;
const ruby = (r, pos) => mesh(new THREE.OctahedronGeometry(r).scale(0.85, 1.15, 0.6), 0xe11d48, pos, [0, 0, 0], { outline: 0.004, shadow: false });

// The loot: a string of pearls with a big ruby. Origin where the fingers hold it, it hangs below.
export function pearlNecklace(s = 1) {
  const g = new THREE.Group();
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2; // a long drop: narrow at the fingers, round at the bottom
    const y = -0.15 + 0.15 * Math.cos(a);
    const x = 0.088 * Math.sin(a) * (0.62 - 0.38 * Math.cos(a));
    if (i !== n / 2) g.add(ball(0.0175, PEARL, [x, y, 0], [1, 1, 1], thin));
  }
  g.add(ball(0.024, 0xf5c542, [0, -0.305, 0], [1, 1, 0.8], thin), ruby(0.05, [0, -0.365, 0.004]));
  g.scale.setScalar(s);
  return g;
}

// Mum's jewellery box, open, the lid hinged on its left side. Base at y 0, front toward +z.
// `userData.necklace`: the pearls lying over the front edge until somebody takes them.
export function jewelBox() {
  const g = new THREE.Group();
  const [w, h, d, th] = [0.42, 0.13, 0.27, 0.02];
  const wood = 0x7c2d4f;
  const gold = 0xf5c542;
  g.add(cube(w, 0.02, d, wood, [0, 0.01, 0]));
  for (const s of [-1, 1]) {
    g.add(cube(w, h, th, wood, [0, h / 2, s * (d / 2 - th / 2)]), cube(th, h, d, wood, [s * (w / 2 - th / 2), h / 2, 0]));
    g.add(cube(w + 0.012, 0.016, th + 0.012, gold, [0, h, s * (d / 2 - th / 2)], [0, 0, 0], thin), cube(th + 0.012, 0.016, d + 0.012, gold, [s * (w / 2 - th / 2), h, 0], [0, 0, 0], thin));
  }
  g.add(cube(0.055, 0.06, 0.012, gold, [0, h - 0.035, d / 2 + 0.006], [0, 0, 0], thin));
  g.add(cube(w - 2 * th, 0.05, d - 2 * th, 0xbe185d, [0, 0.045, 0], [0, 0, 0], { outline: 0, shadow: false }));
  const lid = new THREE.Group();
  lid.position.set(-w / 2, h + 0.01, 0);
  lid.rotation.z = 1.85;
  lid.add(cube(w, 0.035, d, wood, [w / 2, 0.018, 0]), cube(w - 0.05, 0.008, d - 0.05, 0xbe185d, [w / 2, -0.003, 0], [0, 0, 0], { outline: 0, shadow: false }));
  g.add(lid);
  // coins, bangles and stones heaped inside
  const rnd = (k) => Math.abs(Math.sin(k * 127.1 + 3.7) * 43758.5453) % 1;
  for (let i = 0; i < 26; i++) {
    const x = (rnd(i) - 0.5) * (w - 0.12);
    const z = (rnd(i + 40) - 0.5) * (d - 0.11);
    const y = 0.085 + 0.045 * (1 - Math.hypot(x / 0.2, z / 0.13)) + rnd(i + 80) * 0.012;
    g.add(cyl(0.028, 0.028, 0.008, i % 4 ? gold : 0xe5e7eb, [x, y, z], [(rnd(i + 9) - 0.5) * 1.3, 0, (rnd(i + 23) - 0.5) * 1.3], thin));
  }
  for (const [x, z, c] of [[-0.12, 0.04, 0x10b981], [0.13, -0.03, 0x3b82f6], [0.02, -0.06, 0xe11d48]]) g.add(mesh(new THREE.OctahedronGeometry(0.032), c, [x, 0.135, z], [0.3, x * 9, 0.2], thin));
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 22), gold, [0.12, 0.14, 0.05], [1.1, 0.3, 0], thin));
  const neck = new THREE.Group();
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const x = -0.075 + 0.15 * u;
    const drop = Math.sin(u * Math.PI);
    neck.add(ball(0.0165, PEARL, [x, h + 0.026 - Math.pow(drop, 0.7) * 0.12, d / 2 + 0.028], [1, 1, 1], thin));
  }
  neck.add(ruby(0.034, [0, h - 0.13, d / 2 + 0.034]));
  g.add(neck);
  g.userData.necklace = neck;
  return g;
}

// Things not worth stealing, thrown out of the box: a hairbrush and a spool of ribbon
export function hairbrush() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CapsuleGeometry(0.045, 0.07, 6, 14).scale(1, 1, 0.45), 0xf472b6, [0, 0.09, 0]), mesh(new THREE.CapsuleGeometry(0.016, 0.12, 6, 10), 0xf472b6, [0, -0.04, 0]));
  g.add(cube(0.06, 0.1, 0.03, 0x3f3f46, [0, 0.09, 0.03], [0, 0, 0], thin));
  return g;
}
export function ribbonSpool() {
  const g = new THREE.Group();
  g.add(cyl(0.042, 0.042, 0.07, 0x22c55e, [0, 0, 0]));
  for (const s of [-1, 1]) g.add(cyl(0.06, 0.06, 0.012, 0xfde68a, [0, s * 0.038, 0], [0, 0, 0], thin));
  return g;
}

// Brown loot sack. Origin at the tied neck (where the hand grips), the bag hangs below it.
// `open`: the mouth held wide, origin at the middle of the mouth. `pearls`: the necklace did not
// go all the way in, and hangs out over the side for everybody but the thief to see.
export function lootSack({ open = false, pearls = false } = {}) {
  const g = new THREE.Group();
  const prof = open
    ? [[0.17, 0.02], [0.155, -0.04], [0.19, -0.13], [0.26, -0.3], [0.265, -0.43], [0.2, -0.54], [0.02, -0.57]]
    : [[0.05, 0.0], [0.09, -0.05], [0.2, -0.16], [0.27, -0.32], [0.27, -0.46], [0.2, -0.57], [0.02, -0.6]];
  const curve = new THREE.SplineCurve(prof.map(([x, y]) => new THREE.Vector2(x, y)));
  const cloth = new THREE.LatheGeometry(curve.getPoints(28).reverse(), open ? 60 : 24);
  if (open) {
    // soft cloth, not a pot: a wavy lip, folds running down from it, lumps of loot at the bottom
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const a = Math.atan2(z, x);
      const top = clamp01((y + 0.3) / 0.32);
      const k = 1 + 0.075 * top * Math.sin(a * 7 + 0.6) + 0.06 * (1 - top) * Math.sin(a * 3 + y * 11);
      p.setXYZ(i, x * k, y + 0.028 * top * top * Math.sin(a * 5 + 1), z * k);
    }
    cloth.computeVertexNormals();
  }
  g.add(mesh(cloth, 0xa9713d, [0, 0, 0], [0, 0, 0], { outline: 0.005, matOpts: open ? { side: THREE.DoubleSide } : undefined }));
  if (open) {
    const dark = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24).rotateX(-Math.PI / 2), flatMat(0x3b2412));
    dark.position.y = -0.07;
    g.add(dark);
  } else {
    g.add(mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 18), 0xf3e3b3, [0, -0.01, 0], [Math.PI / 2, 0, 0], thin));
    g.add(mesh(new THREE.CylinderGeometry(0.13, 0.05, 0.1, 14, 1, true), 0xa9713d, [0, 0.055, 0], [0, 0, 0], { outline: 0.003, matOpts: { side: THREE.DoubleSide } }));
  }
  if (pearls) {
    // both ends come over the lip; every pearl lies on the cloth below it
    const pts = curve.getPoints(60);
    const rAt = (y) => {
      const side = pts.reduce((best, q) => (Math.abs(q.y - y) < Math.abs(best.y - y) ? q : best)).x;
      return Math.max(side, y > 0.09 ? 0.13 : 0.155 - 0.25 * Math.max(0, -y - 0.1)) + 0.019;
    };
    const on = (a, y) => [Math.cos(a) * rAt(y), y, Math.sin(a) * rAt(y)];
    const mid = 0.75;
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * 2 - 1;
      const y = 0.115 - 0.4 * Math.pow(1 - u * u, 0.62);
      g.add(ball(0.02, PEARL, on(mid + u * 0.38, y), [1, 1, 1], thin));
    }
    const p = on(mid, -0.345);
    const gem = ruby(0.05, p);
    gem.rotation.y = Math.PI / 2 - mid;
    g.add(gem);
  }
  // a square patch with big stitches
  g.add(cube(0.14, 0.14, 0.012, 0xc98f55, open ? [0.1, -0.33, 0.262] : [0.06, -0.38, 0.268], open ? [-0.1, 0.36, 0.15] : [0.05, 0.2, 0.15], thin));
  return g;
}

// Price tag on a loop of string: origin at the knot, the card hangs down and faces +z
export function priceTag(s = 1) {
  const g = new THREE.Group();
  g.add(bar([0, 0, 0], [0, -0.08, 0], 0.005, INK, { outline: 0, shadow: false }));
  const card = new THREE.Group();
  card.position.y = -0.17;
  card.add(cube(0.25, 0.17, 0.012, 0xffffff, [0, 0, 0]));
  const map = canvasTexture(300, 204, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, w, 78);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 58px ${FONT}`;
    ctx.fillText('SALE', w / 2, 42);
    ctx.fillStyle = '#111827';
    ctx.font = `900 88px ${FONT}`;
    ctx.fillText('9.99', w / 2, 146);
  });
  for (const side of [1, -1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.235, 0.155), flatMat(0xffffff, { map }));
    f.position.z = side * 0.0075;
    if (side < 0) f.rotation.y = Math.PI;
    card.add(f);
  }
  g.add(card);
  g.scale.setScalar(s);
  return g;
}

export function teddy() {
  const g = new THREE.Group();
  const fur = 0xb7793f;
  g.add(ball(0.1, fur, [0, -0.02, 0], [1, 1.15, 0.85]), ball(0.085, fur, [0, 0.14, 0.01]));
  for (const s of [-1, 1]) {
    g.add(ball(0.033, fur, [s * 0.065, 0.205, 0]), ball(0.036, fur, [s * 0.105, 0.03, 0.03], [1, 1.5, 1]), ball(0.042, fur, [s * 0.06, -0.12, 0.05], [1, 1, 1.4]));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), flatMat(INK));
    e.position.set(s * 0.032, 0.155, 0.087);
    g.add(e);
  }
  g.add(ball(0.036, 0xf0d3a8, [0, 0.12, 0.075], [1.1, 0.8, 0.7], thin));
  g.add(ball(0.05, 0xdc2626, [0, 0.055, 0.075], [1.3, 0.5, 0.5], thin));
  return g;
}

export function milkGlass() {
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.042, 0.13, 0xdbeafe, [0, 0, 0]), cyl(0.052, 0.046, 0.085, 0xffffff, [0, -0.015, 0], [0, 0, 0], { outline: 0, shadow: false }));
  g.add(bar([0.02, 0.02, 0], [0.055, 0.15, 0], 0.008, 0xef4444, thin));
  return g;
}

// Building instructions: a big sheet, printed side toward +z and -z
export function manualSheet() {
  const g = new THREE.Group();
  g.add(cube(0.34, 0.44, 0.006, 0xffffff, [0, 0, 0]));
  const map = canvasTexture(340, 440, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 9;
    for (const x of [100, 240]) {
      ctx.beginPath();
      ctx.arc(x, 180, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(100, 180);
    ctx.lineTo(140, 105);
    ctx.lineTo(222, 105);
    ctx.lineTo(166, 180);
    ctx.lineTo(100, 180);
    ctx.moveTo(240, 180);
    ctx.lineTo(214, 72);
    ctx.lineTo(250, 66);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 6; i++) ctx.fillRect(40, 270 + i * 25, i % 3 === 2 ? 160 : 260, 9);
    ctx.fillStyle = '#dc2626';
    ctx.font = `900 40px ${FONT}`;
    ctx.fillText('1', 28, 52);
  });
  for (const side of [1, -1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.43), flatMat(0xffffff, { map }));
    f.position.z = side * 0.0042;
    if (side < 0) f.rotation.y = Math.PI;
    g.add(f);
  }
  return g;
}

export function screwdriver() {
  const g = new THREE.Group();
  g.add(cyl(0.028, 0.034, 0.15, 0xf59e0b, [0, 0, 0]), cyl(0.01, 0.01, 0.2, 0xcbd5e1, [0, 0.17, 0], [0, 0, 0], thin));
  g.add(cube(0.03, 0.03, 0.008, 0x94a3b8, [0, 0.275, 0], [0, 0, 0], thin));
  return g;
}

// ------------------------------------------------------------------ the bike
// A child's bike, side on along x (front wheel toward +x), wheels on y 0.
export const BIKE = { wheel: 0.2, back: -0.32, front: 0.34, seat: [-0.13, 0.52], bar: [0.24, 0.66], grip: 0.17 };

export function bikeWheel(color = 0xffffff) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(BIKE.wheel - 0.03, 0.03, 10, 30), 0x27272a, [0, 0, 0], [0, 0, 0], { outline: 0.003 }));
  g.add(mesh(new THREE.TorusGeometry(BIKE.wheel - 0.066, 0.009, 6, 26), color, [0, 0, 0], [0, 0, 0], { outline: 0, shadow: false }));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    const r = BIKE.wheel - 0.05;
    g.add(bar([Math.cos(a) * -r, Math.sin(a) * -r, 0], [Math.cos(a) * r, Math.sin(a) * r, 0], 0.005, 0xd4d4d8, { outline: 0, shadow: false }));
  }
  g.add(cyl(0.03, 0.03, 0.08, 0xd4d4d8, [0, 0, 0], [Math.PI / 2, 0, 0], thin));
  return g;
}

export function bikeFrame(color = 0xe11d48) {
  const g = new THREE.Group();
  const w = BIKE.wheel;
  const pedal = [-0.05, w - 0.01];
  const seatT = [-0.12, 0.43];
  const head = [0.23, 0.5];
  for (const [a, b, r] of [[pedal, seatT, 0.021], [pedal, head, 0.024], [seatT, head, 0.021]]) g.add(bar([...a, 0], [...b, 0], r, color));
  for (const z of [-0.045, 0.045]) g.add(bar([BIKE.back, w, z], [...pedal, z * 0.5], 0.012, color), bar([BIKE.back, w, z], [seatT[0], seatT[1], z * 0.4], 0.012, color));
  g.add(cyl(0.055, 0.055, 0.02, 0xfacc15, [...pedal, 0.045], [Math.PI / 2, 0, 0], thin));
  return g;
}

export function bikeSaddle() {
  const g = new THREE.Group();
  g.add(bar([-0.12, 0.42, 0], [-0.13, 0.5, 0], 0.012, 0xd4d4d8, thin), ball(0.09, 0x27272a, [-0.14, 0.51, 0], [1.25, 0.4, 0.85]));
  return g;
}

// Fork, stem and handlebar with grips, streamers and a bell
export function bikeFront() {
  const g = new THREE.Group();
  const w = BIKE.wheel;
  for (const z of [-0.045, 0.045]) g.add(bar([BIKE.front, w, z], [0.235, 0.48, z * 0.6], 0.014, 0xfacc15));
  g.add(bar([0.235, 0.47, 0], [BIKE.bar[0] - 0.02, BIKE.bar[1], 0], 0.018, 0xd4d4d8));
  g.add(bar([BIKE.bar[0] - 0.02, BIKE.bar[1], -BIKE.grip], [BIKE.bar[0] - 0.02, BIKE.bar[1], BIKE.grip], 0.014, 0xd4d4d8));
  for (const s of [-1, 1]) {
    g.add(cyl(0.024, 0.024, 0.09, 0x38bdf8, [BIKE.bar[0] - 0.02, BIKE.bar[1], s * BIKE.grip], [Math.PI / 2, 0, 0]));
    [0xf472b6, 0xfacc15, 0x38bdf8].forEach((c, i) => g.add(bar([BIKE.bar[0] - 0.02, BIKE.bar[1], s * (BIKE.grip + 0.045)], [BIKE.bar[0] - 0.08 - i * 0.03, BIKE.bar[1] - 0.1 + i * 0.02, s * (BIKE.grip + 0.08)], 0.006, c, { outline: 0.001, shadow: false })));
  }
  g.add(ball(0.03, 0xfacc15, [BIKE.bar[0] - 0.02, BIKE.bar[1] + 0.03, 0.07], [1, 0.7, 1], thin));
  return g;
}

export function bow(color = 0x16a34a, s = 1) {
  const g = new THREE.Group();
  for (const k of [-1, 1]) {
    g.add(mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), color, [k * 0.07, 0.01, 0], [0, 0, k * 0.3], { outline: 0.002, shadow: false }));
    g.add(cube(0.035, 0.14, 0.01, color, [k * 0.045, -0.09, 0], [0, 0, k * 0.35], thin));
  }
  g.add(ball(0.03, color, [0, 0, 0.01], [1, 1, 1], thin));
  g.scale.setScalar(s);
  return g;
}

// The finished bike; `spin(d)` rolls the wheels by a distance in metres
export function bike({ ribbon = true, color = 0xe11d48 } = {}) {
  const g = new THREE.Group();
  const wb = bikeWheel();
  const wf = bikeWheel();
  wb.position.set(BIKE.back, BIKE.wheel, 0);
  wf.position.set(BIKE.front, BIKE.wheel, 0);
  g.add(bikeFrame(color), bikeSaddle(), bikeFront(), wb, wf);
  if (ribbon) {
    const b = bow(0x16a34a, 0.95);
    b.position.set(0.27, 0.56, 0);
    b.rotation.y = Math.PI / 2;
    g.add(b);
  }
  g.userData.spin = (d) => {
    wb.rotation.z = wf.rotation.z = -d / BIKE.wheel;
  };
  return g;
}

// Cardboard box with a bike printed on it (the present Dad gave up on, and Santa's other forty)
let _boxMap = null;
export function bikeBox(w = 0.95, h = 0.62, d = 0.2) {
  if (!_boxMap) {
    _boxMap = canvasTexture(512, 334, (ctx, cw, ch) => {
      ctx.fillStyle = '#d6a566';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#c08c4c';
      ctx.fillRect(0, ch / 2 - 10, cw, 6);
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const x of [165, 350]) {
        ctx.beginPath();
        ctx.arc(x, 215, 62, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(165, 215);
      ctx.lineTo(215, 115);
      ctx.lineTo(325, 115);
      ctx.lineTo(250, 215);
      ctx.lineTo(165, 215);
      ctx.moveTo(250, 215);
      ctx.lineTo(210, 90);
      ctx.moveTo(350, 215);
      ctx.lineTo(315, 75);
      ctx.lineTo(355, 66);
      ctx.moveTo(185, 88);
      ctx.lineTo(236, 88);
      ctx.stroke();
    });
  }
  const g = new THREE.Group();
  g.add(cube(w, h, d, 0xd6a566, [0, h / 2, 0], [0, 0, 0], { outline: 0.004 }));
  for (const s of [1, -1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), toonMat(0xffffff, { map: _boxMap }));
    f.position.set(0, h / 2, s * (d / 2 + 0.004));
    if (s < 0) f.rotation.y = Math.PI;
    g.add(f);
  }
  return g;
}

// ------------------------------------------------------------------ tree, sleigh, reindeer
export function christmasTree(H = 2.5, { snow = false, decor = true } = {}) {
  const g = new THREE.Group();
  g.add(cyl(0.09, 0.11, 0.4, 0x7a4a22, [0, 0.2, 0]));
  const lights = [];
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const r = 0.36 * H * (1 - i * 0.2) * 0.92;
    const h = H * 0.34;
    const y = 0.3 + h / 2 + i * H * 0.185;
    const geo = new THREE.ConeGeometry(r, h, 26, 1);
    // scalloped hem, so the branches read as branches
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) > -h / 2 + 0.01) continue;
      const a = Math.atan2(p.getZ(k), p.getX(k));
      p.setY(k, p.getY(k) + Math.sin(a * 13 + i) * 0.035);
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, i % 2 ? 0x1f8a4c : 0x187a41, [0, y, 0], [0, i * 0.4, 0], { outline: 0.005 }));
    if (snow) g.add(mesh(new THREE.ConeGeometry(r * 0.62, h * 0.6, 22), 0xf8fafc, [0, y + h * 0.215, 0], [0, 0, 0], { outline: 0 }));
    if (!decor) continue;
    const n = 9 - i * 2;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.55;
      const f = 0.2 + ((k * 7 + i * 3) % 5) * 0.09; // height up the cone
      const rr = r * (1 - f) + 0.015;
      const yy = y - h / 2 + h * f;
      const color = [0xef4444, 0xfacc15, 0x60a5fa, 0xf472b6][(k + i) % 4];
      if (k % 2) {
        g.add(ball(0.055, color, [Math.cos(a) * rr, yy, Math.sin(a) * rr], [1, 1, 1], { outline: 0.003, shadow: false }));
      } else {
        const m = flatMat(0xfff3b0);
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), m);
        l.position.set(Math.cos(a) * rr, yy, Math.sin(a) * rr);
        g.add(l);
        lights.push({ m, k: k + i * 3, on: new THREE.Color([0xfff3b0, 0xffb4b4, 0xb4e1ff][(k + i) % 3]) });
      }
    }
  }
  if (decor) {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.075 : 0.17;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), 0xfacc15, [0, 0.3 + H * 0.93, -0.02]));
  }
  const dim = new THREE.Color(0x8a7a3a);
  g.userData.twinkle = (t) => lights.forEach(({ m, k, on }) => m.color.copy(dim).lerp(on, clamp01(0.62 + 0.5 * Math.sin(t * 3.2 + k * 1.9))));
  return g;
}

// Santa's sleigh, its nose toward +x
export function sleigh() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-1.0, 0.36);
  s.lineTo(0.62, 0.36);
  s.quadraticCurveTo(1.05, 0.4, 1.12, 0.95);
  s.quadraticCurveTo(0.86, 0.72, 0.5, 0.78);
  s.lineTo(-0.35, 0.78);
  s.quadraticCurveTo(-0.8, 0.85, -1.05, 1.3);
  s.quadraticCurveTo(-1.22, 0.8, -1.0, 0.36);
  const body = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false, curveSegments: 16 });
  body.translate(0, 0, -0.5);
  g.add(mesh(body, 0xc81e2b, [0, 0, 0], [0, 0, 0], { outline: 0.006 }));
  for (const z of [-0.515, 0.515]) {
    g.add(cube(1.5, 0.05, 0.03, 0xfacc15, [-0.22, 0.5, z], [0, 0, 0], thin));
    const run = new THREE.CatmullRomCurve3([[-1.15, 0.08], [0, 0.05], [0.95, 0.06], [1.35, 0.24], [1.3, 0.5], [1.12, 0.46]].map(([x, y]) => new THREE.Vector3(x, y, z * 0.86)));
    g.add(mesh(new THREE.TubeGeometry(run, 40, 0.032, 8, false), 0xfacc15));
    for (const x of [-0.75, 0.5]) g.add(bar([x, 0.07, z * 0.86], [x, 0.38, z * 0.86], 0.024, 0xfacc15));
  }
  return g;
}

// A sitting-duck simple reindeer standing on four legs, looking toward +x
export function reindeer({ red = false } = {}) {
  const g = new THREE.Group();
  const fur = 0xa9713d;
  g.add(mesh(new THREE.CapsuleGeometry(0.23, 0.55, 8, 18).rotateZ(Math.PI / 2), fur, [0, 0.86, 0], [0, 0, 0], { outline: 0.005 }));
  for (const [x, z] of [[-0.32, -0.12], [-0.32, 0.12], [0.32, -0.12], [0.32, 0.12]]) {
    g.add(cyl(0.05, 0.04, 0.66, fur, [x, 0.38, z]), cyl(0.052, 0.058, 0.1, 0x3f2614, [x, 0.05, z]));
  }
  g.add(bar([0.34, 0.95, 0], [0.62, 1.42, 0], 0.11, fur, { outline: 0.005 }));
  const head = new THREE.Group();
  head.position.set(0.7, 1.52, 0);
  head.add(ball(0.2, fur, [0, 0, 0], [1.1, 0.95, 0.9], { outline: 0.005 }), ball(0.12, 0xe2bd8d, [0.2, -0.05, 0], [1.1, 0.85, 1], { outline: 0.004 }));
  head.add(ball(red ? 0.06 : 0.045, red ? 0xef4444 : INK, [0.32, 0.0, 0]));
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), flatMat(INK));
    e.position.set(0.13, 0.07, s * 0.125);
    head.add(e, ball(0.06, fur, [-0.08, 0.13, s * 0.2], [0.6, 0.6, 1.7]));
    for (const [a, b] of [[[-0.03, 0.16, 0.07], [-0.1, 0.46, 0.22]], [[-0.06, 0.3, 0.14], [0.1, 0.42, 0.2]], [[-0.1, 0.45, 0.215], [-0.02, 0.6, 0.27]], [[-0.1, 0.45, 0.215], [-0.24, 0.56, 0.24]]]) {
      head.add(bar([a[0], a[1], a[2] * s], [b[0], b[1], b[2] * s], 0.02, 0x6b4226));
    }
  }
  g.add(head);
  g.add(mesh(new THREE.TorusGeometry(0.135, 0.03, 8, 20), 0xdc2626, [0.47, 1.17, 0], [Math.PI / 2, 0.54, 0], { outline: 0.003 }));
  g.add(ball(0.035, 0xfacc15, [0.59, 1.06, 0]), ball(0.07, 0xf0d3a8, [-0.52, 0.98, 0]));
  g.userData.head = head;
  return g;
}

// A wrapped present: box, ribbon cross, bow
export function giftBox(w, h, d, color, ribbon) {
  const g = new THREE.Group();
  g.add(cube(w, h, d, color, [0, h / 2, 0], [0, 0, 0], { outline: 0.004 }));
  g.add(cube(w + 0.012, h + 0.012, 0.05, ribbon, [0, h / 2, 0], [0, 0, 0], thin), cube(0.05, h + 0.012, d + 0.012, ribbon, [0, h / 2, 0], [0, 0, 0], thin));
  const b = bow(ribbon, 0.8);
  b.position.set(0, h + 0.05, 0);
  g.add(b);
  return g;
}

// ------------------------------------------------------------------ beards and hats
// Curly beard made of soft blobs, in head space (head centre at y 0, face toward +z). The mouth
// (y -0.13 to -0.2) stays clear. Felix's false one is thinner than Santa's.
export function blobBeard({ rows = 3, r = 0.08, color = 0xffffff, width = 0.38, drop = 0.11 } = {}) {
  const g = new THREE.Group();
  for (let j = 0; j < rows; j++) {
    const n = Math.max(3, 9 - j * 2);
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * 2 - 1;
      const x = a * width * (1 - j * 0.2);
      const y = -0.03 - (1 - a * a) * 0.265 - j * drop;
      const z = Math.sqrt(Math.max(0.05, 1 - (x / 0.43) ** 2)) * 0.35 - j * 0.02;
      const s = r * (1 + 0.16 * Math.sin(i * 2.7 + j * 1.9)) * (1 - 0.18 * Math.abs(a));
      g.add(ball(s, color, [x, y, z], [1, 1.12, 0.9], { outline: 0.0035, shadow: false }));
    }
  }
  return g;
}

// Santa hat in head space: fur brim, a soft cone that flops to one side, pompom
export function santaHat({ headScale = [1, 0.96, 0.92], side = 1, h = 0.72, flop = 0.42, color = 0xd32030 } = {}) {
  const g = new THREE.Group();
  const [sx, sy, sz] = headScale;
  const R = 0.42;
  const geo = new THREE.ConeGeometry(R, h, 30, 14, true);
  const bend = (x, y, z) => {
    const f = (y + h / 2) / h;
    return [x + side * flop * f * f * f, y - flop * 0.75 * f * f * f, z - 0.16 * f * f];
  };
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...bend(p.getX(i), p.getY(i), p.getZ(i)));
  geo.computeVertexNormals();
  const cone = mesh(geo, color, [0, 0.22 + h / 2, 0], [0, 0, 0], { outline: 0.005, matOpts: { side: THREE.DoubleSide } });
  g.add(cone);
  g.add(mesh(new THREE.TorusGeometry(R, 0.068, 12, 34).rotateX(Math.PI / 2), 0xffffff, [0, 0.235, 0], [0, 0, 0], { outline: 0.005 }));
  const [tx, ty, tz] = bend(0, h / 2, 0);
  g.add(ball(0.09, 0xffffff, [tx, ty + 0.22 + h / 2 - 0.02, tz], [1, 1, 1], { outline: 0.004 }));
  g.scale.set(sx, sy, sz * 1.04);
  g.rotation.x = -0.2;
  return g;
}
