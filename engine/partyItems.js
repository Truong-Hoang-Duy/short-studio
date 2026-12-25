import * as THREE from 'three';
import { INK, canvasTexture, flatMat, inked } from './toon.js';

// Props of S08 (the lift on New Year's Eve): what the characters wear and hold. World units ~ metres.
const thin = { outline: 0.002, shadow: false };
const FONT = '"Be Vietnam Pro", sans-serif';

const mesh = (geo, color, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) => {
  const m = inked(geo, color, { outline: 0.003, ...opts });
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
};
const cyl = (r0, r1, h, color, pos, rot, opts) => mesh(new THREE.CylinderGeometry(r0, r1, h, 20), color, pos, rot, opts);
const cube = (w, h, d, color, pos, rot, opts) => mesh(new THREE.BoxGeometry(w, h, d), color, pos, rot, opts);
const ball = (r, color, pos, scale = [1, 1, 1], opts) => mesh(new THREE.SphereGeometry(r, 16, 12).scale(...scale), color, pos, [0, 0, 0], opts);

// Leopard print: dark broken rings with a warm heart on gold
export function leopardTexture(repeat = [3, 2]) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eab052';
    ctx.fillRect(0, 0, w, h);
    const spots = [[34, 40, 1], [104, 24, 0.8], [176, 48, 1.05], [232, 108, 0.85], [70, 104, 1.05], [140, 112, 0.9], [22, 160, 0.85], [98, 180, 1], [172, 176, 1.1], [228, 216, 0.95], [48, 228, 0.9], [130, 238, 0.7]];
    spots.forEach(([x, y, s], i) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * 1.3);
      ctx.fillStyle = '#b8742a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a2012';
      ctx.lineWidth = 9 * s;
      ctx.lineCap = 'round';
      for (const [a, b] of [[0.2, 1.7], [2.3, 3.7], [4.3, 5.6]]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 19 * s, 15 * s, 0, a, b);
        ctx.stroke();
      }
      ctx.restore();
    });
  }, { repeat });
}

// Yellow daisy earring. Grandma gave Mia the same pair: the clue of the story.
export function daisyEarring(s = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(ball(0.03, 0xfacc15, [Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0], [1, 1, 0.5], thin));
  }
  g.add(ball(0.024, 0xf97316, [0, 0, 0.012], [1, 1, 0.7], thin));
  g.scale.setScalar(s);
  return g;
}

// One red rose: a cup of petals around a darker heart
function rose(k = 0) {
  const g = new THREE.Group();
  const [c, d] = k % 2 ? [0xf0344a, 0xb0122a] : [0xdc1f35, 0x960d22];
  g.add(ball(0.06, d, [0, 0.0, 0], [1, 0.8, 1], thin));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + k;
    g.add(mesh(new THREE.SphereGeometry(0.046, 14, 10).scale(1, 1.15, 0.5), c, [Math.cos(a) * 0.052, 0.004, Math.sin(a) * 0.052], [0, Math.PI / 2 - a, 0], thin));
  }
  g.add(mesh(new THREE.TorusGeometry(0.02, 0.009, 8, 16).rotateX(Math.PI / 2), c, [0, 0.046, 0], [0, 0, 0], { outline: 0, shadow: false }));
  return g;
}
// Bouquet held by the wrapped stems (origin)
export function bouquet() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.035, 0.34, 18, 1, true), 0xf8fafc, [0, 0.13, 0], [0, 0, 0], { matOpts: { side: THREE.DoubleSide } }));
  g.add(mesh(new THREE.TorusGeometry(0.056, 0.015, 8, 18).rotateX(Math.PI / 2), 0xe11d48, [0, 0.01, 0], [0, 0, 0], thin));
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.03, 0.09, 10).rotateZ((s * Math.PI) / 2).scale(1, 1, 0.5), 0xe11d48, [s * 0.05, 0.01, 0.05], [0, 0, s * 0.3], thin));
  [[0, 0], [0.115, 0.02], [-0.115, 0.015], [0.055, 0.105], [-0.06, 0.1], [0.055, -0.1], [-0.065, -0.095]].forEach(([x, z], i) => {
    const r = rose(i);
    r.position.set(x, 0.37 - Math.hypot(x, z) * 0.45, z);
    g.add(r);
  });
  for (const a of [0.4, 2.2, 4.1, 5.4]) g.add(mesh(new THREE.SphereGeometry(0.06, 10, 8).scale(0.45, 1.1, 0.2), 0x22c55e, [Math.cos(a) * 0.17, 0.29, Math.sin(a) * 0.17], [0, -a, 0.4], thin));
  return g;
}

