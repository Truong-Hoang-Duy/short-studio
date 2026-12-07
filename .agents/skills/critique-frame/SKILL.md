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
