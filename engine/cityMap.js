import * as THREE from 'three';
import { canvasTexture, clamp01, toonMat } from './toon.js';

// A tourist's paper map of Seoul, held with both hands in front of the chest (S05). It unfolds
// like an accordion (`open` 0..1) and can be turned in its own plane: `flip` 0 = held upside
// down, 1 = the right way up. The printed map faces the reader, the cover faces everyone else.
export const MAP = { w: 1.0, h: 0.7, panels: 6 };

const FONT = '"Be Vietnam Pro", "Malgun Gothic", sans-serif';
const PX = 1000;

function text(ctx, s, x, y, size, color, weight = 900) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function insideTexture() {
  return canvasTexture(PX, PX * MAP.h, (ctx, w, h) => {
    ctx.fillStyle = '#f7f1dc';
    ctx.fillRect(0, 0, w, h);
    // blocks between white streets, a park, the canal
    const cols = [30, 200, 370, 560, 760, 970];
    const rows = [150, 270, 400, 530, 670];
    for (let r = 0; r < rows.length - 1; r++) {
      for (let c = 0; c < cols.length - 1; c++) {
        ctx.fillStyle = (r + c * 2) % 5 === 0 ? '#bfe3b4' : (r * 3 + c) % 4 === 0 ? '#f3d7a8' : '#e9dfc2';
        ctx.fillRect(cols[c] + 9, rows[r] + 9, cols[c + 1] - cols[c] - 18, rows[r + 1] - rows[r] - 18);
      }
    }
    ctx.strokeStyle = '#5cb3e8';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(0, 455);
    ctx.bezierCurveTo(300, 380, 560, 560, w, 400);
    ctx.stroke();
    ctx.strokeStyle = '#ef7c1c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(370, 140);
    ctx.lineTo(370, 400);
    ctx.lineTo(760, 400);
    ctx.lineTo(760, h);
    ctx.stroke();
    for (const [x, y] of [[370, 270], [560, 400], [760, 600]]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ef7c1c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // title bar at the top edge: the clue that tells which way is up
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, 130);
    text(ctx, 'SEOUL CITY MAP', w / 2, 70, 92, '#ffffff');
    // compass
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(890, 180);
    ctx.lineTo(918, 250);
    ctx.lineTo(862, 250);
    ctx.fill();
    text(ctx, 'N', 890, 285, 52, '#dc2626');
  });
}

function coverTexture() {
  return canvasTexture(PX, PX * MAP.h, (ctx, w, h) => {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.24, 80, 0, Math.PI * 2);
    ctx.fill();
    // palace roof along the bottom
    ctx.fillStyle = '#0f2f86';
    ctx.beginPath();
    ctx.moveTo(60, h);
    ctx.lineTo(150, h - 130);
    ctx.quadraticCurveTo(w / 2, h - 235, w - 150, h - 130);
    ctx.lineTo(w - 60, h);
    ctx.fill();
    text(ctx, 'SEOUL', w * 0.42, h * 0.3, 190, '#ffffff');
    text(ctx, 'CITY MAP', w * 0.42, h * 0.54, 94, '#facc15');
  });
}

export function cityMap() {
  const g = new THREE.Group();
  const sheet = new THREE.Group(); // turns in the plane of the paper
  g.add(sheet);
  const inside = insideTexture();
  const cover = coverTexture();
  const n = MAP.panels;
  const s = MAP.w / n;
  const ink = new THREE.MeshBasicMaterial({ color: 0x1c1512, side: THREE.DoubleSide });
  const slice = (i) => {
    const geo = new THREE.PlaneGeometry(s, MAP.h);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n);
    return geo;
  };
  const panels = [];
  for (let i = 0; i < n; i++) {
    const p = new THREE.Group();
    // cover: outward (+z), reads left to right along +x
    const a = new THREE.Mesh(slice(i), toonMat(0xffffff, { map: cover }));
    a.position.z = 0.0025;
    // inside: toward the reader (-z), so it runs the other way
    const b = new THREE.Mesh(slice(n - 1 - i), toonMat(0xffffff, { map: inside }));
    b.rotation.y = Math.PI;
    b.position.z = -0.0025;
    const edge = [];
    for (const sy of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(s, 0.012, 0.007), ink);
      e.position.y = sy * (MAP.h / 2);
      edge.push(e);
    }
    p.add(a, b, ...edge);
    if (i === 0 || i === n - 1) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.012, MAP.h + 0.012, 0.007), ink);
      e.position.x = (i === 0 ? -1 : 1) * (s / 2);
      p.add(e);
    }
    a.castShadow = true;
    sheet.add(p);
    panels.push(p);
  }
  let half = MAP.w / 2;
  let turn = Math.PI;
  g.userData.set = (open, flip) => {
    const k = clamp01(open);
    // creases never go quite flat: it is a well-used map
    const fold = 0.13 + (1 - k) * 1.25;
    const c = Math.cos(fold) * s;
    const d = Math.sin(fold) * s;
    panels.forEach((p, i) => {
      p.position.set((i - (n - 1) / 2) * c, 0, 0);
      p.rotation.y = (i % 2 ? 1 : -1) * fold;
    });
    sheet.position.z = -d * 0.02;
    half = (c * n) / 2;
    turn = Math.PI * (1 - flip);
    sheet.rotation.z = turn;
    g.visible = open > 0.001;
    g.scale.setScalar(Math.min(1, 0.5 + open * 2.5));
  };
  // Where each hand holds the sheet: the edge on that hand's side, whatever way the map is turned
  g.userData.grip = (side, out) => {
    const cs = Math.abs(Math.cos(turn));
    const sn = Math.abs(Math.sin(turn));
    const reach = Math.min(cs > 1e-3 ? half / cs : 9, sn > 1e-3 ? MAP.h / 2 / sn : 9);
    return g.localToWorld(out.set(side * (reach - 0.035), -0.02, 0.02));
  };
  g.userData.set(0, 0);
  return g;
}
