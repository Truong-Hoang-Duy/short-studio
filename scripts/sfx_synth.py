"""Pure-Python procedural SFX & background groove synthesizer (100% copyright-free).

Generates crisp 48kHz mono WAV files for short-video comedic timing and subtle lo-fi bed.
"""
from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path
from typing import Callable

SAMPLE_RATE = 48000


def _write_wav(path: Path, samples: list[float]) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))
    return path


def _gen_samples(dur: float, fn: Callable[[float, float], float]) -> list[float]:
    n = int(dur * SAMPLE_RATE)
    return [fn(i / SAMPLE_RATE, i / max(1, n - 1)) for i in range(n)]


def synth_pop(t: float, p: float) -> float:
    freq = 320.0 + 540.0 * math.exp(-t * 28.0)
    env = math.sin(min(1.0, t / 0.008) * math.pi / 2) * math.exp(-t * 22.0)
    return 0.55 * env * math.sin(2 * math.pi * freq * t)


def synth_buzzer(t: float, p: float) -> float:
    # Playful two-pulse game-show "eh-eh!" buzzer (punchy, never ear-piercing)
    if t < 0.17:
        lt = t
        base = 175.0
    elif t < 0.23:
        return 0.0
    else:
        lt = t - 0.23
        base = 148.0
    env = math.sin(min(1.0, lt / 0.01) * math.pi / 2) * math.exp(-lt * 5.8)
    sig = (
        0.55 * math.sin(2 * math.pi * base * lt)
        + 0.30 * math.sin(2 * math.pi * base * 2.0 * lt)
        + 0.18 * math.sin(2 * math.pi * base * 3.0 * lt)
        + 0.10 * math.sin(2 * math.pi * base * 1.41 * lt)
    )
    return 0.52 * env * sig


def synth_boing(t: float, p: float) -> float:
    # Cartoon spring boing for clown nose / comic gag
    wobble = 1.0 + 0.22 * math.sin(2 * math.pi * 16.0 * t)
    freq = (180.0 + 340.0 * (1.0 - math.exp(-t * 10.0))) * wobble
    env = math.sin(min(1.0, t / 0.01) * math.pi / 2) * math.exp(-t * 4.8)
    return 0.58 * env * math.sin(2 * math.pi * freq * t)


def synth_ding(t: float, p: float) -> float:
    # Bright lightbulb major-chord sparkle chime
    env = math.sin(min(1.0, t / 0.006) * math.pi / 2) * math.exp(-t * 4.2)
    s = (
        0.55 * math.sin(2 * math.pi * 1046.5 * t)
        + 0.32 * math.sin(2 * math.pi * 1318.5 * t)
        + 0.24 * math.sin(2 * math.pi * 1568.0 * t)
        + 0.14 * math.sin(2 * math.pi * 2093.0 * t)
    )
    return 0.48 * env * s


def synth_levelup(t: float, p: float) -> float:
    # Crisp ascending 4-note arpeggio (C5 -> E5 -> G5 -> C6)
    notes = [(0.0, 523.25), (0.09, 659.25), (0.18, 783.99), (0.28, 1046.5)]
    out = 0.0
    for start, freq in notes:
        if t >= start:
            lt = t - start
            env = math.sin(min(1.0, lt / 0.006) * math.pi / 2) * math.exp(-lt * 6.0)
            out += env * (0.65 * math.sin(2 * math.pi * freq * lt) + 0.25 * math.sin(4 * math.pi * freq * lt))
    return 0.42 * out


def synth_whoosh(t: float, p: float) -> float:
    # Smooth deterministic bandpass-like transition swoosh
    env = math.sin(math.pi * p) ** 1.6
    rng = random.Random(int(t * SAMPLE_RATE) * 2654435761 & 0xFFFFFFFF)
    noise = rng.uniform(-1.0, 1.0)
    tone = math.sin(2 * math.pi * (160.0 + 420.0 * p) * t)
    return 0.22 * env * (0.65 * noise + 0.35 * tone)


