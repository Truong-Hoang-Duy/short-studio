import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function easeOutBack(t) {
  const x = clamp01(t);
  const c1 = 1.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function createQuestionMarkMesh(color = 0xfde047) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.15,
  });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 12, 24, Math.PI * 1.45), mat);
  hook.rotation.z = -Math.PI * 0.25;
  hook.position.y = 0.18;
  g.add(hook);

  const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.1, 6, 12), mat);
  stem.position.set(0, 0.02, 0);
  g.add(stem);

  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 14), mat);
  dot.position.set(0, -0.11, 0);
  g.add(dot);
  return g;
}

function createRedCrossMesh() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.55,
    roughness: 0.22,
  });
  const barGeo = new THREE.CapsuleGeometry(0.068, 0.56, 8, 16);
  const b1 = new THREE.Mesh(barGeo, mat);
  b1.rotation.z = Math.PI / 4;
  const b2 = new THREE.Mesh(barGeo, mat);
  b2.rotation.z = -Math.PI / 4;
  g.add(b1, b2);
  return g;
}

function createLightbulbProp() {
  const g = new THREE.Group();
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 24), bulbMat);
  glass.position.y = 0.18;
  g.add(glass);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.12, 18), bulbMat);
  neck.position.y = 0.01;
  g.add(neck);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.072, 0.11, 18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3 })
  );
  base.position.y = -0.09;
  g.add(base);

  // 6 glowing sunbeam rays
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const rayGeo = new THREE.CapsuleGeometry(0.018, 0.11, 6, 8);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(rayGeo, rayMat);
    ray.position.set(Math.cos(angle) * 0.33, 0.18 + Math.sin(angle) * 0.33, 0);
    ray.rotation.z = angle - Math.PI / 2;
    g.add(ray);
  }
  return g;
}

function createIcedCoffeeCup() {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.05 })
  );
  cup.position.y = 0.14;
  cup.castShadow = true;
  g.add(cup);

  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.104, 0.091, 0.11, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })
  );
  sleeve.position.y = 0.14;
  g.add(sleeve);

  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.65,
      roughness: 0.15,
    })
  );
  lid.position.y = 0.275;
  g.add(lid);

  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
  );
  straw.position.set(0.025, 0.36, 0);
  straw.rotation.z = -0.18;
  g.add(straw);
  return g;
}

