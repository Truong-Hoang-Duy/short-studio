---
name: shot-director
description: Direct cinematic camera framing, comedy timing, beat pacing, and 9:16 safe-zone layout for viral OPIc short videos.
---

# Shot Director Skill

Use this skill when writing episode JSON scripts (`episodes/*.json`) or adding camera presets in `engine/cameraDirector.js`.

## Pacing & Hook Rules
- **0.0–3.5s Hook:** Start mid-action with a relatable exam mishap or cringe Vietlish sentence. Zero "Hello everyone" intros.
- **Beat length:** Keep each beat between `2.2s` and `5.5s`. Change either the camera angle, lighting mood, or 3D prop on every beat.
- **Audio leads visuals:** Let TTS audio determine exact beat durations (`render_short.py` measures every clip with `ffprobe`), plus tight comedy pauses (`0.18s–0.35s`) before punchlines.
- **Speakers are characters:** `voice_lines[].speaker` is a character id from `cast/characters.json` or the episode's `"cast"` (README §4). Run `python scripts/voices.py check <episode>` after writing; fix every `[WARN]` (characters with a Multilingual voice need full Vietnamese sentences, English on its own line).

## Camera Preset Grammar
- `establishing`: Wide two-shot across the exam desk/cafe table, gentle slow push-in.
- `learner_closeup`: Tight medium-closeup on learner Stickman as they deliver a confident (or wrong) line.
- `examiner_reaction`: Quick cut to examiner Stickman with slight zoom-in for deadpan confusion or approval.
- `comic_shock`: Fast punch-in + subtle dutch tilt + camera shake paired with `buzzer` SFX.
- `upgrade_hero`: Low-angle heroic dolly-in on learner with bright emerald/gold lighting and floating lightbulb (`ding` SFX).
- `outro_orbit`: Gentle celebratory orbit pullback leaving clean center space for the summary card and OPIc Practice CTA.

## Brand Copy Guardrails (OPIc Practice)
- Never use `"AI"`, `"trí tuệ nhân tạo"`, or `"AI가"` in learner-facing text or voiceover.
- Never claim `"đề thi thật"`, `"phòng thi thật"`, `"kết quả thật"`, `"real exam"`, or `"real results"`.
- Never use `&` in Vietnamese copy (use `"và"` or a comma).
