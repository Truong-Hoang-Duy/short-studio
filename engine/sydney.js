import * as THREE from 'three';
import { canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';
import { box, face, hash, plankTexture, texMat } from './nycWalkup.js';
import { lightString } from './chalet.js';
import { buildLiftCabin, LIFT } from './lift.js';
import { brandPlaque } from './brandMark.js';

// S08: New Year's Eve on an apartment rooftop over Sydney Harbour (midsummer). 360° set in world
// coordinates (slot "origin"): the lift cabin (engine/lift.js) stands at z 0..2.6 with its doors at
// z 0, the roof lies beyond them (-z) and the harbour behind a glass parapet at z -8.2.
export const ROOF = { x0: -4.6, x1: 4.6, z0: -8.2, z1: LIFT.out };
const trim = { outline: 0.002, shadow: false };

function harbourPanorama() {
  return canvasTexture(3072, 768, (ctx, w, h) => {
    const sea = h * 0.7;
    const g = ctx.createLinearGradient(0, 0, 0, sea);
    g.addColorStop(0, '#0b1240');
    g.addColorStop(0.5, '#26286f');
    g.addColorStop(0.82, '#6b3f8f');
    g.addColorStop(1, '#e07a86');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, sea);
    for (let i = 0; i < 260; i++) {
      ctx.globalAlpha = 0.3 + 0.7 * hash(i * 3.3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hash(i) * w, hash(i * 1.7) * sea * 0.62, 1 + hash(i * 2.9) * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const water = ctx.createLinearGradient(0, sea, 0, h);
    water.addColorStop(0, '#5a3f86');
    water.addColorStop(1, '#141a4c');
    ctx.fillStyle = water;
    ctx.fillRect(0, sea, w, h - sea);
    // the city, everywhere but behind the bridge
    for (let i = 0, x = 0; x < w; i++) {
      const bw = 34 + hash(i * 5.1) * 52;
      const open = x > w * 0.44 && x < w * 0.8;
      const bh = open ? 14 + hash(i * 2.2) * 22 : 60 + hash(i * 2.2) * 190;
      ctx.fillStyle = ['#1b1f55', '#23286a', '#171a48'][i % 3];
      ctx.fillRect(x, sea - bh, bw, bh);
      for (let wy = sea - bh + 10; wy < sea - 12; wy += 16) {
        for (let wx = x + 7; wx < x + bw - 9; wx += 13) {
          if (hash(wx * 0.37 + wy * 1.91) > 0.55) {
            ctx.fillStyle = hash(wx + wy) > 0.3 ? '#ffd98a' : '#9fd8ff';
            ctx.fillRect(wx, wy, 6, 8);
          }
        }
      }
      x += bw + 3;
    }
    // steel arch bridge
    const [bx0, bx1] = [w * 0.47, w * 0.63];
    const mid = (bx0 + bx1) / 2;
    const deck = sea - 52;
    ctx.strokeStyle = '#0d1138';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(bx0 - 90, deck);
    ctx.lineTo(bx1 + 90, deck);
    ctx.stroke();
    const arch = (t, k) => [bx0 + (bx1 - bx0) * t, deck + 34 - (k ? 158 : 196) * Math.sin(Math.PI * t) - (k ? 0 : 0)];
    for (const k of [0, 1]) {
      ctx.lineWidth = 9;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const [x, y] = arch(i / 40, k);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 4;
    for (let i = 1; i < 20; i++) {
      const [x, y] = arch(i / 20, 0);
      const [x2, y2] = arch(i / 20, 1);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      if (y2 < deck) ctx.lineTo(x2, deck);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a2f6d';
    for (const x of [bx0 - 26, bx1 - 8]) ctx.fillRect(x, deck - 62, 34, 116);
    for (let i = 0; i <= 26; i++) {
      const [x, y] = arch(i / 26, 0);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(x, y - 7, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // the white sails on the point
    const ox = w * 0.7;
    ctx.fillStyle = '#c9b7dd';
    ctx.fillRect(ox - 40, sea - 22, 250, 22);
    for (const [dx, hh, ww] of [[0, 62, 74], [46, 92, 84], [100, 74, 76], [150, 50, 60]]) {
      ctx.fillStyle = '#fff7ea';
      ctx.strokeStyle = '#8a78b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox + dx - 20, sea - 20);
      ctx.quadraticCurveTo(ox + dx - 6, sea - 20 - hh * 0.9, ox + dx + ww * 0.62, sea - 20 - hh);
      ctx.quadraticCurveTo(ox + dx + ww * 0.36, sea - 20 - hh * 0.4, ox + dx + ww * 0.42, sea - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // lights on the water
    for (let i = 0; i < 320; i++) {
      const y = sea + 6 + hash(i * 1.3) * (h - sea - 12);
      ctx.globalAlpha = 0.5 * (1 - (y - sea) / (h - sea)) + 0.12;
      ctx.fillStyle = ['#ffd98a', '#ff9fb0', '#9fd8ff'][i % 3];
      ctx.fillRect(hash(i * 7.7) * w, y, 14 + hash(i) * 34, 3);
    }
    ctx.globalAlpha = 1;
  });
}

export function buildSydneyRooftop(scene) {
  const { x0, x1, z0, z1 } = ROOF;
  const [W, D, xm, zm] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
  const pano = harbourPanorama();
  pano.wrapS = THREE.RepeatWrapping;
  pano.repeat.x = -1; // seen from inside
  pano.offset.x = 0.05;
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 22, 64, 1, true), flatMat(0xffffff, { map: pano, side: THREE.BackSide }));
  sky.position.set(0, 6.2, -5.3);
  scene.add(sky);
  scene.add(face(W, D, texMat(plankTexture(W, D, { base: '#b98a5e', dark: '#94683f', light: '#cfa274' })), { x: xm, z: zm, normal: '+y' }));

  // parapet: a low white wall, glass, a steel rail
  const wall = (len, x, z, along) => {
    const w = (a, b) => (along ? [a, b] : [b, a]);
    const [bw, bd] = w(len, 0.22);
    scene.add(box(bw, 0.34, bd, 0xe7e2f3, x, 0.17, z, { outline: 0.004 }));
    const [gw, gd] = w(len - 0.1, 0.03);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.62, gd), toonMat(0xbfe6ff, { transparent: true, opacity: 0.16 }));
    glass.position.set(x, 0.67, z);
    glass.material.depthWrite = false;
    scene.add(glass);
    const rail = inked(new THREE.CylinderGeometry(0.035, 0.035, len, 14).rotateZ(Math.PI / 2), 0xd7dbe6, { outline: 0.003 });
    if (!along) rail.rotation.y = Math.PI / 2;
    rail.position.set(x, 1.02, z);
    scene.add(rail);
    for (let k = 0; k <= 4; k++) {
      const p = -len / 2 + 0.08 + (k / 4) * (len - 0.16);
      scene.add(box(0.045, 0.7, 0.045, 0xb9bfd0, x + (along ? p : 0), 0.66, z + (along ? 0 : p), trim));
    }
  };
  wall(W, xm, z0, true);
  wall(D, x0, zm, false);
  wall(D, x1, zm, false);

  // bulbs strung between poles
  for (const [x, z] of [[x0 + 0.25, z0 + 0.3], [x1 - 0.25, z0 + 0.3]]) {
    const p = inked(new THREE.CylinderGeometry(0.035, 0.045, 3.3, 12), 0x3b3f5c, { outline: 0.004 });
    p.position.set(x, 1.65, z);
    scene.add(p);
  }
  const strings = [];
  for (const [a, b, sag] of [[[x0 + 0.25, 3.25, z0 + 0.3], [x1 - 0.25, 3.25, z0 + 0.3], 0.5], [[x0 + 0.25, 3.25, z0 + 0.3], [x0 + 1.2, 3.5, z1], 0.4], [[x1 - 0.25, 3.25, z0 + 0.3], [x1 - 1.2, 3.5, z1], 0.4]]) {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u]);
    }
    const s = lightString(pts, 18, 0.045);
    strings.push(s);
    scene.add(s.group);
  }
  // planters in the corners
  for (const [x, z] of [[x0 + 0.65, z0 + 0.65], [x1 - 0.65, z0 + 0.65]]) {
    scene.add(box(0.6, 0.46, 0.6, 0x4b5078, x, 0.23, z, { outline: 0.005 }));
    for (let i = 0; i < 12; i++) {
      const b = inked(new THREE.SphereGeometry(0.16 + hash(i) * 0.08, 12, 9), i % 2 ? 0x1f9a5a : 0x27b06a, { outline: 0.004 });
      b.position.set(x + (hash(i * 3) - 0.5) * 0.42, 0.55 + hash(i * 5) * 0.34, z + (hash(i * 7) - 0.5) * 0.42);
      scene.add(b);
    }
  }
  // the party: letters on a string, balloons, two bar tables
  scene.add(letterBanner('HAPPY NEW YEAR', [x0 + 0.9, 3.0, z0 + 0.34], [x1 - 0.9, 3.0, z0 + 0.34]));
  const balloons = [];
  const BALLOON = [0xfacc15, 0xf43f5e, 0x38bdf8, 0xf8fafc, 0xa78bfa];
  [[-3.5, -5.2], [3.5, -5.4], [-3.9, -1.4], [3.9, -1.4]].forEach(([x, z], c) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    for (let i = 0; i < 5; i++) {
      const [bx, by, bz] = [(hash(c * 9 + i) - 0.5) * 0.75, 1.75 + hash(c * 5 + i * 3) * 0.75, (hash(c * 3 + i * 7) - 0.5) * 0.6];
      const b = inked(new THREE.SphereGeometry(0.21, 18, 14).scale(1, 1.18, 1), BALLOON[(i + c) % 5], { outline: 0.004 });
      b.position.set(bx, by, bz);
      const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(bx, by - 0.24, bz)), 4, 0.005, 5), flatMat(0xe2e8f0));
      g.add(b, line);
    }
    g.add(box(0.2, 0.16, 0.2, 0xd4a72c, 0, 0.08, 0, trim));
    scene.add(g);
    balloons.push(g);
  });
  for (const [x, z] of [[-3.0, -3.6], [3.1, -3.7]]) {
    const top = inked(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 28), 0xf8fafc, { outline: 0.005 });
    top.position.set(x, 1.02, z);
    const leg = inked(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 12), 0x3b3f5c, { outline: 0.004 });
    leg.position.set(x, 0.5, z);
    scene.add(top, leg);
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.17, 12), toonMat(0xffe08a, { transparent: true, opacity: 0.85 }));
      g.position.set(x + Math.cos(i * 1.7) * 0.22, 1.135, z + Math.sin(i * 1.7) * 0.22);
      scene.add(g);
    }
  }
  const works = fireworks();
  scene.add(works.group);
  const confetti = confettiRain();
  scene.add(confetti.mesh);
  const hat = partyHat(0xf43f5e);
  scene.add(hat);
  const lift = buildLiftCabin(scene, { sign: 'ROOFTOP' });

  return {
    points: { harbour: [0, 2.6, z0 - 8], fireworks: [0.3, 4.6, z0 - 6], ...lift.points },
    grips: lift.grips,
    update(state) {
      const { timeSec = 0, beatLocalTime = 0, beat = {} } = state;
      strings.forEach((s, i) => s.twinkle(timeSec + i));
      balloons.forEach((b, i) => (b.rotation.z = Math.sin(timeSec * 0.9 + i * 1.7) * 0.03));
      lift.update(state);
      // `"fireworks": 0.4`: they start that many seconds into the beat (negative = already going)
      works.update(typeof beat.fireworks === 'number' ? beatLocalTime - beat.fireworks : -1);
      confetti.update(typeof beat.confetti_at === 'number' ? beatLocalTime - beat.confetti_at : -1);
      // `"hat_drop": {at, from: [x, y, z]}`: a party hat slides off somebody's head and hits the floor
      const hd = beat.hat_drop;
      const dt = hd ? beatLocalTime - hd.at : -1;
      hat.visible = dt >= 0;
      if (hat.visible) {
        const [fx, fy, fz] = hd.from;
        const T = Math.sqrt(Math.max(0, fy - 0.12) / 4.9);
        const u = Math.min(1, dt / T);
        const roll = clamp01((dt - T) / 0.7);
        const hop = dt > T && dt < T + 0.26 ? Math.sin(((dt - T) / 0.26) * Math.PI) * 0.12 : 0;
        hat.position.set(fx + u * 0.12 + roll * 0.22, 0.12 + (fy - 0.12) * (1 - u * u) + hop, fz + u * 0.1);
        hat.rotation.set(0, roll * 1.2, -1.75 * Math.min(1, u * 1.1));
      }
    },
    lighting: {
      background: 0x0b1240,
      hemi: { sky: 0xe9e4ff, ground: 0x7a5f86, intensity: 1.5 },
      key: { color: 0xfff0d8, intensity: 1.5, position: [2.2, 7.5, 6], target: [0, 0, -1], shadow: { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 20 } },
      fill: { color: 0xb9c4ff, intensity: 0.4, position: [-4, 3, 2] },
      palettes: { celebrate: { key: 0xfff1d6, hemi: 0xfff0f6, accent: 0xffd166, accentPower: 2.2 } },
    },
  };
}