export function createStudioEnvironment(scene) {
  // Stage floor disk
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.4, 0.22, 64),
    new THREE.MeshStandardMaterial({
      color: 0x131d33,
      roughness: 0.72,
      metalness: 0.18,
    })
  );
  floor.position.y = -0.11;
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle glowing floor ring
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const stageRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.028, 12, 96), ringMat);
  stageRing.rotation.x = Math.PI / 2;
  stageRing.position.y = 0.015;
  scene.add(stageRing);

  // Subtle floor grid lines
  const grid = new THREE.GridHelper(10, 20, 0x334155, 0x1e293b);
  grid.position.y = 0.005;
  grid.material.transparent = true;
  grid.material.opacity = 0.45;
  scene.add(grid);

  // OPIc Studio Desk in front/center between learner & examiner
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, 0.52);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.45, 0.1, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.25 })
  );
  deskTop.position.y = 0.88;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Glowing front accent strip on desk
  const deskAccentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const deskStrip = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.028, 0.02), deskAccentMat);
  deskStrip.position.set(0, 0.88, 0.395);
  deskGroup.add(deskStrip);

  const legGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.88, 12);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
  for (const [lx, lz] of [
    [-1.08, -0.28],
    [1.08, -0.28],
    [-1.08, 0.28],
    [1.08, 0.28],
  ]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.44, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  }

  // Condenser studio mic on learner side of desk
  const micGroup = new THREE.Group();
  micGroup.position.set(-0.56, 0.93, 0.05);
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 18), legMat);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 10), legMat);
  micStem.position.y = 0.16;
  const micHead = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.055, 0.1, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 })
  );
  micHead.position.y = 0.36;
  micHead.rotation.z = -0.28;
  micHead.castShadow = true;
  micGroup.add(micBase, micStem, micHead);
  deskGroup.add(micGroup);

  // Iced coffee cup prop on desk
  const coffee = createIcedCoffeeCup();
  coffee.position.set(0.08, 0.93, 0.08);
  deskGroup.add(coffee);

  scene.add(deskGroup);

  // Floating background ambient bokeh spheres (deterministic drift)
  const bokehGroup = new THREE.Group();
  const bokehOrbs = [];
  const bokehColors = [0x38bdf8, 0x818cf8, 0x34d399, 0xfbbf24];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 3.2 + (i % 4) * 0.65;
    const baseY = 0.6 + ((i * 1.37) % 3.2);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 + (i % 3) * 0.045, 14, 14),
      new THREE.MeshBasicMaterial({
        color: bokehColors[i % bokehColors.length],
        transparent: true,
        opacity: 0.36,
      })
    );
    orb.position.set(Math.cos(angle) * radius, baseY, -2.1 - (i % 3) * 0.9);
    bokehGroup.add(orb);
    bokehOrbs.push({ orb, baseY, phase: i * 0.9 });
  }
  scene.add(bokehGroup);

  // Comedic & learning props (toggled by beat.props — framed cleanly beside/above heads)
  const questionMarksGroup = new THREE.Group();
  questionMarksGroup.position.set(0.84, 2.08, -0.05);
  const qm1 = createQuestionMarkMesh(0xfde047);
  qm1.position.set(-0.34, 0.02, 0);
  qm1.scale.setScalar(0.82);
  const qm2 = createQuestionMarkMesh(0xfb7185);
  qm2.position.set(0.02, 0.18, 0.08);
  qm2.scale.setScalar(0.98);
  const qm3 = createQuestionMarkMesh(0x38bdf8);
  qm3.position.set(0.36, 0.0, -0.04);
  qm3.scale.setScalar(0.76);
  questionMarksGroup.add(qm1, qm2, qm3);
  questionMarksGroup.visible = false;
  scene.add(questionMarksGroup);

  const redCross = createRedCrossMesh();
  redCross.position.set(-1.38, 2.02, -0.15);
  redCross.visible = false;
  scene.add(redCross);

  const lightbulb = createLightbulbProp();
  lightbulb.position.set(-0.22, 2.28, 0.08);
  lightbulb.visible = false;
  scene.add(lightbulb);

  // Confetti burst particles (deterministic physics)
  const confettiGroup = new THREE.Group();
  const confettiPieces = [];
  const confettiPalette = [0x38bdf8, 0x34d399, 0xfde047, 0xf472b6, 0xa78bfa];
  const confGeo = new THREE.PlaneGeometry(0.11, 0.06);
  for (let i = 0; i < 48; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: confettiPalette[i % confettiPalette.length],
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(confGeo, mat);
    confettiGroup.add(mesh);
    // Seeded deterministic velocity
    const seed = (i + 1) * 13.71;
    const vx = Math.sin(seed * 2.3) * 1.45;
    const vy = 2.0 + Math.abs(Math.cos(seed * 1.7)) * 1.9;
    const vz = Math.cos(seed * 3.1) * 0.9;
    confettiPieces.push({ mesh, vx, vy, vz, spin: (i % 2 ? 1 : -1) * (4 + (i % 5)) });
  }
  confettiGroup.visible = false;
  scene.add(confettiGroup);

  function update({ timeSec, beatLocalTime, mood = 'neutral', props = [] }) {
    // Accent ring color per mood
    const accentHex =
      mood === 'error' ? 0xf43f5e : mood === 'upgrade' ? 0x10b981 : mood === 'celebrate' ? 0xfacc15 : 0x38bdf8;
    ringMat.color.setHex(accentHex);
    deskAccentMat.color.setHex(accentHex);

    // Floating background bokeh orbs
    for (const item of bokehOrbs) {
      item.orb.position.y = item.baseY + Math.sin(timeSec * 1.3 + item.phase) * 0.24;
    }

    // Question marks above examiner
    const hasQM = props.includes('question_marks');
    questionMarksGroup.visible = hasQM;
    if (hasQM) {
      const s = easeOutBack(beatLocalTime / 0.34);
      questionMarksGroup.scale.setScalar(Math.max(0.001, s));
      qm1.position.y = 0.05 + Math.sin(timeSec * 5.2) * 0.06;
      qm2.position.y = 0.25 + Math.sin(timeSec * 5.2 + 1.2) * 0.08;
      qm3.position.y = 0.02 + Math.sin(timeSec * 5.2 + 2.4) * 0.06;
      qm2.rotation.y = Math.sin(timeSec * 3.5) * 0.25;
    }

    // Giant red X above learner
    const hasCross = props.includes('red_cross');
    redCross.visible = hasCross;
    if (hasCross) {
      const s = easeOutBack(beatLocalTime / 0.24);
      redCross.scale.setScalar(Math.max(0.001, s));
      redCross.rotation.z = Math.sin(timeSec * 8) * 0.06;
    }

    // Floating glowing lightbulb cleanly beside/above learner's head
    const hasBulb = props.includes('lightbulb');
    lightbulb.visible = hasBulb;
    if (hasBulb) {
      const s = easeOutBack(beatLocalTime / 0.32);
      lightbulb.scale.setScalar(Math.max(0.001, s));
      lightbulb.position.y = 2.26 + Math.sin(timeSec * 4.5) * 0.05;
      lightbulb.rotation.y = Math.sin(timeSec * 2.2) * 0.35;
    }

    // Confetti burst
    const hasConfetti = props.includes('confetti');
    confettiGroup.visible = hasConfetti;
    if (hasConfetti) {
      const dt = Math.max(0, beatLocalTime);
      for (const p of confettiPieces) {
        p.mesh.position.set(
          p.vx * dt,
          1.7 + p.vy * dt - 1.35 * dt * dt,
          -0.1 + p.vz * dt
        );
        p.mesh.rotation.set(dt * p.spin, dt * p.spin * 0.7, dt * p.spin * 0.5);
      }
    }
  }

  return { update };
}
