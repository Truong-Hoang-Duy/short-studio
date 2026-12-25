import * as THREE from 'three';
import { INK, canvasTexture, flatMat, inked } from './toon.js';

// OPIc Practice inside the 3D world: a sign that belongs to the set. Unlike the watermark it is part of the
// picture, so nobody can crop or blur it away without ruining the shot. Every new set gets at least one
// (see "Nhận diện thương hiệu và chống sao chép" in AGENTS.md).
const logo = new Image();
logo.src = new URL('./assets/logo-op.png', import.meta.url).href;
try {
  await logo.decode(); // drawn into textures below, so it must be there before any set is built
} catch (_) {}

const FONT = '"Be Vietnam Pro", sans-serif';

// Wall plate: logo over the name, `w` metres wide, facing +z, origin at its centre
export function brandPlaque(w = 0.5, { frame = 0xd9ae45, paper = '#fffdf6' } = {}) {
  const h = w * 0.86;
  const g = new THREE.Group();
  g.add(inked(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.03), frame, { outline: 0.004, shadow: false }));
  const p = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    flatMat(0xffffff, {
      map: canvasTexture(500, 430, (ctx, cw, ch) => {
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, cw, ch);
        const lw = 350;
        const lh = (lw * (logo.naturalHeight || 176)) / (logo.naturalWidth || 256);
        if (logo.naturalWidth) ctx.drawImage(logo, (cw - lw) / 2, 38, lw, lh);
        ctx.fillStyle = `#${INK.toString(16).padStart(6, '0')}`;
        ctx.font = `900 62px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OPIc Practice', cw / 2, ch - 72, cw - 40);
      }),
    })
  );
  p.position.z = 0.0165;
  g.add(p);
  return g;
}
