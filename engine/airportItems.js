import * as THREE from 'three';
import { canvasTexture, flatMat, inked, toonMat } from './toon.js';

// Airport things shared by the characters' hands (stickman.js) and the airport sets (airport.js).

const FONT = '"Be Vietnam Pro", sans-serif';
const fine = { outline: 0.003, shadow: false };
export const JACKET_COLORS = [0xdc2626, 0xfacc15, 0x16a34a];
export const HAT_COLORS = { beanie: 0x2563eb, bucket: 0xf97316 };

// Minh's big hard-shell suitcase, overstuffed. Upright, origin at the bottom middle, wheels down,
// handle up, front (+z) = the lid. Lid hinges along the left edge (local x = -W/2), so a case laid
// flat on its back (`rotation.x = -PI/2`) opens like a book with `lid.rotation.y`.
export const CASE = { w: 0.5, h: 0.72, d: 0.3 };

export function bigSuitcase() {
  const { w, h, d } = CASE;
  const g = new THREE.Group();
  const teal = 0x0f766e;
  const shell = new THREE.Group();
  const back = inked(new THREE.BoxGeometry(w, h, d / 2), teal, { outline: 0.005 });
  back.position.set(0, h / 2, -d / 4);
  shell.add(back);
  for (const x of [-0.13, 0, 0.13]) {
    const rib = inked(new THREE.BoxGeometry(0.035, h - 0.08, 0.012), 0x115e59, fine);
    rib.position.set(x, h / 2, -d / 2 - 0.004);
    shell.add(rib);
  }
  // inside of the case (seen when it is open): lining and the packed things
  const lining = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), toonMat(0x94a3b8));
  lining.position.set(0, h / 2, -0.004);
  shell.add(lining);
  const contents = new THREE.Group();
  shell.add(contents);
  // jumble of clothes and gifts at the bottom of the case
  const jumble = [[0xf472b6, -0.12, 0.12], [0x60a5fa, 0.1, 0.18], [0xfde68a, -0.05, 0.36], [0xa78bfa, 0.12, 0.42], [0xfb7185, -0.13, 0.55], [0x34d399, 0.08, 0.6]];
  for (const [c, x, y] of jumble) {
    const blob = inked(new THREE.SphereGeometry(0.1, 14, 10).scale(1.2, 0.8, 0.55), c, fine);
    blob.position.set(x, y, 0.02);
    contents.add(blob);
  }
  const gift = inked(new THREE.BoxGeometry(0.14, 0.12, 0.09), 0xef4444, fine);
  gift.position.set(0.12, 0.28, 0.06);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.122, 0.092), flatMat(0xfacc15));
  ribbon.position.copy(gift.position);
  contents.add(gift, ribbon);
  // the three jackets, folded on top (taken out one by one), the two hats, the noodle pack
  const jackets = JACKET_COLORS.map((c, i) => {
    const j = inked(new THREE.BoxGeometry(0.36, 0.22, 0.05), c, fine);
    j.position.set(-0.02 + (i - 1) * 0.02, 0.2 + i * 0.16, 0.06 + i * 0.03);
    j.rotation.z = (i - 1) * 0.12;
    contents.add(j);
    return j;
  });
  const beanie = inked(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), HAT_COLORS.beanie, fine);
  beanie.rotation.x = Math.PI / 2;
  beanie.position.set(-0.13, 0.6, 0.06);
  const bucket = inked(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20), HAT_COLORS.bucket, fine);
  bucket.rotation.x = Math.PI / 2;
  bucket.position.set(0.11, 0.62, 0.11);
  const noodles = noodlePack();
  noodles.rotation.x = Math.PI / 2;
  noodles.position.set(0.12, 0.1, 0.13);
  contents.add(beanie, bucket, noodles);

  // the lid, hinged on the left edge
  const lid = new THREE.Group();
  lid.position.set(-w / 2, 0, 0);
  const front = inked(new THREE.BoxGeometry(w, h, d / 2), teal, { outline: 0.005 });
  front.position.set(w / 2, h / 2, d / 4);
  lid.add(front);
  for (const x of [-0.13, 0, 0.13]) {
    const rib = inked(new THREE.BoxGeometry(0.035, h - 0.08, 0.012), 0x115e59, fine);
    rib.position.set(w / 2 + x, h / 2, d / 2 + 0.004);
    lid.add(rib);
  }
  // overstuffed: the lid bulges out
  const bulge = inked(new THREE.SphereGeometry(0.3, 20, 12).scale(0.72, 1.05, 0.2), teal, { outline: 0.005 });
  bulge.position.set(w / 2, h / 2, d / 2 - 0.01);
  lid.add(bulge);
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), flatMat(0xfacc15));
  sticker.position.set(w / 2 + 0.1, h * 0.66, d / 2 + 0.058);
  lid.add(sticker);
  g.add(shell, lid);

  // zip seam all round, a strap, the handle, wheels and a name tag
  const seam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.012, h + 0.012, 0.02), flatMat(0x1f2937));
  seam.position.set(0, h / 2, 0);
  seam.scale.set(1, 1, 1);
  g.add(seam);
  const strap = inked(new THREE.BoxGeometry(w + 0.03, 0.05, d + 0.07), 0xfacc15, fine);
  strap.position.set(0, h * 0.42, 0.01);
  g.add(strap);
  const handle = new THREE.Group();
  handle.position.set(0, h, -0.02);
  for (const x of [-0.07, 0.07]) {
    const post = inked(new THREE.BoxGeometry(0.025, 0.05, 0.03), 0x1f2937, fine);
    post.position.set(x, 0.025, 0);
    handle.add(post);
  }
  const grip = inked(new THREE.BoxGeometry(0.17, 0.025, 0.035), 0x1f2937, fine);
  grip.position.y = 0.055;
  handle.add(grip);
  g.add(handle);
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) {
    for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) {
      const wheel = inked(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12).rotateZ(Math.PI / 2), 0x111827, fine);
      wheel.position.set(x, -0.005, z);
      g.add(wheel);
    }
  }
  const tag = inked(new THREE.BoxGeometry(0.07, 0.1, 0.01), 0xef4444, fine);
  tag.position.set(0.1, h + 0.0, d / 2 + 0.03);
  tag.rotation.x = 0.3;
  g.add(tag);
  // a red sleeve stuck in the zip, until it is zipped up
  const sleeve = inked(new THREE.CapsuleGeometry(0.035, 0.12, 4, 10), 0xdc2626, fine);
  sleeve.position.set(w / 2 + 0.03, h * 0.7, 0);
  sleeve.rotation.z = -1.2;
  g.add(sleeve);
  // the zip pull (moves along the seam while Minh zips)
  const pull = inked(new THREE.BoxGeometry(0.03, 0.05, 0.02), 0xcbd5e1, fine);
  g.add(pull);

  g.userData = { lid, contents, jackets, beanie, bucket, noodles, seam, strap, handle, sleeve, pull, bulge };
  // `open`: 0 closed .. 1 lid all the way back; `zip`: 0 open zip .. 1 zipped (pull goes up the right side and over the top)
  g.userData.set = ({ open = 0, zip = 1 } = {}) => {
    lid.rotation.y = -open * 1.95;
    contents.visible = open > 0.02;
    seam.visible = strap.visible = open < 0.02;
    bulge.scale.setScalar(1);
    sleeve.visible = open < 0.02 && zip < 0.98;
    pull.visible = open < 0.02;
    const s = Math.max(0, Math.min(1, zip));
    // path: up the right side (y 0.1 -> h) then over the top to the middle
    const up = Math.min(1, s / 0.75);
    const over = Math.max(0, (s - 0.75) / 0.25);
    pull.position.set(w / 2 + 0.012 - over * w * 0.45, 0.1 + up * (h - 0.12), d / 2 - 0.03);
  };
  g.userData.set({});
  return g;
}

