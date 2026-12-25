import * as THREE from 'three';
import { createStickman } from './stickman.js';
import { createStudioEnvironment } from './props.js';
import { applyCameraShot } from './cameraDirector.js';
import { createHudController } from './hud.js';
import { stairHeight } from './sets.js';
import { liftLight } from './lift.js';

const params = new URLSearchParams(window.location.search);
const isHeadless = params.get('headless') === '1';
const episodeUrl = params.get('episode') || '';
const showSafezone = params.get('safezone') === '1';

if (!isHeadless) {
  document.body.classList.add('preview-mode');
}
if (showSafezone) {
  document.getElementById('safezone-overlay')?.classList.add('visible');
}

const stageWrapper = document.getElementById('stage-wrapper');
const canvas = document.getElementById('webgl-canvas');
const hudRoot = document.getElementById('hud-root');

function syncHudScale() {
  const rect = stageWrapper.getBoundingClientRect();
  const scaleX = rect.width / 1080;
  const scaleY = rect.height / 1920;
  hudRoot.style.transform = `scale(${scaleX}, ${scaleY})`;
}

// Three.js Renderer + Scene
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Flat cartoon colours: no filmic tone mapping (it washes out the cel bands)
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2c56b);

const camera = new THREE.PerspectiveCamera(42, 9 / 16, 0.1, 60);

function syncRendererSize() {
  const rect = stageWrapper.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  renderer.setPixelRatio(isHeadless ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  syncHudScale();
}

// Soft sky/ground fill + one key light; the set decides colours and strengths
const hemiLight = new THREE.HemisphereLight(0xfff4e0, 0x9a7458, 1.55);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
keyLight.position.set(2.2, 5.0, 4.4);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 16;
keyLight.shadow.camera.left = -4.5;
keyLight.shadow.camera.right = 4.5;
keyLight.shadow.camera.top = 4.5;
keyLight.shadow.camera.bottom = -2;
keyLight.shadow.bias = -0.0006;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);
scene.add(keyLight.target);
const DEFAULT_SHADOW = { left: -4.5, right: 4.5, top: 4.5, bottom: -2, near: 0.5, far: 16 };

const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
fillLight.position.set(-3, 2.5, 3);
scene.add(fillLight);

// Mood accent light (red alarm / golden level-up / pink romance) washing over the set
const moodLight = new THREE.PointLight(0xffffff, 0, 9, 1.2);
moodLight.position.set(0, 2.6, 1.6);
scene.add(moodLight);

// Fonts must be ready before painted signs (menu board) are drawn
try {
  await Promise.race([
    Promise.all([
      document.fonts.load('900 46px "Be Vietnam Pro"'),
      document.fonts.load('700 27px "Be Vietnam Pro"'),
    ]),
    new Promise((r) => setTimeout(r, 4000)),
  ]);
} catch (_) {}
// The logo watermark must be decoded before the first captured frame
try {
  await Promise.race([document.getElementById('brand-logo')?.decode(), new Promise((r) => setTimeout(r, 3000))]);
} catch (_) {}

const hud = createHudController();

// Stage slots: where a character stands and how much it turns toward its partner
const SLOTS = {
  left: { x: -0.72, z: -0.08, facing: 0.34 },
  right: { x: 0.78, z: -0.14, facing: -0.38 },
  center: { x: 0.03, z: -0.1, facing: 0 },
  far_left: { x: -1.3, z: -0.45, facing: 0.45 },
  far_right: { x: 1.35, z: -0.5, facing: -0.5 },
  // 360° sets ("staging": "world"): x / z in a beat are world coordinates
  origin: { x: 0, z: 0, facing: 0 },
};

const DEFAULT_LIGHTING = {
  background: 0xf2c56b,
  hemi: { sky: 0xfff4e0, ground: 0x9a7458, intensity: 1.55 },
  key: { color: 0xfff1dc, intensity: 2.1, position: [2.2, 5.0, 4.4] },
  fill: { color: 0xdbeafe, intensity: 0.55, position: [-3, 2.5, 3] },
  palettes: {
    neutral: { key: 0xfff1dc, hemi: 0xfff4e0, accent: 0xffffff, accentPower: 0 },
    error: { key: 0xffc9c2, hemi: 0xf6b3b3, accent: 0xff3b3b, accentPower: 5.5 },
    upgrade: { key: 0xfff3c4, hemi: 0xfff6dc, accent: 0xffc53d, accentPower: 3.5 },
    celebrate: { key: 0xfff8e1, hemi: 0xfffaf0, accent: 0xffd166, accentPower: 3.0 },
    romance: { key: 0xffe6f1, hemi: 0xffeef6, accent: 0xff8cc0, accentPower: 2.4 },
    sad: { key: 0xc9d3ea, hemi: 0xc6cde0, accent: 0x6b8cff, accentPower: 1.2 },
  },
};

let stageRoot = null;
let env = null;
let actors = [];
let lighting = DEFAULT_LIGHTING;
let stageSig = '';

