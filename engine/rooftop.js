import * as THREE from 'three';
import { canvasTexture, flatMat, inked, toonMat } from './toon.js';

// Rooftop at night with two oktapbang rooms (small rooms built on a Seoul rooftop): green-painted
// floor, low concrete parapet with a rail, string lights, water tank on a room's roof, styrofoam
// veggie boxes, night skyline + moon.
// Everything is procedural and deterministic (seeded random, time-driven animation).

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function nightSkyTexture() {
  return canvasTexture(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a0f33');
    g.addColorStop(0.45, '#1d1f5c');
    g.addColorStop(0.78, '#4a2f7d');
    g.addColorStop(1, '#a8568f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const rnd = seeded(7);
    for (let i = 0; i < 170; i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.7;
      const r = rnd() < 0.08 ? 2.6 : 0.8 + rnd() * 1.3;
      ctx.fillStyle = `rgba(255,255,240,${0.45 + rnd() * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon with a soft halo
    const mx = w * 0.76;
    const my = h * 0.2;
    const halo = ctx.createRadialGradient(mx, my, 20, mx, my, 150);
    halo.addColorStop(0, 'rgba(255,246,200,0.55)');
    halo.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 160, my - 160, 320, 320);
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(mx, my, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,196,140,0.45)';
    for (const [dx, dy, r] of [[-16, -10, 11], [14, 12, 8], [8, -20, 6], [-6, 22, 5]]) {
      ctx.beginPath();
      ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function skylineTexture(seed, body, windowOn, windowRate) {
  return canvasTexture(1024, 320, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rnd = seeded(seed);
    let x = -10;
    while (x < w) {
      const bw = 50 + rnd() * 90;
      const bh = 90 + rnd() * 210;
      ctx.fillStyle = body;
      ctx.fillRect(x, h - bh, bw, bh);
      if (rnd() < 0.25) {
        // Rooftop antenna with a red light
        ctx.fillRect(x + bw * 0.5 - 2, h - bh - 26, 4, 26);
        ctx.fillStyle = '#ff5a6e';
        ctx.beginPath();
        ctx.arc(x + bw * 0.5, h - bh - 28, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let wy = h - bh + 12; wy < h - 10; wy += 20) {
        for (let wx = x + 8; wx < x + bw - 12; wx += 16) {
          if (rnd() < windowRate) {
            ctx.fillStyle = rnd() < 0.8 ? windowOn : '#9be7ff';
            ctx.fillRect(wx, wy, 8, 10);
          }
        }
      }
      x += bw + 4 + rnd() * 14;
    }
  });
}

function rooftopFloorTexture() {
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#3f8a68';
      ctx.fillRect(0, 0, w, h);
      // Worn patches of the waterproof paint
      const rnd = seeded(3);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = rnd() < 0.5 ? 'rgba(46,110,82,0.55)' : 'rgba(92,160,125,0.4)';
        ctx.beginPath();
        ctx.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 18, 4 + rnd() * 10, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#2d664c';
      ctx.fillRect(0, 0, w, 3);
      ctx.fillRect(0, 0, 3, h);
    },
    { repeat: [5, 5] }
  );
}

export function concreteTexture() {
  return canvasTexture(
    256,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = '#b9b6c4';
      ctx.fillRect(0, 0, w, h);
      const rnd = seeded(11);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(120,116,140,${0.15 + rnd() * 0.2})`;
        ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 3);
      }
      ctx.fillStyle = '#8f8ba3';
      ctx.fillRect(0, 0, 3, h);
    },
    { repeat: [8, 1] }
  );
}

export function glowTexture() {
  return canvasTexture(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,220,150,1)');
    g.addColorStop(0.35, 'rgba(255,190,110,0.45)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

// Bulbs hanging along a sagging cord between two points
export function createStringLights(p0, p1, sag, count, glowTex) {
  const g = new THREE.Group();
  const pts = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = new THREE.Vector3().lerpVectors(p0, p1, u);
    p.y -= Math.sin(u * Math.PI) * sag;
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.008, 5, false), flatMat(0x1a1626)));
  const bulbs = [];
  const bulbColors = [0xffd27a, 0xffb86b, 0xfff1b8];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const p = curve.getPoint(u);
    const bulbMat = new THREE.MeshBasicMaterial({ color: bulbColors[i % 3] });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), bulbMat);
    bulb.scale.y = 1.3;
    bulb.position.copy(p).add(new THREE.Vector3(0, -0.06, 0));
    g.add(bulb);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    halo.scale.setScalar(0.42);
    halo.position.copy(bulb.position);
    g.add(halo);
    bulbs.push({ halo, phase: i * 1.7 });
  }
  return { group: g, bulbs };
}

