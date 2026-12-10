import * as THREE from 'three';
import { INK, addOutline, clamp01, flatMat, inked, toonMat } from './toon.js';

const lerp = (a, b, t) => a + (b - a) * t;

// Shoulder rotations are [x, y, z] with arms hanging along -Y at rest.
const POSE_LIBRARY = {
  idle: {
    bodyY: 0, torsoLean: 0, torsoTwist: 0, headNod: 0, headTilt: 0, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [0.1, 0, 0.16], rElbow: -0.3,
  },
  confident_talk: {
    bodyY: 0.02, torsoLean: -0.05, torsoTwist: 0.14, headNod: -0.05, headTilt: 0.08, headYaw: 0.12,
    lShoulder: [-0.2, 0.1, -0.5], lElbow: -1.5,
    rShoulder: [-0.9, -0.25, 0.42], rElbow: -1.0,
  },
  point_up: {
    bodyY: 0.03, torsoLean: -0.04, torsoTwist: 0.08, headNod: -0.06, headTilt: -0.06, headYaw: 0.06,
    lShoulder: [0.1, 0, -0.2], lElbow: -0.3,
    rShoulder: [-0.25, 0, 2.55], rElbow: -0.15,
  },
  shocked: {
    bodyY: 0.06, torsoLean: -0.16, torsoTwist: -0.05, headNod: -0.12, headTilt: -0.1, headYaw: 0.02,
    lShoulder: [-0.4, 0, -2.2], lElbow: -0.9,
    rShoulder: [-0.4, 0, 2.2], rElbow: -0.9,
  },
  awkward_sweat: {
    bodyY: -0.04, torsoLean: 0.08, torsoTwist: -0.1, headNod: 0.08, headTilt: 0.16, headYaw: -0.12,
    lShoulder: [0.15, 0, -0.18], lElbow: -0.3,
    rShoulder: [-0.4, 0, 2.3], rElbow: -1.55,
  },
  facepalm: {
    bodyY: -0.05, torsoLean: 0.15, torsoTwist: 0.04, headNod: 0.24, headTilt: -0.1, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [-1.8, 0.55, 0.12], rElbow: -1.5,
  },
  eureka: {
    bodyY: 0.06, torsoLean: -0.06, torsoTwist: 0.08, headNod: -0.1, headTilt: 0.08, headYaw: 0.06,
    lShoulder: [-0.3, 0, -0.45], lElbow: -1.2,
    rShoulder: [-0.2, 0, 2.7], rElbow: -0.1,
  },
  celebrate: {
    bodyY: 0.08, torsoLean: -0.06, torsoTwist: 0, headNod: -0.1, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.2, 0, -2.6], lElbow: -0.2,
    rShoulder: [-0.2, 0, 2.6], rElbow: -0.2,
  },
  examiner_listen: {
    bodyY: 0, torsoLean: 0.05, torsoTwist: -0.1, headNod: 0.04, headTilt: -0.08, headYaw: -0.15,
    lShoulder: [-0.55, 0.2, -0.2], lElbow: -1.25,
    rShoulder: [-0.15, 0, 0.18], rElbow: -0.45,
  },
  examiner_confused: {
    bodyY: 0.02, torsoLean: 0.12, torsoTwist: -0.14, headNod: 0.02, headTilt: 0.28, headYaw: -0.18,
    lShoulder: [-0.55, 0.2, -0.2], lElbow: -1.25,
    rShoulder: [-1.25, -0.3, 0.55], rElbow: -1.55,
  },
  examiner_sleepy: {
    bodyY: -0.05, torsoLean: 0.14, torsoTwist: -0.06, headNod: 0.34, headTilt: 0.24, headYaw: -0.1,
    lShoulder: [-0.15, 0.1, -0.12], lElbow: -0.55,
    rShoulder: [0.05, 0, 0.1], rElbow: -0.15,
  },
  examiner_impressed: {
    bodyY: 0.05, torsoLean: -0.05, torsoTwist: -0.08, headNod: -0.08, headTilt: -0.1, headYaw: -0.12,
    lShoulder: [-0.55, 0.2, -0.2], lElbow: -1.25,
    rShoulder: [-1.5, -0.2, 0.35], rElbow: -0.7,
  },
};