function letterBanner(text, a, b) {
  const g = new THREE.Group();
  const [A, C] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const M = A.clone().lerp(C, 0.5).add(new THREE.Vector3(0, -0.42, 0));
  const curve = new THREE.QuadraticBezierCurve3(A, M, C);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.012, 6), flatMat(0xf8fafc)));
  const colors = ['#f43f5e', '#facc15', '#38bdf8', '#a78bfa'];
  [...text].forEach((ch, i) => {
    if (ch === ' ') {
      const sign = brandPlaque(0.44); // the hosts' own flag between the words
      sign.position.copy(curve.getPoint((i + 0.5) / text.length)).add(new THREE.Vector3(0, -0.29, 0.03));
      g.add(sign);
      return;
    }
    const tex = canvasTexture(128, 160, (ctx, w, h) => {
      ctx.fillStyle = colors[i % 4];
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#1c1512';
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = i % 4 === 1 ? '#1c1512' : '#ffffff';
      ctx.font = '900 104px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, w / 2, h / 2 + 6);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), flatMat(0xffffff, { map: tex, side: THREE.DoubleSide }));
    m.position.copy(curve.getPoint((i + 0.5) / text.length)).add(new THREE.Vector3(0, -0.27, 0.02));
    g.add(m);
  });
  return g;
}

export function partyHat(color) {
  const g = new THREE.Group();
  const c = inked(new THREE.ConeGeometry(0.15, 0.34, 20), color, { outline: 0.004 });
  g.add(c);
  for (const [y, r] of [[-0.09, 0.128], [0.02, 0.078]]) {
    const s = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 20).rotateX(Math.PI / 2), flatMat(0xfef3c7));
    s.position.y = y;
    g.add(s);
  }
  const pom = inked(new THREE.SphereGeometry(0.045, 12, 10), 0xffffff, { outline: 0.003 });
  pom.position.y = 0.18;
  g.add(pom);
  return g;
}