// Builds the set and the characters an episode asks for:
//   "set": "cafe" | "rooftop_night"
//   "cast": { "jiho": { "look": "jiho", "slot": "left" }, ... }  (characters with a slot appear on stage)
// Episodes without staged characters get the classic learner (left) + examiner (right).
function applyLighting(setLighting) {
  lighting = {
    ...DEFAULT_LIGHTING,
    ...(setLighting || {}),
    palettes: { ...DEFAULT_LIGHTING.palettes, ...(setLighting?.palettes || {}) },
  };
  scene.background = new THREE.Color(lighting.background);
  hemiLight.groundColor.set(lighting.hemi.ground);
  hemiLight.intensity = lighting.hemi.intensity;
  keyLight.intensity = lighting.key.intensity;
  keyLight.position.set(...lighting.key.position);
  // A set may aim the sun elsewhere and widen its shadow box (sets bigger than the stage)
  keyLight.target.position.set(...(lighting.key.target || [0, 0, 0]));
  const sh = { ...DEFAULT_SHADOW, ...(lighting.key.shadow || {}) };
  Object.assign(keyLight.shadow.camera, sh);
  keyLight.shadow.camera.updateProjectionMatrix();
  fillLight.color.set(lighting.fill.color);
  fillLight.intensity = lighting.fill.intensity;
  fillLight.position.set(...lighting.fill.position);
}

// Sets an episode uses: the episode `set` plus any beat-level `set` (an episode that travels)
function episodeSetIds(raw) {
  const ids = [raw.set || 'cafe'];
  for (const b of raw.beats || []) if (b.set && !ids.includes(b.set)) ids.push(b.set);
  return ids;
}

function setupStage(raw) {
  const setId = episodeSetIds(raw);
  let staged = Object.entries(raw.cast || {})
    .filter(([, c]) => c && c.slot)
    .map(([id, c]) => ({ id, look: c.look || id, slot: c.slot }));
  if (!staged.length) {
    staged = [
      { id: 'learner', look: 'learner', slot: 'left' },
      { id: 'examiner', look: 'examiner', slot: 'right' },
    ];
  }
  const sig = JSON.stringify([setId, staged]);
  if (sig === stageSig) return;
  stageSig = sig;

  if (stageRoot) scene.remove(stageRoot);
  stageRoot = new THREE.Group();
  scene.add(stageRoot);

  env = createStudioEnvironment(stageRoot, setId);
  applyLighting(env.lighting);

  actors = staged.map(({ id, look, slot }) => {
    const figure = createStickman({ look });
    const s = SLOTS[slot] || SLOTS.left;
    figure.root.position.set(s.x, 0, s.z);
    stageRoot.add(figure.root);
    return { id, look, slot: s, slotName: slot, figure, defaultPose: look === 'examiner' ? 'examiner_listen' : 'idle' };
  });
}

let episodeData = null;
let resolvedBeats = [];
let totalDuration = 10;

function normalizeEpisode(raw) {
  let cursor = 0;
  const beats = (raw.beats || []).map((b, idx) => {
    const start = typeof b.start === 'number' ? b.start : cursor;
    const dur = typeof b.duration === 'number' ? b.duration : 3.2;
    const end = typeof b.end === 'number' ? b.end : start + dur;
    cursor = end;

    // Fallback estimated voice line timings for browser preview mode
    let lineCursor = start + 0.08;
    const lines = (b.voice_lines || []).map((ln) => {
      const lStart = typeof ln.start === 'number' ? ln.start : lineCursor;
      const estDur = Math.max(0.8, (ln.text || '').split(/\s+/).length * 0.34);
      const lEnd = typeof ln.end === 'number' ? ln.end : Math.min(end, lStart + estDur);
      lineCursor = lEnd + 0.14;
      return { ...ln, start: lStart, end: lEnd };
    });

    return { ...b, index: idx, start, end, duration: Math.max(0.1, end - start), voice_lines: lines };
  });

  episodeData = raw;
  resolvedBeats = beats;
  totalDuration = beats.length ? beats[beats.length - 1].end : 10;
  setupStage(raw);
}

function findBeatAt(t) {
  if (!resolvedBeats.length) return null;
  for (const b of resolvedBeats) {
    if (t >= b.start && t < b.end) return b;
  }
  return resolvedBeats[resolvedBeats.length - 1];
}

// A character's state in a beat: `beat.<id>` (e.g. beat.jiho, legacy beat.learner)
const actorState = (beat, id) => beat[id] || {};

function pathLength(path) {
  let L = 0;
  for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  return L;
}

// Point at distance `d` along a polyline, with the direction of travel there
function pointOnPath(path, d) {
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const [bx, bz] = path[i];
    const seg = Math.hypot(bx - ax, bz - az);
    if (d <= seg || i === path.length - 1) {
      const k = seg > 1e-6 ? Math.min(1, Math.max(0, d / seg)) : 1;
      return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, dx: bx - ax, dz: bz - az };
    }
    d -= seg;
  }
  const [x, z] = path[path.length - 1];
  return { x, z, dx: 0, dz: 1 };
}