function createWaterTank() {
  const g = new THREE.Group();
  const stand = inked(new THREE.BoxGeometry(0.9, 0.3, 0.9), 0x6b7280, { outline: 0.004 });
  stand.position.y = 0.15;
  const tank = inked(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 24), 0x2f8fd8, { outline: 0.005 });
  tank.position.y = 0.78;
  const lid = inked(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 18), 0x1f6fb0, { outline: 0.004 });
  lid.position.y = 1.3;
  g.add(stand, tank, lid);
  for (const y of [0.55, 1.0]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.015, 6, 28), flatMat(0x1d5f96));
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    g.add(band);
  }
  return g;
}

// Oktapbang: a small rooftop room (white walls, flat slab roof, green steel door, one window).
// `doorSide` = which end of the front wall holds the door (the end facing the middle of the roof).
function createRooftopRoom({ lit, doorSide, glowTex, number = null }) {
  const W = 2.3;
  const H = 2.15;
  const D = 1.6;
  const g = new THREE.Group();
  const walls = inked(new THREE.BoxGeometry(W, H, D), 0xf1ece2, { outline: 0.005, matOpts: { map: concreteTexture() } });
  walls.position.y = H / 2;
  g.add(walls);
  const slab = inked(new THREE.BoxGeometry(W + 0.24, 0.12, D + 0.24), 0x9ca3af, { outline: 0.005 });
  slab.position.y = H + 0.06;
  g.add(slab);
  const skirting = new THREE.Mesh(new THREE.BoxGeometry(W + 0.01, 0.16, D + 0.01), toonMat(0xa8a29e));
  skirting.position.y = 0.08;
  g.add(skirting);

  const front = D / 2 + 0.012;
  const doorX = doorSide * (W / 2 - 0.5);
  // Doorway behind the door (seen when it opens): warm room light or a dark room
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.76), flatMat(lit ? 0xffc77a : 0x151a2e));
  doorway.position.set(doorX, 0.91, front + 0.002);
  g.add(doorway);
  // The door hangs on a hinge at the outer edge and swings out toward the yard
  const hinge = new THREE.Group();
  hinge.position.set(doorX + doorSide * 0.36, 0, front + 0.025);
  g.add(hinge);
  const dx = -doorSide * 0.36;
  const door = inked(new THREE.BoxGeometry(0.72, 1.78, 0.05), 0x2f7d5b, { outline: 0.004 });
  door.position.set(dx, 0.92, 0);
  hinge.add(door);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.6, 0.02), toonMat(0x276a4d));
  doorPanel.position.set(dx, 0.62, 0.032);
  hinge.add(doorPanel);
  const peep = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.38, 0.02), flatMat(lit ? 0xffdc9a : 0x26304a));
  peep.position.set(dx, 1.42, 0.032);
  hinge.add(peep);
  const knob = inked(new THREE.SphereGeometry(0.04, 10, 8), 0xe5e7eb, { outline: 0.003, shadow: false });
  knob.position.set(dx - doorSide * 0.26, 0.95, 0.035);
  hinge.add(knob);
  // Digital door lock and room number plate
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.03), flatMat(0x111827));
  lock.position.set(dx - doorSide * 0.26, 1.12, 0.04);
  hinge.add(lock);
  if (number) {
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.2),
      flatMat(0xffffff, {
        map: canvasTexture(128, 86, (ctx, w, h) => {
          ctx.fillStyle = '#e5e7eb';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#374151';
          ctx.lineWidth = 6;
          ctx.strokeRect(3, 3, w - 6, h - 6);
          ctx.fillStyle = '#111827';
          ctx.font = '800 58px "Be Vietnam Pro", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(number), w / 2, h / 2 + 3);
        }),
      })
    );
    plate.position.set(doorX, 1.98, front + 0.004);
    g.add(plate);
  }
  g.userData.setDoor = (k) => {
    hinge.rotation.y = doorSide * 1.75 * k;
  };
  const step = inked(new THREE.BoxGeometry(0.9, 0.08, 0.32), 0xb8b5ae, { outline: 0.004 });
  step.position.set(doorX, 0.04, front + 0.16);
  g.add(step);
  // A pair of slippers by the door
  for (const sx of [-0.08, 0.08]) {
    const slip = inked(new THREE.BoxGeometry(0.1, 0.03, 0.22), lit ? 0xf472b6 : 0x3b82f6, { outline: 0.003, shadow: false });
    slip.position.set(doorX + 0.5 * -doorSide + sx, 0.03, front + 0.24);
    slip.rotation.y = sx * 2;
    g.add(slip);
  }

  // Window with a frame and a cross bar; warm light when someone is home
  const winX = -doorSide * 0.42;
  const frame = inked(new THREE.BoxGeometry(0.86, 0.66, 0.05), 0xe5e7eb, { outline: 0.004 });
  frame.position.set(winX, 1.32, front);
  g.add(frame);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.54, 0.02), flatMat(lit ? 0xffd58a : 0x26304a));
  glass.position.set(winX, 1.32, front + 0.03);
  g.add(glass);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.54, 0.02), flatMat(0xe5e7eb));
  barV.position.set(winX, 1.32, front + 0.045);
  g.add(barV);
  if (lit) {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.02), flatMat(0xfca5a5));
    curtain.position.set(winX - 0.24, 1.32, front + 0.04);
    g.add(curtain);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTex, color: 0xffc27a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    halo.scale.set(1.5, 1.1, 1);
    halo.position.set(winX, 1.32, front + 0.15);
    g.add(halo);
  }
  const sill = inked(new THREE.BoxGeometry(0.96, 0.05, 0.14), 0xd6d3cd, { outline: 0.003, shadow: false });
  sill.position.set(winX, 0.97, front + 0.05);
  g.add(sill);
  return g;
}