export function ring(s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(0.034, 0.0075, 10, 26), 0xf5c542, [0, 0, 0], [0, 0, 0], thin));
  g.add(cyl(0.02, 0.011, 0.018, 0xf5c542, [0, 0.042, 0], [0, 0, 0], thin));
  g.add(mesh(new THREE.OctahedronGeometry(0.03).scale(1, 0.8, 1), 0xbdf0ff, [0, 0.066, 0], [0, 0.4, 0], thin));
  g.scale.setScalar(s);
  return g;
}

// Open ring box: origin at the bottom, the ring looks toward +z
export function ringBox(s = 1, { empty = false } = {}) {
  const g = new THREE.Group();
  g.add(cube(0.14, 0.07, 0.12, 0x1d4ed8, [0, 0.035, 0]), cube(0.115, 0.012, 0.095, 0xfef3c7, [0, 0.071, 0], [0, 0, 0], { outline: 0, shadow: false }));
  const lid = new THREE.Group();
  lid.position.set(0, 0.07, -0.06);
  lid.rotation.x = -1.35;
  lid.add(cube(0.14, 0.05, 0.12, 0x1d4ed8, [0, 0.025, 0.06]), cube(0.115, 0.01, 0.095, 0xfef3c7, [0, -0.002, 0.06], [0, 0, 0], { outline: 0, shadow: false }));
  const r = ring(1.15);
  r.position.set(0, 0.1, 0.005);
  r.visible = !empty;
  g.add(lid, r);
  g.scale.setScalar(s);
  // k: 0 shut, 1 wide open (the box Theo drops springs open)
  g.userData.open = (k) => {
    lid.rotation.x = 0.03 - 1.38 * k;
    r.visible = !empty && k > 0.3;
  };
  return g;
}

// Grandma's suitcase, straight off the plane: red, with a big ROMA luggage tag. Stands on y 0.
export function romaSuitcase() {
  const g = new THREE.Group();
  g.add(cube(0.5, 0.66, 0.26, 0xdc2626, [0, 0.42, 0], [0, 0, 0], { outline: 0.005 }));
  for (const x of [-0.15, 0, 0.15]) g.add(cube(0.03, 0.6, 0.275, 0xb91c1c, [x, 0.42, 0], [0, 0, 0], { outline: 0, shadow: false }));
  for (const x of [-0.18, 0.18]) for (const z of [-0.08, 0.08]) g.add(ball(0.045, 0x27272a, [x, 0.045, z]));
  for (const x of [-0.11, 0.11]) g.add(cyl(0.012, 0.012, 0.36, 0xa1a1aa, [x, 0.92, -0.07], [0, 0, 0], thin));
  g.add(mesh(new THREE.CapsuleGeometry(0.022, 0.22, 6, 12).rotateZ(Math.PI / 2), 0x27272a, [0, 1.1, -0.07]));
  const tag = new THREE.Group();
  tag.position.set(0.11, 0.86, 0.0);
  tag.add(cube(0.008, 0.16, 0.008, INK, [0, -0.02, 0.06], [-0.9, 0, 0], { outline: 0, shadow: false }));
  const card = new THREE.Group();
  card.position.set(0, -0.2, 0.15);
  card.rotation.set(-0.06, 0, 0.12);
  card.add(cube(0.24, 0.3, 0.012, 0xffffff));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.225, 0.285), flatMat(0xffffff, { map: canvasTexture(240, 304, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, w / 3, 60);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect((w * 2) / 3, 0, w / 3, 60);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111827';
    ctx.font = `900 72px ${FONT}`;
    ctx.fillText('ROMA', w / 2, 118);
    ctx.font = `800 44px ${FONT}`;
    ctx.fillText('SYD', w / 2, 184);
    for (let x = 24, i = 0; x < w - 24; i++) {
      const b = [4, 8, 3, 6][i % 4];
      ctx.fillRect(x, 220, b, 62);
      x += b + [5, 3, 7][i % 3];
    }
  }) }));
  f.position.z = 0.0075;
  card.add(f);
  tag.add(card);
  g.add(tag);
  // tipped over by `a` radians: the card swings round and hangs upright on the front
  g.userData.swing = (a) => {
    const k = a / (Math.PI / 2);
    tag.rotation.z = -a;
    tag.position.set(0.11 + 0.11 * k, 0.86 - 0.41 * k, 0);
  };
  return g;
}

