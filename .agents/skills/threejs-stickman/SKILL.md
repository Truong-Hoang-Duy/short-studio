---
name: threejs-stickman
description: Build and extend procedural 3D Stickman characters, expressive facial rigs, and comedic props in Three.js for 9:16 OPIc short videos.
---

# Three.js Stickman Scene Skill

Use this skill whenever creating or customizing 3D scenes inside `shorts-studio/engine/`.

## Core Principles
1. **Deterministic rendering only:** Every animation, idle bob, lip movement, prop bounce, confetti particle, and camera move MUST be computed purely from `(timeSec, beatProgress, beatLocalTime)`. Never depend on `Date.now()`, `Math.random()` inside the render loop, or frame-delta accumulation — use seeded deterministic math (`Math.sin`, hash helpers) so frame `N` renders identically every time.
2. **Silhouette clarity on mobile (`9:16`):**
   - Characters must be readable on a 5-inch phone screen: oversized skin-tone head (`radius ~0.44`), cel-shaded `toonMat` + ink outline from `engine/toon.js` (never glossy/metallic), dot eyes with lids and thick animated eyebrows.
   - Give each character 1 signature colored accessory (e.g., sky-blue tie/headphones for learner, indigo glasses/clipboard for examiner) so viewers tell them apart in 0.2 seconds.
3. **Warm café lighting, no tone mapping:**
   - Hemisphere fill + one shadow-casting key light; mood is a tinted point light (red alarm / gold), not a background colour swap. Outlines do the silhouette work.
4. **Expressive poses via named presets:**
   - Support reusable poses (`idle`, `confident_talk`, `awkward_sweat`, `shocked`, `facepalm`, `eureka`, `celebrate`, `examiner_listen`, `examiner_confused`, `examiner_impressed`) with smooth interpolation between beats.
5. **Comic props sell the joke:**
   - Always reinforce the English misconception visually in 3D (e.g., floating red clown nose / giant `?` marks for `funny` vs `fun`; floating glowing lightbulb + rising gold stars for `IH/AL`).
6. **Set building without flicker:** never let two faces share a plane (end trims inside the casing they meet, ≥ 2 cm gaps). Boxes beside openings get `outline: 0`, because the outline hull grows with distance. Walls are one-sided `face()` planes that never cast shadows. See `critique-frame` "Common 3D faults".
7. **Motion that follows the words:** `pose` and `hold` take timelines `[[t, name], ...]` (seconds into the beat). Before the first key, the previous beat's value holds. Walkers round the corners of a planned path, because heading follows the chord 0.3 m behind to 0.4 m ahead. A voice line can wait for an action with `"at": 3.35` (seconds into the beat).
8. **Hands that really hold things:** `"grab": {"from": 1.7, "to": 2.75, "r": "window_handle"}` on an actor pins that hand (`r`/`l`) to a set's moving grip point (`grips(beat, t)` in the set file) over the current pose. End it when `hold` puts the prop in the same hand.
