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

  // --- K-drama grammar (slot based: left = x -0.72, right = x 0.78) ---
  // Slow romantic arc in front of the couple
  romance_orbit: {
    orbit: { center: [0.03, 1.55, -0.1], radius: 6.2, height: 2.15, from: -0.2, to: 0.12 },
    target: [0.03, 1.55, -0.1],
    roll: 0,
  },
  // Medium close-ups that leave room for captions below
  left_close: {
    pos: [-0.35, 2.0, 3.7],
    drift: [-0.08, 0.0, -0.22],
    target: [-0.72, 1.72, 0.0],
    roll: 0,
  },
  right_close: {
    pos: [0.42, 2.0, 3.75],
    drift: [0.08, 0.0, -0.22],
    target: [0.78, 1.7, 0.0],
    roll: 0,
  },
  // Over the right character's shoulder onto the left one (and the reverse)
  over_shoulder_left: {
    pos: [1.55, 2.05, 2.6],
    drift: [-0.06, 0.0, -0.18],
    target: [-0.72, 1.72, -0.08],
    roll: 0,
  },
  over_shoulder_right: {
    pos: [-1.5, 2.05, 2.65],
    drift: [0.06, 0.0, -0.18],
    target: [0.78, 1.7, -0.14],
    roll: 0,
  },
  // Three snap zooms onto a face (dun, dun, DUN)
  drama_zoom_left: {
    pos: [-0.62, 1.95, 4.9],
    drift: [0, 0, 0],
    target: [-0.72, 1.74, 0.0],
    fovSteps: [[0, 40], [0.3, 30], [0.6, 22.5], [0.9, 16.5]],
    roll: 0,
  },
  drama_zoom_right: {
    pos: [0.7, 1.95, 4.9],
    drift: [0, 0, 0],
    target: [0.78, 1.72, 0.0],
    fovSteps: [[0, 40], [0.3, 30], [0.6, 22.5], [0.9, 16.5]],
    roll: 0,
  },
  center_close: {
    pos: [0.05, 2.0, 3.8],
    drift: [0.0, 0.0, -0.22],
    target: [0.03, 1.74, -0.1],
    roll: 0,
  },
  // Clean centered close-up for single-host interactive Duet Shorts (keeps cafe menu edge out of frame)
  duet_close: {
    pos: [-0.36, 2.0, 3.6],
    drift: [0.05, 0.0, -0.16],
    target: [0.05, 1.7, -0.1],
    fov: 38,
    roll: 0,
    fixed: true,
  },
  drama_zoom_center: {
    pos: [0.08, 1.95, 4.9],
    drift: [0, 0, 0],
    target: [0.03, 1.76, -0.1],
    fovSteps: [[0, 40], [0.3, 30], [0.6, 22.5], [0.9, 16.5]],
    roll: 0,
  },
  // High, far and empty: someone left alone on the rooftop
  wide_lonely: {
    pos: [0.9, 3.3, 9.2],
    drift: [0.0, 0.15, 0.6],
    target: [-0.35, 1.25, -0.2],
    roll: -0.03,
  },

  // --- Travel shots (fixed: staged episodes do not move them) ---
  // Wide establishing shot of a place, slightly low, slow push
  establish: {
    pos: [0.3, 1.6, 8.8],
    drift: [-0.25, 0.1, -0.7],
    target: [0.1, 2.35, -1.5],
    fov: 46,
    roll: 0,
    fixed: true,
  },
  // Sky above the clouds (the flight)
  sky_wide: {
    pos: [0.0, 2.5, 7.5],
    drift: [0.0, 0.0, -0.3],
    target: [0.0, 2.45, -0.5],
    roll: 0,
    fixed: true,
  },
  // Push-in onto the framed photo on the café table
  photo_push: {
    pos: [0.45, 1.6, 3.0],
    drift: [-0.2, -0.08, -0.95],
    target: [0.15, 1.43, 0.25],
    fov: 30,
    roll: 0,
    fixed: true,
  },
  // Wide shot that keeps everyone in frame wherever they are (street, stairs)
  follow_wide: {
    pos: [0.0, 2.05, 7.0],
    drift: [0.0, 0.0, -0.3],
    target: [0.02, 1.5, 0.0],
    roll: 0,
  },
};

// Slot-named aliases of the classic presets
CAMERA_PRESETS.left_focus = CAMERA_PRESETS.learner_focus;
CAMERA_PRESETS.right_focus = CAMERA_PRESETS.examiner_focus;