// Where the zip pull is, in the case's own space (for the hand that pulls it)
export function zipPullLocal(zip) {
  const { w, h } = CASE;
  const s = Math.max(0, Math.min(1, zip));
  const up = Math.min(1, s / 0.75);
  const over = Math.max(0, (s - 0.75) / 0.25);
  return new THREE.Vector3(w / 2 + 0.04 - over * w * 0.45, 0.1 + up * (h - 0.12), CASE.d / 2 + 0.01);
}

// Instant noodle pack: a fat orange pillow with a red band and a bowl picture
export function noodlePack() {
  const g = new THREE.Group();
  const body = inked(new THREE.BoxGeometry(0.17, 0.12, 0.045), 0xf97316, { outline: 0.003 });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.035), flatMat(0xdc2626));
  band.position.set(0, 0.03, 0.0231);
  const bowl = new THREE.Mesh(new THREE.CircleGeometry(0.026, 16, 0, Math.PI), flatMat(0xfef3c7));
  bowl.rotation.z = Math.PI;
  bowl.position.set(0, -0.015, 0.0232);
  g.add(body, band, bowl);
  return g;
}

// Boarding pass: white card with a blue stub and a barcode
export function boardingPass() {
  const tex = canvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(w - 64, 0, 64, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 22px ${FONT}`;
    ctx.fillText('BOARDING PASS', 10, 25);
    ctx.fillStyle = '#0f172a';
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText('SGN → ICN', 12, 76);
    for (let i = 0; i < 26; i++) ctx.fillRect(12 + i * 6, 92, i % 3 ? 3 : 2, 26);
  });
  const g = new THREE.Group();
  const card = inked(new THREE.BoxGeometry(0.2, 0.1, 0.004), 0xffffff, { outline: 0.0025, shadow: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.198, 0.098), flatMat(0xffffff, { map: tex }));
  face.position.z = 0.0025;
  const back = face.clone();
  back.rotation.y = Math.PI;
  back.position.z = -0.0025;
  g.add(card, face, back);
  return g;
}

// Grey security tray, origin at the middle of its floor
export const TRAY = { w: 0.5, d: 0.36, h: 0.09 };
export function securityTray(color = 0x9ca3af) {
  const { w, d, h } = TRAY;
  const g = new THREE.Group();
  const floor = inked(new THREE.BoxGeometry(w, 0.015, d), color, { outline: 0.003 });
  floor.position.y = 0.0075;
  g.add(floor);
  for (const [sx, sz, lw, ld] of [[0, -1, w, 0.018], [0, 1, w, 0.018], [-1, 0, 0.018, d], [1, 0, 0.018, d]]) {
    const wall = inked(new THREE.BoxGeometry(lw, h, ld), color, { outline: 0.003 });
    wall.position.set((sx * (w - 0.018)) / 2, h / 2, (sz * (d - 0.018)) / 2);
    g.add(wall);
  }
  return g;
}

// A jacket dumped in a tray (or carried): a soft heap of colour with a sleeve hanging over
export function jacketHeap(color, scale = 1) {
  const g = new THREE.Group();
  const heap = inked(new THREE.SphereGeometry(0.17, 16, 10).scale(1.25, 0.42, 0.9), color, { outline: 0.004 });
  heap.position.y = 0.06;
  const sleeve = inked(new THREE.CapsuleGeometry(0.04, 0.16, 4, 10), color, { outline: 0.003 });
  sleeve.position.set(0.17, 0.07, 0.05);
  sleeve.rotation.set(0.3, 0, 1.25);
  g.add(heap, sleeve);
  g.scale.setScalar(scale);
  return g;
}

// Everything Minh wore, carried in both arms: three jackets and the two hats on top
export function jacketPile() {
  const g = new THREE.Group();
  JACKET_COLORS.forEach((c, i) => {
    const j = jacketHeap(c, 1.05);
    j.position.set((i - 1) * 0.03, i * 0.075, (1 - i) * 0.02);
    j.rotation.y = (i - 1) * 0.35;
    g.add(j);
  });
  const beanie = inked(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), HAT_COLORS.beanie, { outline: 0.003 });
  beanie.position.set(-0.06, 0.25, 0);
  const pom = inked(new THREE.SphereGeometry(0.035, 10, 8), 0xffffff, { outline: 0.002, shadow: false });
  pom.position.set(-0.06, 0.35, 0);
  const crown = inked(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 18), HAT_COLORS.bucket, { outline: 0.003 });
  crown.position.set(0.1, 0.31, 0.02);
  crown.rotation.z = -0.35;
  const brim = inked(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 20), HAT_COLORS.bucket, { outline: 0.003 });
  brim.position.set(0.09, 0.275, 0.02);
  brim.rotation.z = -0.35;
  g.add(beanie, pom, crown, brim);
  return g;
}
