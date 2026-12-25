import * as THREE from 'three';
import {
  INK,
  canvasTexture,
  clamp01,
  easeOutBack,
  flatMat,
  inked,
  starShape,
  toonMat,
} from './toon.js';
import { buildChaletFront, buildChaletRoom } from './chalet.js';
import { buildSydneyRooftop } from './sydney.js';
import { buildSydneyLift } from './lift.js';
import { buildRooftopNight } from './rooftop.js';
import { buildNycStairs, buildNycStreet } from './nycEntrance.js';
import { buildNycWalkup } from './nycWalkup.js';
import { buildUsCafe, buildUsCafeFront } from './usCafe.js';
import { buildAirportCheckin, buildAirportSecurity } from './airport.js';
import { buildVnBedroom } from './vnBedroom.js';
import { buildSeoulCorner } from './seoulCorner.js';
import { addCafeNight, buildAirport, buildCareHome, buildImmigration, buildSeoulStreet, buildSkyFlight, buildStairwell, buildVnHome } from './sets.js';

const fract = (v) => v - Math.floor(v);

// ---------------------------------------------------------------------------
// Painted textures (procedural, deterministic)
// ---------------------------------------------------------------------------

function wallpaperTexture() {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#f2c56b';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e8b456';
      ctx.fillRect(0, 0, w * 0.32, h);
      ctx.fillRect(w * 0.5, 0, w * 0.32, h);
      ctx.fillStyle = '#fbe3a6';
      for (const [x, y] of [[w * 0.41, h * 0.25], [w * 0.91, h * 0.75]]) {
        ctx.beginPath();
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 14);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.fill();
      }
    },
    { repeat: [9, 4] }
  );
}

function woodPanelTexture() {
  return canvasTexture(
    256,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#8f5a36';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7a4a2b';
      for (let i = 0; i < 2; i++) {
        ctx.fillRect(i * (w / 2) + 14, 14, w / 2 - 28, h - 28);
      }
      ctx.fillStyle = '#9d6640';
      for (let i = 0; i < 2; i++) {
        ctx.fillRect(i * (w / 2) + 22, 22, w / 2 - 44, h - 44);
      }
    },
    { repeat: [7, 1] }
  );
}

function floorTexture() {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const tones = ['#b97c4b', '#ad7041', '#c48858', '#b37647'];
      const plank = h / 4;
      for (let r = 0; r < 4; r++) {
        ctx.fillStyle = tones[r % tones.length];
        ctx.fillRect(0, r * plank, w, plank);
        ctx.fillStyle = '#6e4326';
        ctx.fillRect(0, r * plank, w, 3);
        const off = (r * 97) % w;
        ctx.fillRect(off, r * plank, 3, plank);
      }
    },
    { repeat: [6, 8] }
  );
}

function skyTexture() {
  return canvasTexture(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6cc0f0');
    g.addColorStop(0.65, '#bfe6fb');
    g.addColorStop(1, '#fde9b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // clouds
    ctx.fillStyle = '#ffffff';
    for (const [x, y, s] of [[60, 70, 1], [190, 120, 0.8], [120, 190, 0.6]]) {
      ctx.beginPath();
      ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
      ctx.arc(x + 24 * s, y - 10 * s, 26 * s, 0, Math.PI * 2);
      ctx.arc(x + 50 * s, y, 20 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    // city silhouette
    ctx.fillStyle = '#8fb3d3';
    const bld = [[0, 60], [30, 95], [62, 70], [90, 120], [126, 80], [150, 105], [186, 65], [214, 110], [240, 75]];
    for (const [x, bh] of bld) ctx.fillRect(x, h - bh, 28, bh);
    ctx.fillStyle = '#7aa0c2';
    for (const [x, bh] of bld) ctx.fillRect(x + 14, h - bh * 0.6, 16, bh * 0.6);
  });
}

function menuBoardTexture() {
  return canvasTexture(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#26332c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.font = '900 46px "Be Vietnam Pro", sans-serif';
    ctx.fillText('MENU', w / 2, 62);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(w * 0.22, 78, w * 0.56, 4);
    ctx.font = '700 27px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    const items = ['Cà phê sữa đá', 'Bạc xỉu', 'Latte', 'Trà đào'];
    items.forEach((it, i) => ctx.fillText(it, w / 2, 130 + i * 48));
    ctx.fillStyle = '#fca5a5';
    ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Hôm nay: Cold brew', w / 2, 300);
  });
}

function forSaleTexture() {
  return canvasTexture(320, 240, (ctx, w, h) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 10;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#dc2626';
    ctx.font = '900 92px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    ctx.fillText('매매', w / 2, 108);
    ctx.fillStyle = '#111827';
    ctx.font = '900 46px "Be Vietnam Pro", sans-serif';
    ctx.fillText('FOR SALE', w / 2, 164);
    ctx.fillStyle = '#475569';
    ctx.font = '700 22px "Malgun Gothic", "Be Vietnam Pro", sans-serif';
    ctx.fillText('JH 부동산 · JH Realty', w / 2, 204);
  });
}

function burstTexture(c1, c2) {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const rays = 22;
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c2;
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / rays / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a0) * w, cy + Math.sin(a0) * h);
      ctx.lineTo(cx + Math.cos(a1) * w, cy + Math.sin(a1) * h);
      ctx.closePath();
      ctx.fill();
    }
    // soft edge fade
    const g = ctx.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.5);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

function createIcedCoffee(sleeveColor = 0x16a34a) {
  const g = new THREE.Group();
  const cup = inked(new THREE.CylinderGeometry(0.085, 0.065, 0.24, 18), 0xd6a46a, { outline: 0.0045 });
  cup.position.y = 0.12;
  g.add(cup);
  const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.066, 0.17, 18), toonMat(0x7a4a2a));
  coffee.position.y = 0.09;
  g.add(coffee);
  const sleeve = inked(new THREE.CylinderGeometry(0.082, 0.074, 0.08, 18), sleeveColor, { outline: 0.004, shadow: false });
  sleeve.position.y = 0.12;
  g.add(sleeve);
  const lid = inked(new THREE.SphereGeometry(0.088, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xf1f5f9, { outline: 0.004, shadow: false });
  lid.scale.y = 0.55;
  lid.position.y = 0.24;
  g.add(lid);
  const straw = inked(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), 0xef4444, { outline: 0.003, shadow: false });
  straw.position.set(0.02, 0.33, 0);
  straw.rotation.z = -0.2;
  g.add(straw);
  return g;
}

