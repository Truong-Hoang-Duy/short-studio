import * as THREE from 'three';
import { starShape, INK, addOutline, canvasTexture, clamp01, flatMat, inked, toonMat } from './toon.js';
import { bankCard, dollarBill, handCloth, takeCup } from './cafeItems.js';
import { boardingPass, jacketPile, noodlePack, securityTray } from './airportItems.js';
import { cityMap } from './cityMap.js';
import { oldPhotoTexture } from './oldPhoto.js';
import { bouquet, daisyEarring, leopardTexture, looseGlasses, notedPalm, photoPhone, ring as diamondRing, ringBox, ringFinger } from './partyItems.js';
import { partyHat } from './sydney.js';
import { bike, BIKE, blobBeard, lootSack, manualSheet, milkGlass, pearlNecklace, priceTag, santaHat, screwdriver, teddy } from './christmasItems.js';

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

// Down on one knee (S08, looks with `knees`): the left foot is planted in front
const KNEEL = { bodyY: 0, hipAt: 0.335, kneeL: [-1.6, 1.6, 0], kneeR: [0.05, 1.5, 1.3], headYaw: 0, headTilt: 0.04, torsoTwist: 0 };
// Shoulder rotations are [x, y, z] with arms hanging along -Y at rest.
// `hands`: { r, l } torso-local points (times the build's torso scale) that the hands go to by IK.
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
  // Sitting on the front edge of an overstuffed suitcase, leaning over to pull its zip (S04)
  sit_zip: {
    bodyY: -0.4, torsoLean: 0.42, torsoTwist: 0, headNod: 0.22, headTilt: -0.05, headYaw: 0, side: -0.18,
    lShoulder: [-0.6, 0, -0.1], lElbow: -0.3,
    rShoulder: [-0.6, 0, 0.2], rElbow: -0.3,
    legX: -1.04,
  },
  // Bending to lift a heavy bag with both hands (S04)
  lift: {
    bodyY: -0.03, torsoLean: 0.32, torsoTwist: 0, headNod: 0.2, headTilt: 0, headYaw: 0,
    lShoulder: [-0.7, 0, -0.1], lElbow: -0.3,
    rShoulder: [-0.7, 0, 0.1], rElbow: -0.3,
  },
  // Carrying a pile of clothes in both arms, forearms under it (hold `jacket_pile`, S04)
  carry_pile: {
    bodyY: 0, torsoLean: -0.06, torsoTwist: 0, headNod: -0.04, headTilt: 0.06, headYaw: 0,
    lShoulder: [-0.2, 0, -0.33], lElbow: -1.45,
    rShoulder: [-0.2, 0, 0.33], rElbow: -1.45,
  },
  // Pointing at something straight ahead and a little above (a sign behind the other person, S05)
  point_ahead: {
    bodyY: 0.02, torsoLean: 0.05, torsoTwist: -0.1, headNod: -0.04, headTilt: 0.04, headYaw: 0,
    lShoulder: [0.12, 0, -0.2], lElbow: -0.35,
    rShoulder: [-1.78, 0, 0.22], rElbow: -0.05,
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
  // Leaning out of a queue to see what is going on (`side`: sideways lean of the whole torso)
  peek_left: {
    bodyY: -0.02, torsoLean: 0.04, torsoTwist: 0, headNod: 0, headTilt: -0.12, headYaw: 0, side: 0.42,
    lShoulder: [0.1, 0, -0.3], lElbow: -0.3, rShoulder: [0.1, 0, 0.1], rElbow: -0.3,
  },
  peek_right: {
    bodyY: -0.02, torsoLean: 0.04, torsoTwist: 0, headNod: 0, headTilt: 0.12, headYaw: 0, side: -0.42,
    lShoulder: [0.1, 0, -0.1], lElbow: -0.3, rShoulder: [0.1, 0, 0.3], rElbow: -0.3,
  },
  // Wiping a worktop with the right hand
  wipe: {
    bodyY: -0.03, torsoLean: 0.16, torsoTwist: 0.05, headNod: 0.14, headTilt: 0.04, headYaw: 0,
    lShoulder: [-0.5, 0, -0.2], lElbow: -0.6, rShoulder: [-0.95, 0, 0.1], rElbow: -0.35,
  },
  // Drinking from the cup in the right hand (the hand is placed at the mouth in update())
  sip: {
    bodyY: 0.01, torsoLean: -0.04, torsoTwist: 0, headNod: -0.06, headTilt: 0.04, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3, rShoulder: [-1.5, 0, 0.1], rElbow: -1.5,
  },
  // S07. `hipAt`: hips at this height in metres whatever the build; `legLX` / `legRX`: one leg on its
  // own; `legZ`: knees apart. Sneaking on tiptoe, hands dangling in front like a cartoon burglar
  sneak: {
    bodyY: 0.03, torsoLean: 0.2, torsoTwist: 0.1, headNod: -0.12, headTilt: 0.06, headYaw: 0,
    lShoulder: [-1.0, 0, -0.18], lElbow: -1.25, rShoulder: [-0.8, 0, 0.18], rElbow: -1.45,
    legLX: -0.32, legRX: 0.24,
  },
  // Same, with the right hand free for the sack over the shoulder
  sneak_sack: {
    bodyY: 0.03, torsoLean: 0.16, torsoTwist: 0.08, headNod: -0.1, headTilt: 0.06, headYaw: 0,
    lShoulder: [-1.0, 0, -0.2], lElbow: -1.25, rShoulder: [-0.4, 0, 0.2], rElbow: -1.6,
    legLX: -0.32, legRX: 0.24,
  },
  // One long leg over the window sill
  climb: {
    bodyY: 0.0, torsoLean: 0.3, torsoTwist: 0.15, headNod: -0.22, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.9, 0, -0.55], lElbow: -0.5, rShoulder: [-0.9, 0, 0.55], rElbow: -0.5,
    legLX: 0.12, legRX: -1.42, hipAt: 0.98,
  },
  // Dropping to the floor: arms out low for balance (legs from the beat's `rig`)
  land: {
    bodyY: 0, torsoLean: 0.3, torsoTwist: 0, headNod: -0.1, headTilt: 0, headYaw: 0,
    lShoulder: [-0.35, 0, -0.85], lElbow: -0.45, rShoulder: [-0.35, 0, 0.85], rElbow: -0.45,
  },
  // Pointing up and out to the side, clear of a big head of hair
  point_upstairs: {
    bodyY: 0.03, torsoLean: -0.04, torsoTwist: 0.05, headNod: -0.04, headTilt: -0.06, headYaw: 0.04,
    lShoulder: [0.1, 0, -0.2], lElbow: -0.3, rShoulder: [-0.75, 0, 1.75], rElbow: 0,
  },
  // Both hands up at the face, setting a false beard straight
  fix_beard: {
    bodyY: 0.01, torsoLean: -0.02, torsoTwist: 0, headNod: 0.04, headTilt: 0.1, headYaw: 0,
    lShoulder: [-1.35, 0.3, -0.1], lElbow: -1.5, rShoulder: [-1.35, -0.3, 0.1], rElbow: -1.5,
  },
  // Palms out, waving "no, no"
  no_no: {
    bodyY: -0.02, torsoLean: -0.08, torsoTwist: 0, headNod: -0.04, headTilt: 0.1, headYaw: 0,
    lShoulder: [-1.05, 0, -0.35], lElbow: -1.0, rShoulder: [-1.05, 0, 0.35], rElbow: -1.0,
  },
  // Sitting on the floor with the legs out in front, both hands on the job
  floor_work: {
    bodyY: 0, torsoLean: 0.2, torsoTwist: 0.05, headNod: 0.12, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.85, 0, -0.2], lElbow: -0.7, rShoulder: [-0.95, 0, 0.2], rElbow: -0.8,
    legX: -1.5, legZ: 0.42, hipAt: 0.155, sit: 1,
  },
  floor_fed_up: {
    bodyY: 0, torsoLean: -0.02, torsoTwist: 0, headNod: -0.1, headTilt: 0.1, headYaw: 0,
    lShoulder: [-0.5, 0, -1.0], lElbow: -1.2, rShoulder: [-0.5, 0, 1.0], rElbow: -1.2,
    legX: -1.5, legZ: 0.42, hipAt: 0.155, sit: 1,
  },
  // Caught: slumped on the floor, hands in the lap
  floor_slump: {
    bodyY: 0, torsoLean: 0.12, torsoTwist: 0, headNod: 0.1, headTilt: 0.12, headYaw: 0,
    lShoulder: [-0.35, 0, -0.12], lElbow: -0.75, rShoulder: [-0.35, 0, 0.12], rElbow: -0.75,
    legX: -1.5, legZ: 0.3, hipAt: 0.155, sit: 1,
  },
  // Nora on the pouf, feet off the floor, a glass in the left hand
  perch: {
    bodyY: 0, torsoLean: -0.02, torsoTwist: 0, headNod: 0.02, headTilt: 0.04, headYaw: 0,
    lShoulder: [-0.7, 0, -0.1], lElbow: -1.2, rShoulder: [-0.75, 0, 0.12], rElbow: -1.05,
    legX: -1.2, legZ: 0.1, hipAt: 0.5,
  },
  // Riding the bike (`ride`): the hands go to the grips in update()
  ride: {
    bodyY: 0, torsoLean: 0.2, torsoTwist: 0, headNod: -0.1, headTilt: 0, headYaw: 0,
    lShoulder: [-1.1, 0, -0.1], lElbow: -0.4, rShoulder: [-1.1, 0, 0.1], rElbow: -0.4,
    legZ: 0.1, hipAt: 0.6,
  },
  // Fists on the hips
  hands_on_hips: {
    bodyY: 0.02, torsoLean: -0.06, torsoTwist: 0, headNod: 0, headTilt: 0.05, headYaw: 0,
    lShoulder: [0.35, 0, -0.75], lElbow: -1.5, rShoulder: [0.35, 0, 0.75], rElbow: -1.5,
  },
  // One timid hand half raised
  meek_hand: {
    bodyY: -0.05, torsoLean: 0.08, torsoTwist: 0, headNod: 0.12, headTilt: 0.14, headYaw: 0,
    lShoulder: [-0.4, 0, -0.05], lElbow: -1.3, rShoulder: [-0.5, 0, 0.75], rElbow: -2.1,
  },
  // Seated in the sleigh, reins in both hands
  reins: {
    bodyY: 0, torsoLean: -0.04, torsoTwist: 0, headNod: 0, headTilt: 0.04, headYaw: 0,
    lShoulder: [-0.75, 0, -0.1], lElbow: -0.8, rShoulder: [-0.75, 0, 0.1], rElbow: -0.8,
    legX: -1.4, hipAt: 0.86,
  },
  // S08. Running for the lift: one arm stretched out in front
  rush: {
    bodyY: 0.02, torsoLean: 0.26, torsoTwist: 0.12, headNod: -0.18, headTilt: 0, headYaw: 0,
    lShoulder: [-0.7, 0, -0.5], lElbow: -1.2, rShoulder: [-1.65, 0, 0.3], rElbow: -0.15,
  },
  // The same with a bouquet held up in front of the chest in the right hand
  rush_flowers: {
    bodyY: 0.02, torsoLean: 0.2, torsoTwist: 0, headNod: -0.16, headTilt: 0, headYaw: 0,
    lShoulder: [-1.65, 0, -0.4], lElbow: -0.15, rShoulder: [-0.9, 0, -0.1], rElbow: -1.2,
    hands: { r: [0.12, 0.1, 0.42] },
  },
  // Standing with the bouquet in the right hand, proud of it
  show_flowers: {
    bodyY: 0, torsoLean: -0.03, torsoTwist: 0, headNod: 0, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.2, 0, -0.25], lElbow: -0.5, rShoulder: [-0.9, 0, 0.1], rElbow: -1.2,
    hands: { r: [0.27, 0.12, 0.42] },
  },
  fold_arms: {
    bodyY: 0.02, torsoLean: -0.07, torsoTwist: 0, headNod: 0.02, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.6, 0, -0.3], lElbow: -1.5, rShoulder: [-0.6, 0, 0.3], rElbow: -1.5,
    fold: 1, // elbows out, forearms across the chest (placed in update())
  },
  // Wiping the corner of an eye with the right hand
  wipe_eye: {
    bodyY: 0, torsoLean: 0.07, torsoTwist: 0, headNod: 0.2, headTilt: 0.1, headYaw: 0,
    lShoulder: [-0.2, 0, -0.2], lElbow: -1.0, rShoulder: [-1.4, 0, 0.2], rElbow: -1.6,
    headHand: [0.2, 0.0, 0.46],
  },
  // The ring hand (left) held up in front to admire it
  admire_ring: {
    bodyY: 0.02, torsoLean: -0.06, torsoTwist: -0.05, headNod: 0.06, headTilt: 0.14, headYaw: 0,
    lShoulder: [-1.15, 0, -0.5], lElbow: -1.0, rShoulder: [0.35, 0, 0.75], rElbow: -1.5,
  },
  // Tugging at the ring on the left hand with the right one
  tug_ring: {
    bodyY: 0, torsoLean: 0.1, torsoTwist: 0, headNod: 0.14, headTilt: 0.06, headYaw: 0,
    lShoulder: [-0.6, 0, -0.2], lElbow: -1.3, rShoulder: [-0.6, 0, 0.2], rElbow: -1.3,
    hands: { l: [-0.07, 0.36, 0.42], r: [0.06, 0.47, 0.42] },
  },
  // Dusting down the front of a dress
  brush_dress: {
    bodyY: 0.01, torsoLean: 0.04, torsoTwist: 0, headNod: 0.06, headTilt: 0.05, headYaw: 0,
    lShoulder: [-0.4, 0, -0.2], lElbow: -0.7, rShoulder: [-0.4, 0, 0.2], rElbow: -0.7,
    hands: { r: [0.13, 0.14, 0.27], l: [-0.13, 0.14, 0.27] },
  },
  // Flapping both hands: come on, quick!
  hurry: {
    bodyY: 0.03, torsoLean: 0.08, torsoTwist: 0, headNod: -0.02, headTilt: 0, headYaw: 0,
    lShoulder: [-0.85, 0, -0.45], lElbow: -1.2, rShoulder: [-0.85, 0, 0.45], rElbow: -1.2,
  },
  // Both hands at the cheeks, overcome
  gasp: {
    bodyY: 0.02, torsoLean: -0.05, torsoTwist: 0, headNod: -0.02, headTilt: 0.06, headYaw: 0,
    lShoulder: [-1.2, 0, -0.3], lElbow: -1.8, rShoulder: [-1.2, 0, 0.3], rElbow: -1.8,
    hands: { r: [0.23, 0.62, 0.36], l: [-0.23, 0.62, 0.36] },
  },
  // Leaning back with all one's weight, both arms out in front (hands placed by `grab`)
  tug_back: {
    bodyY: 0, torsoLean: -0.3, torsoTwist: 0, headNod: 0.12, headTilt: 0, headYaw: 0,
    lShoulder: [-1.2, 0, 0.1], lElbow: -0.25, rShoulder: [-1.2, 0, -0.1], rElbow: -0.25,
  },
  cheer_glass: {
    bodyY: 0.03, torsoLean: -0.05, torsoTwist: 0.05, headNod: -0.1, headTilt: 0.06, headYaw: 0,
    lShoulder: [-0.3, 0, -0.35], lElbow: -1.2, rShoulder: [-0.35, 0, 2.35], rElbow: -0.35,
  },
  kneel_offer: {
    ...KNEEL, torsoLean: 0.04, headNod: -0.05,
    lShoulder: [-0.35, 0, -0.3], lElbow: -0.7, rShoulder: [-1.35, 0, 0.12], rElbow: -0.3,
  },
  kneel_read: {
    ...KNEEL, torsoLean: 0.05, headNod: 0.06,
    lShoulder: [-1.15, 0, -0.42], lElbow: -1.35, rShoulder: [-0.95, 0, 0.3], rElbow: -0.75,
  },
  // Left hand holds the phone up to read or to look at a photo, the ring box waits low in the right one
  kneel_phone: {
    ...KNEEL, torsoLean: 0.05, headNod: 0.02,
    lShoulder: [-0.9, 0, -0.3], lElbow: -1.3, rShoulder: [-0.6, 0, 0.2], rElbow: -0.9,
    hands: { l: [-0.34, 0.2, 0.44], r: [0.24, 0.08, 0.4] },
  },
  // The ring box raised next to the phone
  kneel_vow: {
    ...KNEEL, torsoLean: 0.02, headNod: 0.0,
    lShoulder: [-0.9, 0, -0.3], lElbow: -1.3, rShoulder: [-1.1, 0, 0.1], rElbow: -0.9,
    hands: { l: [-0.34, 0.2, 0.44], r: [0.12, 0.22, 0.52] },
  },
  // Head down over empty shoulders: a long breath out
  kneel_slump: {
    ...KNEEL, torsoLean: 0.14, headNod: 0.05,
    lShoulder: [-0.25, 0, -0.12], lElbow: -0.35, rShoulder: [-0.6, 0, 0.2], rElbow: -0.7,
    hands: { r: [0.22, 0.04, 0.4] },
  },
  kneel_sincere: {
    ...KNEEL, torsoLean: 0.03, headNod: -0.04,
    lShoulder: [-0.75, 0, -0.35], lElbow: -1.35, rShoulder: [-0.45, 0.5, 0.05], rElbow: -2.0,
  },
  kneel_wide: {
    ...KNEEL, torsoLean: -0.1, headNod: -0.1,
    lShoulder: [-0.55, 0, -1.6], lElbow: -0.15, rShoulder: [-0.55, 0, 1.6], rElbow: -0.15,
  },
  kneel_rest: {
    ...KNEEL, torsoLean: 0.06, headNod: 0.02,
    lShoulder: [-0.45, 0, -0.2], lElbow: -0.8, rShoulder: [-0.45, 0, 0.2], rElbow: -0.8,
  },
  // Open hand held out: give it here
  palm_out: {
    bodyY: 0, torsoLean: 0.06, torsoTwist: 0.05, headNod: 0, headTilt: 0.06, headYaw: 0,
    lShoulder: [0.1, 0, -0.16], lElbow: -0.3, rShoulder: [-1.05, 0, 0.15], rElbow: -0.45,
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
  // Grace, the check-in agent (S04): navy airline blazer, red neck scarf, low bun, gold name badge
  airline_agent: {
    face: { head: [0.95, 1.02, 0.9], jaw: 0.16, eyeShape: 'almond', eyeSize: 1.05, eyeGap: 0.125, browShape: 'arch', browThick: 0.014, browLen: 0.1, browY: 0.19, nose: 'dot', mouthWidth: 0.86 },
    skin: 0xf3d2b8,
    top: 0x1e3a8a,
    topDark: 0x172554,
    blouse: 0xf8fafc,
    pants: 0x1e3a8a,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x3b2417,
    outfit: 'blazer',
    hairStyle: 'bun',
    scarf: 0xdc2626,
    chestBadge: 0xfacc15,
    earrings: 0xfacc15,
    lashes: true,
    restLid: 0.14,
    blush: 0.35,
    phase: 1.3,
    blinkPhase: 0.6,
    height: 0.97,
  },
  // Airport security officer (S04): light blue uniform shirt, dark tie and cap, shoulder boards, badge
  security_officer: {
    face: { head: [1.04, 0.96, 0.94], jaw: -0.06, eyeSize: 0.94, eyeGap: 0.14, browThick: 0.03, browLen: 0.12, browTilt: 0.05, browY: 0.17, nose: 'line', mouthWidth: 1.05 },
    mustache: true,
    skin: 0xd9a47c,
    top: 0xbfdbfe,
    topDark: 0x93c5fd,
    pants: 0x1e293b,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x1c1917,
    tie: 0x1e293b,
    outfit: 'suit',
    hairStyle: 'buzz',
    cap: 0x1e293b,
    epaulettes: 0x1e293b,
    chestBadge: 0xfacc15,
    restLid: 0.3,
    phase: 2.2,
    blinkPhase: 1.4,
    height: 1.04,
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
  // Mia: the till at a self-serve café. Two afro puffs, hairband, mustard tee, the widest smile in town.
  cafe_mia: {
    face: { head: [1.0, 0.97, 0.93], jaw: 0.05, eyeSize: 1.14, eyeGap: 0.14, eyeY: 0.045, browShape: 'arch', browThick: 0.016, browLen: 0.11, browTilt: -0.05, nose: 'button', mouthWidth: 1.12 },
    skin: 0xc68a5c,
    noseColor: 0xb0744a,
    top: 0xf4b63f,
    topDark: 0xd99a22,
    pants: 0x334155,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0x2a1a14,
    band: 0xef4444,
    outfit: 'tee',
    hairStyle: 'puffs',
    earrings: 0xfacc15,
    lashes: true,
    restLid: 0.06,
    blush: 0.45,
    phase: 1.9,
    blinkPhase: 0.9,
    height: 0.97,
  },
  // Carol: a regular in her sixties. Short silver hair, red glasses, lilac cardigan, pearls.
  cafe_carol: {
    face: { head: [1.02, 0.95, 0.93], jaw: -0.02, eyeSize: 0.9, eyeGap: 0.135, eyeY: 0.035, browShape: 'arch', browThick: 0.014, browLen: 0.1, browTilt: -0.12, browY: 0.155, nose: 'dot', mouthWidth: 0.95 },
    skin: 0xf7d5bf,
    top: 0xa78bfa,
    topDark: 0x7c5cd6,
    pants: 0x475569,
    shoes: 0x7f1d1d,
    hands: 0x2a211c,
    hair: 0xd5dae3,
    brow: 0x8d847d,
    glasses: true,
    glassesColor: 0xdc2626,
    pearls: true,
    outfit: 'cardigan',
    hairStyle: 'perm',
    restLid: 0.14,
    blush: 0.5,
    phase: 4.2,
    blinkPhase: 2.6,
    height: 0.94,
    tempo: 0.7,
  },
  // Ben: works in the kitchen. Tall, beard, buzz cut, grey tee under the apron.
  cafe_ben: {
    face: { head: [1.03, 1.0, 0.94], jaw: -0.08, eyeSize: 0.96, eyeGap: 0.14, browThick: 0.027, browLen: 0.125, browTilt: 0.02, nose: 'button', mouthWidth: 1.05 },
    skin: 0xeab98f,
    noseColor: 0xd79f72,
    top: 0xcbd5e1,
    topDark: 0x94a3b8,
    pants: 0x1f2937,
    shoes: 0x111111,
    hands: 0x2a211c,
    hair: 0x6b3417,
    brow: 0x5a2b12,
    beard: true,
    outfit: 'tee',
    hairStyle: 'buzz',
    restLid: 0.12,
    blush: 0.25,
    phase: 0.8,
    blinkPhase: 1.7,
    height: 1.05,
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
  // Another lost visitor in Seoul: ginger fringe, orange hoodie (S05)
  tourist_lost: {
    face: { head: [1.0, 1.02, 0.94], jaw: 0.02, eyeSize: 1.05, browThick: 0.022, browLen: 0.12, nose: 'line', mouthWidth: 1.05 },
    skin: 0xf6cfae,
    top: 0xf97316,
    topDark: 0xc2570c,
    pants: 0x334155,
    shoes: 0xf8fafc,
    hands: 0x2a211c,
    hair: 0x9a4a16,
    outfit: 'hoodie',
    hairStyle: 'fringe',
    restLid: 0.08,
    phase: 0.9,
    blinkPhase: 1.5,
    height: 1.0,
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
  // Felix (S07): a lanky thief in a Santa suit two sizes wrong. Sleeves and trousers stop short over
  // a striped burglar shirt, the beard is on elastic, the price tag still hangs from the hat.
  santa_thief: {
    build: { leg: 0.15, arm: 0.335, torso: [0.86, 1.06, 0.88], head: 0.92, limb: 0.84 },
    face: { head: [0.88, 1.06, 0.9], jaw: 0.2, eyeSize: 1.0, eyeGap: 0.12, eyeY: 0.045, browThick: 0.026, browLen: 0.12, browTilt: 0.06, browY: 0.17, nose: 'long', mouthWidth: 1.0 },
    skin: 0xf0c8a0,
    noseColor: 0xe3a57c,
    top: 0xd32030,
    topDark: 0xa81522,
    pants: 0xd32030,
    shoes: 0x18181b,
    hands: 0x27272a,
    hair: 0x1c1310,
    brow: 0x1c1310,
    outfit: 'santa',
    hairStyle: 'under_hat',
    stripes: true,
    pencilMustache: 0x1c1310,
    falseBeard: true,
    santaHat: { side: 1, h: 0.62, flop: 0.4 },
    priceTag: true,
    xmas: true,
    restLid: 0.2,
    blush: 0.2,
    phase: 0.6,
    blinkPhase: 1.2,
    height: 1.0,
    tempo: 0.95,
  },
  // Nora (S07), seven: a big head under a cloud of ginger frizz, star pyjamas, bunny slippers.
  nora: {
    build: { leg: -0.15, torso: [0.95, 0.85, 1.0], head: 1.15, limb: 0.95 },
    face: { head: [1.04, 0.95, 0.94], jaw: -0.02, eyeSize: 1.22, eyeGap: 0.15, eyeY: 0.02, browThick: 0.016, browLen: 0.085, browY: 0.165, nose: 'button', mouthWidth: 0.85, freckles: 0xc86a3a },
    skin: 0xfbdcc4,
    noseColor: 0xf3bd9b,
    top: 0x5eead4,
    topDark: 0x14b8a6,
    pants: 0x5eead4,
    shoes: 0xfbcfe8,
    hands: 0xfbdcc4,
    hair: 0xe0672a,
    brow: 0xa8481a,
    outfit: 'pajama',
    hairStyle: 'frizzy',
    slippers: true,
    rider: true,
    xmas: true,
    restLid: 0.3,
    blush: 0.6,
    phase: 2.0,
    blinkPhase: 0.4,
    height: 0.66,
  },
  // Santa himself (S07): as wide as the fireplace. Real beard, half-moon glasses, soot on the coat.
  santa: {
    build: { leg: -0.12, torso: [1.72, 1.1, 1.62], head: 1.0, limb: 1.55, armOut: 0.3 },
    face: { head: [1.06, 0.96, 0.95], jaw: -0.06, eyeSize: 0.92, eyeGap: 0.135, eyeY: 0.05, browThick: 0.036, browLen: 0.1, browTilt: 0.02, browY: 0.165, nose: 'button', mouthWidth: 0.9 },
    skin: 0xf7cfb2,
    noseColor: 0xee9a86,
    top: 0xc3161f,
    topDark: 0x8f0f17,
    pants: 0xc3161f,
    shoes: 0x18181b,
    hands: 0x27272a,
    hair: 0xffffff,
    brow: 0xffffff,
    outfit: 'santa',
    belly: true,
    boots: true,
    hairStyle: 'santa',
    bigBeard: true,
    santaHat: { side: -1, h: 0.74, flop: 0.46, color: 0xc3161f },
    glasses: true,
    glassesColor: 0xd4a72c,
    soot: true,
    xmas: true,
    mouthY: -0.17,
    restLid: 0.2,
    blush: 0.85,
    phase: 1.4,
    blinkPhase: 2.1,
    height: 1.06,
    tempo: 0.7,
  },
  // Theo (S08): short, round and nervous. A white dinner jacket one size too small, crooked bow tie.
  theo: {
    build: { leg: -0.16, torso: [1.42, 1.0, 1.42], head: 1.06, limb: 1.32, armOut: 0.24 },
    face: { head: [1.1, 0.93, 0.95], jaw: -0.1, eyeSize: 1.0, eyeGap: 0.145, eyeY: 0.035, browThick: 0.026, browLen: 0.1, browTilt: -0.12, browY: 0.185, nose: 'button', mouthWidth: 0.9 },
    skin: 0xf0bf95,
    noseColor: 0xe79f78,
    top: 0xfdfaf3,
    topDark: 0x1f2233,
    pants: 0x1f2233,
    shoes: 0x111111,
    hands: 0xf0bf95,
    hair: 0x3a2116,
    brow: 0x2f1a11,
    outfit: 'tux',
    hairStyle: 'parted',
    glasses: true,
    glassesColor: 0x1e2a5a,
    party: true,
    knees: true,
    pales: true,
    restLid: 0.04,
    blush: 0.75,
    phase: 0.9,
    blinkPhase: 1.3,
    height: 0.95,
    tempo: 1.15,
  },
  // Rosa (S08), Mia's grandmother from Rome: tall, broad, short silver hair, leopard dress, red lips.
  rosa: {
    build: { leg: 0.02, torso: [1.24, 1.08, 1.18], head: 1.0, limb: 1.16, armOut: 0.12 },
    face: { head: [0.98, 1.0, 0.93], jaw: -0.02, eyeSize: 1.0, eyeGap: 0.135, eyeY: 0.04, browShape: 'arch', browThick: 0.017, browLen: 0.12, browTilt: 0.1, browY: 0.165, nose: 'button', mouthWidth: 1.0, mole: [0.13, -0.15] },
    skin: 0xf3cba9,
    noseColor: 0xe9b18d,
    top: 0xeab052,
    topDark: 0x3a2012,
    pants: 0x2b2330,
    shoes: 0xdc2626,
    hands: 0xf3cba9,
    hair: 0xe3e7ef,
    brow: 0x5b5260,
    iris: 0x4aa8e0,
    lips: 0xd01f3c,
    outfit: 'leopard',
    hairStyle: 'pixie',
    daisies: 1.3,
    lashes: true,
    party: true,
    restLid: 0.26,
    blush: 0.45,
    phase: 2.2,
    blinkPhase: 0.7,
    height: 1.1,
    tempo: 0.75,
  },
  // Mia (S08): tall and slim, straight platinum hair in one thick braid, ice blue eyes, red dress.
  mia_party: {
    build: { leg: 0.13, arm: 0.315, torso: [0.84, 1.02, 0.86], head: 0.95, limb: 0.84 },
    face: { head: [0.93, 1.02, 0.92], jaw: 0.16, eyeSize: 1.24, eyeGap: 0.135, eyeY: 0.03, browShape: 'arch', browThick: 0.013, browLen: 0.095, browY: 0.142, browTilt: -0.05, nose: 'line', mouthWidth: 0.85 },
    skin: 0xfde6d8,
    top: 0xd21f45,
    topDark: 0x9b1230,
    pants: 0xfde6d8,
    shoes: 0xe5e7eb,
    hands: 0xfde6d8,
    hair: 0xfbecbb,
    brow: 0xc9a35a,
    iris: 0x4aa8e0,
    lips: 0xe0416a,
    outfit: 'gown',
    hairStyle: 'braid',
    daisies: 1.1,
    lashes: true,
    party: true,
    restLid: -0.2,
    blush: 0.6,
    phase: 3.4,
    blinkPhase: 1.9,
    height: 1.03,
  },
};

// Guests of the rooftop party (S08): plain summer clothes and paper hats
Object.assign(LOOKS, {
  guest_ravi: {
    face: { head: [0.98, 1.0, 0.92], jaw: 0.06, eyeSize: 1.02, browThick: 0.028, browLen: 0.12, nose: 'button', mouthWidth: 1.1 },
    skin: 0xb97a4e, noseColor: 0xa3683f, top: 0x22c1c3, topDark: 0x0e7f86, pants: 0xf1e3c6, shoes: 0x7c4a21, hands: 0xb97a4e,
    hair: 0x17110e, brow: 0x17110e, outfit: 'tee', hairStyle: 'quiff', partyHat: 0xfacc15, restLid: 0.1, blush: 0.3, phase: 0.4, blinkPhase: 0.9, height: 1.04,
  },
  guest_june: {
    face: { head: [0.98, 0.98, 0.92], jaw: 0.1, eyeShape: 'almond', eyeSize: 1.08, eyeGap: 0.13, browShape: 'arch', browThick: 0.015, browLen: 0.1, nose: 'dot', mouthWidth: 0.9 },
    skin: 0xf9dcc0, top: 0x8b5cf6, topDark: 0x6d28d9, pants: 0x312e81, shoes: 0xf8fafc, hands: 0xf9dcc0, blouse: 0xfef9c3,
    hair: 0x1c1826, brow: 0x1c1826, outfit: 'blazer', hairStyle: 'bob', lashes: true, partyHat: 0x38bdf8, restLid: 0.1, blush: 0.45, phase: 1.9, blinkPhase: 2.2, height: 0.93,
  },
  guest_walt: {
    build: { torso: [1.3, 1.0, 1.25], limb: 1.15, armOut: 0.14 },
    face: { head: [1.04, 0.96, 0.93], jaw: -0.06, eyeSize: 0.96, browThick: 0.03, browLen: 0.12, nose: 'button', mouthWidth: 1.0 },
    skin: 0xf4c3a0, noseColor: 0xe59a80, top: 0xf97316, topDark: 0xc2410c, pants: 0x475569, shoes: 0x27272a, hands: 0xf4c3a0,
    hair: 0xd1d5db, brow: 0x9ca3af, outfit: 'tee', hairStyle: 'bald', mustache: true, partyHat: 0x4ade80, restLid: 0.16, blush: 0.6, phase: 2.8, blinkPhase: 1.5, height: 0.98,
  },
  guest_kemi: {
    face: { head: [0.97, 1.0, 0.92], jaw: 0.08, eyeSize: 1.12, browShape: 'arch', browThick: 0.017, browLen: 0.11, nose: 'button', mouthWidth: 1.1 },
    skin: 0x8a5536, noseColor: 0x784730, top: 0xfde047, topDark: 0xca8a04, pants: 0xfde047, shoes: 0xf8fafc, hands: 0x8a5536,
    hair: 0x1a120e, brow: 0x1a120e, outfit: 'tee', hairStyle: 'ponytail', scrunchie: 0xf43f5e, earrings: 0xfacc15, lashes: true, partyHat: 0xf43f5e, restLid: 0.06, blush: 0.4, phase: 3.6, blinkPhase: 0.3, height: 1.0,
  },
});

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
  // Body shape (`build` in the look): leg = extra leg length, arm = length of each arm half,
  // torso = [x, y, z] scale of the clothes, head = head size, limb = thickness, armOut = arms held off a belly
  const B = { leg: 0, arm: 0.3, torso: [1, 1, 1], head: 1, limb: 1, armOut: 0, ...(look.build || {}) };
  const HIP = 0.8 + B.leg;
  const ARM = B.arm;
  const starMat =
    look.outfit === 'pajama'
      ? toonMat(0xffffff, { map: canvasTexture(128, 128, (ctx, w, h) => {
          ctx.fillStyle = `#${new THREE.Color(look.top).getHexString()}`;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#fffbeb';
          for (const [cx, cy] of [[32, 34], [96, 98]]) {
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
              const r = i % 2 ? 8 : 19;
              const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
              ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            }
            ctx.fill();
          }
        }, { repeat: [5, 4] }) })
      : look.outfit === 'leopard'
        ? toonMat(0xffffff, { map: leopardTexture([1, 1]) })
        : null;
  const cloth = (m) => {
    if (starMat) m.material = starMat;
    if (look.outfit === 'leopard') {
      // spots of one size on every part: wrap the print by position, 0.42 m a tile
      const p = m.geometry.attributes.position;
      const uv = m.geometry.attributes.uv;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox;
      const around = Math.max(1, Math.round((Math.PI * (b.max.x - b.min.x)) / 0.42));
      for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * around, p.getY(i) / 0.42);
    }
    return m;
  };
  // Black and white bands along a limb from y0 down to y1 (the burglar shirt and socks)
  const bands = (parent, r, y0, y1, n) => {
    const h = (y0 - y1) / n;
    for (let i = 0; i < n; i++) {
      const b = inked(new THREE.CylinderGeometry(r, r, h, 14), i % 2 ? 0xf8fafc : 0x18181b, { outline: 0.004 });
      b.position.y = y0 - h * (i + 0.5);
      parent.add(b);
    }
  };

  const hips = new THREE.Group();
  hips.position.y = HIP;
  body.add(hips);

  // Legs + shoes (each leg on a hip pivot so it can swing while walking)
  const legs = [];
  const knees = []; // { shin, foot } where the leg bends (`rig`), else null
  const THIGH = look.knees ? (0.71 + B.leg) * 0.49 : 0.29 + B.leg;
  const SHIN = look.knees ? (0.71 + B.leg) * 0.51 : 0.42;
  for (const side of [-1, 1]) {
    let knee = null;
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.11 * Math.max(1, B.torso[0] * 0.85), 0, 0);
    hips.add(legPivot);
    if (look.stripes) {
      // trousers that end at mid shin, fur cuff, striped socks; the knee bends when a beat has a `rig`
      const shin = new THREE.Group();
      shin.position.y = -THIGH;
      const foot = new THREE.Group();
      foot.position.y = -SHIN;
      shin.add(foot);
      knee = { shin, foot };
      const L = 0.62 + B.leg;
      legPivot.add(limb(0.072, THIGH, look.pants), shin);
      shin.add(limb(0.071, L * 0.6 - THIGH, look.pants));
      const cuff = inked(new THREE.TorusGeometry(0.068, 0.028, 8, 18).rotateX(Math.PI / 2), 0xffffff, { outline: 0.004 });
      cuff.position.y = THIGH - L * 0.6 - 0.05;
      shin.add(cuff);
      bands(shin, 0.045, THIGH - L * 0.6 - 0.06, THIGH - 0.7 - B.leg, 5);
    } else if (look.knees) {
      // trousers that bend at the knee (poses with `kneeL` / `kneeR`)
      const shin = new THREE.Group();
      shin.position.y = -THIGH;
      const foot = new THREE.Group();
      foot.position.y = -SHIN;
      shin.add(foot);
      knee = { shin, foot };
      legPivot.add(limb(0.062 * B.limb, THIGH, look.pants), shin);
      shin.add(limb(0.0615 * B.limb, SHIN - 0.1, look.pants));
    } else {
      const leg = limb(0.062 * B.limb, 0.62 + B.leg, look.pants);
      legPivot.add(look.outfit === 'pajama' ? cloth(leg) : leg);
    }
    const shoeGeo = new THREE.SphereGeometry(0.1, 18, 12);
    shoeGeo.scale(1.0, 0.62, 1.5);
    const shoe = inked(shoeGeo, look.shoes, { outline: 0.005 });
    shoe.position.set(0, -0.73 - B.leg, 0.05);
    if (knee) {
      shoe.position.y += THIGH + SHIN;
      knee.foot.add(shoe);
    } else legPivot.add(shoe);
    if (look.boots) {
      shoe.scale.set(1.35, 1.25, 1.2);
      const shaft = inked(new THREE.CylinderGeometry(0.115, 0.105, 0.2, 18), look.shoes, { outline: 0.005 });
      shaft.position.y = -0.6 - B.leg;
      const fur = inked(new THREE.TorusGeometry(0.11, 0.035, 8, 20).rotateX(Math.PI / 2), 0xffffff, { outline: 0.004 });
      fur.position.y = -0.5 - B.leg;
      legPivot.add(shaft, fur);
    }
    if (look.slippers) {
      // bunny slippers: ears, eyes and a pink nose
      shoe.scale.set(1.15, 1.15, 1.1);
      for (const e of [-1, 1]) {
        const ear = inked(new THREE.CapsuleGeometry(0.022, 0.09, 4, 10), look.shoes, { outline: 0.003, shadow: false });
        ear.position.set(e * 0.04, -0.62 - B.leg, 0.07);
        ear.rotation.set(-0.5, 0, e * -0.3);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), flatMat(INK));
        eye.position.set(e * 0.04, -0.69 - B.leg, 0.185);
        legPivot.add(ear, eye);
      }
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), flatMat(0xf472b6));
      n.position.set(0, -0.715 - B.leg, 0.215);
      legPivot.add(n);
    }
    legs.push(legPivot);
    knees.push(knee);
  }

  // Torso (bean shaped clothing)
  let coatTail = null;
  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);
  const torsoGeo = new THREE.CapsuleGeometry(0.2, 0.3, 10, 20);
  torsoGeo.scale(1.05, 1, 0.82);
  const torso = cloth(inked(torsoGeo, look.top));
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
  } else if (look.outfit === 'santa') {
    // Santa coat: flared skirt with a fur hem, fur down the front and round the neck, belt and buckle
    const r = look.belly ? 0.252 : 0.216;
    if (look.belly) {
      const belly = inked(new THREE.SphereGeometry(0.25, 26, 20).scale(1.0, 0.92, 0.98), look.top, { outline: 0.005 });
      belly.position.set(0, 0.2, 0);
      torsoPivot.add(belly);
    }
    const skirt = inked(new THREE.CylinderGeometry(r * 0.96, r * 1.28, 0.24, 26, 1, true), look.top, { outline: 0.005, matOpts: { side: THREE.DoubleSide } });
    skirt.scale.z = 0.9;
    skirt.position.y = 0.03;
    const hem = inked(new THREE.TorusGeometry(r * 1.28, 0.036, 10, 32).rotateX(Math.PI / 2).scale(1, 1, 0.9), 0xffffff, { outline: 0.004 });
    hem.position.y = -0.095;
    const strip = inked(new THREE.CapsuleGeometry(0.03, 0.34, 6, 12).scale(1, 1, 0.6), 0xffffff, { outline: 0.003, shadow: false });
    strip.position.set(0, 0.42, look.belly ? 0.185 : 0.165);
    if (look.belly) strip.rotation.x = -0.22;
    const collar = inked(new THREE.TorusGeometry(0.13, 0.045, 10, 26).rotateX(Math.PI / 2), 0xffffff, { outline: 0.004, shadow: false });
    collar.position.y = 0.62;
    const belt = inked(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.07, 30, 1, true).scale(1, 1, 0.92), 0x18181b, { outline: 0.004, shadow: false, matOpts: { side: THREE.DoubleSide } });
    belt.position.y = 0.16;
    const buckle = inked(new THREE.BoxGeometry(0.1, 0.095, 0.02), 0xfacc15, { outline: 0.003, shadow: false });
    buckle.position.set(0, 0.16, r * 0.95 + 0.005);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.05), flatMat(0x18181b));
    hole.position.set(0, 0.16, r * 0.95 + 0.0165);
    // the skirt hangs from the belt line, so it can bunch up when he sits on something (`rig.sit`)
    coatTail = new THREE.Group();
    coatTail.position.y = 0.15;
    skirt.position.y -= 0.15;
    hem.position.y -= 0.15;
    coatTail.add(skirt, hem);
    torsoPivot.add(coatTail, strip, collar, belt, buckle, hole);
    if (look.soot) {
      // smudges from the chimney
      const sm = flatMat(0x3f3a37, { transparent: true, opacity: 0.6, depthWrite: false });
      for (const [a, y, s2] of [[0.75, 0.33, 0.045], [-0.8, 0.24, 0.05], [-0.5, 0.4, 0.03]]) {
        const d = new THREE.Mesh(new THREE.CircleGeometry(s2, 14).scale(1.4, 0.8, 1), sm);
        const rr = 0.256 * Math.cos(Math.max(0, y - 0.2) * 2.1);
        d.position.set(Math.sin(a) * rr, y, Math.cos(a) * rr);
        d.rotation.y = a;
        torsoPivot.add(d);
      }
    }
  } else if (look.outfit === 'pajama') {
    // Pyjama top: soft collar, piping down the front, three buttons
    for (const side of [-1, 1]) {
      const c = inked(new THREE.CapsuleGeometry(0.035, 0.09, 4, 10).scale(1, 1, 0.5), 0xffffff, { outline: 0.003, shadow: false });
      c.position.set(side * 0.062, 0.575, 0.142);
      c.rotation.set(-0.45, 0, side * 0.85);
      torsoPivot.add(c);
    }
    const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.42, 0.012), flatMat(look.topDark));
    pipe.position.set(0, 0.32, 0.163);
    torsoPivot.add(pipe);
    for (const by of [0.45, 0.31, 0.17]) {
      const b = inked(new THREE.SphereGeometry(0.022, 10, 8).scale(1, 1, 0.5), 0xfacc15, { outline: 0.002, shadow: false });
      b.position.set(0.032, by, 0.166);
      torsoPivot.add(b);
    }
  } else if (look.outfit === 'tux') {
    // White dinner jacket that will not close: black satin lapels, a belly, one button under strain
    const belly = inked(new THREE.SphereGeometry(0.235, 28, 20).scale(1.02, 0.95, 0.96), look.top, { outline: 0.005 });
    belly.position.set(0, 0.17, 0.015);
    torsoPivot.add(belly);
    const front = (a, y, lift = 0) => {
      // a point on the front of jacket and belly, `a` radians round from the middle
      const onBelly = Math.abs(y - 0.17) < 0.21 ? 0.232 * Math.sqrt(1 - ((y - 0.17) / 0.223) ** 2) + 0.012 : 0;
      const r = Math.max(onBelly, 0.166) + lift;
      return [Math.sin(a) * r * 1.03, y, Math.cos(a) * r];
    };
    const patch = (pts, color, lift) => {
      // pts: [angle, y] outline of a piece of cloth lying on the front, left to right pairs per row
      const pos = [];
      const idx = [];
      pts.forEach(([a0, a1, y]) => { for (let i = 0; i <= 8; i++) pos.push(...front(a0 + ((a1 - a0) * i) / 8, y, lift)); });
      for (let r = 0; r < pts.length - 1; r++) for (let i = 0; i < 8; i++) { const k = r * 9 + i; idx.push(k, k + 9, k + 1, k + 1, k + 9, k + 10); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, toonMat(color, { side: THREE.DoubleSide }));
      m.receiveShadow = true;
      return m;
    };
    const rows = (f) => [0.6, 0.54, 0.48, 0.42, 0.36, 0.31, 0.27].map((y, i) => f(1 - i / 6, y));
    // pale blue shirt in the V, and again where the jacket gives up below the button
    torsoPivot.add(patch(rows((k, y) => [-0.62 * k - 0.02, 0.62 * k + 0.02, y]), 0xbfdcff, 0.006));
    torsoPivot.add(patch([0.2, 0.15, 0.1, 0.05, 0.0, -0.03].map((y, i) => [-0.03 - i * 0.075, 0.03 + i * 0.075, y]), 0xbfdcff, 0.006));
    for (const s of [-1, 1]) torsoPivot.add(patch(rows((k, y) => { const a = 0.62 * k + 0.02; const b = a + 0.1 + 0.28 * Math.sin(Math.PI * Math.min(1, k * 1.15)); return s > 0 ? [a, b, y] : [-b, -a, y]; }), look.topDark, 0.011));
    const btn = inked(new THREE.SphereGeometry(0.024, 12, 10).scale(1, 1, 0.5), look.topDark, { outline: 0.002, shadow: false });
    btn.position.set(...front(0, 0.235, 0.012));
    torsoPivot.add(btn);
    for (const s of [-1, 1]) {
      for (const [dy, rz] of [[0.02, 0.35], [-0.02, -0.35]]) {
        const crease = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.06, 3, 6).rotateZ(Math.PI / 2), flatMat(0xb8b2a6));
        crease.position.set(...front(s * 0.3, 0.235 + dy, 0.006));
        crease.rotation.set(0, s * 0.3, s * rz);
        torsoPivot.add(crease);
      }
    }
    const bow = new THREE.Group();
    bow.position.set(0.012, 0.585, 0.19);
    bow.rotation.set(-0.15, 0, 0.3); // he tied it in the taxi
    for (const s of [-1, 1]) {
      const wing = inked(new THREE.ConeGeometry(0.052, 0.09, 12).rotateZ((s * Math.PI) / 2).scale(1, 1, 0.5), 0x1f2233, { outline: 0.003, shadow: false });
      wing.position.x = s * 0.045;
      bow.add(wing);
    }
    bow.add(inked(new THREE.SphereGeometry(0.022, 10, 8), 0x1f2233, { outline: 0.002, shadow: false }));
    torsoPivot.add(bow);
    const flower = inked(new THREE.SphereGeometry(0.03, 12, 10).scale(1, 1, 0.7), 0xf43f5e, { outline: 0.003, shadow: false });
    flower.position.set(...front(-0.72, 0.45, 0.028));
    torsoPivot.add(flower);
  } else if (look.outfit === 'leopard' || look.outfit === 'gown') {
    // A dress: fitted top, flared skirt to the knee, belt; Rosa's is leopard, Mia's plain with a wide neckline
    const leo = look.outfit === 'leopard';
    const prof = leo
      ? [[0.2, 0.16], [0.225, 0.08], [0.25, -0.02], [0.275, -0.14], [0.3, -0.27]]
      : [[0.185, 0.17], [0.22, 0.08], [0.275, -0.04], [0.33, -0.17], [0.375, -0.3]];
    const skirt = inked(new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(20).reverse(), 40), look.top, { outline: 0.005, matOpts: { side: THREE.DoubleSide } });
    if (!leo) {
      // soft folds
      const p = skirt.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = clamp01((0.12 - p.getY(i)) / 0.42);
        const f = 1 + 0.07 * k * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 9);
        p.setX(i, p.getX(i) * f);
        p.setZ(i, p.getZ(i) * f);
      }
      skirt.geometry.computeVertexNormals();
    }
    if (leo) skirt.material = toonMat(0xffffff, { map: leopardTexture([5, 1.6]), side: THREE.DoubleSide });
    skirt.scale.z = 0.9;
    const belt = inked(new THREE.TorusGeometry(leo ? 0.203 : 0.196, 0.022, 8, 36).rotateX(Math.PI / 2).scale(1.03, 1.3, 0.86), leo ? 0x2b1a12 : look.topDark, { outline: 0.003, shadow: false });
    belt.position.y = 0.19;
    torsoPivot.add(skirt, belt);
    const neck = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 12, 0, Math.PI * 2, 0, leo ? 1.02 : 1.36), toonMat(look.skin));
    neck.scale.set(1.075, 1.02, 0.86);
    neck.position.y = 0.482;
    neck.receiveShadow = true;
    torsoPivot.add(neck);
    if (!leo) {
      for (const s of [-1, 1]) {
        const strap = inked(new THREE.TorusGeometry(0.135, 0.017, 8, 24, Math.PI), look.top, { outline: 0.003, shadow: false });
        strap.position.set(s * 0.125, 0.5, 0);
        strap.rotation.y = Math.PI / 2;
        strap.scale.set(1.12, 1.28, 1);
        torsoPivot.add(strap);
      }
    }
    if (leo) {
      const buckle = inked(new THREE.TorusGeometry(0.036, 0.011, 8, 20), 0xf5c542, { outline: 0.002, shadow: false });
      buckle.position.set(0, 0.19, 0.2);
      torsoPivot.add(buckle);
      for (let i = 0; i < 13; i++) {
        const a = -1.15 + (i / 12) * 2.3;
        const b = inked(new THREE.SphereGeometry(0.021, 10, 8), 0xf5c542, { outline: 0.002, shadow: false });
        b.position.set(Math.sin(a) * 0.155, 0.575 - Math.cos(a) * 0.05, Math.cos(a) * 0.15 + 0.03);
        torsoPivot.add(b);
      }
    }
  } else if (look.outfit === 'tee') {
    // Plain T-shirt: a round collar
    const collar = inked(new THREE.TorusGeometry(0.118, 0.022, 8, 24), look.topDark, { outline: 0.003, shadow: false });
    collar.rotation.x = Math.PI / 2 - 0.22;
    collar.position.set(0, 0.625, 0.02);
    torsoPivot.add(collar);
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

  // Café apron (beat `"apron": true`): a bib and a wrap-around skirt, strap and pocket
  const apron = new THREE.Group();
  {
    const wrap = (rTop, rBot, h, y, half) => {
      const geo = new THREE.CylinderGeometry(rTop, rBot, h, 28, 1, true, -half, half * 2).scale(1.14, 1, 0.94);
      const m = inked(geo, 0x0f766e, { outline: 0.004, shadow: false, matOpts: { side: THREE.DoubleSide } });
      m.position.y = y;
      apron.add(m);
    };
    wrap(0.205, 0.205, 0.24, 0.4, 0.72);
    wrap(0.205, 0.235, 0.42, 0.08, 1.75);
    const pocket = inked(new THREE.BoxGeometry(0.17, 0.11, 0.012), 0x0b5c55, { outline: 0.003, shadow: false });
    pocket.position.set(0, 0.17, 0.212);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.034, 20), flatMat(0xfde68a));
    badge.position.set(0, 0.41, 0.2);
    const tie = inked(new THREE.TorusGeometry(0.212, 0.014, 6, 30).rotateX(Math.PI / 2).scale(1.1, 1, 0.9), 0x0b5c55, { outline: 0.002, shadow: false });
    tie.position.y = 0.29;
    apron.add(pocket, badge, tie);
    apron.visible = false;
    torsoPivot.add(apron);
  }
  // Dish towel over the shoulder (beat `"towel": true`): the sign of the café staff
  const towel = new THREE.Group();
  {
    const path = [[0.205, 0.2], [0.215, 0.36], [0.2, 0.5], [0.14, 0.62], [0.04, 0.685], [-0.06, 0.68], [-0.15, 0.61], [-0.2, 0.49], [-0.21, 0.34]];
    const strip = (w, x, color, thick, outline) => {
      // profile in (z, y), extruded along x
      const s = new THREE.Shape();
      path.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
      for (const [z, y] of [...path].reverse()) {
        const d = Math.hypot(z, y - 0.4) || 1;
        s.lineTo(z + (z / d) * thick, y + ((y - 0.4) / d) * thick);
      }
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2).translate(w / 2, 0, 0); // shape x -> +z, depth -> -x
      const m = inked(geo, color, { outline });
      m.position.x = x;
      return m;
    };
    towel.add(strip(0.14, 0.145, 0xf8fafc, 0.026, 0.004), strip(0.018, 0.105, 0x2563eb, 0.031, 0), strip(0.018, 0.185, 0x2563eb, 0.031, 0));
    towel.visible = false;
    torsoPivot.add(towel);
  }

  // Neck scarf (airline staff): a knot at the throat and two short tails
  if (look.scarf) {
    const knot = inked(new THREE.SphereGeometry(0.045, 12, 10).scale(1.2, 0.8, 0.7), look.scarf, { outline: 0.003, shadow: false });
    knot.position.set(0.02, 0.6, 0.15);
    torsoPivot.add(knot);
    for (const [side, rz] of [[-1, 0.5], [1, -0.25]]) {
      const tail = inked(new THREE.ConeGeometry(0.04, 0.13, 3).rotateX(Math.PI).scale(1, 1, 0.35), look.scarf, { outline: 0.003, shadow: false });
      tail.position.set(0.02 + side * 0.035, 0.53, 0.165);
      tail.rotation.set(-0.2, 0, rz);
      torsoPivot.add(tail);
    }
  }
  // Uniform shoulder boards
  if (look.epaulettes) {
    for (const side of [-1, 1]) {
      const ep = inked(new THREE.BoxGeometry(0.13, 0.025, 0.07), look.epaulettes, { outline: 0.003, shadow: false });
      ep.position.set(side * 0.19, 0.6, 0);
      ep.rotation.z = side * -0.35;
      torsoPivot.add(ep);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.027, 0.072), flatMat(0xfacc15));
      stripe.position.copy(ep.position).add(new THREE.Vector3(side * 0.04, -0.014, 0));
      stripe.rotation.z = ep.rotation.z;
      torsoPivot.add(stripe);
    }
  }
  // Small badge on the left chest (name tag / security shield)
  if (look.chestBadge) {
    const badge = inked(new THREE.BoxGeometry(0.06, 0.035, 0.01), look.chestBadge, { outline: 0.002, shadow: false });
    badge.position.set(-0.1, 0.42, 0.182);
    badge.rotation.set(-0.1, -0.35, 0);
    torsoPivot.add(badge);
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

  if (look.build) {
    const clothes = new THREE.Group();
    clothes.scale.set(...B.torso);
    for (const c of [...torsoPivot.children]) clothes.add(c);
    torsoPivot.add(clothes);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.64 * B.torso[1];
  headPivot.scale.setScalar(B.head);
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
    if (look.iris) {
      // coloured iris inside the dark eye
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 14), flatMat(look.iris));
      iris.position.z = 0.02;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 12), inkMat);
      core.position.z = 0.046;
      pupil.add(iris, core);
    }
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), flatMat(0xffffff));
    shine.position.set(0.012, 0.024, 0.022);
    g.add(shine);
    // emotion `moved`: a second catchlight and a tear standing on the lower lid
    const wet = new THREE.Group();
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), flatMat(0xffffff));
    spark.position.set(-0.014, -0.018, 0.024);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10).scale(1.5, 0.62, 0.5), flatMat(0xbfe9ff));
    drop.position.set(0, -0.058, 0.014);
    wet.add(spark, drop);
    wet.visible = false;
    g.add(wet);
    const lid = new THREE.Group();
    const lidSkin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
    lidSkin.scale.set(1.15, 1.3, 0.62);
    lidSkin.receiveShadow = true;
    // Shade the lid like the patch of face it lies on, not like a small ball lit from above
    const lidN = lidSkin.geometry.attributes.normal;
    for (let i = 0; i < lidN.count; i += 1) lidN.setXYZ(i, 0, 0, 1);
    lid.add(lidSkin);
    const lidLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.1, 4, 8).rotateZ(Math.PI / 2), inkMat);
    lidLine.position.z = 0.012;
    lid.add(lidLine);
    lid.position.z = 0.006;
    g.add(lid);
    return { g, pupil, shine, lid, wet };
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

  const lipMat = look.lips ? flatMat(look.lips) : inkMat;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, look.lips ? 0.019 : 0.015, 8, 20, Math.PI), lipMat);
  smile.rotation.z = Math.PI;
  smile.position.y = 0.035;
  mouth.add(smile);

  const openMouth = new THREE.Group();
  const openGeo = new THREE.SphereGeometry(0.06, 18, 14);
  openGeo.scale(1.2, 1, 0.4);
  const openMesh = new THREE.Mesh(openGeo, flatMat(0x4a1010));
  if (look.lips) {
    // red lips all round, of one piece with the mouth at any distance
    const lipRing = new THREE.Mesh(new THREE.SphereGeometry(0.06, 22, 14).scale(1.52, 1.34, 0.36), lipMat);
    lipRing.position.z = -0.004;
    openMouth.add(lipRing);
  } else addOutline(openMesh, 0.004);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), flatMat(0xe86a6a));
  tongue.scale.set(1.3, 0.7, 0.4);
  tongue.position.set(0, -0.03, 0.012);
  openMouth.add(openMesh, tongue);
  openMouth.visible = false;
  mouth.add(openMouth);

  const flatMouth = new THREE.Mesh(new THREE.CapsuleGeometry(look.lips ? 0.019 : 0.014, 0.1, 4, 8).rotateZ(Math.PI / 2), lipMat);
  flatMouth.visible = false;
  mouth.add(flatMouth);

  // Grin (beat `"smile"` above 1): a wide half-moon of teeth, with an optional glint
  const grin = new THREE.Group();
  {
    const half = (r) => new THREE.CircleGeometry(r, 32, Math.PI, Math.PI).scale(1, 0.78, 1);
    const line = new THREE.Mesh(half(0.128), inkMat);
    line.position.y = 0.012;
    const teeth = new THREE.Mesh(half(0.108), flatMat(0xffffff));
    teeth.position.set(0, 0.002, 0.003);
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.005), flatMat(0xcbd5e1));
    seam.position.set(0, -0.034, 0.005);
    grin.add(line, teeth, seam);
    grin.position.set(0, 0.04, 0.03);
    grin.visible = false;
    mouth.add(grin);
  }
  const glintStar = new THREE.Mesh(new THREE.ShapeGeometry(starShape(0.12, 0.022, 4)), flatMat(0xffffff, { depthTest: false, transparent: true }));
  glintStar.renderOrder = 6;
  glintStar.position.set(0.085, 0.03, 0.06);
  glintStar.visible = false;
  mouth.add(glintStar);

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
  // clear of tall hair; nobody needs them over a paper hat
  if (look.party && look.hairStyle !== 'parted') shock.position.y = 0.13;
  if (look.partyHat) shock.clear();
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
  let braid = null;
  const hairTufts = []; // stick-out bits that a beanie pulled over the head hides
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
      hairTufts.push(tuft);
    }
    // Cowlick
    const curl = inked(new THREE.TorusGeometry(0.06, 0.018, 6, 14, Math.PI * 1.3), look.hair, { outline: 0.004, shadow: false });
    curl.position.set(0.03, HEAD_Y + HEAD_R * 0.98 + 0.05, -0.02);
    curl.rotation.set(0, Math.PI / 2, 0.4);
    headPivot.add(curl);
    hairTufts.push(curl);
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

  if (look.hairStyle === 'puffs') {
    // Two round afro puffs high on the head, tied back with a hairband
    hairCap(0.24, 1.045);
    hairBack(1.95, 1.055, 1.02);
    for (const side of [-1, 1]) {
      const puff = new THREE.Group();
      puff.position.set(side * 0.33, HEAD_Y + 0.4, -0.06);
      for (let i = 0; i < 15; i++) {
        const y = 1 - (i / 14) * 2;
        const q = Math.sqrt(1 - y * y);
        const b = inked(new THREE.SphereGeometry(0.085, 10, 8), look.hair, { outline: 0.004, shadow: false });
        b.position.set(Math.cos(i * 2.4) * q * 0.1, y * 0.1, Math.sin(i * 2.4) * q * 0.1);
        puff.add(b);
      }
      headPivot.add(puff);
    }
    const band = inked(new THREE.TorusGeometry(HEAD_R * 1.06, 0.024, 8, 40, Math.PI), look.band || 0xef4444, { outline: 0.003, shadow: false });
    band.scale.set(HEAD_SCALE.x, HEAD_SCALE.y, 1);
    band.position.set(0, HEAD_Y, 0.07);
    band.rotation.x = 0.18;
    headPivot.add(band);
  }
  if (look.hairStyle === 'perm') {
    // Short set perm: soft round curls over the crown, ending at the ears
    hairCap(0.24, 1.04);
    hairBack(1.7, 1.055, 1.02);
    const h01 = (n) => {
      const v = Math.sin(n * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };
    for (let i = 0; i < 74; i++) {
      const y = 1 - (i / 73) * 1.15;
      const q = Math.sqrt(Math.max(0, 1 - y * y));
      const x = Math.sin(i * 2.39996) * q;
      const z = Math.cos(i * 2.39996) * q;
      if (z > 0.05 && y < 0.6 - 0.28 * Math.abs(x)) continue; // keep the face clear
      const curl = inked(new THREE.SphereGeometry(0.088 + h01(i) * 0.025, 12, 9), look.hair, { outline: 0.0035, shadow: false });
      const out = HEAD_R * (1.0 + h01(i + 40) * 0.05);
      curl.position.set(x * out * HEAD_SCALE.x, HEAD_Y + y * out * HEAD_SCALE.y, z * out * HEAD_SCALE.z);
      headPivot.add(curl);
    }
  }
  if (look.hairStyle === 'under_hat') {
    // only what shows below a hat: the back of the head and short sideburns
    hairBack(1.98, 1.03, 1.01);
    for (const side of [-1, 1]) {
      const burn = inked(new THREE.CapsuleGeometry(0.03, 0.13, 4, 10), look.hair, { outline: 0.004, shadow: false });
      burn.position.set(side * HEAD_R * HEAD_SCALE.x * 0.985, HEAD_Y + 0.05, 0.05);
      headPivot.add(burn);
    }
  }
  if (look.hairStyle === 'santa') {
    hairCap(0.2, 1.03);
    hairBack(2.15, 1.07, 1.05);
  }
  if (look.hairStyle === 'frizzy') {
    // Slept-on ginger frizz: a cap, a cloud of puffs of every size, loose tufts sticking out, a small bow
    hairCap(0.25, 1.05);
    hairBack(2.1, 1.09, 1.08);
    const h01 = (n) => {
      const v = Math.sin(n * 12.9898) * 43758.5453;
      return v - Math.floor(v);
    };
    for (let i = 0; i < 96; i++) {
      const y = 1 - (i / 95) * 1.6;
      const q = Math.sqrt(Math.max(0, 1 - y * y));
      const x = Math.sin(i * 2.39996) * q;
      const z = Math.cos(i * 2.39996) * q;
      if (z > 0.02 && y < 0.66 - 0.22 * Math.abs(x)) continue; // keep the face clear
      const out = HEAD_R * (1.1 + h01(i + 9) * 0.16);
      const puff = inked(new THREE.SphereGeometry(0.095 + h01(i) * 0.05, 12, 9), look.hair, { outline: 0.004, shadow: false });
      puff.position.set(x * out * HEAD_SCALE.x * 1.05, HEAD_Y + y * out * HEAD_SCALE.y, z * out * HEAD_SCALE.z);
      headPivot.add(puff);
      if (i % 7 === 3) {
        const tuft = inked(new THREE.ConeGeometry(0.045, 0.2, 8), look.hair, { outline: 0.004, shadow: false });
        tuft.position.set(x * out * 1.24 * HEAD_SCALE.x, HEAD_Y + y * out * 1.24 * HEAD_SCALE.y, z * out * 1.24 * HEAD_SCALE.z);
        tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y + 0.15 * (h01(i + 3) - 0.5), z).normalize());
        headPivot.add(tuft);
      }
    }
    for (const side of [-1, 1]) {
      const loop = inked(new THREE.ConeGeometry(0.07, 0.13, 12).rotateZ((side * Math.PI) / 2).scale(1, 1, 0.6), 0xef4444, { outline: 0.003, shadow: false });
      loop.position.set(0.27 + side * 0.065, HEAD_Y + 0.44, 0.2);
      headPivot.add(loop);
    }
    const knot = inked(new THREE.SphereGeometry(0.032, 10, 8), 0xb91c1c, { outline: 0.002, shadow: false });
    knot.position.set(0.27, HEAD_Y + 0.44, 0.22);
    headPivot.add(knot);
  }
  if (look.bigBeard) {
    const beard = blobBeard({ rows: 4, r: 0.105, width: 0.42, drop: 0.13 });
    beard.position.y = HEAD_Y - 0.015;
    beard.scale.set(1.04, 1, 1.05);
    headPivot.add(beard);
    for (const side of [-1, 1]) {
      const m = inked(new THREE.SphereGeometry(0.075, 16, 12).scale(1.45, 0.6, 0.6), 0xffffff, { outline: 0.004, shadow: false });
      m.position.set(...onFace(side * 0.085, -0.1, 0.02));
      m.rotation.z = side * -0.25;
      headPivot.add(m);
    }
  }
  if (look.pencilMustache) {
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.075, 4, 8).rotateZ(Math.PI / 2), flatMat(look.pencilMustache));
      m.position.set(...onFace(side * 0.056, -0.088, 0.008));
      m.rotation.set(0, faceYaw(side * 0.056), side * -0.2);
      headPivot.add(m);
    }
  }
  // False beard on elastic: it hangs from the ear at -x, so `beard` 1 lets the other side drop
  let falseBeard = null;
  if (look.falseBeard) {
    falseBeard = new THREE.Group();
    const px = -0.36;
    falseBeard.position.set(px, HEAD_Y - 0.02, 0.1);
    const b = blobBeard({ rows: 3, r: 0.078, width: 0.35 });
    b.position.set(-px, 0.02, -0.1);
    falseBeard.add(b);
    headPivot.add(falseBeard);
    for (const side of [-1, 1]) {
      const str = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.2, 3, 6), flatMat(0xffffff));
      str.position.set(side * 0.375, HEAD_Y + 0.07, 0.09);
      headPivot.add(str);
    }
  }
  let hatTag = null;
  if (look.santaHat) {
    const hat = santaHat({ headScale: F.head, ...look.santaHat });
    hat.position.y = HEAD_Y;
    headPivot.add(hat);
    if (look.priceTag) {
      hatTag = priceTag(1.15);
      hatTag.position.set(-0.1, HEAD_Y + 0.2, -HEAD_R * F.head[2] - 0.075);
      hatTag.rotation.set(0.1, 0, 0.08);
      headPivot.add(hatTag);
    }
  }
  if (look.hairStyle === 'buzz') {
    hairCap(0.25, 1.022);
    hairBack(1.6, 1.028);
  }
  if (look.beard) {
    // Full beard: a shell round the jaw up to the ears, with the mouth left clear
    const r = HEAD_R * 1.014;
    const geo = new THREE.SphereGeometry(r, 80, 40, -0.6, Math.PI + 1.2, Math.PI * 0.4, Math.PI * 0.56);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // pull the top edge down in front, so the cheeks and the mouth stay free
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const q = Math.hypot(x, z) || 1;
      // behind the ears the edge stays up, so the beard runs into the back hair
      const edge = -0.222 + 0.36 * (z < 0 ? 1 : Math.pow(Math.min(1, Math.abs(x / q)), 7));
      if (pos.getY(i) > edge) {
        const nq = Math.sqrt(r * r - edge * edge);
        pos.setXYZ(i, (x / q) * nq, edge, (z / q) * nq);
      }
    }
    geo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    taperJaw(geo);
    geo.computeVertexNormals();
    const beard = inked(geo, look.hair, { outline: 0, shadow: false, matOpts: { side: THREE.DoubleSide } });
    beard.position.y = HEAD_Y;
    headPivot.add(beard);
  }
  if (look.pearls) {
    for (let i = 0; i < 11; i++) {
      const a = -1.2 + (i / 10) * 2.4;
      const p = inked(new THREE.SphereGeometry(0.019, 10, 8), 0xfffbf2, { outline: 0.002, shadow: false });
      p.position.set(Math.sin(a) * 0.13, 0.585 - Math.cos(a) * 0.035, Math.cos(a) * 0.14 + 0.04);
      torsoPivot.add(p);
    }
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
  if (look.hairStyle === 'parted') {
    // Neat for once: a parting and two combed waves, one hair standing up at the back
    hairCap(0.27, 1.035);
    hairBack(1.72, 1.045, 1.0);
    for (const [x, y, rz, len, r] of [[0.12, 0.315, 1.2, 0.3, 0.074], [0.3, 0.225, 0.78, 0.13, 0.058], [-0.23, 0.275, -0.95, 0.15, 0.062]]) {
      const w = inked(new THREE.CapsuleGeometry(r, len, 6, 14).scale(1, 1, 0.72), look.hair, { outline: 0.005, shadow: false });
      w.position.set(...onFace(x, y, 0.0));
      w.rotation.set(-0.35, faceYaw(x) * 0.6, rz);
      headPivot.add(w);
    }
    const sprout = inked(new THREE.TorusGeometry(0.075, 0.013, 6, 14, Math.PI * 0.75), look.hair, { outline: 0.003, shadow: false });
    sprout.position.set(-0.02, HEAD_Y + HEAD_R * HEAD_SCALE.y + 0.0, -0.16);
    sprout.rotation.set(0.1, Math.PI / 2, 0.2);
    headPivot.add(sprout);
  }
  if (look.hairStyle === 'pixie') {
    // Short silver hair, blow-dried up and over to one side
    hairCap(0.235, 1.045);
    hairBack(1.85, 1.06, 1.03);
    for (const [x, y, rz, len, r, lift] of [[-0.27, 0.27, -0.75, 0.16, 0.08, 0.0], [-0.14, 0.33, -1.05, 0.2, 0.09, 0.015], [0.02, 0.37, -1.2, 0.22, 0.095, 0.02], [0.18, 0.34, -1.0, 0.2, 0.088, 0.015], [0.31, 0.23, -0.55, 0.16, 0.074, 0.0]]) {
      const w = inked(new THREE.CapsuleGeometry(r, len, 6, 14).scale(1, 1, 0.85), look.hair, { outline: 0.005, shadow: false });
      w.position.set(...onFace(x, y, lift));
      w.rotation.set(-0.3, faceYaw(x) * 0.6, rz);
      headPivot.add(w);
    }
    for (const [x, y, z, r] of [[-0.12, 0.47, -0.05, 0.16], [0.1, 0.48, -0.03, 0.17], [0.0, 0.44, -0.22, 0.17], [0.26, 0.36, -0.1, 0.14], [-0.27, 0.35, -0.1, 0.13]]) {
      const m = inked(new THREE.SphereGeometry(r, 18, 14).scale(1.1, 0.7, 1.1), look.hair, { outline: 0.005, shadow: false });
      m.position.set(x, HEAD_Y + y * HEAD_SCALE.y, z);
      headPivot.add(m);
    }
  }
  if (look.hairStyle === 'braid') {
    // Straight platinum hair: a centre parting, long locks framing the face, one thick braid over the shoulder
    hairCap(0.3, 1.075);
    hairBack(1.98, 1.085, 1.0);
    const fr = HEAD_R * 1.075;
    const line = new THREE.Color(look.hair).multiplyScalar(0.74).getHex();
    const onHair = (a, th, r = fr) => new THREE.Vector3(Math.sin(th) * Math.sin(a) * r * HEAD_SCALE.x, HEAD_Y + Math.cos(th) * r * HEAD_SCALE.y, Math.sin(th) * Math.cos(a) * r * HEAD_SCALE.z);
    const lockOf = (pts, r0, r1, flat) => {
      // a flat lock of hair along a curve on the head, tapering from r0 to r1
      const curve = new THREE.CatmullRomCurve3(pts);
      const [n, m] = [26, 12];
      const geo = new THREE.TubeGeometry(curve, n, 1, m, false);
      const pos = geo.attributes.position;
      const c = new THREE.Vector3(0, HEAD_Y, 0);
      const q = new THREE.Vector3();
      const out = new THREE.Vector3();
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const at = curve.getPointAt(u);
        const r = (r0 + (r1 - r0) * u) * Math.min(1, 0.25 + u * 6) * Math.sqrt(Math.max(0.02, Math.min(1, (1 - u) * 5)));
        out.copy(at).sub(c).normalize();
        for (let j = 0; j <= m; j++) {
          const k = i * (m + 1) + j;
          q.fromBufferAttribute(pos, k).sub(at);
          const d = q.dot(out);
          q.addScaledVector(out, d * (flat - 1)).multiplyScalar(r).add(at);
          pos.setXYZ(k, q.x, q.y, q.z);
        }
      }
      geo.computeVertexNormals();
      const m2 = inked(geo, look.hair, { outline: 0.005, shadow: false });
      headPivot.add(m2);
    };
    for (const s of [-1, 1]) {
      lockOf([onHair(s * 0.02, 0.34), onHair(s * 0.42, 0.7, fr * 1.01), onHair(s * 0.95, 1.02, fr * 1.02), onHair(s * 1.24, 1.4, fr * 1.01), onHair(s * 1.3, 1.78, fr * 0.99)], 0.115, 0.05, 0.42);
      lockOf([onHair(s * 0.2, 0.3), onHair(s * 0.85, 0.8, fr * 1.01), onHair(s * 1.35, 1.25, fr * 1.01), onHair(s * 1.55, 1.6), onHair(s * 1.62, 1.95, fr * 0.98)], 0.13, 0.08, 0.42);
    }
    for (const [a0, a1, t0, t1] of [[2.5, 2.8, 0.3, 1.95], [-2.4, -2.6, 0.3, 1.95], [3.1, 3.2, 0.3, 2.0], [1.9, 2.1, 0.4, 1.9], [-1.9, -2.0, 0.4, 1.9]]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push(onHair(a0 + ((a1 - a0) * i) / 8, t0 + ((t1 - t0) * i) / 8, HEAD_R * 1.1));
      headPivot.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.006, 5, false), flatMat(line)));
    }
    braid = new THREE.Group();
    braid.position.set(-0.32, HEAD_Y - 0.2, 0.02);
    headPivot.add(braid);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const s = 1 - 0.38 * u;
      const y = -0.05 - i * 0.082;
      const z = 0.05 + 0.21 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5);
      for (const k of [-1, 1]) {
        const b = inked(new THREE.SphereGeometry(0.066 * s, 14, 10).scale(0.95, 1.12, 0.9), look.hair, { outline: 0.004 });
        b.position.set(0.17 * u + k * 0.036 * s, y + (k > 0 ? 0.03 : 0), z);
        b.rotation.z = k * 0.6;
        braid.add(b);
      }
    }
    const tie = inked(new THREE.TorusGeometry(0.034, 0.017, 8, 16).rotateX(Math.PI / 2), look.top, { outline: 0.003, shadow: false });
    tie.position.set(0.17, -0.69, 0.26);
    const tuft = inked(new THREE.ConeGeometry(0.05, 0.13, 12), look.hair, { outline: 0.004 });
    tuft.position.set(0.17, -0.75, 0.26);
    braid.add(tie, tuft);
  }
  if (look.daisies) {
    for (const side of [-1, 1]) {
      const d = daisyEarring(look.daisies);
      const out = look.hairStyle === 'braid' ? 0.03 : 0.012;
      d.position.set(side * (HEAD_R * 0.99 * HEAD_SCALE.x + out), HEAD_Y - 0.16, out > 0.02 ? 0.16 : 0.1);
      d.rotation.y = side * 0.75;
      headPivot.add(d);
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

  if (look.partyHat) {
    var paperHat = partyHat(look.partyHat);
    paperHat.position.set(0.1, HEAD_Y + HEAD_R * HEAD_SCALE.y * 1.0 + 0.17, 0.02);
    paperHat.rotation.z = -0.24;
    headPivot.add(paperHat);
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

  const worn = new THREE.Group(); // the glasses, so they can come off (`glasses: false`)
  headPivot.add(worn);
  if (look.glasses) {
    const frameGeo = new THREE.TorusGeometry(0.082, 0.012, 8, 26);
    for (const x of [-F.eyeGap, F.eyeGap]) {
      const f = new THREE.Mesh(frameGeo, look.glassesColor ? flatMat(look.glassesColor) : inkMat);
      f.position.set(...onFace(x, F.eyeY, 0.03));
      f.rotation.y = faceYaw(x);
      worn.add(f);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), look.glassesColor ? flatMat(look.glassesColor) : inkMat);
    bridge.position.set(...onFace(0, F.eyeY + 0.01, 0.045));
    worn.add(bridge);
  }

  const skinShade = (k) => new THREE.Color(look.skin).multiplyScalar(k).getHex();
  if (F.nose === 'long') {
    const nose = inked(new THREE.SphereGeometry(0.05, 16, 12).scale(0.85, 0.95, 1.9), look.noseColor ?? 0xeab48e, { outline: 0.004, shadow: false });
    nose.position.set(...onFace(0, -0.025, 0.045));
    nose.rotation.x = 0.12;
    headPivot.add(nose);
  } else if (F.nose === 'button') {
    const nose = inked(new THREE.SphereGeometry(0.045, 14, 12), look.noseColor ?? 0xeab48e, { outline: 0.004, shadow: false });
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
    shoulder.position.set(side * 0.2 * B.torso[0], 0.53 * B.torso[1], 0);
    torsoPivot.add(shoulder);
    const sleeve = look.outfit === 'gown' ? look.skin : look.top;
    shoulder.add(cloth(limb(0.052 * (look.stripes ? 1.2 : B.limb), ARM, sleeve)));
    const elbow = new THREE.Group();
    elbow.position.y = -ARM;
    shoulder.add(elbow);
    const fore = look.stripes ? ARM * 0.36 : ARM - 0.04;
    elbow.add(cloth(limb(0.048 * (look.stripes ? 1.25 : B.limb), fore, sleeve)));
    if (look.outfit === 'santa') {
      const cr = look.stripes ? 0.062 : 0.05 * B.limb;
      const cuff = inked(new THREE.TorusGeometry(cr, 0.03, 8, 20).rotateX(Math.PI / 2), 0xffffff, { outline: 0.004, shadow: false });
      cuff.position.y = look.stripes ? -fore - 0.04 : -ARM + 0.075;
      elbow.add(cuff);
      if (look.stripes) bands(elbow, 0.04, -fore - 0.05, -ARM + 0.03, 4);
    }
    const hand = inked(new THREE.SphereGeometry(0.072 * (B.limb > 1.2 ? 1.25 : 1), 16, 12), look.hands, { outline: 0.004 });
    hand.position.y = -ARM;
    elbow.add(hand);
    return { shoulder, elbow, hand };
  };
  const _ikTo = new THREE.Vector3();
  const _ikFrom = new THREE.Vector3();
  const _ikQ = new THREE.Quaternion();
  const _ikQ2 = new THREE.Quaternion();
  const _ikQ3 = new THREE.Quaternion();
  const _down = new THREE.Vector3(0, -1, 0);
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
  // Putting a jacket on step by step (`dress` in update): the jacket is two front panels hinged at the
  // back, plus one straight sleeve per arm that covers it from the shoulder down as the arm pushes through.
  const capsuleProfile = [];
  for (let k = 0; k <= 18; k++) {
    const y = -0.35 + (0.7 * k) / 18;
    const a = Math.abs(y) - 0.15;
    capsuleProfile.push(new THREE.Vector2(Math.max(0.002, a > 0 ? Math.sqrt(Math.max(0, 0.04 - a * a)) : 0.2), y));
  }
  const donParts = JACKET_COLORS.map((color, i) => {
    const s = 1.12 + i * 0.11;
    const back = 0.2 * 0.82 * s;
    const panel = (phiStart) => {
      // LatheGeometry: phi 0 = front (+z), left side = phi in (pi, 2pi)
      const geo = new THREE.LatheGeometry(capsuleProfile, 22, phiStart, Math.PI - 0.05);
      geo.scale(1.05 * s, 1 + i * 0.04, 0.82 * s);
      const mesh = inked(geo, color, { outline: 0.006, matOpts: { side: THREE.DoubleSide } });
      mesh.position.z = back;
      const hinge = new THREE.Group();
      hinge.position.set(0, 0.33, -back);
      hinge.add(mesh);
      hinge.visible = false;
      torsoPivot.add(hinge);
      return hinge;
    };
    const left = panel(Math.PI);
    const right = panel(0.05);
    const slide = [armL, armR].map((arm) => {
      const tube = limb(0.052 + 0.018 * (i + 1), 0.56, color);
      tube.visible = false;
      arm.shoulder.add(tube);
      return tube;
    });
    // the jacket rolled up in the hand, before it is shaken out
    const bundleGeo = new THREE.SphereGeometry(0.13, 14, 10);
    bundleGeo.scale(1.25, 0.7, 0.9);
    const bundle = inked(bundleGeo, color, { outline: 0.005 });
    bundle.position.set(0, -0.36, 0.05);
    bundle.visible = false;
    armR.elbow.add(bundle);
    return { left, right, slide, bundle };
  });
  const hatMeshes = [];
  {
    // Hat 1: knitted beanie with a pompom
    const beanie = new THREE.Group();
    const capGeo = new THREE.SphereGeometry(HEAD_R * 1.14, 30, 16, 0, Math.PI * 2, 0, Math.PI * 0.31); // clear of the hair tufts
    capGeo.scale(HEAD_SCALE.x, HEAD_SCALE.y, HEAD_SCALE.z);
    beanie.add(inked(capGeo, 0x2563eb, { outline: 0.005, matOpts: { side: THREE.DoubleSide } }));
    const pom = inked(new THREE.SphereGeometry(0.08, 14, 10), 0xffffff, { outline: 0.004 });
    pom.position.y = HEAD_R * 1.11;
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
  const heldL = {}; // left hand (beat `"hold_l"`)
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
    // Airport (S04): boarding pass, noodle pack, a security tray hanging from one hand
    held.boarding_pass = boardingPass();
    held.boarding_pass.position.set(0, -0.08, 0.06);
    held.boarding_pass.rotation.set(-0.3, 0, 0);
    held.noodles = noodlePack();
    held.noodles.position.set(0, -0.09, 0.07);
    held.noodles.rotation.set(-0.3, 0, 0);
    held.tray = securityTray();
    held.tray.rotation.set(Math.PI / 2, 0, 0);
    held.tray.position.set(0, -0.2, 0.05);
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
    // Café: bank card, dollar bill, cleaning cloth, clear cup (empty / iced coffee)
    const place = (item, pos, rot = [0, 0, 0]) => {
      item.position.set(...pos);
      item.rotation.set(...rot);
      return item;
    };
    held.card = place(bankCard(), [0, -0.1, 0.05], [-0.4, 0, 0]);
    held.dollar = place(dollarBill(), [0, -0.1, 0.06], [-0.35, 0, Math.PI]);
    held.towel = place(handCloth(), [0, -0.075, 0.03]);
    held.cup_empty = takeCup();
    held.iced_cup = takeCup({ full: true });
    if (look.xmas) {
      held.necklace = pearlNecklace(1.05);
      held.screwdriver = place(screwdriver(), [0, 0.02, 0.05], look.belly ? [2.3, 0, -0.2] : [0.5, 0, 0.2]);
      if (look.belly) held.screwdriver.scale.setScalar(2.4);
      held.price_tag = place(priceTag(1.9), [0, -0.05, 0.07]);
      held.manual = place(manualSheet(), [-0.05, -0.02, 0.1], [-0.5, 0, 0]);
      held.teddy = place(teddy(), [0, -0.12, 0.06]);
      heldL.teddy = place(teddy(), [0, -0.12, 0.06]);
      heldL.milk = milkGlass();
      held.milk = milkGlass();
      for (const k of ['teddy']) {
        held[k].scale.setScalar(1.35);
        heldL[k].scale.setScalar(1.35);
      }
    }
    if (look.party) {
      held.ring_box = ringBox(1.25);
      held.ring = diamondRing(1.6);
      held.ring_box_empty = ringBox(1.25, { empty: true });
      held.photo_phone = photoPhone(1.35);
      heldL.palm = notedPalm(look.skin);
      heldL.palm.scale.setScalar(1.45);
      heldL.glasses = looseGlasses(look.glassesColor || INK);
      heldL.photo_phone = photoPhone(1.35);
      var fingerRing = ringFinger(look.skin);
      fingerRing.visible = false;
      armL.hand.add(fingerRing);
      held.bouquet = bouquet();
      held.bouquet.scale.setScalar(1.35);
    }
    heldL.cup_empty = takeCup();
    heldL.iced_cup = takeCup({ full: true });
    for (const item of Object.values(heldL)) {
      item.visible = false;
      armL.hand.add(item);
    }
    // Everything Minh wore, carried in both arms (pose `carry_pile`): sits on the forearms, not in a hand
    var pile = jacketPile();
    pile.scale.setScalar(0.9);
    pile.position.set(0, 0.28, 0.33);
    pile.visible = false;
    torsoPivot.add(pile);
    // Paper map held open in front of the chest (beat `map_open` / `map_flip`), top edge tilted away
    var paperMap = cityMap();
    paperMap.position.set(0, 0.25, 0.42);
    paperMap.rotation.x = 0.4;
    torsoPivot.add(paperMap);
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
  // S07: the loot sack over the right shoulder (`sack`), and Nora's bike under her (`ride`)
  let sackOnBack = null;
  // `stash`, u = 0..1: the left hand holds the sack open in front, the right hand goes up over the
  // mouth, down into it and out again (torso-local targets)
  let sackOpen = null;
  const STASH = {
    mouth: [-0.08, 0.17, 0.5],
    pR: [[0, [0.2, 0.62, 0.5]], [0.35, [-0.02, 0.6, 0.47]], [0.45, [-0.05, 0.58, 0.44]], [0.68, [-0.07, 0.2, 0.42]], [0.8, [-0.07, 0.2, 0.42]], [1, [0.1, 0.5, 0.42]]],
    wR: [[0, 0], [0.3, 1], [0.86, 1], [1, 0]],
  };
  let rideBike = null;
  if (look.santaHat) {
    sackOnBack = lootSack({ pearls: true });
    sackOnBack.position.set(0.27 * Math.max(1, B.torso[0]), 0.57 * B.torso[1], -0.14);
    sackOnBack.rotation.set(0.62, 0, 0.12);
    sackOnBack.visible = false;
    torsoPivot.add(sackOnBack);
    sackOpen = lootSack({ open: true });
    sackOpen.position.set(...STASH.mouth);
    sackOpen.visible = false;
    torsoPivot.add(sackOpen);
  }
  if (look.rider) {
    rideBike = bike({ ribbon: true });
    rideBike.rotation.y = -Math.PI / 2;
    rideBike.position.z = 0.15;
    rideBike.visible = false;
    root.add(rideBike);
  }
  const _handW = new THREE.Vector3();
  const _dressOff = new THREE.Vector3();
  // Keyframed value: keys [[u, v], ...] (v a number or [x, y, z]), smooth between keys
  const _keyed = (keys, u) => {
    if (u <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [u1, v1] = keys[i];
      if (u <= u1) {
        const [u0, v0] = keys[i - 1];
        const k = u1 > u0 ? (u - u0) / (u1 - u0) : 1;
        const e = k * k * (3 - 2 * k);
        return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * e) : v0 + (v1 - v0) * e;
      }
    }
    return keys[keys.length - 1][1];
  };
  // One jacket going on, u = 0..1 (torso-local hand targets; shoulders at x +-0.2, y 0.53):
  // pick it up, collar to the left shoulder, left arm in, right arm in behind the back, shrug, zip
  const DON = {
    pR: [[0, [0.24, 0.12, 0.3]], [0.13, [0.22, -0.02, 0.38]], [0.2, [0.22, 0.04, 0.37]], [0.3, [-0.12, 0.6, 0.18]],
      [0.46, [-0.05, 0.66, 0.06]], [0.51, [0.42, 0.5, 0.1]], [0.55, [0.42, 0.28, -0.16]], [0.58, [0.34, 0.08, -0.3]],
      [0.7, [0.36, 0.0, -0.28]], [0.78, [0.32, 0.12, 0.1]], [0.86, [0.03, 0.1, 0.27]], [0.9, [0.03, 0.1, 0.27]],
      [0.97, [0.03, 0.45, 0.25]], [1, [0.03, 0.45, 0.25]]],
    wR: [[0, 0], [0.06, 1], [0.74, 1], [0.8, 0.3], [0.85, 1], [0.97, 1], [1, 0]],
    pL: [[0.26, [-0.3, 0.25, 0.25]], [0.32, [-0.4, 0.05, 0.25]], [0.48, [-0.44, 0.0, 0.15]], [0.5, [-0.44, 0.0, 0.15]],
      [0.6, [-0.3, 0.1, 0.12]], [0.86, [-0.03, 0.1, 0.27]], [1, [-0.03, 0.1, 0.27]]],
    wL: [[0.24, 0], [0.32, 1], [0.5, 1], [0.6, 0], [0.82, 0], [0.87, 1], [0.97, 1], [1, 0]],
    thL: [[0.22, -1.25], [0.33, -1.2], [0.48, -0.35], [0.74, -0.3], [0.8, -0.16], [0.88, -0.16], [0.98, 0]],
    thR: [[0.22, 2.5], [0.57, 2.45], [0.7, 0.4], [0.8, 0.16], [0.88, 0.16], [0.98, 0]],
    lean: [[0, 0], [0.13, 0.32], [0.24, 0.02], [0.8, 0], [0.88, 0.08], [1, 0]],
    twist: [[0.5, 0], [0.62, -0.28], [0.72, 0]],
    nod: [[0, 0], [0.1, 0.32], [0.24, 0.05], [0.36, 0.22], [0.5, 0.1], [0.56, 0], [0.84, 0.05], [0.9, 0.38], [1, 0.12]],
    yaw: [[0.3, 0], [0.4, -0.35], [0.5, -0.2], [0.58, 0.35], [0.7, 0.2], [0.78, 0]],
    lift: [[0.72, 0], [0.75, 0.05], [0.78, -0.01], [0.81, 0]],
  };
  // One hat going on, u = 0..1 (head-local offsets from where the hat sits when worn):
  // the right hand lifts it beside the head and flicks it up (arms can't reach over this big head),
  // it spins once in the air and lands, then both hands tug it down at the ears
  const HAT = {
    pos: [[0, [0.3, -1.1, 0.35]], [0.3, [0.5, -0.4, 0.14]], [0.4, [0.52, -0.22, 0.1]], [0.44, [0.48, -0.05, 0.08]],
      [0.52, [0.22, 0.5, 0.04]], [0.6, [0, 0.12, 0]], [0.62, [0, 0, 0]], [1, [0, 0, 0]]],
    flick: [[0.4, [0.5, -0.15, 0.12]], [0.47, [0.52, 0.05, 0.1]], [0.56, [0.5, 0.0, 0.1]]],
    spin: [[0.44, 0], [0.62, Math.PI * 2]],
    wR: [[0, 0], [0.1, 1], [0.5, 1], [0.6, 0], [0.62, 0], [0.68, 1], [0.84, 1], [0.95, 0]],
    wL: [[0.58, 0], [0.66, 1], [0.84, 1], [0.95, 0]],
    squash: [[0.6, 1], [0.64, 0.82], [0.72, 1.04], [0.8, 1]],
    nod: [[0, 0], [0.3, 0.1], [0.5, -0.15], [0.66, 0.08], [0.85, 0.08], [1, 0]],
  };
  // `pale`: the blood leaves the face (a material of its own, the cached ones are shared)
  let paleMat = null;
  if (look.pales) {
    const shared = toonMat(look.skin);
    paleMat = shared.clone();
    root.traverse((m) => {
      if (m.isMesh && m.material === shared) m.material = paleMat;
    });
  }
  const _skin = new THREE.Color(look.skin);
  const _white = new THREE.Color(0xdfe9ea);
  const _qHand = new THREE.Quaternion();
  const _qRoot = new THREE.Quaternion();
  const _qTip = new THREE.Quaternion();
  const _xAxis = new THREE.Vector3(1, 0, 0);
  const _yAxis = new THREE.Vector3(0, 1, 0);
  const _off = new THREE.Vector3();
  // Cups stay upright whatever the arm does; `tip` leans the cup toward the face (drinking)
  const keepUpright = (arm, item, tip = 0) => {
    arm.hand.getWorldQuaternion(_qHand).invert();
    _qHand.multiply(root.getWorldQuaternion(_qRoot));
    item.position.copy(_off.set(0, 0.035, 0.115).applyQuaternion(_qHand));
    item.quaternion.copy(_qHand).multiply(_qTip.setFromAxisAngle(_xAxis, tip));
  };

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

  function applyEmotion(emotion, t, speaking, talkLevel = null, blinkExtra = 0, smileK = 1, glint = -1) {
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
      case 'surprised':
        // Taken aback, not cross: wide eyes, brows up with the inner ends raised
        lidAmt = 0; eyeSX = 1.25; eyeSY = 1.35; browLZ = 0.2; browRZ = -0.2; browLY = browRY = 0.06;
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
      case 'moved':
        // Close to tears: inner brows up, wet shining eyes, a small smile
        lidAmt = 0.04; eyeSX = 1.1; eyeSY = 1.14; browLZ = 0.3; browRZ = -0.3; browLY = browRY = 0.025;
        mouthScale = 0.8;
        blush = 0.85;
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
      e.wet.visible = emotion === 'moved' && eyeSY > 0.4;
      e.wet.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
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

    const grinning = mouthKind === 'smile' && smileK > 1.04;
    if (grinning) mouthKind = 'grin';
    grin.visible = grinning;
    grin.scale.setScalar(0.62 + (smileK - 1) * 1.5);
    const gk = glint / 0.55;
    glintStar.visible = grinning && gk > 0 && gk < 1;
    glintStar.scale.setScalar(Math.max(0.001, Math.sin(clamp01(gk) * Math.PI) * 1.25));
    glintStar.rotation.z = gk * 1.2;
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
    holdL = null, // left hand: 'iced_cup' | 'cup_empty'
    towel: towelOn = false, // dish towel over the shoulder
    apron: apronOn = false,
    smile: smileK = 1, // above 1: a widening grin
    glint = -1, // seconds since the teeth started to glint (< 0 = off)
    grab = null, // { r: {at:[x,y,z], w}, l: {...} }: put that hand on a world point (w 0..1)
    dress = null, // 0..1 progress of the next jacket going on (step by step), null = none
    hatDress = null, // 0..1 progress of the next hat going on
    sack = false, // loot sack over the right shoulder
    glasses: glassesOn = true,
    hat: hatOn = true, // paper party hat
    pale = 0, // 0..1
    ringOn = false, // wearing the ring on the left hand
    holdAge = 99, // seconds since the right hand took what it holds
    stash = null, // 0..1: putting what the right hand holds into an open sack
    beard = 0, // false beard: 0 on straight, 1 slipped off one ear, 2 gone
    tag = true, // price tag on the back of the hat
    ride = false, // on the bike
    rideDist = 0,
    rig = null, // { x, y, lean, sit, l: [x, y, toe], r: [...] }: hips and ankles placed by hand (climbing), knees by IK
    map = null, // { open: 0..1, flip: 0..1 }: paper map in both hands (0 = put away; flip 1 = right way up)
  }) {
    // 'cup_drop': the cup slips from the hand 0.3s into the beat and smashes on the floor
    const DROP_AT = 0.3;
    const dropping = hold === 'cup_drop' && poseAge >= DROP_AT;
    const shown = hold === 'cup_drop' ? (dropping ? null : 'cup') : hold;
    for (const [k, item] of Object.entries(held)) item.visible = k === shown;
    pile.visible = hold === 'jacket_pile';
    paperMap.userData.set(map ? map.open : 0, map ? map.flip : 0);
    for (const [k, item] of Object.entries(heldL)) item.visible = k === holdL;
    towel.visible = towelOn;
    apron.visible = apronOn;
    fallingCup.visible = false;
    cupShards.visible = false;
    faceMask.visible = Boolean(mask);
    const nL = Math.max(0, Math.min(jackets.length, Math.floor(layers)));
    jackets.forEach((j, i) => {
      j.visible = i < nL;
      j.scale.setScalar(i === nL - 1 ? popScale(layerPop) : 1);
    });
    sleeves.forEach((set, i) => set.forEach((m) => (m.visible = i === nL - 1)));
    const donning = dress !== null && nL < jackets.length ? nL : -1;
    const du = donning >= 0 ? clamp01(dress) : 0;
    const coverL = donning >= 0 ? clamp01((du - 0.33) / 0.15) : 0;
    const coverR = donning >= 0 ? clamp01((du - 0.57) / 0.13) : 0;
    donParts.forEach((d, i) => {
      const on = i === donning;
      d.bundle.visible = on && du < 0.24;
      d.left.visible = d.right.visible = on && du >= 0.22;
      d.slide[0].visible = d.slide[1].visible = false;
      if (!on) return;
      d.left.rotation.y = _keyed(DON.thL, du);
      d.right.rotation.y = _keyed(DON.thR, du);
      // the arm is straight while it pushes through its sleeve; once through, the normal bending sleeve takes over
      [coverL, coverR].forEach((c, a) => {
        d.slide[a].visible = c > 0.02 && c < 1;
        d.slide[a].scale.set(1, Math.max(0.02, c), 1);
        sleeves[i][a * 2].visible = sleeves[i][a * 2 + 1].visible = c >= 1;
      });
    });
    const nH = Math.max(0, Math.min(hatMeshes.length, Math.floor(hats)));
    hatMeshes.forEach((h, i) => {
      h.visible = i < nH;
      h.scale.setScalar(i === nH - 1 ? popScale(hatPop) : 1);
    });
    const hatting = hatDress !== null && nH < hatMeshes.length ? nH : -1;
    const hu = hatting >= 0 ? clamp01(hatDress) : 0;
    hatMeshes.forEach((h) => {
      if (h.userData.rest === undefined) h.userData.rest = h.position.clone();
      h.position.copy(h.userData.rest);
      h.rotation.y = 0;
    });
    if (hatting >= 0) {
      const h = hatMeshes[hatting];
      h.visible = true;
      h.position.add(_dressOff.set(..._keyed(HAT.pos, hu)));
      const sq = _keyed(HAT.squash, hu);
      h.scale.set(1 + (1 - sq) * 0.5, sq, 1 + (1 - sq) * 0.5);
      h.rotation.y = _keyed(HAT.spin, hu);
    }
    const beanieOn = nH >= 1 || (hatting === 0 && hu >= 0.6);
    hairTufts.forEach((m) => (m.visible = !beanieOn));
    const p0 = POSE_LIBRARY[prevPose] || POSE_LIBRARY.idle;
    const p1 = POSE_LIBRARY[pose] || POSE_LIBRARY.idle;
    const hipY = (q) => (q.hipAt === undefined ? q.bodyY : q.hipAt / (look.height || 1) - HIP);
    if (falseBeard) {
      falseBeard.visible = beard < 1.5;
      falseBeard.rotation.z = -0.62 * clamp01(beard);
      falseBeard.position.z = 0.1 + 0.06 * clamp01(beard);
    }
    if (hatTag) {
      hatTag.visible = tag;
      hatTag.rotation.z = 0.08 + Math.sin(timeSec * 2.1) * 0.07;
    }
    worn.visible = glassesOn;
    if (look.partyHat) paperHat.visible = hatOn;
    if (paleMat) paleMat.color.copy(_skin).lerp(_white, pale);
    if (look.party) fingerRing.visible = ringOn;
    if (sackOnBack) {
      sackOnBack.visible = sack;
      if (sack) grab = { ...(grab || {}), r: (grab && grab.r) || 'sack' };
    }
    if (sackOpen) sackOpen.visible = stash !== null;
    if (rideBike) {
      rideBike.visible = ride;
      rideBike.userData.spin(rideDist);
    }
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
    hips.position.y = HIP + lerp(hipY(p0), hipY(p1), eBody) + breath * 0.004 + talkBounce + hop + walkBob;
    hips.rotation.z = shift * 0.022 * (1 - walking);
    const legX = lerp(p0.legX || 0, p1.legX || 0, eBody);
    legs[0].rotation.x = stride * 0.55 + legX + lerp(p0.legLX || 0, p1.legLX || 0, eBody) * (1 - walking);
    legs[1].rotation.x = -stride * 0.55 + legX + lerp(p0.legRX || 0, p1.legRX || 0, eBody) * (1 - walking);
    // feet stay planted while the hips sway
    legs[0].rotation.z = legs[1].rotation.z = -hips.rotation.z;
    const legZ = lerp(p0.legZ || 0, p1.legZ || 0, eBody);
    legs[0].rotation.z -= legZ;
    legs[1].rotation.z += legZ;
    if (ride) {
      // feet go round with the pedals
      const pd = rideDist / 0.26;
      legs[0].rotation.x = -0.12 + Math.sin(pd) * 0.28;
      legs[1].rotation.x = -0.12 - Math.sin(pd) * 0.28;
    }
    hips.position.x = 0;
    if (coatTail) coatTail.scale.y = 1 - 0.6 * (rig ? rig.sit : lerp(p0.sit || 0, p1.sit || 0, clamp01(eBody)));
    knees.forEach((kn, i) => {
      if (!kn) return;
      kn.shin.rotation.x = kn.foot.rotation.x = 0;
      if (!rig) {
        const key = i ? 'kneeR' : 'kneeL';
        if (!p0[key] && !p1[key]) return;
        const [a, b, c] = [0, 1, 2].map((j) => lerp(p0[key]?.[j] || 0, p1[key]?.[j] || 0, clamp01(eBody)));
        legs[i].rotation.x += a;
        kn.shin.rotation.x = b;
        kn.foot.rotation.x = c;
        return;
      }
      hips.position.y = rig.y;
      hips.rotation.z = 0;
      const [ax, ay, toe] = i ? rig.r : rig.l;
      const f = ax - rig.x; // forward
      const u = ay - rig.y;
      const d = Math.max(Math.abs(THIGH - SHIN) + 0.02, Math.min(THIGH + SHIN - 0.001, Math.hypot(f, u)));
      const toAnkle = Math.atan2(f, -u); // from straight down, forward positive
      const atHip = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
      const atKnee = Math.PI - Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN));
      legs[i].rotation.set(-(toAnkle + atHip), 0, 0);
      kn.shin.rotation.x = atKnee;
      kn.foot.rotation.x = -toe + toAnkle + atHip - atKnee;
    });
    if (animalTail) {
      animalTail.rotation.y = Math.sin(timeSec * 1.7 + phase) * 0.35 + stride * 0.2;
      animalTail.rotation.z = Math.sin(timeSec * 1.1 + phase) * 0.08;
    }
    if (braid) {
      // it hangs from behind the ear and stays on the chest when she turns her head
      braid.rotation.y = -headPivot.rotation.y * 0.8;
      braid.rotation.z = Math.sin(timeSec * 2.1 + phase) * 0.025 + stride * 0.05;
    }
    if (ponytail) {
      ponytail.rotation.z = Math.sin(timeSec * 2.6 + phase) * 0.12 + stride * 0.15 + lookYaw * -0.3;
      ponytail.rotation.x = Math.sin(timeSec * 1.9) * 0.05;
    }

    // Squash & stretch when a new pose lands; breathing lifts the chest a little
    let sq = 0;
    if (!same && poseAge < 0.45 && !rig) {
      sq = Math.sin(clamp01(poseAge / 0.45) * Math.PI * 2) * (1 - poseAge / 0.45) * 0.05;
    } else if (pose === 'celebrate') {
      sq = Math.sin(timeSec * 14.4) * 0.03;
    }
    const br = pose === 'frozen' ? 0.2 : 1;
    const H = look.height || 1; // (the old reset to 1 here silently dropped the per-look height)
    body.scale.set(H * (1 - sq * 0.6), H * (1 + sq + breath * 0.008 * br), H * (1 - sq * 0.6 + breath * 0.006 * br));

    torsoPivot.rotation.x = lerp(p0.torsoLean, p1.torsoLean, eTorso);
    torsoPivot.rotation.y = lerp(p0.torsoTwist, p1.torsoTwist, eTorso) + lookYaw * 0.25;
    torsoPivot.rotation.z = -shift * 0.026 * (1 - walking) + lerp(p0.side || 0, p1.side || 0, eTorso);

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

    if (rig) {
      torsoPivot.rotation.x = rig.lean - lookPitch * 0.12;
      headPivot.rotation.x += -rig.lean * 0.7 - lerp(p0.headNod, p1.headNod, eHead);
    }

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
    if (pose === 'wipe') {
      armR.shoulder.rotation.y += Math.sin(timeSec * 11) * 0.45;
      armR.shoulder.rotation.x += Math.cos(timeSec * 11) * 0.1;
    }
    if (walking > 0) {
      // Arms swing opposite to the legs
      armL.shoulder.rotation.x -= stride * 0.35;
      armR.shoulder.rotation.x += stride * 0.35;
    }

    if (pose === 'sip') {
      // the cup's rim comes to the mouth
      headPivot.updateWorldMatrix(true, false);
      _handW.set(0.03, HEAD_Y - 0.27, HEAD_R * 0.9 + 0.03).applyMatrix4(headPivot.matrixWorld);
      grab = { ...(grab || {}), r: { at: _handW.toArray(), w: clamp01(eSh) } };
    }
    if (map && map.open > 0.001) {
      // both hands stay on the edges of the map while it unfolds and turns (a little further out
      // while it turns, so its long side clears the clothes)
      paperMap.position.set(0, 0.25, 0.42 + 0.09 * Math.sin(Math.PI * map.flip));
      paperMap.updateWorldMatrix(true, false);
      const w = clamp01(map.open / 0.3);
      grab = {
        r: { at: paperMap.userData.grip(1, _handW).toArray(), w },
        l: { at: paperMap.userData.grip(-1, _handW).toArray(), w },
      };
    }
    if (pose === 'hurry') {
      armR.elbow.rotation.x += Math.sin(timeSec * 17) * 0.4;
      armL.elbow.rotation.x += Math.sin(timeSec * 17 + 0.6) * 0.4;
    }
    if (p0.headHand || p1.headHand) {
      headPivot.updateWorldMatrix(true, false);
      const [hx, hy, hz] = p1.headHand || p0.headHand;
      const dab = p1.headHand ? Math.sin(timeSec * 9) * 0.02 : 0;
      _handW.set(hx + dab, HEAD_Y + hy + dab, hz).applyMatrix4(headPivot.matrixWorld);
      grab = { ...(grab || {}), r: { at: _handW.toArray(), w: clamp01(p1.headHand ? eSh : 1 - eSh) } };
    }
    if (p0.hands || p1.hands) {
      torsoPivot.updateWorldMatrix(true, false);
      const sway = pose === 'tug_ring' ? Math.max(0, Math.sin(timeSec * 11)) * 0.05 : pose === 'brush_dress' ? Math.sin(timeSec * 13) * 0.05 : 0;
      for (const h of ['r', 'l']) {
        if (grab && grab[h]) continue;
        const [a, b] = [p0.hands?.[h], p1.hands?.[h]];
        if (!a && !b) continue;
        const k = clamp01(eSh);
        const p = a && b ? a.map((v, j) => lerp(v, b[j], k)) : b || a;
        _handW.set(p[0] * B.torso[0], p[1] * B.torso[1] + (h === 'r' || pose === 'brush_dress' ? sway : 0), p[2] * B.torso[2]);
        grab = { ...(grab || {}), [h]: { at: torsoPivot.localToWorld(_handW).toArray(), w: a && b ? 1 : b ? k : 1 - k } };
      }
    }
    if (B.armOut) {
      armL.shoulder.rotation.z -= B.armOut;
      armR.shoulder.rotation.z += B.armOut;
    }
    if (grab && grab.r === 'sack') {
      sackOnBack.updateWorldMatrix(true, false);
      grab = { ...grab, r: { at: sackOnBack.localToWorld(_handW.set(0, 0.03, 0.05)).toArray(), w: 1 } };
    }
    if (stash !== null && sackOpen) {
      torsoPivot.updateWorldMatrix(true, false);
      const at = (p) => torsoPivot.localToWorld(_handW.set(...p)).toArray();
      const [mx, my, mz] = STASH.mouth;
      grab = { l: { at: at([mx - 0.19, my, mz - 0.02]), w: 1 }, r: { at: at(_keyed(STASH.pR, stash)), w: _keyed(STASH.wR, stash) } };
    }
    if (ride && rideBike) {
      root.updateWorldMatrix(true, false);
      rideBike.updateWorldMatrix(true, false);
      const at = (s) => rideBike.localToWorld(_handW.set(BIKE.bar[0] - 0.02, BIKE.bar[1] + 0.02, s * BIKE.grip)).toArray();
      grab = { r: { at: at(1), w: 1 }, l: { at: at(-1), w: 1 } };
    }
    if (nL >= 1) {
      // Several jackets on: the arms can't hang straight any more
      const bulk = Math.min(3, nL) * 0.11;
      armL.shoulder.rotation.z -= bulk;
      armR.shoulder.rotation.z += bulk;
    }
    if (donning >= 0) {
      torsoPivot.rotation.x += _keyed(DON.lean, du);
      torsoPivot.rotation.y += _keyed(DON.twist, du);
      headPivot.rotation.x += _keyed(DON.nod, du);
      headPivot.rotation.y += _keyed(DON.yaw, du);
      hips.position.y += _keyed(DON.lift, du);
      torsoPivot.updateWorldMatrix(true, false);
      const toW = (p) => torsoPivot.localToWorld(_handW.set(...p)).toArray();
      grab = {
        r: { at: toW(_keyed(DON.pR, du)), w: _keyed(DON.wR, du) },
        l: du >= 0.24 ? { at: toW(_keyed(DON.pL, du)), w: _keyed(DON.wL, du) } : null,
      };
    }
    if (hatting >= 0) {
      headPivot.rotation.x += _keyed(HAT.nod, hu);
      headPivot.updateWorldMatrix(true, false);
      const h = hatMeshes[hatting];
      // grip: the hat's rim while carrying it, then the sides of the head (ear level) to tug it down
      const rimY = hatting === 0 ? HEAD_R * 0.4 : -0.08;
      let pR = [0.47, HEAD_Y + 0.06, 0.05];
      if (hu < 0.44) pR = [h.position.x + 0.22, h.position.y + rimY, h.position.z + 0.05];
      else if (hu < 0.62) pR = _keyed(HAT.flick, hu).map((v, j) => v + (j === 1 ? HEAD_Y : 0)); // follow-through of the throw
      const toW = (p) => headPivot.localToWorld(_handW.set(...p)).toArray();
      grab = {
        r: { at: toW(pR), w: _keyed(HAT.wR, hu) },
        l: { at: toW([-0.47, HEAD_Y + 0.06, 0.05]), w: _keyed(HAT.wL, hu) },
      };
    }
    if (grab) {
      // The hand really goes to the thing it holds: two-bone IK over the pose, elbow kept low
      torsoPivot.updateWorldMatrix(true, false);
      for (const [arm, g1] of [[armR, grab.r], [armL, grab.l]]) {
        if (!g1 || !(g1.w > 0)) continue;
        torsoPivot.worldToLocal(_ikTo.set(...g1.at)).sub(arm.shoulder.position);
        const d = Math.min(2 * ARM - 0.002, Math.max(0.12, _ikTo.length()));
        const bend = -2 * Math.acos(d / (2 * ARM));
        _ikFrom.set(0, -ARM - ARM * Math.cos(bend), -ARM * Math.sin(bend)).normalize();
        _ikQ.setFromUnitVectors(_ikFrom, _ikTo.normalize());
        arm.shoulder.quaternion.slerp(_ikQ, g1.w);
        arm.elbow.rotation.x = lerp(arm.elbow.rotation.x, bend, g1.w);
      }
    }

    // Folded arms: short cartoon arms do not reach round the chest, so the forearms stretch a little
    const fold = lerp(p0.fold || 0, p1.fold || 0, clamp01(eSh));
    for (const [arm, s] of [[armR, 1], [armL, -1]]) {
      arm.elbow.rotation.set(arm.elbow.rotation.x, 0, 0);
      arm.elbow.scale.y = arm.hand.scale.y = 1;
      if (fold < 0.001) continue;
      _ikTo.set(s * 0.3, -0.88, s > 0 ? 0.36 : 0.44).normalize(); // upper arm
      _ikQ.setFromUnitVectors(_down, _ikTo);
      const el = _handW.copy(_ikTo).multiplyScalar(ARM).add(arm.shoulder.position);
      const to = _ikFrom.set(-s * 0.13 * B.torso[0], (s > 0 ? 0.35 : 0.42) * B.torso[1], (s > 0 ? 0.25 : 0.3) * B.torso[2]).sub(el);
      const len = to.length();
      _ikQ2.copy(_ikQ).invert();
      _ikQ3.setFromUnitVectors(_down, to.normalize().applyQuaternion(_ikQ2));
      arm.shoulder.quaternion.slerp(_ikQ, fold);
      arm.elbow.quaternion.slerp(_ikQ3, fold);
      arm.elbow.scale.y = lerp(1, len / ARM, fold);
      arm.hand.scale.y = 1 / arm.elbow.scale.y;
    }

    if (map && map.open > 0.001 && map.open < 0.3) {
      // folded small, it stays in the right hand on its way from or to the pocket
      armR.hand.getWorldPosition(_handW);
      const hand = torsoPivot.worldToLocal(_handW).clone();
      const grip = torsoPivot.worldToLocal(paperMap.userData.grip(1, _handW));
      paperMap.position.add(hand.sub(grip));
    }

    root.updateWorldMatrix(true, true);
    for (const k of ['cup_empty', 'iced_cup']) {
      if (held[k].visible) keepUpright(armR, held[k], pose === 'sip' ? -0.5 * clamp01(eSh) : 0);
      if (heldL[k].visible) keepUpright(armL, heldL[k]);
    }
    if (look.party) {
      for (const k of ['ring_box', 'ring_box_empty', 'ring', 'photo_phone']) if (held[k].visible) keepUpright(armR, held[k]);
      if (heldL.palm.visible) {
        // the palm faces its owner; a big flat hand in place of the round one
        keepUpright(armL, heldL.palm);
        heldL.palm.position.set(0, 0.02, -0.075).applyQuaternion(_qHand); // in front of the round hand
        heldL.palm.quaternion.multiply(_qTip.setFromAxisAngle(_yAxis, Math.PI + 0.55));
      }
      if (heldL.glasses.visible) keepUpright(armL, heldL.glasses);
      if (heldL.photo_phone.visible) {
        keepUpright(armL, heldL.photo_phone); // the screen looks at its owner
        heldL.photo_phone.quaternion.multiply(_qTip.setFromAxisAngle(_yAxis, Math.PI + 0.35));
      }
      if (ringOn) {
        keepUpright(armL, fingerRing);
        fingerRing.position.set(0, 0, 0);
      }
      if (held.bouquet.visible) keepUpright(armR, held.bouquet);
    }
    if (look.xmas) {
      if (held.milk.visible) keepUpright(armR, held.milk, pose === 'sip' ? -0.5 * clamp01(eSh) : 0);
      for (const [arm, item] of [[armL, heldL.milk], [armR, held.necklace], [armR, held.price_tag], [armR, held.teddy], [armL, heldL.teddy]]) {
        if (item.visible) keepUpright(arm, item);
      }
      // drawn out of the box pearl by pearl, not hanging at full length from the first moment
      held.necklace.scale.y = 1.05 * Math.max(0.1, clamp01((holdAge - 0.06) / 0.36));
    }

    // A blink right as a new pose starts reads as a thought changing
    const poseBlink = !same && poseAge > 0.02 && poseAge < 0.17 ? 1 - Math.abs(poseAge - 0.095) / 0.075 : 0;
    applyEmotion(emotion, timeSec, speaking, talkLevel, Math.max(0, poseBlink), smileK, glint);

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

  // `height` places eyes and cameras: 1 = the standard figure, whose eyes sit 1.72 m up
  const height = look.build ? ((look.height || 1) * (HIP + 0.64 * B.torso[1] + 0.28 * B.head)) / 1.72 : look.height || 1;
  return { root, update, height };
}