// Fireworks over the harbour: every shell climbs, bursts into a ring of sparks and fades.
// Closed form in time (any frame can be drawn alone).
function fireworks() {
  const SHELLS = 9;
  const SPARKS = 56;
  const LIFE = 2.3;
  const COLORS = [0xffd84d, 0xff5a7a, 0x6fe0ff, 0xffffff, 0xb78bff, 0x7dff9b];
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), SHELLS * (SPARKS + 1));
  mesh.frustumCulled = false;
  const group = new THREE.Group();
  group.add(mesh);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  const UP = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  return {
    group,
    update(t) {
      group.visible = t >= 0;
      if (t < 0) return;
      let n = 0;
      for (let s = 0; s < SHELLS; s++) {
        const start = s < 3 ? s * 0.16 : s * 0.27;
        const k = Math.floor((t - start) / LIFE);
        const dt = t - start - k * LIFE;
        const seed = s * 17.3 + k * 5.7;
        const x = ((s % 3) - 1) * 3.4 + (hash(seed) - 0.5) * 3.2;
        const y = 5.4 + hash(seed + 1) * 4.4;
        const z = ROOF.z0 - 5.5 - hash(seed + 2) * 4;
        const R = 2.1 + hash(seed + 3) * 1.6;
        const col = COLORS[Math.floor(hash(seed + 4) * 6) % 6];
        const col2 = COLORS[Math.floor(hash(seed + 5) * 6) % 6];
        const up = 0.42;
        for (let i = 0; i <= SPARKS; i++) {
          let size = 0;
          let streak = 1;
          if (k >= 0 && dt >= 0) {
            if (i === SPARKS) {
              if (dt < up) {
                size = 0.1;
                streak = 4;
                o.quaternion.identity();
                o.position.set(x, 1.5 + (y - 1.5) * (1 - (1 - dt / up) ** 2), z);
              }
            } else if (dt >= up) {
              const u = (dt - up) / (LIFE - up);
              const e = 1 - (1 - u) ** 3;
              const inner = i % 3 === 0;
              const a = i * 2.39996;
              const v = 1 - (2 * (i + 0.5)) / SPARKS;
              const q = Math.sqrt(1 - v * v);
              const r = R * e * (inner ? 0.55 : 1);
              o.position.set(x + Math.cos(a) * q * r, y + v * r - u * u * 0.9, z + Math.sin(a) * q * r);
              // a streak pointing away from the heart of the burst, longest while it flies out
              o.quaternion.setFromUnitVectors(UP, dir.set(Math.cos(a) * q, v - u * 0.5, Math.sin(a) * q).normalize());
              size = 0.1 * (1 - u) ** 0.7 * (0.8 + 0.2 * Math.sin(dt * 40 + i));
              streak = 1.5 + 5.5 * (1 - u) ** 2;
              c.set(inner ? col2 : col);
            }
          }
          if (i === SPARKS) c.set(0xfff3c4);
          o.scale.set(Math.max(1e-4, size), Math.max(1e-4, size * streak), Math.max(1e-4, size));
          o.updateMatrix();
          mesh.setMatrixAt(n, o.matrix);
          mesh.setColorAt(n, c);
          n += 1;
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}

function confettiRain() {
  const N = 170;
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), N);
  mesh.frustumCulled = false;
  const o = new THREE.Object3D();
  const cols = [0xfacc15, 0xf43f5e, 0x38bdf8, 0xffffff, 0xa78bfa, 0x4ade80].map((v) => new THREE.Color(v));
  for (let i = 0; i < N; i++) mesh.setColorAt(i, cols[i % 6]);
  return {
    mesh,
    update(t) {
      mesh.visible = t >= 0;
      if (t < 0) return;
      for (let i = 0; i < N; i++) {
        const dt = t - hash(i * 3.1) * 1.1;
        const y = 4.4 + hash(i * 1.9) * 0.8 - Math.max(0, dt) * (0.75 + hash(i * 7.7) * 0.5);
        o.position.set((hash(i) - 0.5) * 5.4 + Math.sin(t * 1.6 + i) * 0.12, Math.max(0.012, y), -0.6 - hash(i * 2.3) * 5);
        if (y > 0.02) o.rotation.set(t * (2 + hash(i * 5) * 4), i, t * (1 + hash(i * 4) * 3));
        else o.rotation.set(-Math.PI / 2, 0, i);
        o.scale.setScalar(dt > 0 ? 1 : 1e-4);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
