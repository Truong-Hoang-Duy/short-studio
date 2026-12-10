import * as THREE from 'three';

// Cartoon (cel-shaded) look shared by characters, set and props:
// flat colour bands from a 3-step gradient + thick dark ink outlines (inverted hull).

export const INK = 0x1c1512;

let _gradient = null;
export function toonGradient() {
  if (_gradient) return _gradient;
  // shadow band, mid band, lit band
  const data = new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  _gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  _gradient.minFilter = THREE.NearestFilter;
  _gradient.magFilter = THREE.NearestFilter;
  _gradient.generateMipmaps = false;
  _gradient.needsUpdate = true;
  return _gradient;
}

const _matCache = new Map();
export function toonMat(color, { emissive = 0x000000, emissiveIntensity = 0, map = null, transparent = false, opacity = 1, side = THREE.FrontSide } = {}) {
  const key = `${color}|${emissive}|${emissiveIntensity}|${map ? map.uuid : ''}|${transparent}|${opacity}|${side}`;
  if (_matCache.has(key)) return _matCache.get(key);
  const m = new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient(),
    emissive,
    emissiveIntensity,
    map,
    transparent,
    opacity,
    side,
  });
  _matCache.set(key, m);
  return m;
}

export function flatMat(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, ...opts });
}

// Outline that keeps a near-constant on-screen width: vertices are pushed along the
// view-space normal proportionally to their depth.
const _outlineCache = new Map();
export function outlineMat(width = 0.0065, color = INK) {
  const key = `${width}|${color}`;
  if (_outlineCache.has(key)) return _outlineCache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uWidth: { value: width },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      uniform float uWidth;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        mv.xyz += n * uWidth * max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() { gl_FragColor = vec4(uColor, 1.0); }
    `,
    side: THREE.BackSide,
  });
  _outlineCache.set(key, m);
  return m;
}

/** Adds an ink outline as a child of `mesh` (shares its geometry, follows its transform). */
export function addOutline(mesh, width = 0.0065, color = INK) {
  const o = new THREE.Mesh(mesh.geometry, outlineMat(width, color));
  o.name = 'outline';
  o.castShadow = false;
  o.receiveShadow = false;
  o.renderOrder = -1;
  mesh.add(o);
  return mesh;
}

/** Toon mesh with outline and shadows in one call. */
export function inked(geometry, color, { outline = 0.0065, shadow = true, matOpts = {} } = {}) {
  const mesh = new THREE.Mesh(geometry, toonMat(color, matOpts));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  if (outline) addOutline(mesh, outline);
  return mesh;
}

/** Canvas helper for painted textures (wallpaper, sky, signs...). */
export function canvasTexture(w, h, draw, { repeat = null } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

export function starShape(outer = 0.2, inner = 0.09, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export function easeOutBack(t, c1 = 1.9) {
  const x = clamp01(t);
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
