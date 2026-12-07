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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);
scene.fog = new THREE.FogExp2(0x0f172a, 0.055);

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

// Three-point studio lighting + mood rim light
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
keyLight.position.set(2.4, 5.2, 4.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 16;
keyLight.shadow.camera.left = -4;
keyLight.shadow.camera.right = 4;
keyLight.shadow.camera.top = 4;
keyLight.shadow.camera.bottom = -2;
keyLight.shadow.bias = -0.0008;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.55);
rimLight.position.set(-2.6, 3.6, -3.5);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0x818cf8, 1.1, 10);
fillLight.position.set(0, 2.2, 2.8);
scene.add(fillLight);

// Environment + 2 Stickman characters
const env = createStudioEnvironment(scene);
const learner = createStickman({ role: 'learner', accentColor: 0x38bdf8 });
learner.root.position.set(-0.78, 0, -0.08);
scene.add(learner.root);

const examiner = createStickman({ role: 'examiner', accentColor: 0x818cf8 });
examiner.root.position.set(0.84, 0, -0.14);
scene.add(examiner.root);

const hud = createHudController();

const MOOD_PALETTES = {
  neutral: { bg: 0x0f172a, rim: 0x38bdf8, fill: 0x818cf8 },
  error: { bg: 0x260d18, rim: 0xf43f5e, fill: 0xfb7185 },
  upgrade: { bg: 0x0a2534, rim: 0x34d399, fill: 0xfbbf24 },
  celebrate: { bg: 0x10223b, rim: 0xfde047, fill: 0x34d399 },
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

  // Smooth mood background & rim light shift
  const palCurr = MOOD_PALETTES[beat.mood || 'neutral'] || MOOD_PALETTES.neutral;
  const palPrev = MOOD_PALETTES[prevBeat.mood || 'neutral'] || MOOD_PALETTES.neutral;
  const mBlend = Math.min(1, beatLocalTime / 0.38);
  const bgColor = new THREE.Color(palPrev.bg).lerp(new THREE.Color(palCurr.bg), mBlend);
  scene.background.copy(bgColor);
  scene.fog.color.copy(bgColor);
  rimLight.color.copy(new THREE.Color(palPrev.rim).lerp(new THREE.Color(palCurr.rim), mBlend));
  fillLight.color.copy(new THREE.Color(palPrev.fill).lerp(new THREE.Color(palCurr.fill), mBlend));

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