// Layers put on during a beat: `"layers": 1` already worn, `"layers_at": [0.6, 1.5]` adds one
// more at each time (seconds into the beat). Same for `hats` / `hats_at`. Returns
// { layers, layerPop } or { hats, hatPop } for the stickman.
function wornStack(st, key, local) {
  let n = st[key] || 0;
  let pop = 1;
  for (const t0 of st[`${key}_at`] || []) {
    if (local >= t0) {
      n += 1;
      pop = Math.min(1, (local - t0) / 0.3);
    }
  }
  // `"layers_on": [[at, dur], ...]` puts one more on step by step over `dur` seconds
  let dressing = null;
  for (const [t0, dur] of st[`${key}_on`] || []) {
    if (local >= t0 + dur) n += 1;
    else if (local >= t0 && dressing === null) dressing = (local - t0) / dur;
  }
  // `"layers_off": [[at, dur], ...]` takes the outer one off: the same motion played backwards
  for (const [t0, dur] of st[`${key}_off`] || []) {
    if (local >= t0 + dur) n -= 1;
    else if (local >= t0 && dressing === null) {
      n -= 1;
      dressing = 1 - (local - t0) / dur;
    }
  }
  n = Math.max(0, n);
  return key === 'layers'
    ? { layers: n, layerPop: pop, dress: dressing }
    : { hats: n, hatPop: pop, hatDress: dressing };
}

// Share of the walk done after `t` of `dur` seconds: speed up, steady stride, slow down
function walkProgress(t, dur) {
  if (t <= 0) return 0;
  if (t >= dur) return 1;
  const ta = Math.min(0.35, dur / 3);
  const v = 1 / (dur - ta);
  if (t < ta) return (0.5 * v * t * t) / ta;
  if (t < dur - ta) return 0.5 * v * ta + v * (t - ta);
  const r = dur - t;
  return 1 - (0.5 * v * r * r) / ta;
}

// Animation clock of a beat: slow motion plays the action slower, a freeze frame stops it
// after `freeze_at` seconds (HUD time, captions and audio keep running).
function animLocal(beat, localTime) {
  if (typeof beat.freeze_at === 'number') return Math.min(localTime, beat.freeze_at);
  return localTime * (typeof beat.slowmo === 'number' ? beat.slowmo : 1);
}

// ---------------------------------------------------------------------------------------------
// "staging": "world" (360° sets): bodies face where they walk or what a beat names, heads look at
// people, set spots or points, no cheating toward an audience (the camera goes round them).
//   "face": 1.57            body yaw in radians (0 = toward +z)
//   "face_to": "linda"      or a set spot ("door") or [x, z]
//   "look": "bulb"          or [[0, "linda"], [1.6, "bulb"], [3.0, "forward"]] (seconds into the beat)
//                           targets: a character, a set spot, [x, y, z], "forward", "down", "up"
//   "bump_at": [0.4, 1.5]   shove forward (a stuck door) at these seconds
// ---------------------------------------------------------------------------------------------
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerpAngle = (a, b, k) => a + wrapAngle(b - a) * k;
const smooth01 = (v) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};

// Direction of travel smoothed over the corners of a planned path: the chord from a little
// behind to a little ahead, so a walker rounds a corner instead of snapping to the next leg
function travelDir(path, d, total, at) {
  if (path.length < 3) return [at.dx, at.dz];
  const a = pointOnPath(path, Math.max(0, d - 0.3));
  const b = pointOnPath(path, Math.min(total, d + 0.4));
  const cx = b.x - a.x;
  const cz = b.z - a.z;
  return Math.hypot(cx, cz) > 0.05 ? [cx, cz] : [at.dx, at.dz];
}

// A beat value that may change during the beat: "pose": "idle" or [[0, "idle"], [1.2, "present"]]
// (seconds into the beat). Before the first key the previous beat's value holds.
const isKeyed = (v) => Array.isArray(v) && Array.isArray(v[0]);
const lastKeyed = (v) => (isKeyed(v) ? v[v.length - 1][1] : v);
function keyedAt(v, local, before) {
  if (!isKeyed(v)) return { cur: v, prev: before, since: local };
  let i = -1;
  for (let k = 0; k < v.length; k++) if (local >= v[k][0]) i = k;
  if (i < 0) return { cur: before, prev: before, since: 99 };
  return { cur: v[i][1], prev: i > 0 ? v[i - 1][1] : before, since: i > 0 ? local - v[i][0] : local };
}

// `"smile"`: 1 = the usual smile, above that a widening grin; keyed values ease over 0.35 s
function smileAt(v, local) {
  if (!isKeyed(v)) return v ?? 1;
  let s = v[0][1];
  for (const [t0, a] of v) if (local >= t0) s += (a - s) * (t0 > 0 ? smooth01((local - t0) / 0.35) : 1);
  return s;
}

// A keyed number, `"map_open": [[0, 0], [1.6, 1]]`: eases to each new value over `dur` seconds
function numberAt(v, local, dur) {
  if (!isKeyed(v)) return v ?? 0;
  let n = v[0][1];
  for (const [t0, a] of v) if (local >= t0) n += (a - n) * (t0 > 0 ? smooth01((local - t0) / dur) : 1);
  return n;
}

