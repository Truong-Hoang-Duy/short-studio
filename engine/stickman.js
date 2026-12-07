import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

const POSE_LIBRARY = {
  idle: {
    bodyY: 0,
    torsoLean: 0,
    torsoTwist: 0,
    headNod: 0,
    headTilt: 0,
    headYaw: 0,
    lShoulder: [0.18, 0, 0.25],
    lElbow: -0.35,
    rShoulder: [0.18, 0, -0.25],
    rElbow: -0.35,
  },
  confident_talk: {
    bodyY: 0.03,
    torsoLean: -0.06,
    torsoTwist: 0.14,
    headNod: -0.05,
    headTilt: 0.08,
    headYaw: 0.12,
    lShoulder: [-0.55, 0.2, 0.52],
    lElbow: -0.85,
    rShoulder: [-0.82, -0.25, -0.45],
    rElbow: -0.95,
  },
  point_up: {
    bodyY: 0.04,
    torsoLean: -0.04,
    torsoTwist: 0.08,
    headNod: -0.05,
    headTilt: -0.06,
    headYaw: 0.06,
    lShoulder: [0.15, 0, -0.32],
    lElbow: -0.35,
    rShoulder: [-0.32, 0, 2.48],
    rElbow: -0.18,
  },
  shocked: {
    bodyY: 0.08,
    torsoLean: -0.14,
    torsoTwist: -0.06,
    headNod: -0.12,
    headTilt: -0.12,
    headYaw: 0.02,
    lShoulder: [-0.45, 0, -1.95],
    lElbow: -0.65,
    rShoulder: [-0.45, 0, 1.95],
    rElbow: -0.65,
  },
  awkward_sweat: {
    bodyY: -0.04,
    torsoLean: 0.08,
    torsoTwist: -0.1,
    headNod: 0.08,
    headTilt: 0.14,
    headYaw: -0.12,
    lShoulder: [0.22, 0, -0.28],
    lElbow: -0.35,
    rShoulder: [-0.35, 0, 2.15],
    rElbow: -1.15,
  },
  facepalm: {
    bodyY: -0.05,
    torsoLean: 0.15,
    torsoTwist: 0.04,
    headNod: 0.24,
    headTilt: -0.1,
    headYaw: 0,
    lShoulder: [0.18, 0, -0.25],
    lElbow: -0.3,
    rShoulder: [-1.82, 0.55, -0.12],
    rElbow: -1.45,
  },
  eureka: {
    bodyY: 0.06,
    torsoLean: -0.06,
    torsoTwist: 0.08,
    headNod: -0.08,
    headTilt: 0.08,
    headYaw: 0.06,
    lShoulder: [-0.35, 0, -0.52],
    lElbow: -0.55,
    rShoulder: [-0.26, 0, 2.58],
    rElbow: -0.14,
  },
  celebrate: {
    bodyY: 0.1,
    torsoLean: -0.06,
    torsoTwist: 0,
    headNod: -0.08,
    headTilt: 0.05,
    headYaw: 0,
    lShoulder: [-0.24, 0, -2.56],
    lElbow: -0.14,
    rShoulder: [-0.24, 0, 2.56],
    rElbow: -0.14,
  },
  examiner_listen: {
    bodyY: 0,
    torsoLean: 0.06,
    torsoTwist: -0.1,
    headNod: 0.04,
    headTilt: -0.08,
    headYaw: -0.15,
    lShoulder: [-0.52, 0.2, 0.24],
    lElbow: -0.95,
    rShoulder: [-0.28, -0.1, -0.26],
    rElbow: -0.65,
  },
  examiner_confused: {
    bodyY: 0.02,
    torsoLean: 0.12,
    torsoTwist: -0.14,
    headNod: 0.02,
    headTilt: 0.26,
    headYaw: -0.18,
    lShoulder: [-0.65, 0.2, 0.35],
    lElbow: -1.0,
    rShoulder: [-1.15, -0.35, -0.78],
    rElbow: -0.75,
  },
  examiner_impressed: {
    bodyY: 0.05,
    torsoLean: -0.05,
    torsoTwist: -0.08,
    headNod: -0.06,
    headTilt: -0.1,
    headYaw: -0.12,
    lShoulder: [-0.55, 0.15, 0.25],
    lElbow: -0.9,
    rShoulder: [-1.35, -0.2, -0.42],
    rElbow: -0.85,
  },
};