function createPlant(scale = 1) {
  const g = new THREE.Group();
  const pot = inked(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 18), 0xc2410c, { outline: 0.005 });
  pot.position.y = 0.17;
  g.add(pot);
  const rim = inked(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 18), 0xea580c, { outline: 0.004, shadow: false });
  rim.position.y = 0.34;
  g.add(rim);
  const leafColors = [0x16a34a, 0x22c55e, 0x15803d];
  const leaves = [
    [0, 0.62, 0, 0.26],
    [-0.16, 0.5, 0.05, 0.2],
    [0.17, 0.52, 0.02, 0.21],
    [0.05, 0.82, -0.02, 0.19],
    [-0.08, 0.74, 0.1, 0.17],
  ];
  leaves.forEach(([x, y, z, r], i) => {
    const leaf = inked(new THREE.SphereGeometry(r, 16, 12), leafColors[i % 3], { outline: 0.005 });
    leaf.position.set(x, y, z);
    g.add(leaf);
  });
  g.scale.setScalar(scale);
  return g;
}

function createPendantLamp() {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 6), flatMat(INK));
  cord.position.y = 0.6;
  g.add(cord);
  const shade = inked(new THREE.ConeGeometry(0.24, 0.24, 20, 1, true), 0x1f2937, {
    outline: 0.005,
    matOpts: { side: THREE.DoubleSide },
  });
  g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), flatMat(0xfff1b8));
  bulb.position.y = -0.1;
  g.add(bulb);
  return g;
}

function createQuestionMark(color) {
  const g = new THREE.Group();
  const hook = inked(new THREE.TorusGeometry(0.11, 0.04, 10, 24, Math.PI * 1.45), color, { outline: 0.005, shadow: false });
  hook.rotation.z = -Math.PI * 0.25;
  hook.position.y = 0.18;
  const stem = inked(new THREE.CapsuleGeometry(0.04, 0.1, 6, 10), color, { outline: 0.005, shadow: false });
  stem.position.y = 0.02;
  const dot = inked(new THREE.SphereGeometry(0.048, 14, 12), color, { outline: 0.005, shadow: false });
  dot.position.y = -0.13;
  g.add(hook, stem, dot);
  return g;
}

function createRedCross() {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.15, 0.7, 0.1);
  for (const rz of [Math.PI / 4, -Math.PI / 4]) {
    const b = inked(geo, 0xef4444, { outline: 0.006, shadow: false });
    b.rotation.z = rz;
    g.add(b);
  }
  return g;
}

function createLightbulb() {
  const g = new THREE.Group();
  const glass = inked(new THREE.SphereGeometry(0.2, 22, 18), 0xfde047, {
    outline: 0.006,
    shadow: false,
    matOpts: { emissive: 0xfacc15, emissiveIntensity: 0.55 },
  });
  glass.position.y = 0.2;
  const neck = inked(new THREE.CylinderGeometry(0.1, 0.085, 0.1, 16), 0xfde047, {
    outline: 0.005,
    shadow: false,
    matOpts: { emissive: 0xfacc15, emissiveIntensity: 0.55 },
  });
  neck.position.y = 0.02;
  const base = inked(new THREE.CylinderGeometry(0.085, 0.07, 0.12, 16), 0x94a3b8, { outline: 0.005, shadow: false });
  base.position.y = -0.08;
  g.add(glass, neck, base);
  const rayGeo = new THREE.BoxGeometry(0.035, 0.13, 0.03);
  const rays = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = inked(rayGeo, 0xfef08a, { outline: 0.004, shadow: false });
    ray.position.set(Math.cos(a) * 0.36, 0.2 + Math.sin(a) * 0.36, 0);
    ray.rotation.z = a - Math.PI / 2;
    rays.add(ray);
  }
  g.add(rays);
  g.userData.rays = rays;
  return g;
}

function createStar(color = 0xfacc15) {
  const geo = new THREE.ExtrudeGeometry(starShape(0.13, 0.06), { depth: 0.04, bevelEnabled: false });
  geo.center();
  geo.computeVertexNormals();
  return inked(geo, color, { outline: 0.0045, shadow: false, matOpts: { emissive: color, emissiveIntensity: 0.25 } });
}

function createLetterZ(color = 0x7dd3fc) {
  const sh = new THREE.Shape();
  const w = 0.22;
  const h = 0.24;
  const t = 0.06;
  sh.moveTo(-w / 2, h / 2);
  sh.lineTo(w / 2, h / 2);
  sh.lineTo(w / 2, h / 2 - t);
  sh.lineTo(-w / 2 + t * 1.6, -h / 2 + t);
  sh.lineTo(w / 2, -h / 2 + t);
  sh.lineTo(w / 2, -h / 2);
  sh.lineTo(-w / 2, -h / 2);
  sh.lineTo(-w / 2, -h / 2 + t);
  sh.lineTo(w / 2 - t * 1.6, h / 2 - t);
  sh.lineTo(-w / 2, h / 2 - t);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false });
  geo.center();
  geo.computeVertexNormals();
  return inked(geo, color, { outline: 0.004, shadow: false });
}

// K-drama props -------------------------------------------------------------

// Classic parametric heart, ~1 unit tall before scaling
function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x / 34, (y + 4) / 34];
}

function extrudeShape(shape, color, depth = 0.05, outline = 0.0045) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return inked(geo, color, { outline, shadow: false, matOpts: { emissive: color, emissiveIntensity: 0.3 } });
}

function createHeart(color = 0xf43f5e, size = 0.32) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 48; i++) {
    const [x, y] = heartPoint((i / 48) * Math.PI * 2);
    if (i === 0) s.moveTo(x * size, y * size);
    else s.lineTo(x * size, y * size);
  }
  return extrudeShape(s, color);
}