// `"rig": [[t, {x, y, lean, sit, l: [x, y, toe], r: [...]}], ...]`: hips and ankles in world metres along x,
// for moves no pose can do (climbing in through a window). Smooth through every key.
function rigAt(keys, local) {
  if (!keys) return null;
  const flat = (k) => [k.x, k.y, k.lean, k.sit || 0, ...k.l, ...k.r];
  const T = keys.map((k) => k[0]);
  const V = keys.map((k) => flat(k[1]));
  const n = T.length;
  const t = Math.max(T[0], Math.min(T[n - 1], local));
  let i = 0;
  while (i < n - 2 && t > T[i + 1]) i++;
  const h = T[i + 1] - T[i];
  const u = (t - T[i]) / h;
  // monotone cubic: no overshoot, so a planted foot stays planted
  const slope = (a, c) => (V[a + 1][c] - V[a][c]) / (T[a + 1] - T[a]);
  const tan = (a, c) => {
    if (a === 0 || a === n - 1) return 0;
    const s0 = slope(a - 1, c);
    const s1 = slope(a, c);
    return s0 * s1 <= 0 ? 0 : (2 * s0 * s1) / (s0 + s1);
  };
  const o = V[i].map((v, c) => {
    const w = V[i + 1][c];
    const u2 = u * u;
    const u3 = u2 * u;
    return v * (2 * u3 - 3 * u2 + 1) + h * tan(i, c) * (u3 - 2 * u2 + u) + w * (3 * u2 - 2 * u3) + h * tan(i + 1, c) * (u3 - u2);
  });
  return { x: o[0], y: o[1], lean: o[2], sit: o[3], l: o.slice(4, 7), r: o.slice(7, 10) };
}

function nearestOther(self, list) {
  const others = list.filter((o) => o !== self && !o.hidden);
  if (!others.length) return null;
  return others.reduce((a, b) => (Math.hypot(a.x - self.x, a.z - self.z) <= Math.hypot(b.x - self.x, b.z - self.z) ? a : b));
}

function targetPoint(spec, self, list) {
  if (spec == null) return null;
  if (Array.isArray(spec) && typeof spec[0] === 'number') return spec.length === 2 ? [spec[0], self.headY, spec[1]] : spec;
  if (typeof spec === 'string') {
    const o = list.find((q) => q.actor.id === spec && q !== self && !q.hidden);
    if (o) return [o.x, o.headY - 0.05, o.z];
    const pt = env?.points?.()[spec];
    if (pt) return pt;
  }
  return null;
}

// `"face"`: radians, or [[0, 1.57], [0.9, -0.64]] to turn during the beat (about half a second each)
function keyedYaw(v, local) {
  let yaw = v[0][1];
  for (const [t0, a] of v) if (local >= t0) yaw = lerpAngle(yaw, a, t0 > 0 ? smooth01((local - t0) / 0.5) : 1);
  return yaw;
}

function standYaw(st, self, list, fallback, local = Infinity) {
  if (typeof st.face === 'number') return st.face;
  if (isKeyed(st.face)) return keyedYaw(st.face, local);
  let tp = targetPoint(st.face_to, self, list);
  if (!tp) {
    const n = nearestOther(self, list);
    tp = n ? [n.x, 0, n.z] : null;
  }
  return tp ? Math.atan2(tp[0] - self.x, tp[2] - self.z) : fallback;
}

function lookKeys(st, local) {
  const lk = st.look;
  if (Array.isArray(lk) && Array.isArray(lk[0])) {
    let spec = lk[0][1];
    let prevSpec = spec;
    let since = 99;
    for (const [t0, sp] of lk) {
      if (local >= t0) {
        prevSpec = spec;
        spec = sp;
        since = local - t0;
      }
    }
    return { spec, prevSpec, since };
  }
  return { spec: lk ?? null, prevSpec: lk ?? null, since: 99 };
}

const lastLook = (st) => (Array.isArray(st.look) && Array.isArray(st.look[0]) ? st.look[st.look.length - 1][1] : st.look ?? null);

// [yaw relative to the body, pitch] for a look target
function headAngles(spec, self, yaw, list, speakerId) {
  if (spec === 'forward') return [0, 0];
  if (spec === 'down') return [0, -0.45];
  if (spec === 'up') return [0, 0.55];
  let tp = null;
  if (spec == null) {
    if (self.moving) return [0, 0];
    const talker = list.find((o) => o !== self && !o.hidden && o.actor.id === speakerId);
    const n = talker || nearestOther(self, list);
    tp = n ? [n.x, n.headY - 0.05, n.z] : null;
  } else {
    tp = targetPoint(spec, self, list);
  }
  if (!tp) return [0, 0];
  const dx = tp[0] - self.x;
  const dz = tp[2] - self.z;
  const rel = wrapAngle(Math.atan2(dx, dz) - yaw);
  const pitch = Math.atan2(tp[1] - self.headY, Math.max(0.2, Math.hypot(dx, dz)));
  return [Math.max(-1.55, Math.min(1.55, rel)), Math.max(-0.6, Math.min(0.65, pitch))];
}