const LOOKS = {
  learner: {
    skin: 0xf6d3b3,
    top: 0x3b82f6,
    topDark: 0x2563eb,
    pants: 0x2f2b3a,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0x2b1d16,
  },
  examiner: {
    skin: 0xf2c9a5,
    top: 0x5b6473,
    topDark: 0x48505d,
    pants: 0x3a3f4b,
    shoes: 0x6b3f26,
    hands: 0x2a211c,
    hair: 0xb8bcc4,
    tie: 0x7c3aed,
  },
};

function limb(radius, length, color, outline = 0.0055) {
  const geo = new THREE.CapsuleGeometry(radius, length, 6, 14);
  geo.translate(0, -length / 2, 0);
  return inked(geo, color, { outline });
}

export function createStickman({ role = 'learner' } = {}) {
  const look = LOOKS[role] || LOOKS.learner;
  const root = new THREE.Group();
  const body = new THREE.Group(); // squash & stretch container
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.8;
  body.add(hips);

  // Legs + shoes
  for (const side of [-1, 1]) {
    const leg = limb(0.062, 0.62, look.pants);
    leg.position.set(side * 0.11, 0, 0);
    hips.add(leg);
    const shoeGeo = new THREE.SphereGeometry(0.1, 18, 12);
    shoeGeo.scale(1.0, 0.62, 1.5);
    const shoe = inked(shoeGeo, look.shoes, { outline: 0.005 });
    shoe.position.set(side * 0.11, -0.73, 0.05);
    hips.add(shoe);
  }

  // Torso (bean shaped clothing)
  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);
  const torsoGeo = new THREE.CapsuleGeometry(0.2, 0.3, 10, 20);
  torsoGeo.scale(1.05, 1, 0.82);
  const torso = inked(torsoGeo, look.top);
  torso.position.y = 0.33;
  torsoPivot.add(torso);

  if (role === 'learner') {
    // Hoodie: hood roll behind the neck, drawstrings and front pocket
    const hood = inked(new THREE.TorusGeometry(0.15, 0.065, 10, 22), look.topDark, { outline: 0.005 });
    hood.rotation.x = Math.PI / 2 - 0.35;
    hood.position.set(0, 0.66, -0.06);
    torsoPivot.add(hood);
    for (const side of [-1, 1]) {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8), flatMat(0xf8fafc));
      str.position.set(side * 0.06, 0.5, 0.17);
      str.rotation.x = -0.25;
      torsoPivot.add(str);
    }
    const pocketGeo = new THREE.CapsuleGeometry(0.06, 0.2, 6, 12).rotateZ(Math.PI / 2);
    pocketGeo.scale(1, 1, 0.35);
    const pocket = inked(pocketGeo, look.topDark, { outline: 0.004, shadow: false });
    pocket.position.set(0, 0.18, 0.15);
    torsoPivot.add(pocket);
  } else {
    // Suit: white shirt V, tie, buttons
    const shirtGeo = new THREE.ConeGeometry(0.1, 0.26, 3);
    shirtGeo.rotateX(Math.PI);
    shirtGeo.scale(1, 1, 0.3);
    const shirt = new THREE.Mesh(shirtGeo, toonMat(0xf8fafc));
    shirt.position.set(0, 0.55, 0.155);
    shirt.rotation.x = -0.18;
    torsoPivot.add(shirt);
    const tieGeo = new THREE.ConeGeometry(0.045, 0.26, 4);
    tieGeo.rotateX(Math.PI);
    tieGeo.scale(1, 1, 0.4);
    const tie = inked(tieGeo, look.tie, { outline: 0.004, shadow: false });
    tie.position.set(0, 0.5, 0.175);
    tie.rotation.x = -0.15;
    torsoPivot.add(tie);
    for (const by of [0.24, 0.12]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), flatMat(INK));
      b.position.set(0.05, by, 0.17);
      torsoPivot.add(b);
    }
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.64;
  torsoPivot.add(headPivot);

  const HEAD_R = 0.44;
  const HEAD_SCALE = new THREE.Vector3(1, 0.96, 0.92);
  const HEAD_Y = 0.4;
  const headGeo = new THREE.SphereGeometry(HEAD_R, 40, 32);
  headGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
  const head = inked(headGeo, look.skin, { outline: 0.0062 });
  head.position.y = HEAD_Y;
  headPivot.add(head);

  // Places a face feature on the (scaled) head surface; returns [x, y, z] in headPivot space.
  const onFace = (x, y, lift = 0) => {
    const nx = x / (HEAD_R * HEAD_SCALE.x);
    const ny = y / (HEAD_R * HEAD_SCALE.y);
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const z = nz * HEAD_R * HEAD_SCALE.z + lift;
    return [x, HEAD_Y + y, z];
  };
  const faceYaw = (x) => Math.asin(clamp01(Math.abs(x) / (HEAD_R * HEAD_SCALE.x))) * Math.sign(x);

  const inkMat = flatMat(INK);
  const skinMat = toonMat(look.skin);

  // Eyes with upper lids (lids give the deadpan / smug cartoon look)
  const makeEye = (x) => {
    const g = new THREE.Group();
    g.position.set(...onFace(x, 0.05, -0.012));
    g.rotation.y = faceYaw(x);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 16), inkMat);
    pupil.scale.set(0.82, 1.18, 0.45);
    g.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), flatMat(0xffffff));
    shine.position.set(0.012, 0.024, 0.022);
    g.add(shine);
    const lid = new THREE.Group();
    const lidSkin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
    lidSkin.scale.set(1.15, 1.3, 0.62);
    lid.add(lidSkin);
    const lidLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.1, 4, 8).rotateZ(Math.PI / 2), inkMat);
    lidLine.position.z = 0.012;
    lid.add(lidLine);
    lid.position.z = 0.006;
    g.add(lid);
    return { g, pupil, shine, lid };
  };
  const eyeL = makeEye(-0.135);
  const eyeR = makeEye(0.135);
  headPivot.add(eyeL.g, eyeR.g);

  // Thick eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.024, 0.11, 4, 10).rotateZ(Math.PI / 2);
  const makeBrow = (x) => {
    const b = new THREE.Mesh(browGeo, flatMat(role === 'examiner' ? 0x6b7280 : INK));
    b.position.set(...onFace(x, 0.2, 0.004));
    b.rotation.y = faceYaw(x);
    headPivot.add(b);
    return b;
  };
  const browL = makeBrow(-0.14);
  const browR = makeBrow(0.14);

  // Mouth variants
  const mouthY = role === 'examiner' ? -0.17 : -0.13;
  const mouth = new THREE.Group();
  mouth.position.set(...onFace(0, mouthY, 0.0));
  mouth.rotation.x = -Math.asin(clamp01(Math.abs(mouthY) / HEAD_R)) * Math.sign(mouthY) * 0.9;
  headPivot.add(mouth);

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20, Math.PI), inkMat);
  smile.rotation.z = Math.PI;
  smile.position.y = 0.035;
  mouth.add(smile);

  const openMouth = new THREE.Group();
  const openGeo = new THREE.SphereGeometry(0.06, 18, 14);
  openGeo.scale(1.2, 1, 0.4);
  const openMesh = new THREE.Mesh(openGeo, flatMat(0x4a1010));
  addOutline(openMesh, 0.004);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), flatMat(0xe86a6a));
  tongue.scale.set(1.3, 0.7, 0.4);
  tongue.position.set(0, -0.03, 0.012);
  openMouth.add(openMesh, tongue);
  openMouth.visible = false;
  mouth.add(openMouth);

  const flatMouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.1, 4, 8).rotateZ(Math.PI / 2), inkMat);
  flatMouth.visible = false;
  mouth.add(flatMouth);

  // Wavy nervous mouth
  const wavePts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    wavePts.push(new THREE.Vector3((u - 0.5) * 0.17, Math.sin(u * Math.PI * 4) * 0.014, 0));
  }
  const wavyMouth = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wavePts), 40, 0.012, 6, false),
    inkMat
  );
  wavyMouth.visible = false;
  mouth.add(wavyMouth);

  // Cheeks
  const blushMat = flatMat(0xf47c7c, { transparent: true, opacity: 0.35, depthWrite: false });
  for (const x of [-0.25, 0.25]) {
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.05, 18), blushMat);
    c.position.set(...onFace(x, -0.06, 0.004));
    c.rotation.y = faceYaw(x);
    c.scale.set(1.3, 0.8, 1);
    headPivot.add(c);
  }

  // Clown nose gag
  const clownNose = inked(new THREE.SphereGeometry(0.075, 20, 16), 0xef4444, { outline: 0.005, shadow: false });
  clownNose.position.set(...onFace(0, -0.03, 0.04));
  clownNose.visible = false;
  headPivot.add(clownNose);

  // Sweat drop
  const sweat = new THREE.Group();
  const dropBall = inked(new THREE.SphereGeometry(0.045, 14, 12), 0x7dd3fc, { outline: 0.004, shadow: false });
  const dropTip = inked(new THREE.ConeGeometry(0.042, 0.09, 14), 0x7dd3fc, { outline: 0.004, shadow: false });
  dropTip.position.y = 0.06;
  sweat.add(dropBall, dropTip);
  sweat.visible = false;
  headPivot.add(sweat);

  // Shock lines (emanata) above the head
  const shock = new THREE.Group();
  for (const [x, rz] of [[-0.24, 0.5], [0, 0], [0.24, -0.5]]) {
    const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.12, 4, 8), inkMat);
    l.position.set(x, HEAD_Y + HEAD_R + 0.16 - Math.abs(x) * 0.25, 0.05);
    l.rotation.z = rz;
    shock.add(l);
  }
  shock.visible = false;
  headPivot.add(shock);

  // Hair / accessories
  if (role === 'learner') {
    const hairGeo = new THREE.SphereGeometry(HEAD_R * 1.035, 36, 20, 0, Math.PI * 2, 0, 1.2);
    hairGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    const hair = inked(hairGeo, look.hair, { outline: 0.006 });
    hair.position.y = HEAD_Y;
    hair.rotation.x = -0.42;
    headPivot.add(hair);
    // Fringe tufts
    for (const [x, rz, s] of [[-0.2, 0.5, 1], [-0.06, 0.15, 1.15], [0.1, -0.25, 1.05], [0.23, -0.6, 0.9]]) {
      const tuftGeo = new THREE.ConeGeometry(0.085, 0.2, 10);
      tuftGeo.rotateX(Math.PI);
      const tuft = inked(tuftGeo, look.hair, { outline: 0.0045, shadow: false });
      const p = onFace(x, 0.27, -0.02);
      tuft.position.set(p[0], p[1], p[2] - 0.04);
      tuft.rotation.set(-0.55, 0, rz);
      tuft.scale.setScalar(s);
      headPivot.add(tuft);
    }
    // Cowlick
    const curl = inked(new THREE.TorusGeometry(0.06, 0.018, 6, 14, Math.PI * 1.3), look.hair, { outline: 0.004, shadow: false });
    curl.position.set(0.03, HEAD_Y + HEAD_R * 0.98 + 0.05, -0.02);
    curl.rotation.set(0, Math.PI / 2, 0.4);
    headPivot.add(curl);
  } else {
    // Grey side hair, bald top, round glasses, moustache, little nose
    for (const side of [-1, 1]) {
      const tuftGeo = new THREE.SphereGeometry(0.15, 16, 12);
      tuftGeo.scale(0.55, 0.85, 1.05);
      const tuft = inked(tuftGeo, look.hair, { outline: 0.005 });
      tuft.position.set(side * 0.41, HEAD_Y + 0.06, -0.08);
      headPivot.add(tuft);
    }
    const backHair = inked(
      new THREE.SphereGeometry(HEAD_R * 1.025, 30, 16, Math.PI * 1.1, Math.PI * 0.8, Math.PI * 0.4, Math.PI * 0.22),
      look.hair,
      { outline: 0.005 }
    );
    backHair.position.y = HEAD_Y;
    headPivot.add(backHair);

    const frameGeo = new THREE.TorusGeometry(0.082, 0.012, 8, 26);
    for (const x of [-0.135, 0.135]) {
      const f = new THREE.Mesh(frameGeo, inkMat);
      f.position.set(...onFace(x, 0.05, 0.03));
      f.rotation.y = faceYaw(x);
      headPivot.add(f);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), inkMat);
    bridge.position.set(...onFace(0, 0.06, 0.045));
    headPivot.add(bridge);

    const nose = inked(new THREE.SphereGeometry(0.045, 14, 12), 0xeab48e, { outline: 0.004, shadow: false });
    nose.position.set(...onFace(0, -0.04, 0.02));
    headPivot.add(nose);

    for (const side of [-1, 1]) {
      const mGeo = new THREE.SphereGeometry(0.06, 14, 10);
      mGeo.scale(1.25, 0.5, 0.5);
      const m = inked(mGeo, 0x6b4a32, { outline: 0.004, shadow: false });
      const p = onFace(side * 0.065, -0.1, 0.01);
      m.position.set(...p);
      m.rotation.z = side * -0.22;
      headPivot.add(m);
    }
  }

  // Arms
  const makeArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.2, 0.53, 0);
    torsoPivot.add(shoulder);
    shoulder.add(limb(0.052, 0.3, look.top));
    const elbow = new THREE.Group();
    elbow.position.y = -0.3;
    shoulder.add(elbow);
    elbow.add(limb(0.048, 0.26, look.top));
    const hand = inked(new THREE.SphereGeometry(0.072, 16, 12), look.hands, { outline: 0.004 });
    hand.position.y = -0.3;
    elbow.add(hand);
    return { shoulder, elbow, hand };
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  if (role === 'examiner') {
    const board = inked(new THREE.BoxGeometry(0.3, 0.4, 0.025), 0x9a6b3f, { outline: 0.004 });
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.32, 0.01), toonMat(0xfffbf0));
    paper.position.set(0, -0.02, 0.016);
    board.add(paper);
    for (let i = 0; i < 4; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.004), flatMat(0x94a3b8));
      line.position.set(0, 0.07 - i * 0.055, 0.023);
      board.add(line);
    }
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.03), toonMat(0x9ca3af));
    clip.position.set(0, 0.2, 0.015);
    board.add(clip);
    board.position.set(0.1, -0.02, 0.1);
    board.rotation.set(-0.35, 0.35, 0.1);
    armL.hand.add(board);
  }

  function applyEmotion(emotion, t, speaking) {
    const blinkCycle = (t + (role === 'examiner' ? 1.3 : 0)) % 3.6;
    const blinking = blinkCycle > 3.47;

    let eyeSX = 1;
    let eyeSY = 1;
    let lidAmt = role === 'examiner' ? 0.35 : 0.12; // resting deadpan lids
    let browLZ = 0.0;
    let browRZ = 0.0;
    let browLY = 0;
    let browRY = 0;
    let mouthKind = 'smile';
    let smileFlip = false;
    let mouthScale = 1;

    sweat.visible = false;
    shock.visible = false;

    switch (emotion) {
      case 'happy':
        browLZ = -0.12; browRZ = 0.12; browLY = browRY = 0.01;
        break;
      case 'confident':
        lidAmt = 0.45; browLZ = 0.1; browRZ = -0.25; browRY = 0.02;
        mouthScale = 0.85;
        break;
      case 'proud':
        lidAmt = 0.5; browLZ = 0.18; browRZ = -0.18; browLY = browRY = 0.02;
        mouthScale = 1.15;
        break;
      case 'eureka':
        lidAmt = 0; eyeSX = 1.15; eyeSY = 1.25; browLZ = -0.2; browRZ = 0.2; browLY = browRY = 0.05;
        mouthKind = 'open';
        break;
      case 'shocked':
        lidAmt = 0; eyeSX = 1.35; eyeSY = 1.45; browLZ = -0.25; browRZ = 0.25; browLY = browRY = 0.07;
        mouthKind = 'open';
        shock.visible = true;
        break;
      case 'confused':
        lidAmt = 0.4; browLZ = 0.28; browRZ = 0.3; browLY = -0.02; browRY = 0.06;
        mouthKind = 'flat';
        break;
      case 'awkward':
      case 'sweat':
        lidAmt = 0.2; browLZ = 0.3; browRZ = -0.3; browLY = browRY = 0.02;
        mouthKind = 'wavy';
        sweat.visible = true;
        break;
      case 'sad':
        browLZ = 0.3; browRZ = -0.3;
        smileFlip = true;
        break;
      case 'sleepy':
        // Eyes shut, slack brows, mouth breathing in and out
        eyeSY = 0.1; lidAmt = 0; browLZ = 0.12; browRZ = -0.12; browLY = browRY = -0.02;
        mouthKind = 'snore';
        break;
      default:
        break;
    }

    if (blinking && emotion !== 'sleepy') {
      eyeSY = 0.1;
      lidAmt = 0;
    }

    for (const e of [eyeL, eyeR]) {
      e.pupil.scale.set(0.82 * eyeSX, 1.18 * eyeSY, 0.45);
      e.shine.visible = eyeSY > 0.4;
      const a = clamp01(lidAmt);
      e.lid.visible = a > 0.03;
      // Lid slides down over the top of the pupil
      e.lid.position.y = lerp(0.075, 0.01, a) * eyeSY;
      e.lid.scale.set(eyeSX, 1, 1);
    }

    browL.rotation.z = browLZ;
    browR.rotation.z = browRZ;
    browL.position.y = HEAD_Y + 0.2 + browLY;
    browR.position.y = HEAD_Y + 0.2 + browRY;

    if (sweat.visible) {
      const k = (t * 0.6) % 1;
      sweat.position.set(0.36, HEAD_Y + 0.22 - k * 0.12, 0.2);
      sweat.scale.setScalar(0.9 + 0.1 * Math.sin(t * 6));
    }
    if (shock.visible) {
      const pulse = 1 + 0.12 * Math.sin(t * 20);
      shock.scale.setScalar(pulse);
    }

    // Lip-sync: pseudo syllables while speaking
    let talkOpen = 0;
    if (speaking) {
      const syl = Math.abs(Math.sin(t * 15.5)) * (0.65 + 0.35 * Math.sin(t * 4.3 + 1.1));
      talkOpen = syl > 0.22 ? syl : 0;
    }
    if (talkOpen > 0 && mouthKind !== 'open') mouthKind = 'talk';

    smile.visible = mouthKind === 'smile';
    smile.rotation.z = smileFlip ? 0 : Math.PI;
    smile.position.y = smileFlip ? -0.02 : 0.035;
    smile.scale.setScalar(mouthScale);
    flatMouth.visible = mouthKind === 'flat';
    flatMouth.rotation.z = 0.15;
    wavyMouth.visible = mouthKind === 'wavy';
    openMouth.visible = mouthKind === 'open' || mouthKind === 'talk' || mouthKind === 'snore';
    if (mouthKind === 'snore') {
      const breath = 0.5 + 0.5 * Math.sin(t * 3.6);
      openMouth.scale.set(0.6 + breath * 0.15, 0.3 + breath * 0.55, 1);
    }
    if (mouthKind === 'open') {
      const extra = speaking ? talkOpen * 0.4 : 0;
      openMouth.scale.set(1.0, 1.35 + extra, 1);
    } else if (mouthKind === 'talk') {
      openMouth.scale.set(0.95, 0.35 + talkOpen * 0.9, 1);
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
    poseAge = 10,
  }) {
    const p0 = POSE_LIBRARY[prevPose] || POSE_LIBRARY.idle;
    const p1 = POSE_LIBRARY[pose] || POSE_LIBRARY.idle;
    const k = clamp01(blend);
    // easeOutBack gives a snappy cartoon overshoot into the new pose
    const c1 = 1.5;
    const e = prevPose === pose ? 1 : 1 + (c1 + 1) * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);

    const phase = role === 'examiner' ? 1.5 : 0;
    const breathe = Math.sin(timeSec * 3.1 + phase) * 0.014;
    const talkBounce = speaking ? Math.abs(Math.sin(timeSec * 9.5)) * 0.026 : 0;
    const hop = pose === 'celebrate' ? Math.abs(Math.sin(timeSec * 7.2)) * 0.16 : 0;

    root.rotation.y = facingY;
    hips.position.y = 0.8 + lerp(p0.bodyY, p1.bodyY, e) + breathe + talkBounce + hop;

    // Squash & stretch when a new pose lands
    if (prevPose !== pose && poseAge < 0.45) {
      const s = Math.sin(clamp01(poseAge / 0.45) * Math.PI * 2) * (1 - poseAge / 0.45) * 0.09;
      body.scale.set(1 - s * 0.6, 1 + s, 1 - s * 0.6);
    } else if (pose === 'celebrate') {
      const s = Math.sin(timeSec * 14.4) * 0.03;
      body.scale.set(1 - s, 1 + s, 1 - s);
    } else {
      body.scale.set(1, 1, 1);
    }

    torsoPivot.rotation.x = lerp(p0.torsoLean, p1.torsoLean, e);
    torsoPivot.rotation.y = lerp(p0.torsoTwist, p1.torsoTwist, e);

    const talkNod = speaking ? Math.sin(timeSec * 8.4) * 0.06 : 0;
    // Sleepy head bob (nodding off, then jerking up a little)
    const doze = emotion === 'sleepy' ? Math.sin(timeSec * 1.8) * 0.07 : 0;
    headPivot.rotation.x = lerp(p0.headNod, p1.headNod, e) + talkNod + doze;
    headPivot.rotation.z = lerp(p0.headTilt, p1.headTilt, e) + (speaking ? Math.sin(timeSec * 3.7) * 0.04 : 0);
    headPivot.rotation.y = lerp(p0.headYaw, p1.headYaw, e);

    const gesture = speaking ? Math.sin(timeSec * 7.5) * 0.16 : 0;
    armL.shoulder.rotation.set(
      lerp(p0.lShoulder[0], p1.lShoulder[0], e) - gesture * 0.5,
      lerp(p0.lShoulder[1], p1.lShoulder[1], e),
      lerp(p0.lShoulder[2], p1.lShoulder[2], e)
    );
    armL.elbow.rotation.x = lerp(p0.lElbow, p1.lElbow, e);
    armR.shoulder.rotation.set(
      lerp(p0.rShoulder[0], p1.rShoulder[0], e) + gesture,
      lerp(p0.rShoulder[1], p1.rShoulder[1], e),
      lerp(p0.rShoulder[2], p1.rShoulder[2], e)
    );
    armR.elbow.rotation.x = lerp(p0.rElbow, p1.rElbow, e) + (pose === 'celebrate' ? Math.sin(timeSec * 9) * 0.25 : 0);

    applyEmotion(emotion, timeSec, speaking);

    if (clownNoseTime >= 0) {
      clownNose.visible = true;
      const s = clamp01(clownNoseTime / 0.3);
      const c3 = 3.4;
      const spring = 1 + c3 * Math.pow(s - 1, 3) + 2.4 * Math.pow(s - 1, 2);
      clownNose.scale.setScalar(Math.max(0.001, spring));
    } else {
      clownNose.visible = false;
    }
  }

  return { root, update };
}
