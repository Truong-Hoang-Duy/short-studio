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

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------

const BURST_COLORS = {
  error: ['#c81e3a', '#ef4444'],
  upgrade: ['#f59e0b', '#fcd34d'],
  celebrate: ['#fbbf24', '#fef3c7'],
  neutral: ['#38bdf8', '#7dd3fc'],
};

export function createStudioEnvironment(scene) {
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
  const plantL = createPlant(1.25);
  plantL.position.set(-2.35, 0, -1.7);
  scene.add(plantL);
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

  function popScale(t, dur = 0.32) {
    return Math.max(0.001, easeOutBack(t / dur));
  }

  function update({ timeSec, beatLocalTime, mood = 'neutral', props = [] }) {
    // Lamps sway a little
    lamps.forEach((l, i) => {
      l.rotation.z = Math.sin(timeSec * 1.3 + i) * 0.03;
    });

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

    lightbulb.visible = props.includes('lightbulb');
    if (lightbulb.visible) {
      lightbulb.scale.setScalar(popScale(beatLocalTime, 0.32));
      lightbulb.position.y = 2.25 + Math.sin(timeSec * 4.5) * 0.05;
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
  }

  return { update };
}