// Mia as Theo sees her: the photo on his phone. No daisy earrings here: Rosa wears the same pair and is in the next shot.
const miaPhoto = () =>
  canvasTexture(360, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7dd3fc');
    g.addColorStop(0.62, '#e0f2fe');
    g.addColorStop(0.63, '#fcd9a0');
    g.addColorStop(1, '#f7c67a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, h * 0.55, w, h * 0.08);
    const ink = (lw = 7) => {
      ctx.lineWidth = lw;
      ctx.strokeStyle = '#1c1512';
      ctx.stroke();
    };
    const blob = (x, y, rx, ry, c, lw = 7) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      if (lw) ink(lw);
    };
    // dress and shoulders
    ctx.beginPath();
    ctx.moveTo(98, h);
    ctx.quadraticCurveTo(108, 478, 180, 470);
    ctx.quadraticCurveTo(252, 478, 262, h);
    ctx.closePath();
    ctx.fillStyle = '#d21f45';
    ctx.fill();
    ink(8);
    blob(180, 292, 142, 150, '#fbecbb', 9); // hair
    blob(180, 312, 118, 128, '#fde6d8', 6); // face
    ctx.beginPath(); // parting
    ctx.moveTo(180, 176);
    ctx.quadraticCurveTo(80, 196, 62, 318);
    ctx.quadraticCurveTo(96, 226, 180, 206);
    ctx.quadraticCurveTo(264, 226, 298, 318);
    ctx.quadraticCurveTo(280, 196, 180, 176);
    ctx.fillStyle = '#fbecbb';
    ctx.fill();
    for (const s of [-1, 1]) {
      blob(180 + s * 44, 306, 17, 24, '#1c1512', 0);
      blob(180 + s * 44, 308, 13, 19, '#4aa8e0', 0);
      blob(180 + s * 44, 311, 6, 10, '#1c1512', 0);
      blob(180 + s * 44 + 5, 300, 5, 6, '#ffffff', 0);
      ctx.globalAlpha = 0.5;
      blob(180 + s * 74, 350, 20, 13, '#f98a9b', 0);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(180 + s * 44, 284, 24, Math.PI * 1.2, Math.PI * 1.8);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#c9a35a';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(180, 352, 30, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#e0416a';
    ctx.stroke();
    // braid over the shoulder
    for (let i = 0; i < 6; i++) blob(84 + (i % 2 ? 9 : -9) + i * 5, 420 + i * 34, 25 - i * 1.5, 24, '#fbecbb', 5);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); // a heart in the corner
    ctx.moveTo(300, 96);
    ctx.bezierCurveTo(250, 56, 270, 20, 300, 44);
    ctx.bezierCurveTo(330, 20, 350, 56, 300, 96);
    ctx.fill();
  });

