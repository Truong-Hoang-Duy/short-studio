import * as THREE from 'three';
import { createStickman } from './stickman.js';
import { createStudioEnvironment } from './props.js';
import { applyCameraShot } from './cameraDirector.js';
import { createHudController } from './hud.js';

const params = new URLSearchParams(window.location.search);
const isHeadless = params.get('headless') === '1';
const episodeUrl = params.get('episode') || '../episodes/ep01-funny-vs-fun.json';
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

// Warm café lighting: soft sky/ground fill + one sun key light through the window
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

const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
fillLight.position.set(-3, 2.5, 3);
scene.add(fillLight);

// Mood accent light (red alarm / golden level-up) washing over the set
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

// Environment + 2 cartoon characters
const env = createStudioEnvironment(scene);
const learner = createStickman({ role: 'learner' });
learner.root.position.set(-0.72, 0, -0.08);
scene.add(learner.root);

const examiner = createStickman({ role: 'examiner' });
examiner.root.position.set(0.78, 0, -0.14);
scene.add(examiner.root);

const hud = createHudController();

const MOOD_PALETTES = {
  neutral: { key: 0xfff1dc, hemi: 0xfff4e0, accent: 0xffffff, accentPower: 0 },
  error: { key: 0xffc9c2, hemi: 0xf6b3b3, accent: 0xff3b3b, accentPower: 5.5 },
  upgrade: { key: 0xfff3c4, hemi: 0xfff6dc, accent: 0xffc53d, accentPower: 3.5 },
  celebrate: { key: 0xfff8e1, hemi: 0xfffaf0, accent: 0xffd166, accentPower: 3.0 },
};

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
}

function findBeatAt(t) {
  if (!resolvedBeats.length) return null;
  for (const b of resolvedBeats) {
    if (t >= b.start && t < b.end) return b;
  }
  return resolvedBeats[resolvedBeats.length - 1];
}

function renderAt(timeSec) {
  if (!resolvedBeats.length) return;
  const t = Math.max(0, Math.min(timeSec, totalDuration));
  const beat = findBeatAt(t);
  const prevBeat = beat.index > 0 ? resolvedBeats[beat.index - 1] : beat;
  const beatLocalTime = Math.max(0, t - beat.start);
  const beatProgress = Math.min(1, beatLocalTime / beat.duration);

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

  // Smooth mood lighting shift (red alarm on mistakes, golden glow on upgrades)
  const palCurr = MOOD_PALETTES[beat.mood || 'neutral'] || MOOD_PALETTES.neutral;
  const palPrev = MOOD_PALETTES[prevBeat.mood || 'neutral'] || MOOD_PALETTES.neutral;
  const mBlend = Math.min(1, beatLocalTime / 0.3);
  keyLight.color.copy(new THREE.Color(palPrev.key).lerp(new THREE.Color(palCurr.key), mBlend));
  hemiLight.color.copy(new THREE.Color(palPrev.hemi).lerp(new THREE.Color(palCurr.hemi), mBlend));
  moodLight.color.copy(new THREE.Color(palPrev.accent).lerp(new THREE.Color(palCurr.accent), mBlend));
  const alarmPulse = beat.mood === 'error' ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
  moodLight.intensity =
    (palPrev.accentPower + (palCurr.accentPower - palPrev.accentPower) * mBlend) * alarmPulse;

  // Determine who is actively speaking right now for lip-sync
  const activeSpeaker = activeLine && t >= activeLine.start && t <= activeLine.end ? activeLine.speaker : null;

  const learnerState = beat.learner || {};
  const prevLearnerState = prevBeat.learner || {};
  const examinerState = beat.examiner || {};
  const prevExaminerState = prevBeat.examiner || {};

  const clownActive = Boolean(learnerState.clown_nose);
  const prevClownActive = Boolean(prevLearnerState.clown_nose);
  const clownNoseTime = clownActive ? (prevClownActive ? 1.0 : beatLocalTime) : -1;

  learner.update({
    timeSec: t,
    pose: learnerState.pose || 'idle',
    prevPose: prevLearnerState.pose || 'idle',
    blend: beatLocalTime / 0.35,
    emotion: learnerState.emotion || 'happy',
    speaking: activeSpeaker === 'learner',
    clownNoseTime,
    facingY: 0.34,
    poseAge: beatLocalTime,
  });

  examiner.update({
    timeSec: t,
    pose: examinerState.pose || 'examiner_listen',
    prevPose: prevExaminerState.pose || 'examiner_listen',
    blend: beatLocalTime / 0.35,
    emotion: examinerState.emotion || 'happy',
    speaking: activeSpeaker === 'examiner',
    clownNoseTime: -1,
    facingY: -0.38,
    poseAge: beatLocalTime,
  });

  env.update({
    timeSec: t,
    beatLocalTime,
    mood: beat.mood || 'neutral',
    props: beat.props || [],
  });

  applyCameraShot(camera, {
    preset: beat.camera || 'two_shot',
    prevPreset: prevBeat.camera || 'two_shot',
    beatLocalTime,
    beatProgress,
    cut: Boolean(beat.cut),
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