export const CAMERA_PRESET_IDS = Object.keys(CAMERA_PRESETS);
const DEFAULT_FOV = 42;

function presetPos(preset, p) {
  if (preset.orbit) {
    const o = preset.orbit;
    const a = o.from + (o.to - o.from) * p;
    return new THREE.Vector3(o.center[0] + Math.sin(a) * o.radius, o.height, o.center[2] + Math.cos(a) * o.radius);
  }
  return new THREE.Vector3(
    preset.pos[0] + preset.drift[0] * p,
    preset.pos[1] + preset.drift[1] * p,
    preset.pos[2] + preset.drift[2] * p
  );
}

// Snap zoom: hold each focal length, then punch to the next in ~60ms
function presetFov(preset, localTime) {
  if (!preset.fovSteps) return preset.fov || DEFAULT_FOV;
  let fov = preset.fovSteps[0][1];
  for (let i = 1; i < preset.fovSteps.length; i++) {
    const [at, f] = preset.fovSteps[i];
    if (localTime >= at) {
      const k = clamp01((localTime - at) / 0.06);
      fov = fov + (f - fov) * k;
    }
  }
  return fov;
}

// Nominal slot x/z the static presets were framed for (main.js SLOTS)
const SLOT_HOME = { left: [-0.72, -0.08], right: [0.78, -0.14], center: [0.03, -0.1], far_left: [-1.3, -0.45], far_right: [1.35, -0.5] };

// Staged ("facing") episodes: shots follow where the characters really stand.
// Close-ups are eyeline shots from the partner's side (the subject looks just past the lens).
function stagedShot(name, stage, localTime, p) {
  const actors = stage.actors || [];
  if (!actors.length || typeof name !== 'string' || CAMERA_PRESETS[name]?.fixed) return null;
  const bySlot = (slot) => actors.find((a) => a.slot === slot);
  const head = (a) => new THREE.Vector3(a.x, a.headY, a.z);

  // Dirty single: camera ~50° off the line toward the partner, partner's head just at the frame edge
  const eyeline = (subj, fov = 33) => {
    const others = actors.filter((a) => a !== subj);
    const s = head(subj);
    // aim just under the eyes: the head sits in the upper third, clear of the top 288px
    const aim = s.clone().add(new THREE.Vector3(0, -0.06, 0));
    const dist = 3.95 - 0.2 * p; // slow push-in
    if (!others.length) {
      return { pos: s.clone().add(new THREE.Vector3(0.15, 0.12, dist)), target: aim, fov };
    }
    const partner = others.reduce((a, b) => (Math.hypot(a.x - subj.x, a.z - subj.z) <= Math.hypot(b.x - subj.x, b.z - subj.z) ? a : b));
    const back = new THREE.Vector3(partner.x - subj.x, 0, partner.z - subj.z).normalize();
    const perp = new THREE.Vector3(-back.z, 0, back.x);
    if (perp.z < 0) perp.negate(); // stay on the audience side
    // Try the classic ~53° first, then other angles and a closer camera, and keep the first shot
    // where nobody standing between the camera and the subject covers the middle of the frame.
    let best = null;
    let idx = 0;
    for (const k of [1, 0.79, 0.62]) {
      const d = dist * k;
      const f = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / k) * 180) / Math.PI;
      const halfW = Math.atan(Math.tan((f * Math.PI) / 360) * (9 / 16));
      for (const a of [0.92, 0.7, 1.15, 0.5, 1.38, 1.62, 1.85]) {
        const dir = back.clone().multiplyScalar(Math.cos(a)).add(perp.clone().multiplyScalar(Math.sin(a))).normalize();
        if (dir.z < 0.2) continue; // never shoot from behind the set
        const cx = subj.x + dir.x * d;
        const cz = subj.z + dir.z * d;
        const ux = (subj.x - cx) / d;
        const uz = (subj.z - cz) / d;
        let score = idx++ * 0.002;
        for (const o of others) {
          const ox = o.x - cx;
          const oz = o.z - cz;
          const depth = ox * ux + oz * uz;
          if (depth <= 0.05 || depth >= d - 0.15) continue; // behind the camera or behind the subject
          const lateral = Math.abs(ox * uz - oz * ux);
          const cover = halfW * 0.55 + Math.atan2(0.42, depth) - Math.atan2(lateral, depth);
          if (cover > 0) score += cover * (o === partner ? 0.6 : 1.5);
        }
        if (!best || score < best.score) best = { score, dir, d, f };
      }
    }
    if (!best) {
      const dir = back.multiplyScalar(Math.cos(0.92)).add(perp.multiplyScalar(Math.sin(0.92))).normalize();
      best = { dir, d: dist, f: fov };
    }
    return { pos: s.clone().add(best.dir.multiplyScalar(best.d)).add(new THREE.Vector3(0, 0.12, 0)), target: aim, fov: best.f };
  };

  if (name === 'left_close' || name === 'right_close' || name === 'over_shoulder_left' || name === 'over_shoulder_right') {
    const side = name.includes('left') ? 'left' : 'right';
    const subj = bySlot(side) || actors.find((a) => a.id === stage.speaker) || actors[0];
    return eyeline(subj);
  }
  if (name === 'center_close') {
    const subj = actors.find((a) => a.id === stage.speaker) || bySlot('center') || actors[0];
    return eyeline(subj, 32);
  }
  if (name === 'follow_wide') {
    const c = actors.reduce((v, a) => v.add(head(a)), new THREE.Vector3()).multiplyScalar(1 / actors.length);
    const xs = actors.map((a) => a.x);
    const ys = actors.map((a) => a.headY);
    const spread = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.6);
    const dist = Math.max(4.6, 2.9 + spread * 2.1) - 0.3 * p;
    const target = c.clone().add(new THREE.Vector3(0, -0.3, 0));
    return { pos: target.clone().add(new THREE.Vector3(0.25, 0.45, dist)), target, fov: 40 };
  }
  // Other presets keep their framing, shifted by how far their subject moved from its slot
  let subj = null;
  if (name.endsWith('_left')) subj = bySlot('left');
  else if (name.endsWith('_right')) subj = bySlot('right');
  else if (name.endsWith('_center')) subj = bySlot('center');
  if (subj) {
    const home = SLOT_HOME[subj.slot];
    return { shift: new THREE.Vector3(subj.x - home[0], subj.y || 0, subj.z - home[1]) };
  }
  if (name === 'wide_lonely') return null;
  const midX = actors.reduce((sum, a) => sum + a.x, 0) / actors.length;
  const midY = actors.reduce((sum, a) => sum + (a.y || 0), 0) / actors.length;
  return { shift: new THREE.Vector3(midX - 0.03, midY, 0) };
}