function makeLimbSegment(radius, length, mat) {
  const geo = new THREE.CapsuleGeometry(radius, length, 8, 16);
  geo.translate(0, -length / 2, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createStickman({ role = 'learner', accentColor = 0x38bdf8 } = {}) {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.28,
    metalness: 0.06,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.32,
    metalness: 0.18,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.1,
  });
  const whiteGlossMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const hips = new THREE.Group();
  hips.position.y = 0.86;
  root.add(hips);

  // Legs (seated or standing cleanly)
  const lLeg = makeLimbSegment(0.075, 0.72, bodyMat);
  lLeg.position.set(-0.14, 0, 0);
  hips.add(lLeg);

  const rLeg = makeLimbSegment(0.075, 0.72, bodyMat);
  rLeg.position.set(0.14, 0, 0);
  hips.add(rLeg);

  // Shoes (gives grounded weight and comic silhouette)
  const shoeGeo = new THREE.SphereGeometry(0.11, 16, 12);
  shoeGeo.scale(1.0, 0.65, 1.45);
  const lShoe = new THREE.Mesh(shoeGeo, accentMat);
  lShoe.position.set(-0.14, -0.78, 0.06);
  lShoe.castShadow = true;
  hips.add(lShoe);
  const rShoe = new THREE.Mesh(shoeGeo, accentMat);
  rShoe.position.set(0.14, -0.78, 0.06);
  rShoe.castShadow = true;
  hips.add(rShoe);

  // Torso pivot
  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);

  const torsoGeo = new THREE.CapsuleGeometry(0.16, 0.44, 10, 20);
  const torsoMesh = new THREE.Mesh(torsoGeo, bodyMat);
  torsoMesh.position.y = 0.34;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoPivot.add(torsoMesh);

  // Signature tie / scarf / collar accent on chest
  if (role === 'examiner') {
    const tieGeo = new THREE.ConeGeometry(0.068, 0.34, 4);
    tieGeo.rotateX(Math.PI);
    const tie = new THREE.Mesh(tieGeo, accentMat);
    tie.position.set(0, 0.42, 0.165);
    tie.rotation.y = Math.PI / 4;
    tie.castShadow = true;
    torsoPivot.add(tie);
  } else {
    const collarGeo = new THREE.TorusGeometry(0.155, 0.042, 12, 24);
    collarGeo.rotateX(Math.PI / 2);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.position.set(0, 0.62, 0.01);
    collar.castShadow = true;
    torsoPivot.add(collar);
  }

  // Head pivot
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.72;
  torsoPivot.add(headPivot);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 32), bodyMat);
  headMesh.position.y = 0.33;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Face container positioned on front of head
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0, 0.33, 0.315);
  headPivot.add(faceGroup);

  const makeEye = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.04, 0);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 18), darkMat);
    pupil.scale.set(0.95, 1.15, 0.5);
    g.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 10), whiteGlossMat);
    shine.position.set(0.018, 0.022, 0.026);
    g.add(shine);
    return g;
  };
  const leftEye = makeEye(-0.115);
  const rightEye = makeEye(0.115);
  faceGroup.add(leftEye, rightEye);

  const browGeo = new THREE.CapsuleGeometry(0.018, 0.095, 6, 12);
  browGeo.rotateZ(Math.PI / 2);
  const leftBrow = new THREE.Mesh(browGeo, darkMat);
  leftBrow.position.set(-0.115, 0.145, 0.01);
  const rightBrow = new THREE.Mesh(browGeo, darkMat);
  rightBrow.position.set(0.115, 0.145, 0.01);
  faceGroup.add(leftBrow, rightBrow);

  // Expressive mouth (curved arc / oval scaled by state)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.095, 0.012);
  faceGroup.add(mouthGroup);

  const smileGeo = new THREE.TorusGeometry(0.075, 0.018, 10, 22, Math.PI);
  const smileMesh = new THREE.Mesh(smileGeo, darkMat);
  smileMesh.rotation.z = Math.PI;
  smileMesh.position.y = 0.02;
  mouthGroup.add(smileMesh);

  const openMouthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  openMouthMesh.scale.set(1.15, 0.85, 0.45);
  openMouthMesh.visible = false;
  mouthGroup.add(openMouthMesh);

  const flatMouthMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.016, 0.12, 6, 10).rotateZ(Math.PI / 2),
    darkMat
  );
  flatMouthMesh.visible = false;
  mouthGroup.add(flatMouthMesh);

  // Cute comic blush cheeks
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xfb7185,
    transparent: true,
    opacity: 0.35,
  });
  const blushGeo = new THREE.CircleGeometry(0.055, 16);
  const lBlush = new THREE.Mesh(blushGeo, blushMat);
  lBlush.position.set(-0.19, -0.035, -0.01);
  lBlush.rotation.y = -0.35;
  const rBlush = new THREE.Mesh(blushGeo, blushMat);
  rBlush.position.set(0.19, -0.035, -0.01);
  rBlush.rotation.y = 0.35;
  faceGroup.add(lBlush, rBlush);

  // Comic Clown Nose (hidden by default; pops out on funny-vs-fun joke!)
  const clownNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 22, 22),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.18,
      metalness: 0.1,
    })
  );
  clownNose.position.set(0, -0.01, 0.06);
  clownNose.scale.setScalar(0.0001);
  clownNose.visible = false;
  faceGroup.add(clownNose);

  // Sweat drop on temple for awkward emotion
  const sweatGroup = new THREE.Group();
  sweatGroup.position.set(0.28, 0.46, 0.21);
  const sweatMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.12,
  });
  const dropBottom = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), sweatMat);
  const dropTop = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.095, 14), sweatMat);
  dropTop.position.y = 0.055;
  sweatGroup.add(dropBottom, dropTop);
  sweatGroup.visible = false;
  headPivot.add(sweatGroup);

  // Character headwear accessories
  if (role === 'learner') {
    // Sleek studio headphones
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.365, 0.034, 12, 32, Math.PI),
      accentMat
    );
    band.position.y = 0.34;
    band.castShadow = true;
    headPivot.add(band);

    const cupGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.075, 20);
    cupGeo.rotateZ(Math.PI / 2);
    const lCup = new THREE.Mesh(cupGeo, darkMat);
    lCup.position.set(-0.365, 0.33, 0);
    const rCup = new THREE.Mesh(cupGeo, darkMat);
    rCup.position.set(0.365, 0.33, 0);
    const ringGeo = new THREE.TorusGeometry(0.09, 0.016, 10, 20);
    ringGeo.rotateY(Math.PI / 2);
    const lRing = new THREE.Mesh(ringGeo, accentMat);
    lRing.position.set(-0.405, 0.33, 0);
    const rRing = new THREE.Mesh(ringGeo, accentMat);
    rRing.position.set(0.405, 0.33, 0);
    headPivot.add(lCup, rCup, lRing, rRing);
  } else {
    // Examiner stylish glasses
    const frameGeo = new THREE.TorusGeometry(0.098, 0.015, 10, 24);
    const lFrame = new THREE.Mesh(frameGeo, accentMat);
    lFrame.position.set(-0.115, 0.04, 0.035);
    const rFrame = new THREE.Mesh(frameGeo, accentMat);
    rFrame.position.set(0.115, 0.04, 0.035);
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.016, 0.016),
      accentMat
    );
    bridge.position.set(0, 0.05, 0.035);
    faceGroup.add(lFrame, rFrame, bridge);
  }

  // Arms (shoulder -> upper -> elbow -> forearm -> hand)
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.21, 0.56, 0);
    torsoPivot.add(shoulder);

    const upper = makeLimbSegment(0.062, 0.34, bodyMat);
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    shoulder.add(elbow);

    const lower = makeLimbSegment(0.058, 0.31, bodyMat);
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 16), bodyMat);
    hand.position.y = -0.34;
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Examiner clipboard in left hand
  if (role === 'examiner') {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
    );
    board.position.set(0.06, -0.05, 0.11);
    board.rotation.set(-0.45, 0.25, 0.15);
    board.castShadow = true;
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.34, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 })
    );
    paper.position.set(0, -0.01, 0.018);
    board.add(paper);
    leftArm.hand.add(board);
  }

  function applyEmotion(emotion, t, speaking) {
    // Natural blink every ~3.4s
    const blinkCycle = (t + (role === 'examiner' ? 1.3 : 0.0)) % 3.6;
    const blinking = blinkCycle > 3.46;
    let eyeScaleY = blinking ? 0.12 : 1.0;
    let eyeScaleX = 1.0;

    smileMesh.visible = true;
    openMouthMesh.visible = false;
    flatMouthMesh.visible = false;
    smileMesh.rotation.z = Math.PI;
    smileMesh.position.y = 0.02;
    sweatGroup.visible = false;

    let lBrowZ = 0;
    let rBrowZ = 0;
    let browY = 0.145;

    switch (emotion) {
      case 'confident':
      case 'happy':
        lBrowZ = 0.12;
        rBrowZ = -0.12;
        browY = 0.16;
        break;
      case 'proud':
      case 'eureka':
        lBrowZ = 0.22;
        rBrowZ = -0.22;
        browY = 0.175;
        eyeScaleY = blinking ? 0.12 : 1.15;
        break;
      case 'shocked':
        lBrowZ = 0.28;
        rBrowZ = -0.28;
        browY = 0.19;
        eyeScaleX = 1.32;
        eyeScaleY = 1.38;
        smileMesh.visible = false;
        openMouthMesh.visible = true;
        openMouthMesh.scale.set(0.95, 1.35, 0.45);
        break;
      case 'confused':
        // Classic Pixar / Rick Clips asymmetric eyebrow raise!
        lBrowZ = -0.28;
        rBrowZ = -0.32;
        leftBrow.position.y = 0.135;
        rightBrow.position.y = 0.185;
        smileMesh.visible = false;
        flatMouthMesh.visible = true;
        flatMouthMesh.rotation.z = 0.14;
        break;
      case 'awkward':
      case 'sweat':
        lBrowZ = 0.34;
        rBrowZ = -0.34;
        browY = 0.165;
        smileMesh.visible = false;
        flatMouthMesh.visible = true;
        flatMouthMesh.rotation.z = -0.06;
        sweatGroup.visible = true;
        sweatGroup.position.y = 0.48 - ((t * 0.45) % 0.16);
        break;
      default:
        break;
    }

    leftEye.scale.set(eyeScaleX, eyeScaleY, 1);
    rightEye.scale.set(eyeScaleX, eyeScaleY, 1);
    leftBrow.rotation.z = lBrowZ;
    rightBrow.rotation.z = rBrowZ;
    if (emotion !== 'confused') {
      leftBrow.position.y = browY;
      rightBrow.position.y = browY;
    }

    // Talking lip-sync
    if (speaking && emotion !== 'shocked') {
      const talkAmt = Math.abs(Math.sin(t * 17.5));
      if (talkAmt > 0.28) {
        smileMesh.visible = false;
        flatMouthMesh.visible = false;
        openMouthMesh.visible = true;
        openMouthMesh.scale.set(1.1, 0.45 + talkAmt * 0.78, 0.45);
      }
    }
  }

  function update({
    timeSec,
    pose = 'idle',
    prevPose = 'idle',
    blend = 1,
    emotion = 'happy',
    speaking = false,
    clownNoseTime = -1,
    facingY = 0,
  }) {
    const p0 = POSE_LIBRARY[prevPose] || POSE_LIBRARY.idle;
    const p1 = POSE_LIBRARY[pose] || POSE_LIBRARY.idle;
    const k = clamp01(blend);
    const e = 1 - Math.pow(1 - k, 3);

    const breathe = Math.sin(timeSec * 3.1 + (role === 'examiner' ? 1.5 : 0)) * 0.018;
    const talkBounce = speaking ? Math.abs(Math.sin(timeSec * 9.5)) * 0.032 : 0;
    const celebrateHop =
      pose === 'celebrate' ? Math.abs(Math.sin(timeSec * 7.2)) * 0.14 : 0;

    root.rotation.y = facingY;
    hips.position.y = 0.86 + lerp(p0.bodyY, p1.bodyY, e) + breathe + talkBounce + celebrateHop;

    torsoPivot.rotation.x = lerp(p0.torsoLean, p1.torsoLean, e);
    torsoPivot.rotation.y = lerp(p0.torsoTwist, p1.torsoTwist, e);

    const talkNod = speaking ? Math.sin(timeSec * 8.4) * 0.065 : 0;
    headPivot.rotation.x = lerp(p0.headNod, p1.headNod, e) + talkNod;
    headPivot.rotation.z = lerp(p0.headTilt, p1.headTilt, e);
    headPivot.rotation.y = lerp(p0.headYaw, p1.headYaw, e);

    const gestureWave = speaking ? Math.sin(timeSec * 7.5) * 0.14 : 0;
    leftArm.shoulder.rotation.set(
      lerp(p0.lShoulder[0], p1.lShoulder[0], e) - gestureWave * 0.5,
      lerp(p0.lShoulder[1], p1.lShoulder[1], e),
      lerp(p0.lShoulder[2], p1.lShoulder[2], e)
    );
    leftArm.elbow.rotation.x = lerp(p0.lElbow, p1.lElbow, e);

    rightArm.shoulder.rotation.set(
      lerp(p0.rShoulder[0], p1.rShoulder[0], e) + gestureWave,
      lerp(p0.rShoulder[1], p1.rShoulder[1], e),
      lerp(p0.rShoulder[2], p1.rShoulder[2], e)
    );
    rightArm.elbow.rotation.x = lerp(p0.rElbow, p1.rElbow, e);

    applyEmotion(emotion, timeSec, speaking);

    // Spring-bounce red clown nose when gag is active
    if (clownNoseTime >= 0) {
      clownNose.visible = true;
      const s = clamp01(clownNoseTime / 0.28);
      // easeOutBack spring overshoot
      const c1 = 2.4;
      const c3 = c1 + 1;
      const spring = 1 + c3 * Math.pow(s - 1, 3) + c1 * Math.pow(s - 1, 2);
      clownNose.scale.setScalar(Math.max(0.001, spring));
    } else {
      clownNose.visible = false;
    }
  }

  return { root, update };
}
