import * as THREE from 'three';

// The old photo at the heart of the series: two young women in front of a small café in Seoul,
// 1996. Minh carries one copy; the same picture hangs in Mr. Park's café. One drawing feeds the
// 3D props and the HUD close-up, so the two copies always match.
export function drawOldPhoto(ctx, W, H) {
  // sepia paper
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#e9d3a8');
  g.addColorStop(1, '#c9a46c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const s = W / 512;
  ctx.save();
  ctx.scale(s, s);
  // shop front
  ctx.fillStyle = '#a77b4f';
  ctx.fillRect(70, 70, 372, 250);
  // striped awning
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#f1dfba' : '#8c5a32';
    ctx.beginPath();
    ctx.moveTo(60 + i * 44, 70);
    ctx.lineTo(104 + i * 44, 70);
    ctx.lineTo(108 + i * 44, 118);
    ctx.lineTo(56 + i * 44, 118);
    ctx.closePath();
    ctx.fill();
  }
  // sign
  ctx.fillStyle = '#3b2616';
  ctx.fillRect(150, 30, 212, 40);
  ctx.fillStyle = '#f6e7c8';
  ctx.font = 'bold 26px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LAN CAFÉ', 256, 51);
  // window + door
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(95, 140, 150, 110);
  ctx.fillRect(300, 140, 100, 180);
  ctx.fillStyle = '#d9bf8f';
  ctx.fillRect(103, 148, 64, 94);
  ctx.fillRect(173, 148, 64, 94);
  ctx.fillRect(310, 150, 80, 80);
  // pavement
  ctx.fillStyle = '#b48d5a';
  ctx.fillRect(0, 320, 512, 64);
  // two women, arm in arm
  const person = (x, hair, dress, bun) => {
    ctx.fillStyle = dress;
    ctx.beginPath();
    ctx.moveTo(x - 30, 330);
    ctx.lineTo(x + 30, 330);
    ctx.lineTo(x + 20, 230);
    ctx.lineTo(x - 20, 230);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c597';
    ctx.beginPath();
    ctx.arc(x, 205, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(x, 198, 27, Math.PI, 0);
    ctx.fill();
    if (bun) {
      ctx.beginPath();
      ctx.arc(x + 22, 186, 11, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(x - 27, 198, 10, 34);
      ctx.fillRect(x + 17, 198, 10, 34);
    }
    // smile
    ctx.strokeStyle = '#5a3d24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, 210, 9, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#3b2616';
    ctx.fillRect(x - 11, 198, 5, 5);
    ctx.fillRect(x + 6, 198, 5, 5);
  };
  person(205, '#2a1a10', '#7d5a3c', true); // Minh's grandmother
  person(300, '#3b2616', '#9c6b45', false); // Park's wife, Lan
  ctx.restore();
  // film date stamp
  ctx.fillStyle = '#ff8a1f';
  ctx.font = `bold ${Math.round(22 * s)}px "Courier New", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText("'96 4 27", W - 14 * s, H - 14 * s);
  // age: vignette + scratches
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7);
  v.addColorStop(0, 'rgba(60,35,10,0)');
  v.addColorStop(1, 'rgba(60,35,10,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,245,220,0.35)';
  ctx.lineWidth = 1.5 * s;
  for (const [x1, y1, x2, y2] of [[60, 20, 140, 330], [400, 10, 380, 200], [250, 300, 330, 370]]) {
    ctx.beginPath();
    ctx.moveTo(x1 * s, y1 * s);
    ctx.lineTo(x2 * s, y2 * s);
    ctx.stroke();
  }
}

let _tex = null;
export function oldPhotoTexture() {
  if (_tex) return _tex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  drawOldPhoto(c.getContext('2d'), c.width, c.height);
  _tex = new THREE.CanvasTexture(c);
  _tex.colorSpace = THREE.SRGBColorSpace;
  return _tex;
}

// Grandma Hạnh's letter that was never sent: airmail envelope, "Gửi Lan" and the café address.
export function drawLetter(ctx, W, H) {
  ctx.fillStyle = '#fbf3df';
  ctx.fillRect(0, 0, W, H);
  // airmail border
  const s = 26;
  for (let i = -2; i < (W + H) * 2 / s; i++) {
    ctx.fillStyle = i % 2 ? '#1d4ed8' : '#dc2626';
    for (const [x, y, w, h] of [[i * s, 0, s * 0.6, 14], [i * s, H - 14, s * 0.6, 14]]) ctx.fillRect(x, y, w, h);
    for (const [x, y, w, h] of [[0, i * s, 14, s * 0.6], [W - 14, i * s, 14, s * 0.6]]) ctx.fillRect(x, y, w, h);
  }
  // stamp
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(W - 128, 36, 88, 104);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(W - 124, 40, 80, 96);
  ctx.setLineDash([]);
  ctx.fillStyle = '#7c2d12';
  ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VIỆT NAM', W - 84, 98);
  // handwriting
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e293b';
  ctx.font = 'italic 700 78px "Segoe Script", "Brush Script MT", cursive';
  ctx.fillText('Gửi Lan', 64, 150);
  ctx.font = 'italic 600 40px "Segoe Script", "Brush Script MT", cursive';
  ctx.fillText('LAN CAFÉ, số 37', 70, 250);
  ctx.fillText('Seoul, Hàn Quốc', 70, 306);
  ctx.strokeStyle = 'rgba(30,41,59,0.25)';
  ctx.lineWidth = 2;
  for (const y of [262, 318]) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(W - 160, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#64748b';
  ctx.font = 'italic 600 30px "Segoe Script", "Brush Script MT", cursive';
  ctx.fillText('Hạnh', W - 180, H - 40);
}
