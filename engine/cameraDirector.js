import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

// Calibrated for 9:16 vertical viewport (FOV 42°) after Critique-Frame QA:
// Every shot keeps Stickman heads & floating 3D props cleanly between 22%–55% height,
// completely below the top header/banner (top <= 18%) and completely above cards (bottom >= 55%).
const CAMERA_PRESETS = {
  two_shot: {
    pos: [0.0, 2.05, 7.0],
    drift: [0.18, -0.03, -0.4],
    target: [0.02, 1.5, 0.0],
    roll: 0,
  },
  learner_focus: {
    pos: [-1.05, 1.95, 4.75],
    drift: [0.12, 0.02, -0.3],
    target: [-0.7, 1.62, 0.0],
    roll: 0,
  },
  examiner_focus: {
    pos: [1.1, 1.95, 4.85],
    drift: [-0.12, 0.02, -0.28],
    target: [0.74, 1.62, 0.0],
    roll: 0,
  },
  comic_shock: {
    pos: [-0.85, 2.0, 5.2],
    drift: [0.05, -0.02, -0.32],
    target: [-0.7, 1.86, 0.0],
    roll: 0.06,
    shakeDur: 0.36,
    shakeAmp: 0.09,
  },
  upgrade_hero: {
    pos: [-1.0, 1.85, 5.2],
    drift: [0.3, 0.05, -0.3],
    target: [-0.45, 1.72, 0.0],
    roll: -0.02,
  },
  celebrate_wide: {
    pos: [0.0, 2.1, 6.8],
    drift: [-0.3, 0.06, 0.2],
    target: [0.0, 1.56, 0.0],
    roll: 0,
  },
  outro_clean: {
    pos: [0.0, 2.15, 7.2],
    drift: [0.22, 0.05, 0.2],
    target: [0.0, 1.5, 0.0],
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