// `cut`: the shot opens with everyone already turned the right way (no half-second swivel)
function worldPose(p, list, local, speakerId, cut = false) {
  const { st, prev } = p;
  const cur = standYaw(st, p, list, p.actor.slot.facing, local);
  const from = p.samePrev || cut ? cur : standYaw(prev, p, list, cur);
  let yaw = lerpAngle(from, cur, smooth01(local / 0.5));
  if (p.moving) {
    // walking: turn into the direction of travel, then toward what the beat faces at the end
    const w = st.walk_on ? 1 : Math.min(1, Math.sin(Math.PI * p.mk) * 2.2);
    yaw = lerpAngle(yaw, Math.atan2(p.dir[0], p.dir[1]), w);
  }
  const { spec, prevSpec, since } = lookKeys(st, local);
  let [hy, hp] = headAngles(spec, p, yaw, list, speakerId);
  if (since < 0.32) {
    const [py, pp] = headAngles(prevSpec, p, yaw, list, speakerId);
    const k = smooth01(since / 0.32);
    hy = py + (hy - py) * k;
    hp = pp + (hp - pp) * k;
  }
  const kb = smooth01(local / 0.4);
  if (kb < 1 && !p.samePrev && !cut) {
    const [py, pp] = headAngles(lastLook(prev), p, yaw, list, speakerId);
    hy = py + (hy - py) * kb;
    hp = pp + (hp - pp) * kb;
  }
  return { yaw, lookYaw: hy, lookPitch: hp };
}

// Shoulder-shove: lean back, slam forward, bounce back (metres along the facing direction)
function bumpOffset(st, local) {
  let b = 0;
  for (const t0 of st.bump_at || []) {
    const dt = local - t0;
    if (dt < -0.15 || dt > 0.8) continue;
    if (dt < 0) b += -0.06 * Math.sin(((dt + 0.15) / 0.15) * (Math.PI / 2));
    else if (dt < 0.06) b += -0.06 + 0.2 * (dt / 0.06);
    else b += 0.14 * Math.exp(-(dt - 0.06) * 8);
  }
  return b;
}

