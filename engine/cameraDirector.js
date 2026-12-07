import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

// Calibrated for 9:16 vertical viewport (FOV 42°) after Critique-Frame QA:
// Every shot keeps Stickman heads & floating 3D props cleanly between 22%–55% height,
// completely below the top header/banner (top <= 18%) and completely above cards (bottom >= 55%).
const CAMERA_PRESETS = {
  two_shot: {
    pos: [0.0, 2.08, 6.25],
    drift: [0.16, -0.04, -0.35],
    target: [0.0, 1.18, 0.0],
    roll: 0,
  },
  learner_focus: {
    pos: [-1.18, 1.98, 4.95],
    drift: [0.12, 0.02, -0.28],
    target: [-0.74, 1.38, 0.0],
    roll: 0,
  },
  examiner_focus: {
    pos: [1.22, 2.0, 5.05],
    drift: [-0.12, 0.02, -0.26],
    target: [0.78, 1.42, 0.0],
    roll: 0,
  },
  comic_shock: {
    pos: [-0.96, 1.98, 4.75],
    drift: [0.08, -0.02, -0.3],
    target: [-0.74, 1.38, 0.0],
    roll: 0.055,
    shakeDur: 0.34,
    shakeAmp: 0.085,
  },
  upgrade_hero: {
    pos: [-1.45, 1.88, 5.2],
    drift: [0.42, 0.08, -0.32],
    target: [-0.68, 1.44, 0.0],
    roll: -0.015,
  },
  celebrate_wide: {
    pos: [0.0, 2.15, 6.1],
    drift: [-0.32, 0.08, 0.2],
    target: [0.0, 1.24, 0.0],
    roll: 0,
  },
  outro_clean: {
    pos: [0.0, 2.25, 6.45],
    drift: [0.24, 0.06, 0.18],
    target: [0.0, 1.12, 0.0],
    roll: 0,
  },
};

export function applyCameraShot(
  camera,
  {
    preset = 'two_shot',
    prevPreset = 'two_shot',
    beatLocalTime = 0,
    beatProgress = 0,
    cut = false,
  }
) {
  const curr = CAMERA_PRESETS[preset] || CAMERA_PRESETS.two_shot;
  const prev = CAMERA_PRESETS[prevPreset] || curr;

  const transT = cut ? 1 : easeOutCubic(beatLocalTime / 0.42);
  const p = clamp01(beatProgress);

  const curPos = new THREE.Vector3(
    curr.pos[0] + curr.drift[0] * p,
    curr.pos[1] + curr.drift[1] * p,
    curr.pos[2] + curr.drift[2] * p
  );
  const prevPos = new THREE.Vector3(
    prev.pos[0] + prev.drift[0],
    prev.pos[1] + prev.drift[1],
    prev.pos[2] + prev.drift[2]
  );

  const curTarget = new THREE.Vector3(...curr.target);
  const prevTarget = new THREE.Vector3(...prev.target);

  const finalPos = prevPos.lerp(curPos, transT);
  const finalTarget = prevTarget.lerp(curTarget, transT);

  if (curr.shakeDur && beatLocalTime >= 0 && beatLocalTime < curr.shakeDur) {
    const decay = 1 - beatLocalTime / curr.shakeDur;
    const amp = (curr.shakeAmp || 0.08) * decay * decay;
    finalPos.x += Math.sin(beatLocalTime * 78.0) * amp;
    finalPos.y += Math.cos(beatLocalTime * 64.0) * amp * 0.7;
  }

  camera.position.copy(finalPos);
  camera.lookAt(finalTarget);

  const roll = (prev.roll || 0) * (1 - transT) + (curr.roll || 0) * transT;
  if (Math.abs(roll) > 0.0001) {
    camera.rotateZ(roll);
  }
}