// A beat's `camera` is a preset name, or a custom fixed shot {pos, target, drift?, fov?} for
// close-ups of things in the set (the café machine, a filter, a sign on the window).
function resolvePreset(preset) {
  if (preset && typeof preset === 'object') {
    return { drift: [0, 0, 0], roll: 0, fixed: true, ...preset };
  }
  return CAMERA_PRESETS[preset];
}

export function applyCameraShot(
  camera,
  {
    stage = null,
    preset = 'two_shot',
    prevPreset = 'two_shot',
    beatLocalTime = 0,
    beatProgress = 0,
    cut = false,
  }
) {
  const curr = resolvePreset(preset) || CAMERA_PRESETS.two_shot;
  const prev = resolvePreset(prevPreset) || curr;

  const transT = cut ? 1 : easeOutCubic(beatLocalTime / 0.42);
  const p = clamp01(beatProgress);

  const curPos = presetPos(curr, p);
  const prevPos = presetPos(prev, 1);

  const fov = presetFov(curr, beatLocalTime);
  const prevFov = presetFov(prev, 99);
  const finalFov = prevFov + (fov - prevFov) * transT;
  if (Math.abs(camera.fov - finalFov) > 1e-4) {
    camera.fov = finalFov;
    camera.updateProjectionMatrix();
  }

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

  if (stage) {
    const st = stagedShot(preset, stage, beatLocalTime, p);
    if (st?.pos) {
      finalPos.copy(st.pos);
      finalTarget.copy(st.target);
      if (Math.abs(camera.fov - st.fov) > 1e-4) {
        camera.fov = st.fov;
        camera.updateProjectionMatrix();
      }
    } else if (st?.shift) {
      finalPos.add(st.shift);
      finalTarget.add(st.shift);
    }
  }

  camera.position.copy(finalPos);
  camera.lookAt(finalTarget);

  const roll = (prev.roll || 0) * (1 - transT) + (curr.roll || 0) * transT;
  if (Math.abs(roll) > 0.0001) {
    camera.rotateZ(roll);
  }
}