function renderAt(timeSec) {
  if (!resolvedBeats.length) return;
  const t = Math.max(0, Math.min(timeSec, totalDuration));
  const beat = findBeatAt(t);
  const prevBeat = beat.index > 0 ? resolvedBeats[beat.index - 1] : beat;
  const beatLocalTime = Math.max(0, t - beat.start);
  const beatProgress = Math.min(1, beatLocalTime / beat.duration);
  const localAnim = animLocal(beat, beatLocalTime);
  const tAnim = beat.start + localAnim;

  // Determine active voice line at timestamp t
  let activeLine = null;
  for (const ln of beat.voice_lines || []) {
    if (t >= ln.start - 0.04 && t <= ln.end + 0.18) {
      activeLine = ln;
      break;
    }
  }
  if (!activeLine && beat.voice_lines?.length) {
    // Keep last line visible briefly until beat ends
    const last = beat.voice_lines[beat.voice_lines.length - 1];
    if (t >= last.start) activeLine = last;
  }

  // Travelling episodes: show the beat's set and take its lighting
  const wantSet = beat.set || episodeData?.set || 'cafe';
  if (env.setActive(wantSet)) applyLighting(env.sets[wantSet].lighting);
  const setChanged = (prevBeat.set || episodeData?.set || 'cafe') !== wantSet;
  const moodPrev = setChanged ? beat : prevBeat;

  // Smooth mood lighting shift (red alarm on mistakes, golden glow on upgrades, pink romance)
  const pals = lighting.palettes;
  const palCurr = pals[beat.mood || 'neutral'] || pals.neutral;
  const palPrev = pals[moodPrev.mood || 'neutral'] || pals.neutral;
  const mBlend = Math.min(1, beatLocalTime / 0.3);
  keyLight.color.copy(new THREE.Color(palPrev.key).lerp(new THREE.Color(palCurr.key), mBlend));
  hemiLight.color.copy(new THREE.Color(palPrev.hemi).lerp(new THREE.Color(palCurr.hemi), mBlend));
  moodLight.color.copy(new THREE.Color(palPrev.accent).lerp(new THREE.Color(palCurr.accent), mBlend));
  const alarmPulse = beat.mood === 'error' ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
  moodLight.intensity =
    (palPrev.accentPower + (palCurr.accentPower - palPrev.accentPower) * mBlend) * alarmPulse;

  // `"flicker": [[from, to], ...]`: failing light. `"key_from": [x, y, z]`: the key light comes from
  // there in this shot (a reverse angle, so faces are not in shade)
  const lit = liftLight(beat.flicker, localAnim);
  hemiLight.intensity = lighting.hemi.intensity * (0.35 + 0.65 * lit);
  keyLight.intensity = lighting.key.intensity * lit;
  keyLight.position.set(...(beat.key_from || lighting.key.position));

  // Who is speaking right now (lip-sync). `figure` (set by render_short.py or the episode
  // cast) maps a speaker onto a staged character; legacy episodes use the speaker id itself.
  const activeSpeaker =
    activeLine && t >= activeLine.start && t <= activeLine.end
      ? activeLine.figure ?? episodeData?.cast?.[activeLine.speaker]?.figure ?? activeLine.speaker
      : null;
  // The camera keeps the beat's speaker in shot before and after the line (pauses, freeze frames),
  // so a close-up never jumps to someone else once the voice stops.
  const beatLine = (beat.voice_lines || [])[0];
  const shotSpeaker =
    activeSpeaker ??
    (beatLine ? beatLine.figure ?? episodeData?.cast?.[beatLine.speaker]?.figure ?? beatLine.speaker : null);

  // `"staging": "facing"` (episode): partners turn toward each other and look at each other,
  // close-ups become eyeline shots from the partner's side. Older episodes keep slot facing.
  const facingMode = episodeData?.staging === 'facing';
  const worldMode = episodeData?.staging === 'world';
  const frozenNow = typeof beat.freeze_at === 'number' && beatLocalTime > beat.freeze_at;

  // Pass 1: where everyone stands this frame (eased from the previous beat)
  const placed = actors.map((actor) => {
    const st = actorState(beat, actor.id);
    // A cut to another set: nobody walks over from where they stood in the last set. `from`
    // ({x, z}) starts a character elsewhere in the new set, so they walk in on the cut.
    // In the same set, `from` walks in a character who was off stage in the previous beat.
    const lastSt = actorState(prevBeat, actor.id);
    const offBefore = lastSt.hidden || !(actor.id in prevBeat) || prevBeat === beat; // first beat too
    // `"restart": true` with `from`: after a cut the character starts again from `from` (time skip)
    const walksIn = Boolean(st.from) && !st.hidden && (setChanged || offBefore || Boolean(st.restart));
    const prev = walksIn ? { ...st, ...st.from, hidden: false } : setChanged ? { ...st } : lastSt;
    const samePrev = (prevBeat === beat && !walksIn) || (setChanged && !st.from);
    const px = prev.x || 0;
    const pz = prev.z || 0;
    const nx = st.x || 0;
    const nz = st.z || 0;
    // Walking: follow the path staging.py planned around furniture and people (world [x, z]
    // points), else a straight line. Natural pace: ease in, steady stride, ease out.
    const sx = actor.slot.x + px;
    const sz = actor.slot.z + pz;
    const ex = actor.slot.x + nx;
    const ez = actor.slot.z + nz;
    const path = !samePrev && Array.isArray(st.path) && st.path.length >= 2 ? st.path : [[sx, sz], [ex, ez]];
    const total = pathLength(path);
    const moveDur = st.move_dur || Math.max(0.8, total / 0.95 + 0.35);
    const tw = samePrev ? moveDur : Math.max(0, localAnim - (st.move_delay || 0));
    const mk = samePrev ? 1 : Math.min(1, tw / moveDur);
    // `"walk_on": true`: mid-walk at both cuts (a montage), no speeding up or slowing down
    const along = st.walk_on ? mk : walkProgress(tw, moveDur);
    const at = samePrev ? { x: ex, z: ez, dx: nx - px, dz: nz - pz } : pointOnPath(path, along * total);
    const moving = !samePrev && total > 0.02 && mk < 1 && tw > 0 && !prev.hidden;
    const turnK = samePrev ? 1 : Math.min(1, localAnim / 0.35);
    const x = at.x;
    // height: `on_stairs` follows the stairwell steps, otherwise `y` (eased like x/z)
    const py = prev.y || 0;
    const ny = st.y || 0;
    // a set with `heightAt(x, z)` (steps, a stoop) lifts everyone to its ground
    const ground = env.sets[wantSet].piece.heightAt;
    const y = ground ? ground(x, at.z) : st.on_stairs ? stairHeight(x) : py + (ny - py) * along;
    return {
      actor,
      st,
      prev,
      samePrev,
      x,
      y,
      z: at.z,
      moving,
      mk,
      stride: moving ? (st.walk_on ? 1 : Math.min(1, Math.min(tw, moveDur - tw) / 0.3)) : 0,
      walkDist: along * total,
      dir: samePrev ? [at.dx, at.dz] : travelDir(path, along * total, total, at),
      turn: (prev.turn || 0) + ((st.turn || 0) - (prev.turn || 0)) * turnK,
      hidden: Boolean(st.hidden),
      headY: typeof st.head_y === 'number' ? st.head_y : y + 1.72 * (actor.figure.height || 1), // `head_y`: sitting down
    };
  });

  for (const p of placed) {
    const { actor, st, prev } = p;
    const rig = rigAt(st.rig, localAnim);
    if (rig) p.x = rig.x;
    actor.figure.root.position.set(p.x, p.y, p.z);
    // Off stage: `hidden` characters are not drawn. Enter by going from a hidden beat with an
    // off-screen x (e.g. 2.4) to a visible one; leave by walking out, then hiding.
    actor.figure.root.visible = !p.hidden;
    if (p.hidden) continue;

    let facing = actor.slot.facing + p.turn;
    let lookYaw = 0;
    if (facingMode) {
      const others = placed.filter((o) => o !== p && !o.hidden);
      if (others.length) {
        const dist = (o) => Math.hypot(o.x - p.x, o.z - p.z);
        // look at whoever is talking, otherwise at the nearest person
        const talker = others.find((o) => o.actor.id === activeSpeaker);
        const tgt = talker || others.reduce((a, b) => (dist(a) <= dist(b) ? a : b));
        const near = others.reduce((a, b) => (dist(a) <= dist(b) ? a : b));
        const dx = near.x - p.x;
        const dz = near.z - p.z;
        const d = Math.hypot(dx, dz) || 1;
        // body: toward the partner, cheated toward the audience so both faces still read
        // `face` (radians) locks the body, e.g. someone sitting in a wheelchair; the head still turns
        facing = typeof st.face === 'number' ? st.face : Math.atan2((dx / d) * 0.8, (dz / d) * 0.8 + 0.42) + p.turn;
        let rel = Math.atan2(tgt.x - p.x, tgt.z - p.z) - facing;
        rel = Math.atan2(Math.sin(rel), Math.cos(rel));
        lookYaw = Math.max(-0.6, Math.min(0.6, rel * 0.75));
      }
      if (p.moving) {
        // walking: turn toward where you are going, then back to the partner
        const w = Math.min(1, Math.sin(Math.PI * p.mk) * 1.8);
        let dd = Math.atan2(p.dir[0], p.dir[1]) - facing;
        dd = Math.atan2(Math.sin(dd), Math.cos(dd));
        facing += dd * w;
        lookYaw *= 1 - w;
      }
    }

    let lookPitch = 0;
    if (worldMode) {
      const wp = worldPose(p, placed, localAnim, activeSpeaker, Boolean(beat.cut));
      facing = wp.yaw;
      lookYaw = wp.lookYaw;
      lookPitch = wp.lookPitch;
      const b = bumpOffset(st, localAnim);
      if (b) actor.figure.root.position.set(p.x + Math.sin(facing) * b, p.y, p.z + Math.cos(facing) * b);
    }
    p.yaw = facing;

    // a line's `with`: ["mia"] says it in chorus
    const speaking = (activeSpeaker === actor.id || (activeSpeaker !== null && Boolean(activeLine.with?.includes(actor.id)))) && !frozenNow;
    let talkLevel = null;
    if (speaking && activeLine.env?.length) {
      const i = Math.floor((t - activeLine.start) * 50);
      talkLevel = activeLine.env[Math.max(0, Math.min(activeLine.env.length - 1, i))] || 0;
    }

    const clownActive = Boolean(st.clown_nose);
    const prevClown = Boolean(prev.clown_nose);
    // `"settled": true`: already in the beat's first pose when the shot opens
    const firstPose = isKeyed(st.pose) ? st.pose[0][1] : st.pose;
    const pk = keyedAt(st.pose, localAnim, (st.settled ? firstPose : lastKeyed(prev.pose)) || actor.defaultPose);
    const hk = keyedAt(st.hold, localAnim, lastKeyed(prev.hold) || null);
    // `"grab": {"from": 2.0, "to": 2.75, "r": "window_handle"}`: that hand (r / l) stays on the
    // set's grip point, moving with it, until `to`. A prop must be held before it moves or breaks.
    let grab = null;
    if (st.grab) {
      const ease = (k) => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
      const w = ease((localAnim - st.grab.from) / (st.grab.ease || 0.3)) * (1 - ease((localAnim - st.grab.to) / (st.grab.ease_out || 0.12)));
      const grips = env?.grips?.(beat, localAnim) || {};
      if (w > 0) {
        grab = {};
        for (const h of ['r', 'l']) if (grips[st.grab[h]]) grab[h] = { at: grips[st.grab[h]], w };
      }
    }
    actor.figure.update({
      timeSec: tAnim,
      pose: pk.cur || actor.defaultPose,
      prevPose: pk.prev || actor.defaultPose,
      blend: pk.since / 0.35,
      emotion: keyedAt(st.emotion, localAnim, lastKeyed(prev.emotion)).cur || 'happy',
      speaking,
      talkLevel,
      clownNoseTime: clownActive ? (prevClown ? 1.0 : localAnim) : -1,
      facingY: facing,
      lookYaw,
      lookPitch,
      poseAge: pk.since,
      walking: p.stride,
      walkPhase: facingMode || worldMode ? (p.walkDist / 0.17) * Math.PI : null,
      hold: hk.cur || null,
      holdAge: isKeyed(st.hold) && st.hold[1] && localAnim >= st.hold[1][0] ? hk.since : 99, // 99 = held since the shot opened
      holdL: keyedAt(st.hold_l, localAnim, null).cur || null,
      towel: Boolean(keyedAt(st.towel, localAnim, false).cur),
      apron: Boolean(st.apron),
      smile: smileAt(st.smile, localAnim),
      glint: typeof st.smile_glint_at === 'number' ? localAnim - st.smile_glint_at : -1,
      grab,
      mask: Boolean(st.mask),
      map: st.map_open == null ? null : { open: numberAt(st.map_open, localAnim, 0.55), flip: numberAt(st.map_flip, localAnim, 0.8) },
      sack: Boolean(keyedAt(st.sack, localAnim, false).cur),
      stash: st.stash ? Math.max(0, Math.min(1, (localAnim - st.stash[0]) / (st.stash[1] - st.stash[0]))) : null,
      beard: numberAt(st.beard, localAnim, 0.3),
      tag: keyedAt(st.tag, localAnim, true).cur !== false,
      ride: Boolean(st.ride),
      glasses: keyedAt(st.glasses, localAnim, true).cur !== false,
      hat: keyedAt(st.hat, localAnim, true).cur !== false,
      pale: numberAt(st.pale, localAnim, 0.5),
      ringOn: Boolean(keyedAt(st.ring_on, localAnim, false).cur),
      rideDist: p.walkDist,
      rig,
      ...wornStack(st, 'layers', localAnim),
      ...wornStack(st, 'hats', localAnim),
    });
  }

  env.update({
    timeSec: tAnim,
    beatLocalTime: localAnim,
    mood: beat.mood || 'neutral',
    props: beat.props || [],
    beat,
  });

  const camLocal = typeof beat.freeze_at === 'number' ? localAnim : beatLocalTime;
  applyCameraShot(camera, {
    stage: facingMode
      ? {
          speaker: shotSpeaker,
          actors: placed
            .filter((p) => !p.hidden)
            .map((p) => ({ id: p.actor.id, slot: p.actor.slotName, x: p.x, y: p.y, z: p.z, headY: p.headY })),
        }
      : null,
    world: placed
      .filter((p) => !p.hidden)
      .map((p) => ({ id: p.actor.id, x: p.x, y: p.y, z: p.z, headY: p.headY, yaw: p.yaw ?? 0 })),
    beatDuration: beat.duration,
    preset: beat.camera || 'two_shot',
    prevPreset: setChanged ? beat.camera || 'two_shot' : prevBeat.camera || 'two_shot',
    beatLocalTime: camLocal,
    beatProgress: Math.min(1, camLocal / beat.duration),
    cut: Boolean(beat.cut) || setChanged,
  });

  hud.update({
    episode: episodeData,
    beat,
    timeSec: t,
    totalDuration,
    beatLocalTime,
    activeLine,
  });

  renderer.render(scene, camera);
}