def gen_snore(dur: float = 1.7) -> list[float]:
    """Cartoon snore: raspy low inhale (pulsed, low-passed noise) then a soft falling whistle."""
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(20261211)
    out: list[float] = []
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        v = 0.0
        if t < 0.95:
            p = t / 0.95
            env = math.sin(math.pi * p) ** 0.8
            lp += 0.08 * (rng.uniform(-1.0, 1.0) - lp)
            rasp = 0.5 + 0.5 * math.sin(2 * math.pi * 38.0 * t)
            growl = math.sin(2 * math.pi * 72.0 * t)
            v = 0.9 * env * (lp * 2.2 * rasp + 0.35 * growl * rasp)
        elif t > 1.05:
            lt = t - 1.05
            p = lt / (dur - 1.05)
            env = math.sin(math.pi * min(1.0, p)) ** 1.2
            freq = 980.0 - 420.0 * p
            v = 0.32 * env * math.sin(2 * math.pi * freq * lt + 0.4 * math.sin(2 * math.pi * 6 * lt))
        out.append(0.6 * v)
    return out


def ensure_sfx_pack(cache_dir: Path) -> dict[str, Path]:
    specs = {
        "pop": (0.20, synth_pop),
        "buzzer": (0.58, synth_buzzer),
        "boing": (0.52, synth_boing),
        "ding": (0.72, synth_ding),
        "levelup": (0.85, synth_levelup),
        "whoosh": (0.30, synth_whoosh),
    }
    paths: dict[str, Path] = {}
    for name, (dur, fn) in specs.items():
        p = cache_dir / f"sfx_{name}.wav"
        if not p.exists():
            _write_wav(p, _gen_samples(dur, fn))
        paths[name] = p
    snore = cache_dir / "sfx_snore.wav"
    if not snore.exists():
        _write_wav(snore, gen_snore())
    paths["snore"] = snore
    return paths


def ensure_bgm_bed(cache_dir: Path, duration_sec: float) -> Path:
    """Generates an upbeat, subtle marimba-like studio background groove."""
    dur = max(5.0, math.ceil(duration_sec + 1.0))
    out_path = cache_dir / f"bgm_upbeat_{int(dur)}s.wav"
    if out_path.exists():
        return out_path

    # Cheerful 116 BPM chord-pluck loop (C -> G -> Am -> F)
    step_dur = 60.0 / 116.0 / 2.0  # eighth notes (~0.2586s)
    pattern = [
        # Bar 1 (C)
        (261.63, 130.81), (329.63, 0), (392.00, 0), (523.25, 0),
        (392.00, 130.81), (329.63, 0), (392.00, 0), (0, 0),
        # Bar 2 (G)
        (246.94, 98.00), (293.66, 0), (392.00, 0), (493.88, 0),
        (392.00, 98.00), (293.66, 0), (392.00, 0), (0, 0),
        # Bar 3 (Am)
        (220.00, 110.00), (261.63, 0), (329.63, 0), (440.00, 0),
        (329.63, 110.00), (261.63, 0), (329.63, 0), (0, 0),
        # Bar 4 (F)
        (174.61, 87.31), (220.00, 0), (261.63, 0), (349.23, 0),
        (261.63, 87.31), (329.63, 0), (293.66, 0), (0, 0),
    ]

    total_samples = int(dur * SAMPLE_RATE)
    buf = [0.0] * total_samples
    step_samples = int(step_dur * SAMPLE_RATE)
    total_steps = int(dur / step_dur) + 1

    for step_idx in range(total_steps):
        pluck_f, bass_f = pattern[step_idx % len(pattern)]
        base_i = step_idx * step_samples
        if pluck_f > 0:
            note_len = int(0.28 * SAMPLE_RATE)
            for k in range(note_len):
                idx = base_i + k
                if idx >= total_samples:
                    break
                lt = k / SAMPLE_RATE
                env = math.sin(min(1.0, lt / 0.008) * math.pi / 2) * math.exp(-lt * 11.0)
                buf[idx] += 0.24 * env * (
                    math.sin(2 * math.pi * pluck_f * lt)
                    + 0.22 * math.sin(4 * math.pi * pluck_f * lt)
                )
        if bass_f > 0:
            bass_len = int(0.45 * SAMPLE_RATE)
            for k in range(bass_len):
                idx = base_i + k
                if idx >= total_samples:
                    break
                lt = k / SAMPLE_RATE
                env = math.sin(min(1.0, lt / 0.015) * math.pi / 2) * math.exp(-lt * 5.2)
                buf[idx] += 0.20 * env * math.sin(2 * math.pi * bass_f * lt)

    # Gentle fade-in and fade-out
    fade_in = int(0.4 * SAMPLE_RATE)
    fade_out = int(1.0 * SAMPLE_RATE)
    for i in range(min(fade_in, total_samples)):
        buf[i] *= i / max(1, fade_in)
    for i in range(min(fade_out, total_samples)):
        buf[total_samples - 1 - i] *= i / max(1, fade_out)

    return _write_wav(out_path, buf)
