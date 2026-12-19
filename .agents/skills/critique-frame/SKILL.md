---
name: critique-frame
description: Visually inspect rendered 9:16 contact sheets and verify typography, safe zones, 3D framing, and audio sync before shipping a short video.
---

# Critique Frame Skill

After every render (`scripts/render_short.py`), inspect `output/<episode>/contact_sheet.jpg` using image inspection before approving the clip.

## Visual QA Checklist
1. **9:16 Safe Zones:** Verify no title, comparison card, or subtitle crosses into the bottom `17%` (TikTok/Shorts caption area) or right-side icon rail (`x > 88%` in lower half).
2. **Zero Text Overlap:** Confirm HUD cards never cover Stickman faces/eyes and subtitle lines never collide with comparison cards.
3. **Vietnamese Diacritics & English Spelling:** Check every accent mark (`ă, â, đ, ê, ô, ơ, ư`) renders sharply without broken fallback glyphs.
4. **3D Framing & Contrast:** Characters sit centered cleanly above cards, silhouettes pop from the background via rim light, no geometry clipping (limbs inside desk/head).
5. **Pacing & Audio:** Verify via `ffprobe` that audio stream is present, normalized (~`-16 LUFS`), duration matches visual end cleanly, and no frozen frames exist.

## Common 3D faults (seen in S06, check every render)
Scrub the video, not only the contact sheet: most of these only show while things move.
Tile 6 consecutive frames of a suspect spot (`ffmpeg -ss <t> -i final.mp4 -vf "crop=...,tile=6x1" -frames:v 1 strip.png`).

1. **Flicker or stripes on trim (z-fighting):** two faces in the same plane, e.g. a wainscot ending flush with a door casing, or a casing overlapping the opening's own faces. Shadows are not the cause if it stays with `keyLight.castShadow = false` (via `window.__debugScene()`). Fix: end trims *inside* the piece they meet, keep faces ≥ 2 cm apart. The ink outline hull grows with camera distance (`uWidth × depth`, about 1.3 cm at 4 m), so a box next to an opening gets `outline: 0`, and a door leaf stays 2 cm short of each jamb.
2. **Big head through a door frame:** the walk planner only knows `body_radius` (0.24 m), but a head is about 0.9 m wide and a door 1.0 m. Route the walker with `via: [[x_before, door_mid], [x_door, door_mid]]` so it enters straight through the middle (check with `window.__debugActors()`).
3. **Hands through doors and walls:** a reaching pose (`shove`, `present`, `arms_out`) puts the hand centre about 0.6 to 0.7 m from the body, and `bump_at` adds about 5 cm. Hand surface = centre + 0.072. Measure hand spheres in `__debugScene()` at each bump time and stand the character back until they only touch the surface.
4. **Heads inside each other:** keep head centres ≥ 0.95 m apart while two people pass or stand together. Move the one who is not walking out of the lane.
5. **Camera in a head, through a wall or above a lintel:** cameras need 2.5 to 4 m from a head. A camera following through a doorway must stay under the door height (2.45 m in `nyc_walkup`) or cut instead.
6. **Back of the head where a face is wanted:** `look` overrides the body turn. Give `face`/`face_to` toward the camera and time `look` keys so the turn ends before the cut.
7. **Close-up too tight:** at under about 2.5 m, the 0.9 m head fills a 9:16 frame. In a small room, shoot from outside through a one-sided wall, or from across the street with a long lens (`fov` 14 to 24) through the window.
8. **Only hair visible when someone talks to a partner:** cheat the body toward the camera (`face` in radians) and point `look` between the partner and the camera, e.g. `[x, 1.75, z]`. If the head turns all the way to the partner, the camera sees hair.
9. **Stiff motion:** don't hold one pose for a whole beat. Change it with the words: `"pose": [[0, "idle"], [2.0, "reach"], [2.45, "yank"]]`. `hold` takes the same keys, e.g. a prop that appears in the hand at 2.75 s.
10. **Wide poses beside a window or door frame:** `frozen` and `arms_out` put a hand through the casing even when the body stands clear. Scan every hand against every box over the whole episode, not only where a hand is meant to touch something. Near a frame use a compact pose such as `show_item`.
11. **Feet sunk into steps:** the leading foot is ahead of the body, so `heightAt` on stairs must look about 0.3 m ahead.
12. **Moving someone between shots:** a new `x`/`z` after a cut makes the character walk and turn away. Move them in the previous beat, while they are off screen.
13. **Hiding someone another character faces:** `face_to`/`look` aimed at a `hidden` character loses its target, and the face turns away from the camera. Give the visible one a numeric `face`. Preview the beats on both sides of every beat you edit.
14. **Missing hair:** big hair (Linda's curls reach about 0.6 m from the head centre) sinks into wall cabinets, open door leaves and door casings, and a tight frame cuts the top off. Test head and hair vertices against every box of the set, project the top of the hair to the screen (NDC y must stay under 1), and fix both before rendering. Only a deliberate punch-in may crop hair.
15. **Prop moves with no hand on it:** poses only aim roughly (the window handle broke off while the nearest hand was 25 cm away). Use `grab` so the hand is on the prop before it moves or breaks, let the prop give a little under the hand, and measure the hand-to-prop distance on every frame (must stay under the glove radius, 0.072).
