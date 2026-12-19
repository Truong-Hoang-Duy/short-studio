import * as THREE from 'three';
import { INK, addOutline, clamp01, flatMat, inked, toonMat } from './toon.js';
import { oldPhotoTexture } from './oldPhoto.js';

const lerp = (a, b, t) => a + (b - a) * t;
const fract = (v) => v - Math.floor(v);

// Step response of a damped spring (0 -> 1, overshoots a little when zeta < 1).
// Closed form, so any frame can be rendered on its own (deterministic, no history).
function springK(t, omega, zeta) {
  if (t <= 0) return 0;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
}

// Irregular blinks: one per ~3s window at a pseudo-random moment, eased shut and open (0..1)
function blinkAmount(t, phase) {
  const W = 3.1;
  const k = Math.floor((t + phase) / W);
  for (const kk of [k, k - 1]) {
    const r = fract(Math.sin(kk * 12.9898 + phase * 7.13) * 43758.5453);
    const at = kk * W - phase + 0.3 + r * 2.4;
    const d = t - at;
    if (d >= 0 && d < 0.15) return 1 - Math.abs(d - 0.075) / 0.075;
    // now and then a quick double blink
    if (r > 0.78 && d >= 0.22 && d < 0.37) return 1 - Math.abs(d - 0.295) / 0.075;
  }
  return 0;
}

// Calm poses where talking hands move freely; loud poses keep their shape
const GESTURE_SCALE = { idle: 1, confident_talk: 0.7, shrug: 0.45, cool_stand: 0.35, hand_on_heart: 0.5, shy: 0.2 };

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
  // K-drama set
  cool_stand: {
    bodyY: 0.01, torsoLean: -0.03, torsoTwist: 0.05, headNod: -0.06, headTilt: -0.04, headYaw: 0.05,
    lShoulder: [0.32, 0, -0.08], lElbow: -0.55,
    rShoulder: [0.32, 0, 0.08], rElbow: -0.55,
  },
  confess: {
    bodyY: -0.01, torsoLean: 0.1, torsoTwist: 0.1, headNod: 0.02, headTilt: 0.06, headYaw: 0.08,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [-1.25, 0.1, 0.18], rElbow: -0.25,
  },
  hand_on_heart: {
    bodyY: 0.01, torsoLean: 0.02, torsoTwist: 0.04, headNod: -0.04, headTilt: 0.12, headYaw: 0.04,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [-0.45, 0.5, 0.05], rElbow: -2.2,
  },
  shy: {
    bodyY: -0.02, torsoLean: 0.06, torsoTwist: -0.08, headNod: 0.2, headTilt: 0.2, headYaw: -0.1,
    lShoulder: [-0.55, -0.45, -0.05], lElbow: -1.6,
    rShoulder: [-0.55, 0.45, 0.05], rElbow: -1.6,
  },
  shrug: {
    bodyY: 0.04, torsoLean: -0.04, torsoTwist: 0, headNod: -0.04, headTilt: 0.22, headYaw: 0,
    lShoulder: [-0.35, 0, -0.95], lElbow: -1.25,
    rShoulder: [-0.35, 0, 0.95], rElbow: -1.25,
  },
  look_up: {
    bodyY: 0.02, torsoLean: -0.1, torsoTwist: -0.12, headNod: -0.32, headTilt: 0.12, headYaw: -0.25,
    lShoulder: [0.1, 0, -0.2], lElbow: -0.3,
    rShoulder: [-0.25, 0, 2.5], rElbow: -0.2,
  },
  // Hands over the ears (a train roaring past)
  // On the phone: right hand at the ear
  call: {
    bodyY: 0, torsoLean: 0, torsoTwist: -0.06, headNod: 0, headTilt: 0.1, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3, rShoulder: [-0.12, 0, 2.6], rElbow: -1.45,
  },
  // Both hands forward at chest height, grabbing something (a window, a handle)
  reach: {
    bodyY: -0.01, torsoLean: 0.08, torsoTwist: 0.04, headNod: 0.08, headTilt: 0.02, headYaw: 0,
    lShoulder: [-1.12, 0, -0.06], lElbow: -0.7, rShoulder: [-1.15, 0, 0.05], rElbow: -0.65,
  },
  // Pulling hard: leaning back, elbows bent
  yank: {
    bodyY: -0.04, torsoLean: -0.18, torsoTwist: -0.06, headNod: 0.06, headTilt: -0.08, headYaw: 0,
    lShoulder: [-0.85, 0, -0.2], lElbow: -1.45, rShoulder: [-0.9, 0, 0.18], rElbow: -1.5,
  },
  // Holding something up in the right hand to stare at it
  show_item: {
    bodyY: 0, torsoLean: 0.02, torsoTwist: -0.08, headNod: 0.1, headTilt: 0.12, headYaw: -0.05,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3, rShoulder: [-1.0, 0, 0.32], rElbow: -1.35,
  },
  // Hiding what is in the right hand behind the back, all innocence
  hide_item: {
    bodyY: 0.02, torsoLean: -0.04, torsoTwist: 0, headNod: -0.02, headTilt: 0.16, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3, rShoulder: [0.62, 0, -0.2], rElbow: 0.1,
  },
  cover_ears: {
    bodyY: -0.02, torsoLean: 0.06, torsoTwist: 0, headNod: 0.06, headTilt: 0.04, headYaw: 0,
    lShoulder: [-0.12, 0, -2.6], lElbow: -1.45,
    rShoulder: [-0.12, 0, 2.6], rElbow: -1.45,
  },
  frozen: {
    bodyY: -0.01, torsoLean: 0.1, torsoTwist: 0.1, headNod: 0.0, headTilt: 0.0, headYaw: 0.08,
    lShoulder: [0.05, 0, -0.06], lElbow: -0.05,
    rShoulder: [-1.25, 0.1, 0.18], rElbow: -0.25,
  },
  wave: {
    bodyY: 0.04, torsoLean: -0.04, torsoTwist: 0.06, headNod: -0.06, headTilt: 0.12, headYaw: 0.06,
    lShoulder: [0.1, 0, -0.18], lElbow: -0.3,
    rShoulder: [-0.2, 0, 2.3], rElbow: -0.6,
  },
  // Both arms forward and around the other person
  hug: {
    bodyY: 0, torsoLean: 0.1, torsoTwist: 0, headNod: 0.12, headTilt: 0.18, headYaw: 0,
    lShoulder: [-1.25, 0, 0.32], lElbow: -1.0,
    rShoulder: [-1.25, 0, -0.32], rElbow: -1.0,
  },
  // Holding something out to the other person
  give: {
    bodyY: 0, torsoLean: 0.08, torsoTwist: 0.05, headNod: 0.1, headTilt: 0.05, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [-1.15, 0, 0.12], rElbow: -0.4,
  },
  // Looking down at a phone held in front of the chest
  phone: {
    bodyY: 0, torsoLean: 0.06, torsoTwist: 0, headNod: 0.22, headTilt: 0.04, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3,
    rShoulder: [-0.75, 0, 0.3], rElbow: -1.55,
  },
  // Korean-style polite bow
  bow: {
    bodyY: -0.02, torsoLean: 0.55, torsoTwist: 0, headNod: 0.25, headTilt: 0, headYaw: 0,
    lShoulder: [-0.25, 0, -0.04], lElbow: -0.1,
    rShoulder: [-0.25, 0, 0.04], rElbow: -0.1,
  },
  // Out of breath after the stairs: bent forward, one hand on the knee
  tired: {
    bodyY: -0.06, torsoLean: 0.38, torsoTwist: 0.1, headNod: -0.28, headTilt: 0.1, headYaw: 0,
    lShoulder: [-0.6, 0, -0.05], lElbow: -0.15,
    rShoulder: [0.25, 0, 0.2], rElbow: -0.1,
  },
  // Pulling a rolling suitcase behind
  drag: {
    bodyY: 0, torsoLean: 0.04, torsoTwist: -0.05, headNod: 0, headTilt: 0, headYaw: 0,
    lShoulder: [0.05, 0, -0.18], lElbow: -0.35,
    rShoulder: [0.42, 0, 0.2], rElbow: -0.08,
  },
  // Sitting in a wheelchair: hips at seat height, legs forward on the footrest, hands in the lap
  sit: {
    bodyY: -0.34, torsoLean: -0.06, torsoTwist: 0, headNod: 0.04, headTilt: 0.04, headYaw: 0,
    lShoulder: [-0.55, 0, -0.12], lElbow: -1.05,
    rShoulder: [-0.55, 0, 0.12], rElbow: -1.05,
    legX: -1.3,
  },
  // Both arms straight out to the sides (touching both walls of a tiny room)
  arms_out: {
    bodyY: 0.01, torsoLean: 0, torsoTwist: 0, headNod: -0.02, headTilt: 0.06, headYaw: 0,
    lShoulder: [-0.05, 0, -1.52], lElbow: -0.04,
    rShoulder: [-0.05, 0, 1.52], rElbow: -0.04,
  },
  // Showing off a room: right arm sweeps open, palm up
  present: {
    bodyY: 0.03, torsoLean: -0.04, torsoTwist: 0.12, headNod: -0.06, headTilt: 0.1, headYaw: 0.05,
    lShoulder: [-0.35, 0, -0.35], lElbow: -0.9,
    rShoulder: [-0.85, 0, 1.05], rElbow: -0.25,
  },
  // Shoulder against a stuck door, one hand on the knob
  shove: {
    bodyY: -0.03, torsoLean: 0.2, torsoTwist: 0.55, headNod: 0.04, headTilt: -0.12, headYaw: -0.35,
    lShoulder: [-0.55, 0, -0.2], lElbow: -1.35,
    rShoulder: [-0.75, 0, 0.25], rElbow: -0.7,
  },
  // Seated, reaching out to hold someone's hand
  sit_reach: {
    bodyY: -0.34, torsoLean: -0.14, torsoTwist: 0.1, headNod: -0.02, headTilt: 0.08, headYaw: 0.1,
    lShoulder: [-0.55, 0, -0.12], lElbow: -1.05,
    rShoulder: [-1.15, -0.2, 0.25], rElbow: -0.35,
    legX: -1.3,
  },
};