// Two halves of a heart that share the same zig-zag crack
function createBrokenHeart(color = 0xe11d48, size = 0.62) {
  const crack = [];
  const top = heartPoint(0);
  const bottom = heartPoint(Math.PI);
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    const y = top[1] + (bottom[1] - top[1]) * u;
    crack.push([(i % 2 ? 0.07 : -0.05) * (i === 0 || i === 6 ? 0 : 1), y]);
  }
  const half = (from, to, sideCrack) => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 24; i++) {
      const [x, y] = heartPoint(from + ((to - from) * i) / 24);
      if (i === 0) s.moveTo(x * size, y * size);
      else s.lineTo(x * size, y * size);
    }
    for (const [x, y] of sideCrack) s.lineTo(x * size, y * size);
    return extrudeShape(s, color, 0.06, 0.006);
  };
  // Right half runs top -> right lobe -> bottom tip, then back up the crack; left half mirrors it
  const right = half(0, Math.PI, [...crack].reverse());
  const left = half(Math.PI, Math.PI * 2, crack);
  return { left, right };
}

function createPetal(color) {
  const geo = new THREE.CircleGeometry(0.05, 10);
  geo.scale(1, 0.62, 1);
  return new THREE.Mesh(geo, flatMat(color, { side: THREE.DoubleSide }));
}

function createLeaf() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.1);
  s.quadraticCurveTo(0.09, 0, 0, 0.12);
  s.quadraticCurveTo(-0.09, 0, 0, -0.1);
  const leaf = extrudeShape(s, 0xb45309, 0.015, 0.004);
  const vein = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.19, 0.02), flatMat(0x78350f));
  leaf.add(vein);
  return leaf;
}

function createSuitcase() {
  const g = new THREE.Group();
  const body = inked(new THREE.BoxGeometry(0.42, 0.6, 0.22), 0x14b8a6, { outline: 0.005 });
  body.position.y = 0.36;
  g.add(body);
  for (const x of [-0.1, 0.1]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.226), toonMat(0x0f766e));
    rib.position.set(x, 0.36, 0);
    g.add(rib);
  }
  const handle = inked(new THREE.TorusGeometry(0.07, 0.018, 6, 14, Math.PI), 0x1f2937, { outline: 0.003, shadow: false });
  handle.position.set(0, 0.67, 0);
  g.add(handle);
  for (const x of [-0.15, 0.15]) {
    const wheel = inked(new THREE.SphereGeometry(0.035, 8, 8), 0x1f2937, { outline: 0.003, shadow: false });
    wheel.position.set(x, 0.035, 0.06);
    g.add(wheel);
  }
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), flatMat(0xfacc15));
  sticker.position.set(0.08, 0.48, 0.112);
  g.add(sticker);
  return g;
}