function createVeggieBox(seed) {
  const g = new THREE.Group();
  const box = inked(new THREE.BoxGeometry(0.62, 0.3, 0.4), 0xf4f4f5, { outline: 0.004 });
  box.position.y = 0.15;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.34), toonMat(0x5b3a24));
  soil.position.y = 0.3;
  g.add(box, soil);
  const rnd = seeded(seed);
  for (let i = 0; i < 4; i++) {
    const leaf = inked(new THREE.SphereGeometry(0.1 + rnd() * 0.04, 12, 10), i % 2 ? 0x22c55e : 0x16a34a, { outline: 0.004 });
    leaf.position.set(-0.2 + i * 0.13, 0.4 + rnd() * 0.06, -0.04 + rnd() * 0.08);
    g.add(leaf);
  }
  for (let i = 0; i < 3; i++) {
    const chili = inked(new THREE.CapsuleGeometry(0.022, 0.07, 4, 8), 0xdc2626, { outline: 0.003, shadow: false });
    chili.position.set(-0.15 + i * 0.15, 0.42, 0.12);
    chili.rotation.z = 0.4 - i * 0.35;
    g.add(chili);
  }
  return g;
}

export function buildRooftopNight(scene) {
  const glowTex = glowTexture();

  // Backdrop: sky, two skyline layers (far = cooler, near = darker with warm windows)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), flatMat(0xffffff, { map: nightSkyTexture() }));
  sky.position.set(0, 6.5, -16);
  scene.add(sky);
  const far = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 7.5),
    flatMat(0xffffff, { map: skylineTexture(21, '#3a2f6e', '#f7d58a', 0.16), transparent: true, depthWrite: false })
  );
  far.position.set(0, 2.2, -13);
  scene.add(far);
  const near = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 5.2),
    flatMat(0xffffff, { map: skylineTexture(5, '#1d1940', '#ffcf73', 0.24), transparent: true, depthWrite: false })
  );
  near.position.set(0.5, 1.2, -9);
  scene.add(near);

  // Rooftop floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), toonMat(0xffffff, { map: rooftopFloorTexture() }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Low parapet with a metal rail
  const PARAPET_Z = -2.3;
  const wall = inked(new THREE.BoxGeometry(16, 0.85, 0.3), 0xffffff, { outline: 0.004, matOpts: { map: concreteTexture() } });
  wall.position.set(0, 0.425, PARAPET_Z);
  scene.add(wall);
  const cap = inked(new THREE.BoxGeometry(16, 0.07, 0.42), 0xd4d2de, { outline: 0.004 });
  cap.position.set(0, 0.88, PARAPET_Z);
  scene.add(cap);
  const railMat = 0x4b5563;
  const rail = inked(new THREE.CylinderGeometry(0.025, 0.025, 16, 8), railMat, { outline: 0.003 });
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 1.42, PARAPET_Z);
  scene.add(rail);
  for (let x = -6; x <= 6; x += 1.1) {
    const post = inked(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6), railMat, { outline: 0.003, shadow: false });
    post.position.set(x, 1.15, PARAPET_Z);
    scene.add(post);
  }

  // Two oktapbang rooms angled toward the middle of the roof: Minh's (left, dark, just moved
  // in) and Soo-ah's (right, lights on). Doors sit at the inner ends, facing the yard.
  const minhRoom = createRooftopRoom({ lit: false, doorSide: 1, glowTex, number: 2 });
  minhRoom.position.set(-2.3, 0, -2.1);
  minhRoom.rotation.y = 0.55;
  scene.add(minhRoom);
  const sooahRoom = createRooftopRoom({ lit: true, doorSide: -1, glowTex, number: 1 });
  sooahRoom.position.set(2.35, 0, -2.1);
  sooahRoom.rotation.y = -0.55;
  scene.add(sooahRoom);

  // Water tank on Minh's roof, as on most Seoul rooftops
  const tank = createWaterTank();
  tank.position.set(-2.75, 2.27, -2.45);
  tank.scale.setScalar(0.8);
  scene.add(tank);

  // Short masts on the room roofs (above the actors' heads), strands across the yard
  const MAST_X = 1.02;
  for (const x of [-MAST_X, MAST_X]) {
    const mast = inked(new THREE.CylinderGeometry(0.03, 0.035, 1.2, 8), 0x374151, { outline: 0.004 });
    mast.position.set(x, 2.85, -2.05);
    scene.add(mast);
  }
  const strands = [
    createStringLights(new THREE.Vector3(-MAST_X, 3.4, -2.05), new THREE.Vector3(MAST_X, 3.35, -2.05), 0.3, 8, glowTex),
    createStringLights(new THREE.Vector3(-MAST_X, 3.35, -2.05), new THREE.Vector3(-0.6, 3.9, 2.2), 0.4, 9, glowTex),
    createStringLights(new THREE.Vector3(MAST_X, 3.3, -2.05), new THREE.Vector3(0.7, 3.95, 2.2), 0.4, 9, glowTex),
  ];
  for (const s of strands) scene.add(s.group);

  // Soo-ah's little rooftop garden in front of her room
  const box1 = createVeggieBox(4);
  box1.position.set(1.95, 0, -0.85);
  box1.rotation.y = -0.3;
  scene.add(box1);
  const box2 = createVeggieBox(9);
  box2.position.set(2.65, 0, -0.75);
  box2.rotation.y = -0.15;
  scene.add(box2);

  // Low folding table with two cups of instant ramyeon (rooftop snack)
  const table = new THREE.Group();
  table.position.set(0.03, 0, 0.55);
  const top = inked(new THREE.BoxGeometry(0.9, 0.05, 0.55), 0xd97706, { outline: 0.005 });
  top.position.y = 0.42;
  table.add(top);
  for (const [x, z] of [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 6), flatMat(0x3f3f46));
    leg.position.set(x, 0.2, z);
    table.add(leg);
  }
  for (const x of [-0.2, 0.2]) {
    const cup = inked(new THREE.CylinderGeometry(0.1, 0.075, 0.16, 16), 0xf8fafc, { outline: 0.004 });
    cup.position.set(x, 0.53, 0);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.088, 0.05, 16), flatMat(0xdc2626));
    band.position.set(x, 0.55, 0);
    table.add(cup, band);
  }
  scene.add(table);

  // Warm pool of light under the strands
  const warm = new THREE.PointLight(0xffb36b, 3.2, 7.5, 1.6);
  warm.position.set(0, 3.0, -0.6);
  scene.add(warm);

  // Props: door_open_left/right = the door swings open at the start of the beat,
  // door_opened_left/right = already open, door_close_left/right = swings shut.
  function doorState(props, side, beatLocalTime) {
    const ease = (k) => k * k * (3 - 2 * k);
    const k = Math.min(1, beatLocalTime / 0.45);
    if (props.includes(`door_opened_${side}`)) return 1;
    if (props.includes(`door_open_${side}`)) return ease(k);
    if (props.includes(`door_close_${side}`)) return 1 - ease(k);
    return 0;
  }

  function update({ timeSec, beatLocalTime = 0, props = [] }) {
    minhRoom.userData.setDoor(doorState(props, 'left', beatLocalTime));
    sooahRoom.userData.setDoor(doorState(props, 'right', beatLocalTime));
    for (const s of strands) {
      for (const b of s.bulbs) {
        b.halo.material.opacity = 0.75 + 0.25 * Math.sin(timeSec * 2.3 + b.phase);
      }
    }
  }

  return {
    update,
    lighting: {
      background: 0x141a45,
      hemi: { sky: 0xb9c3ff, ground: 0x40365e, intensity: 1.45 },
      key: { color: 0xdce3ff, intensity: 1.55, position: [-2.6, 5.2, 4.2] },
      fill: { color: 0xffc58a, intensity: 0.75, position: [3, 2.5, 3] },
      palettes: {
        neutral: { key: 0xdce3ff, hemi: 0xb9c3ff, accent: 0xffb36b, accentPower: 0 },
        romance: { key: 0xffe4f1, hemi: 0xd4c8ff, accent: 0xff8cc0, accentPower: 2.2 },
        error: { key: 0xffc2cc, hemi: 0xc7a3c8, accent: 0xff3b5c, accentPower: 5.0 },
        upgrade: { key: 0xfff0c4, hemi: 0xd0d4ff, accent: 0xffc53d, accentPower: 3.4 },
        celebrate: { key: 0xfff6e0, hemi: 0xd8dcff, accent: 0xffd166, accentPower: 3.0 },
        sad: { key: 0x9fb0e6, hemi: 0x7d88c4, accent: 0x6b8cff, accentPower: 1.5 },
      },
    },
  };
}