// Character looks. Style keys pick the outfit / hair / accessories that are built below.
const LOOKS = {
  learner: {
    face: { eyeSize: 1.08, browThick: 0.027, browLen: 0.12 },
    skin: 0xf6d3b3,
    top: 0x3b82f6,
    topDark: 0x2563eb,
    pants: 0x2f2b3a,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0x2b1d16,
    outfit: 'hoodie',
    hairStyle: 'fringe',
    restLid: 0.12,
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
    outfit: 'suit',
    hairStyle: 'bald',
    glasses: true,
    mustache: true,
    nose: true,
    clipboard: true,
    brow: 0x6b7280,
    mouthY: -0.17,
    restLid: 0.35,
    phase: 1.5,
    blinkPhase: 1.3,
  },
  // Ji-ho: cold chaebol heir. Slicked-up quiff, long black coat over a white shirt.
  jiho: {
    face: { head: [0.95, 1.04, 0.92], jaw: 0.14, eyeShape: 'almond', eyeSize: 0.95, browThick: 0.022, browLen: 0.13, browTilt: 0.1, nose: 'line', mouthWidth: 0.85 },
    skin: 0xf8dcc2,
    top: 0x23232f,
    topDark: 0x16161e,
    pants: 0x1c1c26,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x17110e,
    outfit: 'coat',
    hairStyle: 'quiff',
    restLid: 0.42,
    phase: 0.7,
    blinkPhase: 2.2,
    height: 1.05,
  },
  // Soo-ah: sunny heroine. High ponytail with a scrunchie, yellow cardigan, coral skirt.
  sooah: {
    face: { head: [0.98, 1.0, 0.92], jaw: 0.08, eyeSize: 1.18, eyeY: 0.04, browShape: 'arch', browThick: 0.015, browLen: 0.11, browTilt: -0.06, nose: 'dot', mouthWidth: 0.9, freckles: 0xd9825b },
    skin: 0xfbe0c8,
    top: 0xfacc15,
    topDark: 0xeab308,
    pants: 0xf3cfb1,
    shoes: 0xdc2626,
    hands: 0x2a211c,
    hair: 0x5a3422,
    skirt: 0xf87171,
    scrunchie: 0xf472b6,
    outfit: 'cardigan',
    hairStyle: 'ponytail',
    lashes: true,
    restLid: 0.08,
    blush: 0.5,
    phase: 2.4,
    blinkPhase: 0.6,
    height: 0.96,
  },
  // Ông Park: kind old owner of the Vietnamese café. Grey hair, round glasses, brown cardigan.
  park: {
    skin: 0xf2c9a5,
    top: 0x9a6b43,
    topDark: 0x7c5233,
    pants: 0x4a4038,
    shoes: 0x6b3f26,
    hands: 0x2a211c,
    hair: 0xc9ccd2,
    outfit: 'cardigan',
    hairStyle: 'bald',
    glasses: true,
    mustache: true,
    nose: true,
    brow: 0x9ca3af,
    mouthY: -0.17,
    restLid: 0.3,
    phase: 1.9,
    blinkPhase: 1.7,
    height: 0.95,
    tempo: 0.7,
  },
  // Mẹ Minh: Hanoi mum at dawn. Hair in a low bun, magenta blouse.
  mom: {
    face: { head: [1.06, 0.95, 0.93], jaw: -0.04, eyeSize: 0.9, eyeGap: 0.14, browShape: 'arch', browThick: 0.016, browTilt: -0.08, nose: 'button', mouthWidth: 1.05, mole: [-0.18, -0.02] },
    skin: 0xf3cfae,
    top: 0xbe185d,
    topDark: 0x9d174d,
    pants: 0x3f3f46,
    shoes: 0x7c5a3a,
    hands: 0x2a211c,
    hair: 0x1c1310,
    outfit: 'cardigan',
    hairStyle: 'bun',
    lashes: true,
    restLid: 0.16,
    blush: 0.35,
    phase: 0.9,
    blinkPhase: 2.6,
    height: 0.92,
  },
  // Immigration officer at Incheon: navy uniform and cap.
  officer: {
    face: { head: [1.08, 0.92, 0.94], jaw: -0.1, eyeShape: 'monolid', eyeSize: 0.92, eyeGap: 0.14, browThick: 0.032, browLen: 0.13, browTilt: 0.14, browY: 0.17, nose: 'button', mouthWidth: 1.12, stubble: 0x3f3f46 },
    mouthY: -0.18,
    skin: 0xf5d6bb,
    top: 0x1e3a8a,
    topDark: 0x172554,
    pants: 0x1e293b,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x17110e,
    tie: 0x0f172a,
    outfit: 'suit',
    hairStyle: 'quiff',
    cap: 0x1e3a8a,
    restLid: 0.38,
    phase: 2.9,
    blinkPhase: 0.9,
  },
  // Bà Lan: Mr. Park's wife, 68, in a care home. Grey bun, round glasses, lavender cardigan.
  lan: {
    skin: 0xf1cfae,
    top: 0xa78bfa,
    topDark: 0x8b5cf6,
    pants: 0x57534e,
    shoes: 0x7c5a3a,
    hands: 0x2a211c,
    hair: 0xd4d4d8,
    outfit: 'cardigan',
    hairStyle: 'bun',
    glasses: true,
    lashes: true,
    restLid: 0.32,
    blush: 0.25,
    phase: 1.2,
    blinkPhase: 2.9,
    height: 0.9,
    tempo: 0.55,
  },
  // Mimi: the cat who lives in rooftop room 1. Cream-orange tabby in a light blue pyjama set.
  mimi: {
    animal: 'cat',
    skin: 0xfcd9a8,
    stripes: 0xe08a2e,
    muzzle: 0xfffbf5,
    top: 0x93c5fd,
    topDark: 0x60a5fa,
    pants: 0x93c5fd,
    shoes: 0xf8fafc,
    hands: 0xfcd9a8,
    outfit: 'cardigan',
    lashes: true,
    brow: 0xe08a2e,
    mouthY: -0.2,
    restLid: 0.18,
    blush: 0.4,
    phase: 2.2,
    blinkPhase: 0.6,
    height: 0.94,
  },
  // Airline check-in agent: teal uniform jacket, neck scarf, neat bun
  checkin_agent: {
    face: { head: [0.93, 1.02, 0.9], jaw: 0.2, eyeShape: 'almond', eyeGap: 0.125, browShape: 'arch', browThick: 0.013, browLen: 0.1, browY: 0.19, nose: 'dot', mouthWidth: 0.82, mole: [0.16, -0.12] },
    skin: 0xf6d5bd,
    top: 0x0f766e,
    topDark: 0x115e59,
    pants: 0x1f2937,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x2b1d16,
    tie: 0xfacc15,
    outfit: 'suit',
    hairStyle: 'ponytail',
    scrunchie: 0x14b8a6,
    lashes: true,
    restLid: 0.16,
    blush: 0.35,
    phase: 0.7,
    blinkPhase: 1.7,
    height: 0.96,
  },
  // Fellow tourist in Seoul: chin-length bob, glasses, beige trench coat, camera on a neck strap
  seoul_tourist: {
    face: { head: [0.97, 1.0, 0.92], jaw: 0.1, eyeShape: 'almond', eyeSize: 1.06, eyeGap: 0.13, browShape: 'arch', browThick: 0.014, browLen: 0.1, browTilt: -0.04, nose: 'dot', mouthWidth: 0.88 },
    skin: 0xf9dcc6,
    top: 0xd6b98c,
    topDark: 0xb89466,
    pants: 0x1f2937,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x1c1310,
    outfit: 'coat',
    hairStyle: 'bob',
    glasses: true,
    neckCamera: 0x475569,
    lashes: true,
    brow: 0x1c1310,
    restLid: 0.12,
    blush: 0.35,
    phase: 1.6,
    blinkPhase: 2.3,
    height: 0.95,
  },
  // Linda: cheerful New York real estate agent. Big dark curls, rose blazer, gold hoops, wide smile.
  realtor: {
    face: { head: [1.04, 0.97, 0.93], jaw: -0.03, eyeShape: 'almond', eyeSize: 1.02, eyeGap: 0.135, browShape: 'arch', browThick: 0.018, browLen: 0.11, browTilt: -0.08, nose: 'button', mouthWidth: 1.18, mole: [0.17, 0.06] },
    skin: 0xe9bf97,
    top: 0xe11d48,
    topDark: 0xbe123c,
    blouse: 0xfdf2f8,
    pants: 0x1e293b,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x3b2418,
    outfit: 'blazer',
    hairStyle: 'curly',
    earrings: 0xfacc15,
    lashes: true,
    brow: 0x2b1a12,
    restLid: 0.1,
    blush: 0.4,
    phase: 2.7,
    blinkPhase: 1.4,
    height: 0.98,
  },
  // Two backpackers walking into the café: blond guy in a green hoodie, red cap
  tourist_m: {
    face: { head: [1.02, 1.0, 0.94], jaw: -0.06, eyeSize: 0.95, browThick: 0.02, browLen: 0.12, nose: 'line', freckles: 0xc2703d, mouthWidth: 1.1 },
    skin: 0xf9d9c4,
    top: 0x16a34a,
    topDark: 0x15803d,
    pants: 0xa8a29e,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0xfcd34d,
    outfit: 'hoodie',
    hairStyle: 'fringe',
    cap: 0xdc2626,
    restLid: 0.1,
    phase: 0.4,
    blinkPhase: 1.1,
    height: 1.06,
  },
  // ...and his friend with an auburn ponytail and a sky-blue cardigan
  tourist_f: {
    face: { head: [0.96, 1.0, 0.92], jaw: 0.12, eyeSize: 1.1, browShape: 'arch', browThick: 0.015, nose: 'line', freckles: 0xc2703d, mouthWidth: 0.95 },
    skin: 0xfbe3d3,
    top: 0x0ea5e9,
    topDark: 0x0284c7,
    pants: 0x334155,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0xb45309,
    scrunchie: 0x22c55e,
    outfit: 'cardigan',
    hairStyle: 'ponytail',
    lashes: true,
    restLid: 0.08,
    blush: 0.3,
    phase: 3.1,
    blinkPhase: 2.0,
    height: 0.98,
  },
};