function createSparkle(color = 0xfffbe6) {
  const s = new THREE.Shape();
  const pts = 8;
  for (let i = 0; i < pts; i++) {
    const r = i % 2 === 0 ? 0.12 : 0.025;
    const a = (i / pts) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
}

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------

const BURST_COLORS = {
  error: ['#c81e3a', '#ef4444'],
  upgrade: ['#f59e0b', '#fcd34d'],
  celebrate: ['#fbbf24', '#fef3c7'],
  neutral: ['#38bdf8', '#7dd3fc'],
};

// Cafe set (default): mustard wallpaper, wood wainscot, window, menu board, shelf, table
function buildCafe(scene) {
  const WALL_Z = -2.4;

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), toonMat(0xffffff, { map: floorTexture() }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Back wall: wallpaper + wood wainscot + rails
  const wallMat = toonMat(0xffffff, { map: wallpaperTexture() });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), wallMat);
  wall.position.set(0, 4, WALL_Z);
  wall.receiveShadow = true;
  scene.add(wall);

  const wainscot = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.1), toonMat(0xffffff, { map: woodPanelTexture() }));
  wainscot.position.set(0, 0.55, WALL_Z + 0.01);
  wainscot.receiveShadow = true;
  scene.add(wainscot);
  const rail = inked(new THREE.BoxGeometry(16, 0.08, 0.08), 0x6b3f22, { outline: 0.004 });
  rail.position.set(0, 1.12, WALL_Z + 0.04);
  scene.add(rail);
  const skirting = inked(new THREE.BoxGeometry(16, 0.12, 0.06), 0x5a341c, { outline: 0 });
  skirting.position.set(0, 0.06, WALL_Z + 0.03);
  scene.add(skirting);

  // Big café window between the two characters
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0.05, 2.25, WALL_Z + 0.02);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.9), flatMat(0xffffff, { map: skyTexture() }));
  windowGroup.add(sky);
  const frameMat = 0xfdf6e3;
  for (const [w, h, x, y] of [
    [1.86, 0.09, 0, 0.99],
    [1.86, 0.12, 0, -0.99],
    [0.09, 2.06, -0.9, 0],
    [0.09, 2.06, 0.9, 0],
    [0.05, 1.9, 0, 0],
    [1.7, 0.05, 0, 0.2],
  ]) {
    const bar = inked(new THREE.BoxGeometry(w, h, 0.06), frameMat, { outline: 0.004 });
    bar.position.set(x, y, 0.03);
    windowGroup.add(bar);
  }
  const sill = inked(new THREE.BoxGeometry(2.0, 0.07, 0.22), 0x8f5a36, { outline: 0.004 });
  sill.position.set(0, -1.06, 0.1);
  windowGroup.add(sill);
  const sillPlant = createPlant(0.38);
  sillPlant.position.set(0.62, -1.03, 0.1);
  windowGroup.add(sillPlant);
  scene.add(windowGroup);

  // Chalk menu board (left) and shelf with mugs (right)
  const menu = new THREE.Group();
  menu.position.set(-1.6, 2.3, WALL_Z + 0.03);
  menu.scale.setScalar(0.9);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), flatMat(0xffffff, { map: menuBoardTexture() }));
  board.position.z = 0.03;
  const boardFrame = inked(new THREE.BoxGeometry(1.1, 1.35, 0.05), 0x7a4a2b, { outline: 0.004 });
  menu.add(boardFrame, board);
  menu.rotation.z = 0.03;
  scene.add(menu);

  const shelf = new THREE.Group();
  shelf.position.set(1.95, 2.45, WALL_Z + 0.14);
  const plank = inked(new THREE.BoxGeometry(1.2, 0.06, 0.26), 0x8f5a36, { outline: 0.004 });
  shelf.add(plank);
  const mugColors = [0xf8fafc, 0x38bdf8, 0xf472b6, 0xfacc15];
  mugColors.forEach((c, i) => {
    const mug = inked(new THREE.CylinderGeometry(0.075, 0.07, 0.15, 14), c, { outline: 0.004 });
    mug.position.set(-0.42 + i * 0.28, 0.105, 0);
    shelf.add(mug);
  });
  const shelf2 = plank.clone();
  shelf2.position.y = -0.55;
  shelf.add(shelf2);
  const jar = inked(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 14), 0x7c4a2a, { outline: 0.004 });
  jar.position.set(-0.3, -0.4, 0);
  const shelfPlant = createPlant(0.35);
  shelfPlant.position.set(0.25, -0.52, 0);
  shelf.add(jar, shelfPlant);
  scene.add(shelf);

  // Pendant lamps
  const lamps = [];
  for (const x of [-1.15, 1.25]) {
    const lamp = createPendantLamp();
    lamp.position.set(x, 3.35, -0.9);
    scene.add(lamp);
    lamps.push(lamp);
  }

  // Floor plants at the corners
  const plantR = createPlant(1.05);
  plantR.position.set(2.5, 0, -1.5);
  scene.add(plantR);

  // Round café table between the characters
  const table = new THREE.Group();
  table.position.set(0.03, 0, 0.42);
  const top = inked(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32), 0xa86b3d, { outline: 0.005 });
  top.position.y = 0.95;
  const topEdge = inked(new THREE.CylinderGeometry(0.51, 0.51, 0.025, 32), 0x7a4a2b, { outline: 0 });
  topEdge.position.y = 0.915;
  const stem = inked(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 10), 0x2b2b2b, { outline: 0.004 });
  stem.position.y = 0.46;
  const foot = inked(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 24), 0x2b2b2b, { outline: 0.004 });
  foot.position.y = 0.02;
  table.add(top, topEdge, stem, foot);
  const cup1 = createIcedCoffee(0x16a34a);
  cup1.position.set(-0.2, 0.98, 0.08);
  const cup2 = createIcedCoffee(0x2563eb);
  cup2.position.set(0.22, 0.98, -0.02);
  const vase = inked(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 12), 0xf8fafc, { outline: 0.004 });
  vase.position.set(0.02, 1.05, -0.2);
  const flower = inked(new THREE.SphereGeometry(0.055, 12, 10), 0xf472b6, { outline: 0.004 });
  flower.position.set(0.02, 1.2, -0.2);
  table.add(cup1, cup2, vase, flower);
  scene.add(table);

  // --- Counter with the old espresso machine (left wall) ---
  const counter = new THREE.Group();
  counter.position.set(-1.8, 0, -1.62);
  const cBody = inked(new THREE.BoxGeometry(1.3, 0.98, 0.6), 0x8f5a36, { outline: 0.005 });
  cBody.position.y = 0.49;
  const cTop = inked(new THREE.BoxGeometry(1.4, 0.06, 0.68), 0xe7dccb, { outline: 0.004 });
  cTop.position.y = 1.01;
  const cPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.7), toonMat(0xffffff, { map: woodPanelTexture() }));
  cPanel.position.set(0, 0.48, 0.302);
  counter.add(cBody, cTop, cPanel);
  scene.add(counter);

  const machine = new THREE.Group();
  machine.position.set(-2.0, 1.04, -1.7);
  const mBody = inked(new THREE.BoxGeometry(0.62, 0.42, 0.36), 0xb91c1c, { outline: 0.005 });
  mBody.position.y = 0.21;
  const mTop = inked(new THREE.BoxGeometry(0.6, 0.04, 0.34), 0xcbd5e1, { outline: 0.003 });
  mTop.position.y = 0.44;
  const mTray = inked(new THREE.BoxGeometry(0.56, 0.03, 0.12), 0x94a3b8, { outline: 0.003 });
  mTray.position.set(0, 0.015, 0.22);
  machine.add(mBody, mTop, mTray);
  for (const x of [-0.15, 0.15]) {
    const gh = inked(new THREE.CylinderGeometry(0.05, 0.045, 0.07, 14), 0xcbd5e1, { outline: 0.003 });
    gh.position.set(x, 0.13, 0.2);
    const handle = inked(new THREE.BoxGeometry(0.03, 0.03, 0.14), 0x111827, { outline: 0.002 });
    handle.position.set(x, 0.1, 0.29);
    machine.add(gh, handle);
  }
  const gauge = inked(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), 0xf8fafc, { outline: 0.003 });
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.31, 0.185);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.004), flatMat(0xdc2626));
  needle.position.set(0, 0.31, 0.198);
  const wand = inked(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), 0xcbd5e1, { outline: 0.002 });
  wand.position.set(0.3, 0.12, 0.14);
  wand.rotation.z = 0.25;
  machine.add(gauge, needle, wand);
  for (let i = 0; i < 3; i++) {
    const cup = inked(new THREE.CylinderGeometry(0.04, 0.035, 0.06, 12), 0xf8fafc, { outline: 0.002 });
    cup.position.set(-0.18 + i * 0.14, 0.49, 0);
    machine.add(cup);
  }
  scene.add(machine);
  const machineHome = machine.position.clone();

  // --- Order counter between the customer (left) and the barista (right), beat prop `order_counter`:
  // wood front, stone top, a POS tablet turned toward the customer, a tip jar, cups and a oc_pastry case.
  const orderCounter = new THREE.Group();
  orderCounter.position.set(0.08, 0, -0.18);
  const oc_ocBody = inked(new THREE.BoxGeometry(0.7, 0.98, 1.2), 0x8f5a36, { outline: 0.005 });
  oc_ocBody.position.y = 0.49;
  const oc_ocTop = inked(new THREE.BoxGeometry(0.8, 0.06, 1.3), 0xe7dccb, { outline: 0.004 });
  oc_ocTop.position.y = 1.01;
  const oc_ocPanel = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.72), toonMat(0xffffff, { map: woodPanelTexture() }));
  oc_ocPanel.rotation.y = -Math.PI / 2;
  oc_ocPanel.position.set(-0.352, 0.48, 0);
  orderCounter.add(oc_ocBody, oc_ocTop, oc_ocPanel);
  // POS tablet on a stand, screen toward the customer
  const oc_pos = new THREE.Group();
  oc_pos.position.set(-0.2, 1.04, 0.28);
  const oc_posStand = inked(new THREE.CylinderGeometry(0.03, 0.06, 0.12, 12), 0x334155, { outline: 0.003 });
  oc_posStand.position.y = 0.06;
  const oc_posBody = inked(new THREE.BoxGeometry(0.03, 0.2, 0.28), 0x1e293b, { outline: 0.003 });
  oc_posBody.position.y = 0.2;
  oc_posBody.rotation.z = 0.35;
  const oc_posScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), flatMat(0xe0f2fe));
  oc_posScreen.rotation.y = -Math.PI / 2;
  oc_posScreen.position.set(-0.017, 0, 0);
  oc_posBody.add(oc_posScreen);
  oc_pos.add(oc_posStand, oc_posBody);
  orderCounter.add(oc_pos);
  // Tip jar with a few oc_coins and a TIPS label
  const tipJar = new THREE.Group();
  tipJar.position.set(-0.22, 1.04, -0.08);
  const oc_glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.07, 0.17, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
  );
  oc_glass.position.y = 0.085;
  const oc_coins = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.04, 16), flatMat(0xfbbf24));
  oc_coins.position.y = 0.025;
  const oc_tipLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.05),
    flatMat(0xffffff, {
      map: canvasTexture(256, 108, (ctx, w, h) => {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#7c2d12';
        ctx.font = '900 72px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TIPS', w / 2, h / 2 + 4);
      }),
    })
  );
  oc_tipLabel.rotation.y = -Math.PI / 2;
  oc_tipLabel.position.set(-0.078, 0.1, 0);
  tipJar.add(oc_glass, oc_coins, oc_tipLabel);
  orderCounter.add(tipJar);
  // Stack of takeaway cups and a small oc_glass oc_pastry case at the barista's end
  for (let i = 0; i < 3; i++) {
    const c = inked(new THREE.CylinderGeometry(0.05, 0.04, 0.1, 14), 0xf8fafc, { outline: 0.002 });
    c.position.set(0.12, 1.09 + i * 0.045, -0.4);
    orderCounter.add(c);
  }
  const oc_caseBase = inked(new THREE.BoxGeometry(0.36, 0.04, 0.36), 0x6b4423, { outline: 0.003 });
  oc_caseBase.position.set(0.06, 1.06, 0.0);
  const oc_dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3, depthWrite: false })
  );
  oc_dome.position.set(0.06, 1.08, 0.0);
  oc_dome.scale.set(1, 0.8, 1);
  const oc_pastry = inked(new THREE.TorusGeometry(0.05, 0.025, 8, 14, Math.PI * 1.2), 0xd97706, { outline: 0.003 });
  oc_pastry.position.set(0.06, 1.11, 0.0);
  oc_pastry.rotation.x = -Math.PI / 2;
  orderCounter.add(oc_caseBase, oc_dome, oc_pastry);
  orderCounter.visible = false;
  scene.add(orderCounter);

  // Smoke puffs out of the broken machine (`machine_smoke`)
  const smoke = new THREE.Group();
  smoke.position.set(-2.0, 1.5, -1.62);
  const puffs = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(1, 14, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x6b7280 : 0xe5e7eb, transparent: true, depthWrite: false })
    );
    smoke.add(m);
    puffs.push(m);
  }
  smoke.visible = false;
  scene.add(smoke);

  // Phin brewing on the counter (`phin`, `phin_brew` fills the glass over ~3s)
  const phinSet = new THREE.Group();
  phinSet.position.set(-1.38, 1.04, -1.48);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.15, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
  );
  glass.position.y = 0.075;
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.054, 0.03, 16), toonMat(0xfef3c7));
  milk.position.y = 0.017;
  const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 1, 16), toonMat(0x3b1d0e));
  const pCup = inked(new THREE.CylinderGeometry(0.052, 0.046, 0.075, 16), 0xcbd5e1, { outline: 0.003 });
  pCup.position.y = 0.2;
  const pPlate = inked(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 18), 0xcbd5e1, { outline: 0.003 });
  pPlate.position.y = 0.158;
  const pLid = inked(new THREE.CylinderGeometry(0.056, 0.056, 0.012, 16), 0xe2e8f0, { outline: 0.003 });
  pLid.position.y = 0.243;
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), toonMat(0x3b1d0e));
  const tin = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), 0xf8fafc, { outline: 0.003 });
  tin.position.set(0.17, 0.05, 0.02);
  const tinLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.051, 0.05, 16, 1, true), toonMat(0x2563eb));
  tinLabel.position.copy(tin.position);
  phinSet.add(glass, milk, brew, pCup, pPlate, pLid, drop, tin, tinLabel);
  phinSet.visible = false;
  scene.add(phinSet);

  // FOR SALE notice taped on the café window (`for_sale`; `for_sale_slap` slaps it on at 0.35s)
  const sign = new THREE.Group();
  sign.position.set(0.55, 1.92, -2.3);
  const signPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.48), flatMat(0xffffff, { map: forSaleTexture() }));
  sign.add(signPaper);
  for (const [x, y] of [[-0.3, 0.22], [0.3, 0.22], [-0.3, -0.22], [0.3, -0.22]]) {
    const tape = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.8 })
    );
    tape.position.set(x, y, 0.002);
    tape.rotation.z = x * y > 0 ? 0.6 : -0.6;
    sign.add(tape);
  }
  sign.visible = false;
  scene.add(sign);

  function update({ timeSec, beatLocalTime = 0, props = [] }) {
    table.visible = !props.includes('no_table'); // episodes that need the floor clear
    orderCounter.visible = props.includes('order_counter');
    lamps.forEach((l, i) => {
      l.rotation.z = Math.sin(timeSec * 1.3 + i) * 0.03;
    });

    const smoking = props.includes('machine_smoke');
    smoke.visible = smoking;
    machine.position.copy(machineHome);
    needle.rotation.z = smoking ? 1.2 + Math.sin(timeSec * 40) * 0.15 : -0.5;
    if (smoking) {
      machine.position.x += Math.sin(timeSec * 63) * 0.006;
      machine.position.y += Math.abs(Math.sin(timeSec * 47)) * 0.004;
      puffs.forEach((m, i) => {
        const ph = fract(beatLocalTime * 0.75 + i / puffs.length);
        m.position.set(Math.sin(i * 2.3 + ph * 3) * 0.28 * ph, ph * 1.3, Math.cos(i * 1.7) * 0.1 * ph);
        m.scale.setScalar(0.12 + ph * 0.42);
        m.material.opacity = 0.92 * (1 - ph * ph) * Math.min(1, beatLocalTime * 4);
      });
    }

    const phinOn = props.includes('phin') || props.includes('phin_brew');
    phinSet.visible = phinOn;
    if (phinOn) {
      const level = props.includes('phin_brew') ? Math.min(1, 0.15 + beatLocalTime / 3.2) : 1;
      const h = 0.1 * level;
      brew.scale.y = Math.max(0.001, h);
      brew.position.y = 0.032 + h / 2;
      const dropT = fract(beatLocalTime / 0.42);
      drop.visible = props.includes('phin_brew');
      drop.position.y = 0.15 - (0.15 - (0.032 + h)) * dropT * dropT;
    }

    const slap = props.includes('for_sale_slap');
    sign.visible = props.includes('for_sale') || (slap && beatLocalTime >= 0.35);
    if (sign.visible) {
      const k = slap ? Math.min(1, (beatLocalTime - 0.35) / 0.14) : 1;
      sign.scale.setScalar(1.25 - 0.25 * k);
      sign.rotation.z = -0.04 + (1 - k) * 0.12;
    }
  }

  return { update };
}

