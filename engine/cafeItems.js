import * as THREE from 'three';
import { canvasTexture, flatMat, inked } from './toon.js';

// Small café things shared by the characters' hands (stickman.js) and the café set (usCafe.js).

export const CUP = { h: 0.2, rTop: 0.082, rBottom: 0.062 };

// Clear takeaway cup, origin at its middle. `full`: iced coffee with ice cubes, lid and straw.
export function takeCup({ full = false } = {}) {
  const g = new THREE.Group();
  const { h, rTop, rBottom } = CUP;
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBottom, h, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xe8f4fb, transparent: true, opacity: full ? 0.22 : 0.5, side: THREE.DoubleSide, depthWrite: false })
  );
  wall.renderOrder = 2;
  g.add(wall);
  const base = inked(new THREE.CylinderGeometry(rBottom, rBottom, 0.012, 24), 0xf8fafc, { outline: 0.0025, shadow: false });
  base.position.y = -h / 2;
  g.add(base);
  const rim = inked(new THREE.TorusGeometry(rTop, 0.008, 8, 28).rotateX(Math.PI / 2), 0xffffff, { outline: 0.0025, shadow: false });
  rim.position.y = h / 2;
  g.add(rim);
  // lines down the sides, so an empty clear cup still reads on a phone
  const slope = Math.atan2(rTop - rBottom, h);
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Group();
    rib.rotation.y = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.005, h, 0.004), flatMat(0x64748b));
    line.position.z = (rTop + rBottom) / 2 + 0.001;
    line.rotation.x = slope;
    rib.add(line);
    g.add(rib);
  }
  if (full) {
    const fill = h * 0.8;
    const rf = rBottom + (rTop - rBottom) * 0.8;
    const coffee = new THREE.Mesh(new THREE.CylinderGeometry(rf - 0.004, rBottom - 0.004, fill, 24), flatMat(0x6b3a1c));
    coffee.position.y = -h / 2 + fill / 2 + 0.007;
    g.add(coffee);
    for (const [x, z, r] of [[-0.028, 0.02, 0.3], [0.03, 0.012, 0.9], [0.0, -0.035, 0.5]]) {
      const ice = inked(new THREE.BoxGeometry(0.036, 0.036, 0.036), 0xdbeafe, { outline: 0.002, shadow: false });
      ice.position.set(x, -h / 2 + fill + 0.004, z);
      ice.rotation.set(r, r * 2, 0.3);
      g.add(ice);
    }
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(rTop * 0.98, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.4, depthWrite: false })
    );
    lid.position.y = h / 2;
    lid.renderOrder = 3;
    g.add(lid);
    const straw = inked(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 10), 0x16a34a, { outline: 0.002, shadow: false });
    straw.position.set(0.012, h / 2 + 0.06, 0);
    straw.rotation.z = -0.16;
    g.add(straw);
  }
  return g;
}

export function dollarBill() {
  const g = new THREE.Group();
  const map = canvasTexture(512, 224, (ctx, w, h) => {
    ctx.fillStyle = '#cfe6c4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3f7a4a';
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#8fbf8d';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 74, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#23552f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 120px "Be Vietnam Pro", sans-serif';
    ctx.fillText('$1', w / 2, h / 2 + 6);
    ctx.font = '900 62px "Be Vietnam Pro", sans-serif';
    for (const [x, y] of [[66, 62], [w - 66, 62], [66, h - 56], [w - 66, h - 56]]) ctx.fillText('1', x, y);
  });
  g.add(inked(new THREE.BoxGeometry(0.3, 0.135, 0.004), 0xcfe6c4, { outline: 0.003, shadow: false }));
  for (const s of [1, -1]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.296, 0.131), flatMat(0xffffff, { map }));
    f.position.z = s * 0.0035;
    if (s < 0) f.rotation.y = Math.PI;
    g.add(f);
  }
  return g;
}

export function bankCard() {
  const g = new THREE.Group();
  g.add(inked(new THREE.BoxGeometry(0.17, 0.108, 0.006), 0x4f46e5, { outline: 0.003, shadow: false }));
  for (const s of [1, -1]) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(0.166, 0.02), flatMat(0x1e1b4b));
    band.position.set(0, 0.026, s * 0.0045);
    if (s < 0) band.rotation.y = Math.PI;
    g.add(band);
  }
  const chip = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.022), flatMat(0xfacc15));
  chip.position.set(-0.05, -0.012, 0.0045);
  g.add(chip);
  return g;
}

// Folded cleaning cloth in the hand
export function handCloth() {
  const g = new THREE.Group();
  g.add(inked(new THREE.BoxGeometry(0.2, 0.035, 0.15), 0xf8fafc, { outline: 0.004, shadow: false }));
  for (const x of [-0.06, 0.06]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.037, 0.152), flatMat(0x2563eb));
    s.position.x = x;
    g.add(s);
  }
  return g;
}