// Expose deterministic hooks for Playwright headless renderer
window.__loadResolvedTimeline = (resolvedJson) => {
  normalizeEpisode(resolvedJson);
  renderAt(0);
  return { totalDuration, beatCount: resolvedBeats.length };
};

window.__renderAt = (t) => {
  renderAt(t);
};

// QA: scene handles for probing lights and materials from a test page
window.__debugScene = () => ({ scene, camera, keyLight, renderer, THREE });

// QA: where each character stands and which way it faces (after the last __renderAt)
window.__debugActors = () =>
  actors.map((a) => ({
    id: a.id,
    x: +a.figure.root.position.x.toFixed(3),
    z: +a.figure.root.position.z.toFixed(3),
    yaw: +a.figure.root.rotation.y.toFixed(3),
  }));

// QA: a character's 3D root, for measuring what it touches
window.__debugFigure = (id = 'felix') => actors.find((a) => a.id === id)?.figure.root;

window.__setSafezone = (visible) => {
  document.getElementById('safezone-overlay')?.classList.toggle('visible', Boolean(visible));
};

window.addEventListener('resize', () => {
  syncRendererSize();
  renderAt(currentPreviewTime);
});

let currentPreviewTime = 0;
let playing = !isHeadless;
let lastRaf = performance.now();