function buildCafeNight(scene) {
  const day = buildCafe(scene);
  const night = addCafeNight(scene);
  return { update: day.update, lighting: night.lighting };
}

const SET_BUILDERS = {
  cafe: buildCafe,
  cafe_night: buildCafeNight,
  rooftop_night: buildRooftopNight,
  vn_home: buildVnHome,
  airport: buildAirport,
  immigration: buildImmigration,
  sky_flight: buildSkyFlight,
  seoul_street: buildSeoulStreet,
  stairwell: buildStairwell,
  care_home: buildCareHome,
  nyc_walkup: buildNycWalkup,
  nyc_street: buildNycStreet,
  nyc_stairs: buildNycStairs,
  us_cafe: buildUsCafe,
  us_cafe_front: buildUsCafeFront,
  airport_checkin: buildAirportCheckin,
  airport_security: buildAirportSecurity,
  vn_bedroom: buildVnBedroom,
  seoul_corner: buildSeoulCorner,
  chalet_room: buildChaletRoom,
  chalet_front: buildChaletFront,
  sydney_rooftop: buildSydneyRooftop,
  sydney_lift: buildSydneyLift,
};
export const SET_IDS = Object.keys(SET_BUILDERS);

// `setIds`: one set id or a list. With several sets (an episode that travels), each set is built
// in its own group and `setActive(id)` shows one at a time; comic effects are shared.
export function createStudioEnvironment(scene, setIds = 'cafe') {
  const WALL_Z = -2.4;
  const ids = (Array.isArray(setIds) ? setIds : [setIds]).filter(Boolean);
  if (!ids.length) ids.push('cafe');
  const sets = {};
  for (const id of ids) {
    const group = new THREE.Group();
    scene.add(group);
    const piece = (SET_BUILDERS[id] || buildCafe)(group);
    sets[id] = { group, piece, lighting: piece.lighting || null };
  }
  let activeId = ids[0];
  let setPiece = sets[activeId].piece;
  function setActive(id) {
    if (!sets[id] || id === activeId) return false;
    activeId = id;
    setPiece = sets[id].piece;
    for (const [k, v] of Object.entries(sets)) v.group.visible = k === id;
    return true;
  }
  for (const [k, v] of Object.entries(sets)) v.group.visible = k === activeId;

  // -------------------------------------------------------------------------
  // Comic effects
  // -------------------------------------------------------------------------

  // Radial sunburst behind the focused character
  const burstTextures = {};
  for (const [k, [a, b]] of Object.entries(BURST_COLORS)) burstTextures[k] = burstTexture(a, b);
  const burstMat = new THREE.MeshBasicMaterial({ map: burstTextures.error, transparent: true, depthWrite: false });
  const burst = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), burstMat);
  burst.position.set(-0.75, 1.9, WALL_Z + 0.25);
  burst.visible = false;
  scene.add(burst);

  const questionMarks = new THREE.Group();
  questionMarks.position.set(1.42, 2.2, 0.05);
  const qms = [
    [createQuestionMark(0xfacc15), -0.12, 0.3, 0.8],
    [createQuestionMark(0xf472b6), 0.12, -0.02, 1.05],
    [createQuestionMark(0x38bdf8), -0.18, -0.32, 0.75],
  ];
  for (const [m, x, y, s] of qms) {
    m.position.set(x, y, 0);
    m.scale.setScalar(s);
    questionMarks.add(m);
  }
  questionMarks.visible = false;
  scene.add(questionMarks);

  const redCross = createRedCross();
  redCross.position.set(-1.42, 1.95, 0.3);
  redCross.visible = false;
  scene.add(redCross);

  const lightbulb = createLightbulb();
  lightbulb.position.set(-0.1, 2.25, 0.15);
  lightbulb.visible = false;
  scene.add(lightbulb);

  const stars = [];
  const starGroup = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const s = createStar(i % 3 === 1 ? 0xfde047 : 0xfacc15);
    starGroup.add(s);
    stars.push({ mesh: s, phase: i * 0.83, x: Math.sin(i * 2.4) * 0.75, z: Math.cos(i * 1.7) * 0.25 });
  }
  starGroup.position.set(-0.78, 1.3, 0.1);
  starGroup.visible = false;
  scene.add(starGroup);

  // Sleepy "Z z z" rising from the examiner's head
  const zzzGroup = new THREE.Group();
  zzzGroup.position.set(1.22, 1.95, 0.1);
  const zzz = [0, 1, 2].map((i) => {
    const z = createLetterZ(i === 1 ? 0xbae6fd : 0x7dd3fc);
    zzzGroup.add(z);
    return { mesh: z, phase: i / 3 };
  });
  zzzGroup.visible = false;
  scene.add(zzzGroup);

  const confettiGroup = new THREE.Group();
  const confetti = [];
  const palette = [0x38bdf8, 0x22c55e, 0xfacc15, 0xf472b6, 0xa78bfa, 0xf97316];
  const confGeo = new THREE.PlaneGeometry(0.1, 0.055);
  for (let i = 0; i < 64; i++) {
    const mesh = new THREE.Mesh(confGeo, flatMat(palette[i % palette.length], { side: THREE.DoubleSide }));
    confettiGroup.add(mesh);
    const seed = (i + 1) * 13.71;
    confetti.push({
      mesh,
      x0: Math.sin(seed * 0.7) * 2.2,
      vx: Math.sin(seed * 2.3) * 0.6,
      vy: -0.6 - Math.abs(Math.cos(seed * 1.7)) * 0.9,
      z: -0.6 + Math.cos(seed * 3.1) * 1.2,
      delay: (i % 16) * 0.05,
      spin: (i % 2 ? 1 : -1) * (3 + (i % 5)),
    });
  }
  confettiGroup.visible = false;
  scene.add(confettiGroup);

  // Hearts rising around one character (hearts_left / hearts_right)
  const SLOT_X = { left: -0.72, right: 0.78 };
  const heartGroup = new THREE.Group();
  const hearts = [];
  for (let i = 0; i < 7; i++) {
    const h = createHeart(i % 3 === 1 ? 0xfb7185 : 0xf43f5e, 0.22 + (i % 3) * 0.06);
    heartGroup.add(h);
    // Spread around (and a little behind) the face, never across it
    const side = i % 2 ? 1 : -1;
    hearts.push({ mesh: h, phase: i / 7, x: side * (0.5 + (i % 3) * 0.12), z: -0.25 + Math.cos(i * 1.3) * 0.15 });
  }
  heartGroup.visible = false;
  scene.add(heartGroup);

  // Big heart that cracks in two and drops (heart_break_left / heart_break_right)
  const broken = createBrokenHeart();
  const brokenGroup = new THREE.Group();
  brokenGroup.add(broken.left, broken.right);
  brokenGroup.visible = false;
  scene.add(brokenGroup);

  // Falling petals across the whole frame
  const petalGroup = new THREE.Group();
  const petals = [];
  for (let i = 0; i < 46; i++) {
    const m = createPetal(i % 3 === 0 ? 0xfbcfe8 : i % 3 === 1 ? 0xf9a8d4 : 0xfce7f3);
    petalGroup.add(m);
    const seed = (i + 3) * 7.31;
    petals.push({
      mesh: m,
      x0: Math.sin(seed) * 3.0,
      z: -1.2 + ((i * 37) % 23) / 23 * 3.4,
      speed: 0.32 + ((i * 13) % 7) * 0.035,
      off: ((i * 0.618) % 1) * 5,
      spin: 1.5 + (i % 4),
    });
  }
  petalGroup.visible = false;
  scene.add(petalGroup);

  // Dry leaves skittering across the floor (awkward-silence gag)
  const leafGroup = new THREE.Group();
  const leaves = [0, 1, 2].map((i) => {
    const m = createLeaf();
    leafGroup.add(m);
    return { mesh: m, delay: i * 0.28, z: 0.9 + i * 0.35, y: 0.1 + i * 0.06 };
  });
  leafGroup.visible = false;
  scene.add(leafGroup);

  // Twinkling sparkles around one character's head (sparkles_left / sparkles_right)
  const sparkleGroup = new THREE.Group();
  const sparkles = [];
  for (let i = 0; i < 8; i++) {
    const m = createSparkle(i % 2 ? 0xfff1a8 : 0xffffff);
    sparkleGroup.add(m);
    const a = (i / 8) * Math.PI * 2;
    sparkles.push({ mesh: m, x: Math.cos(a) * 0.72, y: Math.sin(a) * 0.62, phase: i * 0.77 });
  }
  sparkleGroup.visible = false;
  scene.add(sparkleGroup);

  const suitcase = createSuitcase();
  suitcase.visible = false;
  scene.add(suitcase);

  const sideOf = (props, base) => {
    const p = props.find((x) => x === base || x.startsWith(base + '_'));
    if (!p) return null;
    return p.endsWith('_right') ? 'right' : 'left';
  };

  function popScale(t, dur = 0.32) {
    return Math.max(0.001, easeOutBack(t / dur));
  }

  function update({ timeSec, beatLocalTime, mood = 'neutral', props = [], beat = {} }) {
    setPiece.update({ timeSec, beatLocalTime, mood, props, beat });

    // Sunburst
    const burstKey = props.find((p) => p === 'burst' || p === 'burst_examiner');
    burst.visible = Boolean(burstKey);
    if (burstKey) {
      burstMat.map = burstTextures[mood] || burstTextures.neutral;
      burst.position.x = burstKey === 'burst_examiner' ? 0.78 : -0.72;
      burst.rotation.z = timeSec * 0.35;
      burst.scale.setScalar(popScale(beatLocalTime, 0.28));
    }

    questionMarks.visible = props.includes('question_marks');
    if (questionMarks.visible) {
      questionMarks.scale.setScalar(popScale(beatLocalTime, 0.34));
      qms.forEach(([m, , y], i) => {
        m.position.y = y + Math.sin(timeSec * 5.2 + i * 1.2) * 0.07;
        m.rotation.z = Math.sin(timeSec * 3.4 + i) * 0.18;
      });
    }

    redCross.visible = props.includes('red_cross');
    if (redCross.visible) {
      redCross.scale.setScalar(popScale(beatLocalTime, 0.24));
      redCross.rotation.z = Math.sin(timeSec * 8) * 0.06;
    }

    // lightbulb (classic spot between the two), lightbulb_left / lightbulb_right above one character
    const bulbKey = props.find((p) => p === 'lightbulb' || p.startsWith('lightbulb_'));
    lightbulb.visible = Boolean(bulbKey);
    if (lightbulb.visible) {
      const bulbX = { lightbulb: -0.1, lightbulb_left: -1.3, lightbulb_right: 1.42 }[bulbKey] ?? -0.1;
      const bulbY = bulbKey === 'lightbulb' ? 2.25 : 2.12;
      lightbulb.position.x = bulbX;
      lightbulb.scale.setScalar(popScale(beatLocalTime, 0.32));
      lightbulb.position.y = bulbY + Math.sin(timeSec * 4.5) * 0.05;
      lightbulb.rotation.z = Math.sin(timeSec * 2.2) * 0.12;
      const flick = 0.85 + 0.15 * Math.sin(timeSec * 18);
      lightbulb.userData.rays.scale.setScalar(flick + Math.min(0.3, beatLocalTime));
    }

    starGroup.visible = props.includes('stars');
    if (starGroup.visible) {
      for (const s of stars) {
        const k = ((beatLocalTime * 0.55 + s.phase * 0.25) % 1 + 1) % 1;
        s.mesh.position.set(s.x * (0.6 + k * 0.5), k * 1.9, s.z);
        s.mesh.rotation.z = timeSec * 2 + s.phase;
        s.mesh.scale.setScalar(Math.sin(k * Math.PI) * 1.1 + 0.001);
      }
    }

    zzzGroup.visible = props.includes('zzz');
    if (zzzGroup.visible) {
      for (const z of zzz) {
        const k = ((beatLocalTime * 0.55 + z.phase) % 1 + 1) % 1;
        z.mesh.position.set(k * 0.32 + Math.sin(k * Math.PI * 2) * 0.06, k * 0.6, 0);
        z.mesh.rotation.z = -0.25 + Math.sin(timeSec * 2 + z.phase * 6) * 0.15;
        z.mesh.scale.setScalar((0.55 + k * 0.75) * Math.sin(Math.min(1, k * 1.15) * Math.PI) + 0.001);
      }
    }

    confettiGroup.visible = props.includes('confetti');
    if (confettiGroup.visible) {
      for (const p of confetti) {
        const dt = Math.max(0, beatLocalTime - p.delay);
        p.mesh.position.set(p.x0 + p.vx * dt + Math.sin(dt * 3 + p.spin) * 0.08, 3.6 + p.vy * dt, p.z);
        p.mesh.rotation.set(dt * p.spin, dt * p.spin * 0.7, dt * p.spin * 0.5);
        p.mesh.visible = beatLocalTime >= p.delay;
      }
    }

    const heartSide = sideOf(props, 'hearts');
    heartGroup.visible = Boolean(heartSide);
    if (heartSide) {
      heartGroup.position.set(SLOT_X[heartSide], 1.25, 0);
      for (const h of hearts) {
        const k = ((beatLocalTime * 0.45 + h.phase) % 1 + 1) % 1;
        h.mesh.position.set(h.x + Math.sin(k * Math.PI * 3 + h.phase * 9) * 0.08, k * 1.6, h.z);
        h.mesh.rotation.z = Math.sin(timeSec * 3 + h.phase * 7) * 0.25;
        h.mesh.scale.setScalar(Math.sin(k * Math.PI) * 1.05 + 0.001);
      }
    }

    const breakSide = sideOf(props, 'heart_break');
    brokenGroup.visible = Boolean(breakSide);
    if (breakSide) {
      brokenGroup.position.set(SLOT_X[breakSide], 2.75, 0.3);
      const pop = popScale(beatLocalTime, 0.3);
      const t = Math.max(0, beatLocalTime - 0.55); // hold whole, then crack and fall
      for (const [m, dir] of [[broken.left, -1], [broken.right, 1]]) {
        m.position.set(dir * (t * 0.35 + (t > 0 ? 0.02 : 0)), -t * t * 2.2, 0);
        m.rotation.z = dir * -t * 1.4;
        m.scale.setScalar(pop);
      }
    }

    petalGroup.visible = props.includes('petals');
    if (petalGroup.visible) {
      for (const p of petals) {
        const k = ((timeSec * p.speed + p.off) % 5) / 5; // 0..1 fall cycle
        p.mesh.position.set(p.x0 + Math.sin(timeSec * 1.3 + p.off) * 0.35 - k * 1.2, 4.2 - k * 4.6, p.z);
        p.mesh.rotation.set(timeSec * p.spin, timeSec * p.spin * 0.6, timeSec * 0.8 + p.off);
      }
    }

    leafGroup.visible = props.includes('leaf_blow');
    if (leafGroup.visible) {
      for (const l of leaves) {
        const dt = Math.max(0, beatLocalTime - l.delay);
        const x = 3.2 - dt * 2.1;
        l.mesh.position.set(x, l.y + Math.abs(Math.sin(dt * 7)) * 0.22, l.z);
        l.mesh.rotation.set(dt * 3, dt * 5, dt * 9);
        l.mesh.visible = beatLocalTime >= l.delay && x > -3.4;
      }
    }

    const caseSide = sideOf(props, 'suitcase');
    suitcase.visible = Boolean(caseSide);
    if (caseSide) {
      suitcase.position.set(caseSide === 'left' ? -1.2 : 1.28, 0, 0.12);
      suitcase.rotation.y = caseSide === 'left' ? 0.35 : -0.35;
    }

    const sparkleSide = sideOf(props, 'sparkles');
    sparkleGroup.visible = Boolean(sparkleSide);
    if (sparkleSide) {
      sparkleGroup.position.set(SLOT_X[sparkleSide], 1.9, -0.35);
      for (const s of sparkles) {
        const tw = 0.5 + 0.5 * Math.sin(timeSec * 5 + s.phase * 3);
        s.mesh.position.set(s.x, s.y, 0);
        s.mesh.scale.setScalar(0.4 + tw * 0.9);
        s.mesh.rotation.z = timeSec * 0.8 + s.phase;
        s.mesh.material.opacity = 0.35 + tw * 0.65;
      }
    }
  }

  // Named spots of the active set (a bulb, a door...) that characters can look at
  const points = () => setPiece.points || {};
  const grips = (beat, t) => setPiece.grips?.(beat, t) || {};
  return { update, lighting: setPiece.lighting || null, sets, setActive, activeSet: () => activeId, points, grips };
}