export const LOOK_IDS = Object.keys(LOOKS);

function limb(radius, length, color, outline = 0.0055) {
  const geo = new THREE.CapsuleGeometry(radius, length, 6, 14);
  geo.translate(0, -length / 2, 0);
  return inked(geo, color, { outline });
}

export function createStickman({ look: lookId, role } = {}) {
  const look = LOOKS[lookId || role] || LOOKS.learner;
  const root = new THREE.Group();
  const body = new THREE.Group(); // squash & stretch container
  body.scale.setScalar(look.height || 1);
  root.add(body);

  const hips = new THREE.Group();
  hips.position.y = 0.8;
  body.add(hips);

  // Legs + shoes (each leg on a hip pivot so it can swing while walking)
  const legs = [];
  for (const side of [-1, 1]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.11, 0, 0);
    hips.add(legPivot);
    legPivot.add(limb(0.062, 0.62, look.pants));
    const shoeGeo = new THREE.SphereGeometry(0.1, 18, 12);
    shoeGeo.scale(1.0, 0.62, 1.5);
    const shoe = inked(shoeGeo, look.shoes, { outline: 0.005 });
    shoe.position.set(0, -0.73, 0.05);
    legPivot.add(shoe);
    legs.push(legPivot);
  }

  // Torso (bean shaped clothing)
  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);
  const torsoGeo = new THREE.CapsuleGeometry(0.2, 0.3, 10, 20);
  torsoGeo.scale(1.05, 1, 0.82);
  const torso = inked(torsoGeo, look.top);
  torso.position.y = 0.33;
  torsoPivot.add(torso);

  if (look.outfit === 'hoodie') {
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
  } else if (look.outfit === 'coat') {
    // Long coat: white shirt V with open collar, dark lapels, coat skirt flaring below the hips
    const shirtGeo = new THREE.ConeGeometry(0.1, 0.3, 3);
    shirtGeo.rotateX(Math.PI);
    shirtGeo.scale(1, 1, 0.3);
    const shirt = new THREE.Mesh(shirtGeo, toonMat(0xf8fafc));
    shirt.position.set(0, 0.53, 0.155);
    shirt.rotation.x = -0.18;
    torsoPivot.add(shirt);
    for (const side of [-1, 1]) {
      const lapel = inked(new THREE.BoxGeometry(0.035, 0.3, 0.02), look.topDark, { outline: 0.003, shadow: false });
      lapel.position.set(side * 0.07, 0.5, 0.17);
      lapel.rotation.set(-0.15, 0, side * 0.32);
      torsoPivot.add(lapel);
    }
    const skirtGeo = new THREE.CylinderGeometry(0.215, 0.27, 0.36, 22, 1, true);
    const coatSkirt = inked(skirtGeo, look.top, { outline: 0.005, matOpts: { side: THREE.DoubleSide } });
    coatSkirt.scale.z = 0.85;
    coatSkirt.position.y = -0.04;
    torsoPivot.add(coatSkirt);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.3, 0.01), flatMat(look.topDark));
    slit.position.set(0, -0.06, 0.235);
    torsoPivot.add(slit);
  } else if (look.outfit === 'cardigan') {
    // Cardigan over a white tee: tee strip down the front, buttons, flared skirt
    const tee = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.02), toonMat(0xfffbf2));
    tee.position.set(0, 0.36, 0.162);
    torsoPivot.add(tee);
    for (const side of [-1, 1]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46, 0.02), flatMat(look.topDark));
      edge.position.set(side * 0.069, 0.36, 0.166);
      torsoPivot.add(edge);
    }
    for (const by of [0.42, 0.3, 0.18]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), flatMat(0xffffff));
      b.position.set(-0.075, by, 0.178);
      torsoPivot.add(b);
    }
    if (look.skirt) {
      const skirt = inked(new THREE.CylinderGeometry(0.19, 0.3, 0.3, 24, 1, true), look.skirt, {
        outline: 0.005,
        matOpts: { side: THREE.DoubleSide },
      });
      skirt.scale.z = 0.85;
      skirt.position.y = -0.03;
      hips.add(skirt);
    }
  } else if (look.outfit === 'blazer') {
    // Blazer over a blouse: soft V neckline, lapels, one button, no tie
    const blouseGeo = new THREE.ConeGeometry(0.11, 0.3, 3);
    blouseGeo.rotateX(Math.PI);
    blouseGeo.scale(1, 1, 0.3);
    const blouse = new THREE.Mesh(blouseGeo, toonMat(look.blouse || 0xf8fafc));
    blouse.position.set(0, 0.53, 0.155);
    blouse.rotation.x = -0.18;
    torsoPivot.add(blouse);
    for (const side of [-1, 1]) {
      const lapel = inked(new THREE.BoxGeometry(0.04, 0.3, 0.02), look.topDark, { outline: 0.003, shadow: false });
      lapel.position.set(side * 0.075, 0.5, 0.17);
      lapel.rotation.set(-0.15, 0, side * 0.34);
      torsoPivot.add(lapel);
    }
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), flatMat(look.topDark));
    btn.position.set(0, 0.24, 0.172);
    torsoPivot.add(btn);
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

  // Staff lanyard: two straps from the neck down to an ID card on the chest
  if (look.lanyard) {
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.3, 0.012), flatMat(look.lanyard));
      strap.position.set(side * 0.06, 0.47, 0.19);
      strap.rotation.set(-0.2, 0, side * 0.22);
      torsoPivot.add(strap);
    }
    const card = inked(new THREE.BoxGeometry(0.1, 0.13, 0.01), 0xffffff, { outline: 0.003, shadow: false });
    card.position.set(0, 0.28, 0.2);
    card.rotation.x = -0.12;
    torsoPivot.add(card);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.05), flatMat(0x93c5fd));
    photo.position.set(-0.022, 0.295, 0.207);
    photo.rotation.x = -0.12;
    torsoPivot.add(photo);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.022), flatMat(look.lanyard));
    band.position.set(0, 0.235, 0.211);
    band.rotation.x = -0.12;
    torsoPivot.add(band);
  }

  // Tourist camera on a neck strap, resting on the chest
  if (look.neckCamera) {
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.012), flatMat(0x1f2937));
      strap.position.set(side * 0.075, 0.47, 0.19);
      strap.rotation.set(-0.2, 0, side * 0.3);
      torsoPivot.add(strap);
    }
    const camBody = inked(new THREE.BoxGeometry(0.17, 0.1, 0.06), look.neckCamera, { outline: 0.003, shadow: false });
    camBody.position.set(0, 0.31, 0.2);
    camBody.rotation.x = -0.1;
    torsoPivot.add(camBody);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.035), flatMat(0x111827));
    grip.position.set(-0.045, 0.37, 0.19);
    torsoPivot.add(grip);
    const lens = inked(new THREE.CylinderGeometry(0.036, 0.04, 0.06, 18), 0x111827, { outline: 0.003, shadow: false });
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.015, 0.305, 0.25);
    torsoPivot.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.025, 16), flatMat(0x60a5fa));
    glass.position.set(0.015, 0.305, 0.282);
    torsoPivot.add(glass);
    const flash = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.004), flatMat(0xe5e7eb));
    flash.position.set(0.05, 0.335, 0.232);
    torsoPivot.add(flash);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.64;
  torsoPivot.add(headPivot);

  // Face structure per character (`face` in the look). Defaults = the original shared face.
  //   head: [sx, sy, sz] head proportions   jaw: >0 narrows the chin (egg/oval), <0 squares it
  //   eyeSize, eyeGap, eyeY, eyeShape: 'round' | 'almond' | 'monolid'
  //   browY, browGap, browLen, browThick, browTilt (>0 stern, <0 worried), browShape: 'straight' | 'arch'
  //   nose: 'dot' | 'button' | 'line'   mouthWidth   freckles: color   mole: [x, y]   stubble: color
  const F = {
    head: [1, 0.96, 0.92],
    jaw: 0,
    eyeSize: 1,
    eyeGap: 0.135,
    eyeY: 0.05,
    eyeShape: 'round',
    browY: 0.2,
    browGap: 0.14,
    browLen: 0.11,
    browThick: 0.024,
    browTilt: 0,
    browShape: 'straight',
    nose: look.nose ? 'button' : null,
    mouthWidth: 1,
    ...(look.face || {}),
  };
  const HEAD_R = 0.44;
  const HEAD_SCALE = new THREE.Vector3(...F.head);
  const HEAD_Y = 0.4;
  // Narrow (or widen) the lower half of the head toward the chin
  const taperJaw = (geo) => {
    if (!F.jaw) return geo;
    const pos = geo.attributes.position;
    const bottom = HEAD_R * HEAD_SCALE.y;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y >= 0) continue;
      const k = 1 - F.jaw * Math.pow(Math.min(1, -y / bottom), 1.6);
      pos.setX(i, pos.getX(i) * k);
      pos.setZ(i, pos.getZ(i) * (1 - (1 - k) * 0.35));
    }
    geo.computeVertexNormals();
    return geo;
  };
  const headGeo = new THREE.SphereGeometry(HEAD_R, 40, 32);
  headGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
  taperJaw(headGeo);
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
  // Resting pupil proportions per eye shape (x, y)
  const EYE_BASE = { round: [0.82, 1.18], almond: [1.02, 0.84], monolid: [1.0, 0.72] }[F.eyeShape] || [0.82, 1.18];
  const makeEye = (x) => {
    const g = new THREE.Group();
    g.position.set(...onFace(x, F.eyeY, -0.012));
    g.rotation.y = faceYaw(x);
    g.scale.setScalar(F.eyeSize);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 16), inkMat);
    pupil.scale.set(EYE_BASE[0], EYE_BASE[1], 0.45);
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
  const eyeL = makeEye(-F.eyeGap);
  const eyeR = makeEye(F.eyeGap);
  headPivot.add(eyeL.g, eyeR.g);

  // Thick eyebrows
  // Eyelashes: two little flicks at the outer corner of each lid
  if (look.lashes) {
    // One flick at the outer top corner of each eye (on the eye, not the lid, so it never hides)
    const lashGeo = new THREE.CapsuleGeometry(0.01, 0.05, 3, 6);
    for (const [eye, side] of [[eyeL, -1], [eyeR, 1]]) {
      const lash = new THREE.Mesh(lashGeo, inkMat);
      lash.position.set(side * 0.052, 0.03, 0.02);
      lash.rotation.z = -side * 1.3;
      eye.g.add(lash);
    }
  }

  let browGeo;
  if (F.browShape === 'arch') {
    // Thin arc, highest in the middle
    const r = F.browLen * 0.75;
    browGeo = new THREE.TorusGeometry(r, F.browThick, 6, 16, Math.PI * 0.62).rotateZ(Math.PI * 0.19);
    browGeo.translate(0, -r * 0.82, 0);
  } else {
    browGeo = new THREE.CapsuleGeometry(F.browThick, F.browLen, 4, 10).rotateZ(Math.PI / 2);
  }
  const makeBrow = (x) => {
    const b = new THREE.Mesh(browGeo, flatMat(look.brow ?? (look.hairStyle === 'ponytail' ? look.hair : INK)));
    b.position.set(...onFace(x, F.browY, 0.004));
    b.rotation.y = faceYaw(x);
    headPivot.add(b);
    return b;
  };
  const browL = makeBrow(-F.browGap);
  const browR = makeBrow(F.browGap);

  // Mouth variants
  const mouthY = look.mouthY ?? -0.13;
  const mouth = new THREE.Group();
  mouth.position.set(...onFace(0, mouthY, 0.0));
  mouth.scale.x = F.mouthWidth;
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
  const blushRest = look.blush ?? 0.35;
  const blushMat = flatMat(0xf47c7c, { transparent: true, opacity: blushRest, depthWrite: false });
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
  // Hair shells: a top cap whose front edge sits on the hairline, and a back shell
  // (phi = PI..2PI is the back half of the sphere) that falls to the nape / shoulders.
  const hairCap = (hairlineY, extra = 1.04) => {
    const r = HEAD_R * extra;
    const theta = Math.acos(Math.min(0.98, hairlineY / (r * HEAD_SCALE.y)));
    const geo = new THREE.SphereGeometry(r, 36, 18, 0, Math.PI * 2, 0, theta);
    geo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    const m = inked(geo, look.hair, { outline: 0.006 });
    m.position.y = HEAD_Y;
    headPivot.add(m);
    return m;
  };
  const hairBack = (thetaEnd, extra = 1.05, width = 1.0) => {
    const r = HEAD_R * extra;
    const geo = new THREE.SphereGeometry(r, 30, 18, Math.PI - 0.15, Math.PI + 0.3, 0, thetaEnd);
    geo.scale(HEAD_SCALE.x * width, HEAD_SCALE.y, HEAD_SCALE.z * 1.04);
    const m = inked(geo, look.hair, { outline: 0.006, matOpts: { side: THREE.DoubleSide } });
    m.position.y = HEAD_Y;
    headPivot.add(m);
    return m;
  };

  let ponytail = null;
  if (look.hairStyle === 'quiff') {
    // Short back and sides, volume on top, side-swept "comma" fringe (K-drama lead)
    hairCap(0.27);
    hairBack(1.75, 1.04);
    // Rounded volume on top (full ellipsoid, so there is no hat-like rim)
    const volGeo = new THREE.SphereGeometry(0.3, 28, 18);
    volGeo.scale(1.12, 0.52, 1.0);
    const vol = inked(volGeo, look.hair, { outline: 0.006 });
    vol.position.set(0.02, HEAD_Y + 0.31, 0.0);
    vol.rotation.set(0.12, 0, -0.08);
    headPivot.add(vol);
    // One thick swept lock from the parting (upper left) down toward the right brow
    const lockGeo = new THREE.CapsuleGeometry(0.082, 0.3, 6, 14);
    lockGeo.scale(1, 1, 0.75);
    const lock = inked(lockGeo, look.hair, { outline: 0.005, shadow: false });
    lock.position.set(...onFace(-0.01, 0.3, 0.015));
    lock.rotation.set(-0.28, 0.05, 1.22);
    headPivot.add(lock);
  } else if (look.hairStyle === 'ponytail') {
    hairCap(0.235, 1.045);
    hairBack(2.05, 1.06, 1.02);
    // Face-framing strands in front of the ears
    for (const side of [-1, 1]) {
      const strand = inked(new THREE.CapsuleGeometry(0.04, 0.3, 4, 8), look.hair, { outline: 0.004, shadow: false });
      strand.position.set(side * 0.4, HEAD_Y - 0.04, 0.12);
      strand.rotation.z = side * 0.1;
      headPivot.add(strand);
    }
    // High ponytail on a pivot so it can swing
    ponytail = new THREE.Group();
    ponytail.position.set(0, HEAD_Y + HEAD_R * 0.62, -HEAD_R * 0.78);
    headPivot.add(ponytail);
    const tailGeo = new THREE.CapsuleGeometry(0.11, 0.4, 8, 14);
    tailGeo.translate(0, -0.27, 0);
    tailGeo.scale(1, 1, 0.8);
    const tail = inked(tailGeo, look.hair, { outline: 0.005 });
    tail.rotation.x = 0.45;
    ponytail.add(tail);
    const scrunchie = inked(new THREE.TorusGeometry(0.08, 0.038, 8, 18), look.scrunchie || 0xf472b6, { outline: 0.004, shadow: false });
    scrunchie.rotation.x = Math.PI / 2 + 0.45;
    scrunchie.position.set(0, -0.02, 0.01);
    ponytail.add(scrunchie);
  } else if (look.hairStyle === 'fringe') {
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
  } else if (look.hairStyle === 'bald') {
    // Grey side hair, bald top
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
  }

  if (look.hairStyle === 'bob') {
    // Chin-length bob: cap, a fuller back shell, side panels down to the jaw, side-swept fringe
    hairCap(0.24, 1.05);
    hairBack(2.2, 1.07, 1.06);
    for (const side of [-1, 1]) {
      const panelGeo = new THREE.CapsuleGeometry(0.075, 0.3, 6, 12);
      panelGeo.scale(1, 1, 1.5);
      const panel = inked(panelGeo, look.hair, { outline: 0.005, shadow: false });
      panel.position.set(side * 0.405, HEAD_Y - 0.08, 0.0);
      panel.rotation.z = side * 0.06;
      headPivot.add(panel);
    }
    // Side-swept fringe: a front shell that comes lower on one side, like a diagonal bang
    const fr = HEAD_R * 1.055;
    const fTheta = Math.acos(Math.min(0.98, 0.15 / (fr * HEAD_SCALE.y)));
    const fringeGeo = new THREE.SphereGeometry(fr, 30, 14, Math.PI * 0.22, Math.PI * 0.62, 0, fTheta);
    fringeGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    const fringe = inked(fringeGeo, look.hair, { outline: 0.005, shadow: false, matOpts: { side: THREE.DoubleSide } });
    fringe.position.y = HEAD_Y;
    fringe.rotation.z = -0.32;
    headPivot.add(fringe);
  }
  if (look.hairStyle === 'curly') {
    // Big curls: a cap and back shell, then a cloud of small round curls that frames the face
    hairCap(0.25, 1.05);
    hairBack(2.05, 1.07, 1.05);
    const h01 = (n) => {
      const v = Math.sin(n * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };
    let n = 0;
    for (let ring = 0; ring < 6; ring++) {
      const th = 0.22 + ring * 0.33;
      const count = 8 + ring * 3;
      for (let i = 0; i < count; i++) {
        n += 1;
        const ph = (i / count) * Math.PI * 2 + ring * 0.41;
        const x = Math.sin(th) * Math.sin(ph);
        const y = Math.cos(th);
        const z = Math.sin(th) * Math.cos(ph);
        if (z > 0.18 && y < 0.64) continue; // keep the face clear
        const r = 0.08 + h01(n) * 0.035;
        const curl = inked(new THREE.SphereGeometry(r, 10, 8), look.hair, { outline: 0.004, shadow: false });
        const out = 1.07 + h01(n + 50) * 0.05;
        curl.position.set(x * HEAD_R * out * HEAD_SCALE.x, HEAD_Y + y * HEAD_R * out * HEAD_SCALE.y, z * HEAD_R * out * HEAD_SCALE.z);
        headPivot.add(curl);
      }
    }
    // curls falling past the jaw at the sides and back
    for (let i = 0; i < 14; i++) {
      const ph = Math.PI * 0.42 + (i / 13) * Math.PI * 1.16;
      const curl = inked(new THREE.SphereGeometry(0.095, 10, 8), look.hair, { outline: 0.004, shadow: false });
      curl.position.set(Math.sin(ph) * HEAD_R * 0.98 * HEAD_SCALE.x, HEAD_Y - HEAD_R * 0.72, Math.cos(ph) * HEAD_R * 0.9 * HEAD_SCALE.z);
      headPivot.add(curl);
    }
  }
  if (look.earrings) {
    for (const side of [-1, 1]) {
      const hoop = inked(new THREE.TorusGeometry(0.045, 0.011, 6, 16), look.earrings, { outline: 0.002, shadow: false });
      hoop.position.set(side * HEAD_R * 0.97 * HEAD_SCALE.x, HEAD_Y - 0.2, 0.04);
      hoop.rotation.y = Math.PI / 2;
      headPivot.add(hoop);
    }
  }
  if (look.hairStyle === 'bun') {
    hairCap(0.25, 1.04);
    hairBack(1.9, 1.05, 1.0);
    const bun = inked(new THREE.SphereGeometry(0.15, 18, 14), look.hair, { outline: 0.005 });
    bun.position.set(0, HEAD_Y + 0.05, -HEAD_R * 0.98);
    headPivot.add(bun);
  }
  if (look.cap) {
    const crown = inked(new THREE.CylinderGeometry(HEAD_R * 0.86, HEAD_R * 0.8, 0.2, 28), look.cap, { outline: 0.005 });
    crown.position.set(0, HEAD_Y + HEAD_R * 0.82, -0.02);
    crown.rotation.x = -0.12;
    headPivot.add(crown);
    const visor = inked(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), 0x0f172a, { outline: 0.004 });
    visor.position.set(0, HEAD_Y + HEAD_R * 0.68, 0.22);
    visor.rotation.x = 0.18;
    headPivot.add(visor);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), flatMat(0xfacc15));
    badge.position.set(0, HEAD_Y + HEAD_R * 0.84, HEAD_R * 0.86 * 0.95);
    headPivot.add(badge);
  }

  // Sheet face mask (Korean skincare): white shell over the face; features stay on top
  const maskGeo = new THREE.SphereGeometry(HEAD_R * 1.006, 36, 24, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.2, Math.PI * 0.55);
  maskGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
  const faceMask = new THREE.Mesh(
    maskGeo,
    new THREE.MeshBasicMaterial({ color: 0xf4f6f8, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })
  );
  faceMask.position.y = HEAD_Y;
  faceMask.visible = false;
  headPivot.add(faceMask);

  if (look.glasses) {
    const frameGeo = new THREE.TorusGeometry(0.082, 0.012, 8, 26);
    for (const x of [-F.eyeGap, F.eyeGap]) {
      const f = new THREE.Mesh(frameGeo, inkMat);
      f.position.set(...onFace(x, F.eyeY, 0.03));
      f.rotation.y = faceYaw(x);
      headPivot.add(f);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), inkMat);
    bridge.position.set(...onFace(0, F.eyeY + 0.01, 0.045));
    headPivot.add(bridge);
  }

  const skinShade = (k) => new THREE.Color(look.skin).multiplyScalar(k).getHex();
  if (F.nose === 'button') {
    const nose = inked(new THREE.SphereGeometry(0.045, 14, 12), 0xeab48e, { outline: 0.004, shadow: false });
    nose.position.set(...onFace(0, -0.04, 0.02));
    headPivot.add(nose);
  } else if (F.nose === 'dot') {
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), flatMat(skinShade(0.72)));
    nose.scale.set(1.3, 0.8, 0.6);
    nose.position.set(...onFace(0, -0.035, 0.004));
    headPivot.add(nose);
  } else if (F.nose === 'line') {
    // Cartoon line nose: one ink stroke down the bridge that hooks at the tip
    const pts = [[0.004, 0.035], [0.0, -0.01], [0.006, -0.045], [0.03, -0.055]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const nose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.0085, 6, false), inkMat);
    nose.position.set(...onFace(0, -0.02, 0.006));
    headPivot.add(nose);
  }
  if (F.freckles) {
    const fMat = flatMat(F.freckles);
    for (const side of [-1, 1]) {
      for (const [dx, dy] of [[0, 0], [0.035, 0.02], [0.05, -0.02], [-0.03, -0.015]]) {
        const x = side * (0.2 + dx);
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), fMat);
        dot.position.set(...onFace(x, -0.01 + dy, 0.006));
        dot.rotation.y = faceYaw(x);
        headPivot.add(dot);
      }
    }
  }
  if (F.mole) {
    const [mx, my] = F.mole;
    const mole = new THREE.Mesh(new THREE.CircleGeometry(0.013, 10), inkMat);
    mole.position.set(...onFace(mx, my, 0.006));
    mole.rotation.y = faceYaw(mx);
    headPivot.add(mole);
  }
  if (F.stubble) {
    // Faint shadow over the chin and jaw, below the mouth
    const sGeo = new THREE.SphereGeometry(HEAD_R * 1.006, 32, 12, Math.PI * 0.26, Math.PI * 0.48, Math.PI * 0.7, Math.PI * 0.16);
    sGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    taperJaw(sGeo);
    const stubble = new THREE.Mesh(sGeo, flatMat(F.stubble, { transparent: true, opacity: 0.17, depthWrite: false }));
    stubble.position.y = HEAD_Y;
    headPivot.add(stubble);
  }

  if (look.mustache) {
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

  // Animal characters (`animal: 'cat'` in the look): ears, muzzle, nose, whiskers, forehead
  // stripes and a tail. The body, poses and lip sync stay the same as a person's.
  let animalTail = null;
  if (look.animal === 'cat') {
    const fur = look.skin;
    const inner = look.earInner ?? 0xf9a8d4;
    for (const side of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(side * 0.26, HEAD_Y + 0.37, 0.02);
      ear.rotation.set(-0.05, 0, side * -0.42);
      const outer = inked(new THREE.ConeGeometry(0.17, 0.32, 4), fur, { outline: 0.005 });
      outer.rotation.y = Math.PI / 4;
      outer.scale.z = 0.55;
      const pink = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 3), flatMat(inner));
      pink.position.set(0, -0.03, 0.06);
      pink.scale.z = 0.35;
      ear.add(outer, pink);
      headPivot.add(ear);
    }
    // Puffy white cheeks either side of a small pink nose
    for (const side of [-1, 1]) {
      const cheekGeo = new THREE.SphereGeometry(0.075, 16, 12);
      cheekGeo.scale(1.15, 0.85, 0.6);
      const cheek = inked(cheekGeo, look.muzzle ?? 0xffffff, { outline: 0.003, shadow: false });
      cheek.position.set(...onFace(side * 0.062, -0.085, 0.0));
      headPivot.add(cheek);
      // Three whiskers per side
      for (let i = 0; i < 3; i++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.008), inkMat);
        const p = onFace(side * 0.2, -0.075 + (i - 1) * 0.028, 0.03);
        w.position.set(...p);
        w.rotation.set(0, faceYaw(side * 0.2), side * (i - 1) * -0.16);
        headPivot.add(w);
      }
    }
    const catNoseGeo = new THREE.ConeGeometry(0.03, 0.03, 3);
    catNoseGeo.rotateZ(Math.PI);
    const catNose = inked(catNoseGeo, 0xf472b6, { outline: 0.003, shadow: false });
    catNose.position.set(...onFace(0, -0.045, 0.035));
    catNose.scale.z = 0.6;
    headPivot.add(catNose);
    if (look.stripes) {
      for (const [x, h] of [[-0.07, 0.07], [0, 0.09], [0.07, 0.07]]) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(0.03, h), flatMat(look.stripes));
        const p = onFace(x, 0.3, 0.004);
        s.position.set(...p);
        s.rotation.set(-0.75, faceYaw(x), 0);
        headPivot.add(s);
      }
    }
    // Tail: curls up behind the hips and sways
    animalTail = new THREE.Group();
    animalTail.position.set(0, 0.12, -0.16);
    hips.add(animalTail);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.05, -0.12, -0.22),
      new THREE.Vector3(0.16, 0.05, -0.36),
      new THREE.Vector3(0.2, 0.32, -0.34),
      new THREE.Vector3(0.12, 0.48, -0.26),
    ]);
    const tailMesh = inked(new THREE.TubeGeometry(tailCurve, 32, 0.045, 10, false), fur, { outline: 0.005 });
    const tip = inked(new THREE.SphereGeometry(0.047, 12, 10), look.stripes ?? fur, { outline: 0.004 });
    tip.position.copy(tailCurve.getPoint(1));
    animalTail.add(tailMesh, tip);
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
  const _ikTo = new THREE.Vector3();
  const _ikFrom = new THREE.Vector3();
  const _ikQ = new THREE.Quaternion();
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Extra layers for the overweight-bag gag: up to 3 jackets (`layers`) with their own sleeves,
  // and up to 2 hats stacked on the head (`hats`). Hidden unless a beat asks for them.
  const JACKET_COLORS = [0xdc2626, 0xfacc15, 0x16a34a];
  const jackets = [];
  const sleeves = [];
  JACKET_COLORS.forEach((color, i) => {
    const s = 1.12 + i * 0.11;
    const geo = new THREE.CapsuleGeometry(0.2, 0.3, 10, 20);
    geo.scale(1.05 * s, 1 + i * 0.04, 0.82 * s);
    const shell = inked(geo, color, { outline: 0.006 });
    shell.position.y = 0.33;
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.46, 0.01), flatMat(0x1f2937));
    zip.position.set(0, 0.02, 0.164 * s + 0.006);
    shell.add(zip);
    shell.visible = false;
    torsoPivot.add(shell);
    jackets.push(shell);
    const set = [];
    for (const arm of [armL, armR]) {
      const up = limb(0.052 + 0.018 * (i + 1), 0.3, color);
      const low = limb(0.048 + 0.018 * (i + 1), 0.26, color);
      arm.shoulder.add(up);
      arm.elbow.add(low);
      set.push(up, low);
    }
    set.forEach((m) => (m.visible = false));
    sleeves.push(set);
  });
  const hatMeshes = [];
  {
    // Hat 1: knitted beanie with a pompom
    const beanie = new THREE.Group();
    const capGeo = new THREE.SphereGeometry(HEAD_R * 1.07, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.36);
    capGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    beanie.add(inked(capGeo, 0x2563eb, { outline: 0.005, matOpts: { side: THREE.DoubleSide } }));
    const pom = inked(new THREE.SphereGeometry(0.08, 14, 10), 0xffffff, { outline: 0.004 });
    pom.position.y = HEAD_R * 1.04;
    beanie.add(pom);
    beanie.position.y = HEAD_Y;
    // Hat 2: orange bucket hat balanced on top of the beanie
    const bucket = new THREE.Group();
    const crown = inked(new THREE.CylinderGeometry(0.2, 0.25, 0.17, 24), 0xf97316, { outline: 0.005 });
    const brim = inked(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 28), 0xf97316, { outline: 0.004 });
    brim.position.y = -0.08;
    bucket.add(crown, brim);
    bucket.position.y = HEAD_Y + HEAD_R * 1.04 + 0.14;
    bucket.rotation.z = -0.12;
    for (const h of [beanie, bucket]) {
      h.visible = false;
      headPivot.add(h);
      hatMeshes.push(h);
    }
  }
  // A new layer pops on with a small overshoot (k: 0 -> 1 over the first ~0.3s)
  const popScale = (k) => 0.82 + 0.18 * k + 0.1 * Math.sin(Math.min(1, k) * Math.PI);

  // Things a character can hold in the right hand (`"hold"` in the beat)
  const held = {};
  {
    // Rolling suitcase: handle in the hand, case trailing on the floor
    const sc = new THREE.Group();
    const caseBody = inked(new THREE.BoxGeometry(0.36, 0.5, 0.22), 0x0f766e, { outline: 0.005 });
    caseBody.position.set(0, -0.62, -0.14);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.04, 0.23), toonMat(0x115e59));
    rib.position.set(0, -0.55, -0.14);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), flatMat(0x52525b));
    pole.position.set(0, -0.2, -0.1);
    pole.rotation.x = 0.25;
    const sticker = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.005), flatMat(0xfacc15));
    sticker.position.set(0.06, -0.62, -0.025);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.01), flatMat(0xef4444));
    tag.position.set(-0.1, -0.36, -0.1);
    sc.add(caseBody, rib, pole, sticker, tag);
    held.suitcase = sc;
    // Phone, screen toward the face
    const ph = new THREE.Group();
    const body = inked(new THREE.BoxGeometry(0.1, 0.18, 0.018), 0x18181b, { outline: 0.003 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.16), flatMat(0x93c5fd));
    screen.position.z = -0.0101;
    screen.rotation.y = Math.PI;
    ph.add(body, screen);
    ph.position.set(0, -0.06, 0.05);
    ph.rotation.set(-0.5, 0, 0);
    held.phone = ph;
    // Phone at the ear (pose `call`): flat side against the head, a little bigger so both ends show
    const pc = ph.clone();
    const toHead = new THREE.Vector3(0.83, 0.56, 0).normalize();
    const up = new THREE.Vector3(0.56, -0.83, 0).normalize();
    pc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, toHead), up, toHead));
    pc.position.copy(toHead).multiplyScalar(0.045);
    pc.scale.setScalar(1.55);
    held.phone_call = pc;
    // Old photo (same picture as the HUD insert)
    const pg = new THREE.Group();
    const card = inked(new THREE.BoxGeometry(0.2, 0.15, 0.006), 0xf5efe0, { outline: 0.003 });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.12), flatMat(0xffffff, { map: oldPhotoTexture() }));
    pic.position.z = 0.0035;
    pg.add(card, pic);
    pg.position.set(0, -0.08, 0.06);
    pg.rotation.set(-0.3, 0, 0);
    held.photo = pg;
    // Wrench (Park fixing the café machine)
    const wr = new THREE.Group();
    const shaft = inked(new THREE.BoxGeometry(0.035, 0.26, 0.02), 0x9ca3af, { outline: 0.003 });
    shaft.position.y = 0.06;
    const jaw = inked(new THREE.TorusGeometry(0.045, 0.016, 6, 12, Math.PI * 1.4), 0x9ca3af, { outline: 0.003 });
    jaw.position.y = 0.2;
    jaw.rotation.z = -Math.PI * 0.2;
    wr.add(shaft, jaw);
    wr.position.set(0, -0.06, 0.05);
    wr.rotation.set(0.4, 0, 0.3);
    held.wrench = wr;
    // Vietnamese phin filter (steel cup, plate and lid)
    const pf = new THREE.Group();
    const pcup = inked(new THREE.CylinderGeometry(0.055, 0.048, 0.075, 16), 0xcbd5e1, { outline: 0.003 });
    const pplate = inked(new THREE.CylinderGeometry(0.082, 0.082, 0.008, 18), 0xcbd5e1, { outline: 0.003 });
    pplate.position.y = -0.036;
    const plid = inked(new THREE.CylinderGeometry(0.058, 0.058, 0.012, 16), 0xe2e8f0, { outline: 0.003 });
    plid.position.y = 0.044;
    const pknob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), toonMat(0x94a3b8));
    pknob.position.y = 0.056;
    pf.add(pcup, pplate, plid, pknob);
    pf.position.set(0, -0.08, 0.08);
    held.phin = pf;
    // Coffee cup (white mug with coffee)
    const makeMug = () => {
      const g = new THREE.Group();
      const mug = inked(new THREE.CylinderGeometry(0.055, 0.048, 0.1, 16), 0xf8fafc, { outline: 0.003 });
      const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.047, 16), flatMat(0x4a2511));
      coffee.rotation.x = -Math.PI / 2;
      coffee.position.y = 0.043;
      const handle = inked(new THREE.TorusGeometry(0.028, 0.009, 6, 12), 0xf8fafc, { outline: 0.002 });
      handle.position.set(0.062, 0, 0);
      g.add(mug, coffee, handle);
      return g;
    };
    const cupInHand = makeMug();
    cupInHand.position.set(0, -0.07, 0.07);
    held.cup = cupInHand;
    // FOR SALE notice (Ji-ho, before he tapes it on the window)
    const notice = new THREE.Group();
    const sheet = inked(new THREE.BoxGeometry(0.26, 0.19, 0.004), 0xffffff, { outline: 0.003 });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.05), flatMat(0xdc2626));
    band.position.set(0, 0.04, 0.003);
    notice.add(sheet, band);
    notice.position.set(0, -0.1, 0.08);
    notice.rotation.set(-0.2, 0, 0);
    held.notice = notice;
    // Grandma's letter: airmail envelope
    const env = new THREE.Group();
    const envBody = inked(new THREE.BoxGeometry(0.24, 0.15, 0.006), 0xfaf3e0, { outline: 0.003 });
    env.add(envBody);
    for (let i = 0; i < 8; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.012), flatMat(i % 2 ? 0x1d4ed8 : 0xdc2626));
      stripe.position.set(-0.105 + i * 0.03, 0.068, 0.0035);
      env.add(stripe);
    }
    const stamp = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.04), flatMat(0xf59e0b));
    stamp.position.set(0.09, 0.035, 0.0035);
    env.add(stamp);
    env.position.set(0, -0.09, 0.07);
    env.rotation.set(-0.3, 0, 0);
    held.letter = env;
    // Passport: burgundy booklet with a gold emblem (handed over at the immigration desk)
    const pp = new THREE.Group();
    const ppBody = inked(new THREE.BoxGeometry(0.15, 0.21, 0.016), 0x7f1d1d, { outline: 0.003 });
    const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.033, 16), flatMat(0xfacc15));
    emblem.position.set(0, 0.018, 0.0085);
    const ppTitle = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.012), flatMat(0xfacc15));
    ppTitle.position.set(0, 0.072, 0.0085);
    const ppLine = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.009), flatMat(0xfacc15));
    ppLine.position.set(0, -0.05, 0.0085);
    pp.add(ppBody, emblem, ppTitle, ppLine);
    pp.position.set(0, -0.09, 0.07);
    pp.rotation.set(-0.3, 0, 0);
    held.passport = pp;
    // Bunch of keys on a ring with a red tag (the agent opening an apartment)
    const ky = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), toonMat(0xd4d4d8));
    ky.add(ring);
    for (const [rz, c] of [[0.35, 0xd4a72c], [-0.25, 0xa1a1aa]]) {
      const key = inked(new THREE.BoxGeometry(0.022, 0.09, 0.006), c, { outline: 0.002, shadow: false });
      key.position.set(Math.sin(rz) * 0.07, -0.06, 0);
      key.rotation.z = rz;
      ky.add(key);
    }
    const ktag = inked(new THREE.BoxGeometry(0.05, 0.03, 0.006), 0xdc2626, { outline: 0.002, shadow: false });
    ktag.position.set(-0.05, -0.04, 0.01);
    ky.add(ktag);
    ky.position.set(0, -0.08, 0.05);
    held.keys = ky;
    // Brass sash handle that came off a window: a bar on two little posts
    const sh = new THREE.Group();
    const bar = inked(new THREE.BoxGeometry(0.16, 0.03, 0.03), 0xd4a72c, { outline: 0.003 });
    sh.add(bar);
    for (const x of [-0.065, 0.065]) {
      const post = inked(new THREE.BoxGeometry(0.025, 0.05, 0.025), 0xb8901f, { outline: 0.002, shadow: false });
      post.position.set(x, -0.035, 0);
      sh.add(post);
    }
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), flatMat(0x71717a));
    screw.position.set(0.065, -0.08, 0);
    sh.add(screw);
    sh.position.set(0, -0.06, 0.06);
    sh.rotation.set(0.2, 0, 0.35);
    held.sash_handle = sh;
    var fallingCup = makeMug(); // dropped cup, animated in the character's own space
    for (const item of Object.values(held)) {
      item.visible = false;
      armR.hand.add(item);
    }
    fallingCup.visible = false;
    root.add(fallingCup);
    // Shards and a coffee puddle where the cup lands
    var cupShards = new THREE.Group();
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), flatMat(0x4a2511));
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.y = 0.004;
    cupShards.add(puddle);
    for (let i = 0; i < 6; i++) {
      const sh = inked(new THREE.TetrahedronGeometry(0.03 + (i % 3) * 0.008), 0xf8fafc, { outline: 0.002 });
      const a = i * 1.07;
      sh.position.set(Math.cos(a) * (0.1 + (i % 2) * 0.08), 0.02, Math.sin(a) * (0.08 + (i % 3) * 0.05));
      sh.rotation.set(i, i * 0.7, i * 1.3);
      cupShards.add(sh);
    }
    cupShards.visible = false;
    root.add(cupShards);
  }
  const _handW = new THREE.Vector3();

  if (look.clipboard) {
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

  function applyEmotion(emotion, t, speaking, talkLevel = null, blinkExtra = 0) {
    const blinkAmt = Math.max(blinkExtra, blinkAmount(t, look.blinkPhase || 0));

    let eyeSX = 1;
    let eyeSY = 1;
    let lidAmt = look.restLid ?? 0.12; // resting deadpan lids
    let blush = blushRest;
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
      case 'cool':
        // Chaebol deadpan: heavy lids, level brows, tiny flat mouth
        lidAmt = Math.max(lidAmt, 0.48); browLZ = 0.06; browRZ = -0.06; browLY = browRY = -0.01;
        mouthKind = 'flat';
        mouthScale = 0.7;
        break;
      case 'shy':
        // Worried-cute brows (inner ends up), soft eyes, tiny smile, strong blush
        lidAmt = 0.18; eyeSX = 0.95; eyeSY = 0.85; browLZ = 0.28; browRZ = -0.28; browLY = browRY = -0.015;
        mouthScale = 0.6;
        blush = 0.95;
        break;
      case 'love':
        // Tender: open shiny eyes, lifted soft brows, warm smile
        lidAmt = 0.06; eyeSX = 1.12; eyeSY = 1.18; browLZ = 0.12; browRZ = -0.12; browLY = browRY = 0.03;
        mouthScale = 1.1;
        blush = 0.8;
        break;
      case 'blank':
        // Stunned, brain-empty stare
        lidAmt = 0; eyeSX = 0.7; eyeSY = 0.7; browLY = browRY = 0.05;
        mouthKind = 'flat';
        break;
      default:
        break;
    }
    blushMat.opacity = blush;

    if (blinkAmt > 0 && emotion !== 'sleepy') {
      eyeSY *= 1 - 0.9 * blinkAmt;
      if (blinkAmt > 0.5) lidAmt = 0;
    }

    for (const e of [eyeL, eyeR]) {
      e.pupil.scale.set(EYE_BASE[0] * eyeSX, EYE_BASE[1] * eyeSY, 0.45);
      e.shine.visible = eyeSY > 0.4;
      const a = clamp01(lidAmt);
      e.lid.visible = a > 0.03;
      // Lid slides down over the top of the pupil
      e.lid.position.y = lerp(0.075, 0.01, a) * eyeSY * (EYE_BASE[1] / 1.18);
      e.lid.scale.set(eyeSX, 1, 1);
    }

    // browTilt > 0 lowers the inner ends (stern), < 0 raises them (soft/worried)
    browL.rotation.z = browLZ - F.browTilt;
    browR.rotation.z = browRZ + F.browTilt;
    browL.position.y = HEAD_Y + F.browY + browLY;
    browR.position.y = HEAD_Y + F.browY + browRY;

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
    if (speaking && talkLevel !== null) {
      // Loudness of the actual voice line (render_short.py `env`)
      talkOpen = talkLevel > 0.12 ? talkLevel : 0;
    } else if (speaking) {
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
    talkLevel = null, // 0..1 loudness of the line being spoken (null = unknown)
    clownNoseTime = -1,
    facingY = 0,
    lookYaw = 0, // extra head turn toward whoever the character is looking at
    lookPitch = 0, // looking up (+) or down (-) at something, radians
    poseAge = 10,
    walking = 0, // 0..1 how much the character is stepping right now
    walkPhase = null, // stride phase from distance travelled (no foot sliding)
    hold = null, // 'phone_call' | 'sash_handle' | 'suitcase' | 'phone' | 'photo' | 'letter' | 'wrench' | 'phin' | 'cup' | 'notice' | 'passport' | 'cup_drop'
    mask = false, // sheet face mask
    layers = 0, // jackets worn over the outfit (0..3)
    layerPop = 1, // 0..1 how far the newest jacket has popped on
    hats = 0, // hats stacked on the head (0..2)
    hatPop = 1,
    grab = null, // { r: {at:[x,y,z], w}, l: {...} }: put that hand on a world point (w 0..1)
  }) {
    // 'cup_drop': the cup slips from the hand 0.3s into the beat and smashes on the floor
    const DROP_AT = 0.3;
    const dropping = hold === 'cup_drop' && poseAge >= DROP_AT;
    const shown = hold === 'cup_drop' ? (dropping ? null : 'cup') : hold;
    for (const [k, item] of Object.entries(held)) item.visible = k === shown;
    fallingCup.visible = false;
    cupShards.visible = false;
    faceMask.visible = Boolean(mask);
    const nL = Math.max(0, Math.min(jackets.length, Math.floor(layers)));
    jackets.forEach((j, i) => {
      j.visible = i < nL;
      j.scale.setScalar(i === nL - 1 ? popScale(layerPop) : 1);
    });
    sleeves.forEach((set, i) => set.forEach((m) => (m.visible = i === nL - 1)));
    const nH = Math.max(0, Math.min(hatMeshes.length, Math.floor(hats)));
    hatMeshes.forEach((h, i) => {
      h.visible = i < nH;
      h.scale.setScalar(i === nH - 1 ? popScale(hatPop) : 1);
    });
    const p0 = POSE_LIBRARY[prevPose] || POSE_LIBRARY.idle;
    const p1 = POSE_LIBRARY[pose] || POSE_LIBRARY.idle;
    const same = prevPose === pose;
    // Overlapping action: the head leads, the torso follows, arms swing in last and overshoot
    const age = same ? 99 : poseAge;
    // How fast this character moves into a new pose (1 = snappy cartoon; elders are slower)
    const tempo = look.tempo ?? 0.8;
    const eHead = same ? 1 : springK(age, 10.5 * tempo, 0.72);
    const eBody = same ? 1 : springK(age - 0.03 / tempo, 9.0 * tempo, 0.7);
    const eTorso = same ? 1 : springK(age - 0.06 / tempo, 8.5 * tempo, 0.74);
    const eSh = same ? 1 : springK(age - 0.1 / tempo, 12.5 * tempo, 0.6);
    const eEl = same ? 1 : springK(age - 0.16 / tempo, 12.0 * tempo, 0.58);

    const phase = look.phase || 0;
    const level = speaking ? (talkLevel ?? 0.55) : 0;
    const breath = Math.sin(timeSec * 2.2 + phase);
    const talkBounce = speaking ? level * 0.008 : 0;
    const hop = pose === 'celebrate' ? Math.abs(Math.sin(timeSec * 7.2)) * 0.16 : 0;
    const wp = walkPhase ?? timeSec * 11;
    const stride = Math.sin(wp) * walking;
    const walkBob = Math.abs(Math.cos(wp)) * 0.035 * walking;
    // Slow weight shift from one foot to the other
    const shift = Math.sin(timeSec * 0.83 + phase * 1.7);

    root.rotation.y = facingY;
    hips.position.y = 0.8 + lerp(p0.bodyY, p1.bodyY, eBody) + breath * 0.004 + talkBounce + hop + walkBob;
    hips.rotation.z = shift * 0.022 * (1 - walking);
    const legX = lerp(p0.legX || 0, p1.legX || 0, eBody);
    legs[0].rotation.x = stride * 0.55 + legX;
    legs[1].rotation.x = -stride * 0.55 + legX;
    // feet stay planted while the hips sway
    legs[0].rotation.z = legs[1].rotation.z = -hips.rotation.z;
    hips.position.x = 0;
    if (animalTail) {
      animalTail.rotation.y = Math.sin(timeSec * 1.7 + phase) * 0.35 + stride * 0.2;
      animalTail.rotation.z = Math.sin(timeSec * 1.1 + phase) * 0.08;
    }
    if (ponytail) {
      ponytail.rotation.z = Math.sin(timeSec * 2.6 + phase) * 0.12 + stride * 0.15 + lookYaw * -0.3;
      ponytail.rotation.x = Math.sin(timeSec * 1.9) * 0.05;
    }

    // Squash & stretch when a new pose lands; breathing lifts the chest a little
    let sq = 0;
    if (!same && poseAge < 0.45) {
      sq = Math.sin(clamp01(poseAge / 0.45) * Math.PI * 2) * (1 - poseAge / 0.45) * 0.05;
    } else if (pose === 'celebrate') {
      sq = Math.sin(timeSec * 14.4) * 0.03;
    }
    const br = pose === 'frozen' ? 0.2 : 1;
    const H = look.height || 1; // (the old reset to 1 here silently dropped the per-look height)
    body.scale.set(H * (1 - sq * 0.6), H * (1 + sq + breath * 0.008 * br), H * (1 - sq * 0.6 + breath * 0.006 * br));

    torsoPivot.rotation.x = lerp(p0.torsoLean, p1.torsoLean, eTorso);
    torsoPivot.rotation.y = lerp(p0.torsoTwist, p1.torsoTwist, eTorso) + lookYaw * 0.25;
    torsoPivot.rotation.z = -shift * 0.026 * (1 - walking);

    // Head: pose + look-at + slow idle drift; nods follow the voice instead of a metronome
    const talkNod = speaking ? Math.sin(timeSec * 4.6 + phase) * 0.03 + (level - 0.4) * 0.05 : 0;
    const doze = emotion === 'sleepy' ? Math.sin(timeSec * 1.8) * 0.07 : 0;
    const idleDrift = pose === 'frozen' ? 0 : 1;
    headPivot.rotation.x =
      lerp(p0.headNod, p1.headNod, eHead) + talkNod + doze + Math.sin(timeSec * 0.71 + phase) * 0.015 * idleDrift - lookPitch * 0.85;
    torsoPivot.rotation.x -= lookPitch * 0.12;
    headPivot.rotation.z =
      lerp(p0.headTilt, p1.headTilt, eHead) + (speaking ? Math.sin(timeSec * 1.3 + phase) * 0.035 : 0) - shift * 0.015;
    headPivot.rotation.y =
      lerp(p0.headYaw, p1.headYaw, eHead) + lookYaw * 0.75 + Math.sin(timeSec * 0.47 + phase * 2.3) * 0.03 * idleDrift;

    // Talking hands: irregular "beat" gestures from layered slow waves, louder voice = bigger
    const g =
      0.55 * Math.sin(timeSec * 1.9 + phase) + 0.3 * Math.sin(timeSec * 3.3 + phase * 2.1) + 0.15 * Math.sin(timeSec * 5.7);
    const gs = speaking ? (GESTURE_SCALE[pose] ?? 0.2) * (0.6 + 0.6 * level) : 0;
    const gR = Math.max(0, g) * gs;
    const gL = Math.max(0, -g) * gs * 0.6;
    armL.shoulder.rotation.set(
      lerp(p0.lShoulder[0], p1.lShoulder[0], eSh) - gL * 0.45,
      lerp(p0.lShoulder[1], p1.lShoulder[1], eSh),
      lerp(p0.lShoulder[2], p1.lShoulder[2], eSh) - gL * 0.15
    );
    armL.elbow.rotation.x = lerp(p0.lElbow, p1.lElbow, eEl) - gL * 0.5;
    armR.shoulder.rotation.set(
      lerp(p0.rShoulder[0], p1.rShoulder[0], eSh) - gR * 0.5,
      lerp(p0.rShoulder[1], p1.rShoulder[1], eSh),
      lerp(p0.rShoulder[2], p1.rShoulder[2], eSh) + gR * 0.18
    );
    armR.elbow.rotation.x =
      lerp(p0.rElbow, p1.rElbow, eEl) -
      gR * 0.6 +
      (pose === 'celebrate' ? Math.sin(timeSec * 9) * 0.25 : 0) +
      (pose === 'wave' ? Math.sin(timeSec * 10) * 0.45 : 0);
    if (walking > 0) {
      // Arms swing opposite to the legs
      armL.shoulder.rotation.x -= stride * 0.35;
      armR.shoulder.rotation.x += stride * 0.35;
    }

    if (grab) {
      // The hand really goes to the thing it holds: two-bone IK over the pose, elbow kept low
      torsoPivot.updateWorldMatrix(true, false);
      for (const [arm, g1] of [[armR, grab.r], [armL, grab.l]]) {
        if (!g1 || !(g1.w > 0)) continue;
        torsoPivot.worldToLocal(_ikTo.set(...g1.at)).sub(arm.shoulder.position);
        const d = Math.min(0.598, Math.max(0.12, _ikTo.length()));
        const bend = -2 * Math.acos(d / 0.6);
        _ikFrom.set(0, -0.3 - 0.3 * Math.cos(bend), -0.3 * Math.sin(bend)).normalize();
        _ikQ.setFromUnitVectors(_ikFrom, _ikTo.normalize());
        arm.shoulder.quaternion.slerp(_ikQ, g1.w);
        arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, bend, g1.w);
      }
    }

    // A blink right as a new pose starts reads as a thought changing
    const poseBlink = !same && poseAge > 0.02 && poseAge < 0.17 ? 1 - Math.abs(poseAge - 0.095) / 0.075 : 0;
    applyEmotion(emotion, timeSec, speaking, talkLevel, Math.max(0, poseBlink));

    if (clownNoseTime >= 0) {
      clownNose.visible = true;
      const s = clamp01(clownNoseTime / 0.3);
      const c3 = 3.4;
      const spring = 1 + c3 * Math.pow(s - 1, 3) + 2.4 * Math.pow(s - 1, 2);
      clownNose.scale.setScalar(Math.max(0.001, spring));
    } else {
      clownNose.visible = false;
    }

    if (dropping) {
      // Start from where the hand is now, fall under gravity to the floor
      const tf = poseAge - DROP_AT;
      root.updateMatrixWorld(true);
      armR.hand.getWorldPosition(_handW);
      root.worldToLocal(_handW);
      const y = _handW.y - 0.07 - 4.9 * tf * tf;
      if (y > 0.05) {
        fallingCup.visible = true;
        fallingCup.position.set(_handW.x, y, _handW.z + 0.07);
        fallingCup.rotation.set(tf * 7, 0, tf * 5);
      } else {
        cupShards.visible = true;
        cupShards.position.set(_handW.x, 0, _handW.z + 0.07);
        const tl = tf - Math.sqrt(Math.max(0, _handW.y - 0.12) / 4.9);
        cupShards.scale.setScalar(Math.min(1, 0.4 + tl * 3));
      }
    }
  }

  return { root, update, height: look.height || 1 };
}