async function init() {
  syncRendererSize();
  try {
    await document.fonts.ready;
  } catch (_) {}

  if (!isHeadless) {
    const resp = await fetch(episodeUrl);
    const json = await resp.json();
    normalizeEpisode(json);
    renderAt(0);

    const scrub = document.getElementById('scrub');
    const readout = document.getElementById('time-readout');
    const btnPlay = document.getElementById('btn-play');
    const chkSafe = document.getElementById('chk-safezone');

    scrub.max = totalDuration.toFixed(2);
    chkSafe.checked = showSafezone;

    btnPlay.addEventListener('click', () => {
      playing = !playing;
      btnPlay.textContent = playing ? 'Pause' : 'Play';
      lastRaf = performance.now();
    });
    scrub.addEventListener('input', () => {
      currentPreviewTime = parseFloat(scrub.value) || 0;
      renderAt(currentPreviewTime);
      readout.textContent = `${currentPreviewTime.toFixed(2)}s / ${totalDuration.toFixed(2)}s`;
    });
    chkSafe.addEventListener('change', () => {
      window.__setSafezone(chkSafe.checked);
    });

    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastRaf) / 1000);
      lastRaf = now;
      if (playing) {
        currentPreviewTime += dt;
        if (currentPreviewTime > totalDuration) currentPreviewTime = 0;
        renderAt(currentPreviewTime);
        scrub.value = currentPreviewTime.toFixed(2);
        readout.textContent = `${currentPreviewTime.toFixed(2)}s / ${totalDuration.toFixed(2)}s`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  window.__studioReady = true;
}

init();