// Phone held upright, its screen toward +z
export function photoPhone(s = 1) {
  const g = new THREE.Group();
  g.add(cube(0.2, 0.355, 0.022, 0x1f2937, [0, 0.1, 0]));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.32), flatMat(0xffffff, { map: miaPhoto() }));
  scr.position.set(0, 0.1, 0.0125);
  g.add(scr);
  // the back: camera and a heart sticker, so it reads as his phone when the screen is turned to him
  g.add(cube(0.062, 0.062, 0.008, 0x475569, [0.055, 0.232, -0.014], [0, 0, 0], thin));
  for (const [x, y] of [[0.042, 0.245], [0.068, 0.219]]) g.add(cyl(0.012, 0.012, 0.006, 0x0f172a, [x, y, -0.02], [Math.PI / 2, 0, 0], { outline: 0, shadow: false }));
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.05);
  hs.bezierCurveTo(-0.085, 0.01, -0.045, 0.06, 0, 0.026);
  hs.bezierCurveTo(0.045, 0.06, 0.085, 0.01, 0, -0.05);
  const heart = new THREE.Mesh(new THREE.ShapeGeometry(hs, 14), flatMat(0xf43f5e, { side: THREE.DoubleSide }));
  heart.position.set(0, 0.08, -0.0135);
  g.add(heart);
  g.scale.setScalar(s);
  return g;
}

// Theo's open left hand with his notes on it, wet with sweat. The palm looks toward +z.
export function notedPalm(skin) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.115, 22, 16).scale(1, 1.06, 0.36), skin));
  for (const [x, a, l] of [[-0.075, 0.3, 0.07], [-0.027, 0.09, 0.095], [0.027, -0.09, 0.095], [0.075, -0.3, 0.07]]) {
    const f = mesh(new THREE.CapsuleGeometry(0.026, l, 6, 12).translate(0, l / 2, 0), skin, [x, 0.085, 0], [0, 0, a]);
    g.add(f);
  }
  g.add(mesh(new THREE.CapsuleGeometry(0.028, 0.07, 6, 12).translate(0, 0.035, 0), skin, [0.1, -0.02, 0.01], [0, 0, -1.05]));
  const ink = new THREE.Mesh(
    new THREE.PlaneGeometry(0.172, 0.172),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(380, 380, (ctx, w) => {
      ctx.clearRect(0, 0, w, w);
      ctx.fillStyle = '#1d3fbf';
      ctx.textAlign = 'center';
      ctx.font = `900 62px ${FONT}`;
      ctx.fillText('YOU ARE', w / 2 + 8, 120);
      ctx.fillText('MY', w / 2, 196);
      ctx.fillText('P', 92, 288);
      // the last word has run
      for (let i = 0; i < 22; i++) {
        ctx.globalAlpha = 0.16 + 0.1 * (i % 3);
        ctx.beginPath();
        ctx.ellipse(132 + i * 8.5, 262 + Math.sin(i * 2.1) * 13, 22, 11 + (i % 4) * 6, 0.35, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 0.5;
      for (const [x, y, l] of [[150, 276, 60], [206, 280, 44], [262, 270, 70]]) ctx.fillRect(x, y, 9, l);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#8fd8ff';
      for (const [x, y, r] of [[300, 216, 15], [62, 214, 12], [236, 330, 13]]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
    }) })
  );
  ink.position.set(0, 0.012, 0.0445);
  g.add(ink);
  return g;
}

export function looseGlasses(color) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 26), flatMat(color));
    f.position.x = s * 0.105;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.16), flatMat(color));
    arm.position.set(s * 0.18, 0.01, -0.08);
    g.add(f, arm);
  }
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), flatMat(color));
  b.position.y = 0.015;
  g.add(b);
  return g;
}

// A finger held up with the ring on it: added to a hand while somebody wears the ring
export function ringFinger(skin) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CapsuleGeometry(0.03, 0.13, 6, 14).translate(0, 0.105, 0), skin));
  const r = ring(1.25);
  r.rotation.set(Math.PI / 2, 0, 0);
  r.position.set(0, 0.1, 0);
  g.add(r);
  return g;
}
