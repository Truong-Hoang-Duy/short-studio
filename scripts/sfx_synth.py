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


# --- K-drama pack -----------------------------------------------------------


def _piano(freq: float, lt: float, decay: float = 2.6) -> float:
    """Soft piano-ish note: fast attack, a few decaying harmonics, slight detune shimmer."""
    if lt < 0:
        return 0.0
    env = math.sin(min(1.0, lt / 0.004) * math.pi / 2) * math.exp(-lt * decay)
    return env * (
        0.62 * math.sin(2 * math.pi * freq * lt)
        + 0.22 * math.sin(2 * math.pi * freq * 2.001 * lt) * math.exp(-lt * 2.0)
        + 0.1 * math.sin(2 * math.pi * freq * 3.003 * lt) * math.exp(-lt * 3.5)
        + 0.06 * math.sin(2 * math.pi * freq * 0.998 * lt)
    )


def synth_drama_piano(t: float, p: float) -> float:
    # Rising Fmaj7 arpeggio that lands on a soft high C: the "confession" cue
    notes = [(0.0, 174.61), (0.16, 261.63), (0.32, 329.63), (0.48, 440.0), (0.64, 523.25), (0.9, 659.25)]
    return 0.42 * sum(_piano(f, t - s, 2.2) for s, f in notes)


def synth_record_scratch(t: float, p: float) -> float:
    # Needle dragged back then forward: two noisy pitch sweeps
    rng = random.Random(int(t * SAMPLE_RATE) * 2246822519 & 0xFFFFFFFF)
    noise = rng.uniform(-1.0, 1.0)
    if t < 0.22:
        lt = t / 0.22
        f = 900 - 700 * lt
    else:
        lt = min(1.0, (t - 0.22) / 0.2)
        f = 300 + 1100 * lt
    env = math.sin(math.pi * min(1.0, p * 1.05)) ** 0.6
    return 0.5 * env * (0.55 * math.sin(2 * math.pi * f * t) * (0.6 + 0.4 * noise) + 0.25 * noise)


def synth_zoom_hit(t: float, p: float) -> float:
    # Low "dun" impact for a snap zoom: thump + short dark string stab
    thump = math.sin(2 * math.pi * (55 + 90 * math.exp(-t * 30)) * t) * math.exp(-t * 9)
    stab = sum(math.sin(2 * math.pi * f * t) for f in (110.0, 130.81, 164.81)) * math.exp(-t * 5) / 3
    env = math.sin(min(1.0, t / 0.004) * math.pi / 2)
    return 0.62 * env * (0.7 * thump + 0.45 * stab)


def synth_heart_crack(t: float, p: float) -> float:
    # Glassy crack: bright noise burst + two falling pings
    rng = random.Random(int(t * SAMPLE_RATE) * 3266489917 & 0xFFFFFFFF)
    burst = rng.uniform(-1.0, 1.0) * math.exp(-t * 38)
    ping = sum(
        math.sin(2 * math.pi * (f - 600 * t) * t) * math.exp(-t * 7) for f in (2350.0, 3120.0)
    ) / 2
    return 0.5 * (0.7 * burst + 0.45 * ping)


def synth_sparkle(t: float, p: float) -> float:
    # Twinkling chime run
    notes = [(0.0, 2093.0), (0.06, 2637.0), (0.12, 3136.0), (0.18, 4186.0)]
    out = 0.0
    for s, f in notes:
        lt = t - s
        if lt >= 0:
            out += math.sin(2 * math.pi * f * lt) * math.exp(-lt * 9) * math.sin(min(1.0, lt / 0.003) * math.pi / 2)
    return 0.22 * out


def gen_crickets(dur: float = 2.6) -> list[float]:
    """Awkward-silence crickets: trains of short 4.6 kHz chirps from two 'crickets'."""
    out: list[float] = []
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.0
        for period, offset, f, amp in ((0.62, 0.0, 4600.0, 1.0), (0.81, 0.29, 4200.0, 0.6)):
            lt = (t + offset) % period
            if lt < 0.16:
                pulse = 0.5 - 0.5 * math.cos(2 * math.pi * min(1.0, (lt % 0.04) / 0.04))
                v += amp * pulse * math.sin(2 * math.pi * f * t)
        fade = min(1.0, t / 0.2, (dur - t) / 0.4)
        out.append(0.16 * v * fade)
    return out


def gen_plane(dur: float = 3.4) -> list[float]:
    """Jet passing overhead: filtered noise rumble swelling and fading, slight pitch drop."""
    rnd = random.Random(7)
    out: list[float] = []
    lp1 = lp2 = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        p = t / dur
        n = rnd.uniform(-1, 1)
        a = 0.02 + 0.03 * (1 - p)  # opens up as it comes close, darker as it leaves
        lp1 += a * (n - lp1)
        lp2 += 0.05 * (lp1 - lp2)
        env = math.sin(math.pi * min(1.0, p)) ** 1.5
        whine = 0.05 * math.sin(2 * math.pi * (1900 - 500 * p) * t) * env
        out.append((lp2 * 5.5 + whine) * env * 0.9)
    return out


def gen_steps(dur: float = 2.4, step: float = 0.29, seed: int = 3) -> list[float]:
    """Footsteps on concrete stairs: short low thumps with a little scuff."""
    rnd = random.Random(seed)
    out = [0.0] * int(dur * SAMPLE_RATE)
    k = 0
    t0 = 0.02
    while t0 < dur - 0.1:
        i0 = int(t0 * SAMPLE_RATE)
        amp = 0.5 if k % 2 == 0 else 0.4
        for j in range(int(0.12 * SAMPLE_RATE)):
            idx = i0 + j
            if idx >= len(out):
                break
            lt = j / SAMPLE_RATE
            thump = math.sin(2 * math.pi * (95 + 60 * math.exp(-lt * 40)) * lt) * math.exp(-lt * 38)
            scuff = rnd.uniform(-1, 1) * math.exp(-lt * 70) * 0.25
            out[idx] += amp * (thump + scuff)
        t0 += step * rnd.uniform(0.92, 1.08)
        k += 1
    return out


def synth_keypad_ok(t: float, p: float) -> float:
    """Digital door lock: four quick key beeps, then the two-note 'open' chime."""
    v = 0.0
    for i in range(4):
        lt = t - i * 0.11
        if 0 <= lt < 0.06:
            v += 0.3 * math.sin(2 * math.pi * 1760 * lt) * (1 - lt / 0.06)
    for at, f in ((0.52, 1318.5), (0.66, 1568.0)):
        lt = t - at
        if lt >= 0:
            v += 0.3 * math.sin(2 * math.pi * f * lt) * math.exp(-lt * 9)
    return v


def synth_door(t: float, p: float) -> float:
    """Steel door opening: latch click, then a short creak."""
    v = 0.0
    if t < 0.03:
        v += 0.6 * math.sin(2 * math.pi * 2400 * t) * (1 - t / 0.03)
    lt = t - 0.08
    if lt > 0:
        f = 210 + 90 * math.sin(lt * 9) + 40 * math.sin(lt * 31)
        saw = 2 * ((f * lt) % 1.0) - 1
        v += 0.22 * saw * math.sin(math.pi * min(1.0, lt / 0.5)) * math.exp(-lt * 1.4)
    return v


def synth_brand_sting(t: float, p: float) -> float:
    """Short bright logo sting: rising arpeggio C-E-G-C with a soft shimmer."""
    v = 0.0
    for i, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        lt = t - i * 0.075
        if lt >= 0:
            v += 0.2 * _piano(f, lt, 3.0)
    v += 0.04 * math.sin(2 * math.pi * 2093 * t) * math.sin(math.pi * min(1.0, t / 1.2)) * (1 if t < 1.2 else 0)
    return v


def gen_steam(dur: float = 1.6) -> list[float]:
    """Broken espresso machine: a pop, then hissing steam that sputters out."""
    rnd = random.Random(11)
    out: list[float] = []
    hp_prev = 0.0
    lp = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        n = rnd.uniform(-1, 1)
        hp = n - hp_prev  # crude high-pass: hiss
        hp_prev = n
        lp += 0.35 * (hp - lp)
        sputter = 0.55 + 0.45 * math.sin(2 * math.pi * 9 * t) * math.sin(2 * math.pi * 2.3 * t)
        env = min(1.0, t / 0.05) * math.exp(-max(0.0, t - 0.5) * 2.2)
        bang = 0.7 * math.sin(2 * math.pi * 120 * t) * math.exp(-t * 28) if t < 0.2 else 0.0
        out.append(0.42 * lp * sputter * env + bang)
    return out


def synth_shop_bell(t: float, p: float) -> float:
    """Little brass bell over a shop door: two quick strikes ringing out."""
    v = 0.0
    for at, amp in ((0.0, 1.0), (0.13, 0.7)):
        lt = t - at
        if lt >= 0:
            for f, a in ((2637.0, 0.5), (3951.0, 0.3), (5274.0, 0.15)):
                v += amp * a * math.sin(2 * math.pi * f * lt) * math.exp(-lt * 6.5)
    return 0.32 * v


def gen_crash(dur: float = 0.9) -> list[float]:
    """Ceramic cup hitting the floor: a thud and a spray of bright shards."""
    rnd = random.Random(5)
    out = [0.0] * int(dur * SAMPLE_RATE)
    for j in range(int(0.12 * SAMPLE_RATE)):
        lt = j / SAMPLE_RATE
        out[j] += 0.6 * math.sin(2 * math.pi * 160 * lt) * math.exp(-lt * 30)
    for _ in range(18):
        t0 = rnd.uniform(0.0, 0.35) ** 1.6
        f = rnd.uniform(2500, 6500)
        amp = rnd.uniform(0.15, 0.4)
        i0 = int(t0 * SAMPLE_RATE)
        for j in range(int(0.08 * SAMPLE_RATE)):
            idx = i0 + j
            if idx >= len(out):
                break
            lt = j / SAMPLE_RATE
            out[idx] += amp * math.sin(2 * math.pi * f * lt) * math.exp(-lt * 55)
    peak = max(abs(v) for v in out) or 1.0
    return [0.8 * v / peak for v in out]


def gen_drip(dur: float = 2.0, every: float = 0.42) -> list[float]:
    """Coffee dripping through a phin filter: soft plinks."""
    out = [0.0] * int(dur * SAMPLE_RATE)
    t0 = 0.05
    k = 0
    while t0 < dur - 0.1:
        i0 = int(t0 * SAMPLE_RATE)
        f0 = 900 + 120 * (k % 3)
        for j in range(int(0.09 * SAMPLE_RATE)):
            idx = i0 + j
            if idx >= len(out):
                break
            lt = j / SAMPLE_RATE
            out[idx] += 0.3 * math.sin(2 * math.pi * (f0 + 1400 * lt * 10) * lt) * math.exp(-lt * 45)
        t0 += every
        k += 1
    return out


def gen_tape(dur: float = 0.7) -> list[float]:
    """Paper slapped onto glass, then a strip of tape pulled and pressed."""
    rnd = random.Random(9)
    out: list[float] = []
    lp = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.0
        if t < 0.08:
            v += 0.7 * rnd.uniform(-1, 1) * math.exp(-t * 60) + 0.4 * math.sin(2 * math.pi * 180 * t) * math.exp(-t * 40)
        lt = t - 0.28
        if 0 <= lt < 0.3:
            lp += 0.5 * (rnd.uniform(-1, 1) - lp)
            v += 0.25 * lp * (0.6 + 0.4 * math.sin(2 * math.pi * 60 * lt)) * math.sin(math.pi * lt / 0.3)
        out.append(0.78 * v)
    return out


def gen_zip(dur: float = 1.1) -> list[float]:
    """A zip pulled in jerks around a stuffed suitcase: fast ratchet clicks in three pulls."""
    rnd = random.Random(31)
    out: list[float] = []
    pulls = [(0.0, 0.28), (0.38, 0.62), (0.72, 1.02)]
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.0
        for a, b in pulls:
            if a <= t < b:
                u = (t - a) / (b - a)
                rate = 70 + 90 * u  # teeth per second speed up through each pull
                ph = (t - a) * rate
                tooth = ph - math.floor(ph)
                v += rnd.uniform(-1, 1) * math.exp(-tooth * 18) * math.sin(math.pi * u) ** 0.5
        out.append(0.6 * v)
    return out


def gen_rustle(dur: float = 0.6) -> list[float]:
    """Plastic wrapper crinkled in the hand (the noodle pack)."""
    rnd = random.Random(44)
    out: list[float] = []
    hp_prev = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        x = rnd.uniform(-1, 1)
        hp = x - hp_prev
        hp_prev = x
        crackle = 1.0 if rnd.random() < 0.02 else 0.25
        env = math.sin(math.pi * t / dur) ** 0.7
        out.append(0.45 * hp * crackle * env)
    return out


def gen_sigh(dur: float = 1.0) -> list[float]:
    """A tired group sigh: soft breathy noise falling in pitch."""
    rnd = random.Random(52)
    out: list[float] = []
    lp = bp = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        u = t / dur
        f = 900 - 500 * u  # breath colour falls
        a = min(1.0, 2 * math.pi * f / SAMPLE_RATE)
        lp += a * (rnd.uniform(-1, 1) - lp)
        bp += a * (lp - bp)
        env = math.sin(math.pi * min(1.0, u * 1.6)) if u < 0.3 else math.exp(-(u - 0.3) * 3.2)
        voice = 0.15 * math.sin(2 * math.pi * (190 - 60 * u) * t)
        out.append(1.6 * (bp + voice * 0.3) * env)
    return out


def gen_creak(dur: float = 0.75) -> list[float]:
    """Old floorboard under a step: a slow, rough wooden groan that bends in pitch."""
    rnd = random.Random(21)
    out: list[float] = []
    lp = 0.0
    phase = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        f = 150 + 70 * math.sin(t * 5.5) + 35 * math.sin(t * 17.0)
        phase += f / SAMPLE_RATE
        # stick-slip: bursts of friction at the groan's own rate
        grain = 0.5 + 0.5 * math.sin(2 * math.pi * phase)
        lp += 0.18 * (rnd.uniform(-1, 1) - lp)
        env = math.sin(math.pi * min(1.0, t / dur)) ** 0.8
        out.append(0.55 * env * (0.6 * (2 * (phase % 1.0) - 1) * grain + 0.5 * lp))
    return out


def synth_tick(t: float, p: float) -> float:
    """Wall clock in a quiet room: one woody tick, then a lower tock."""
    v = 0.0
    for at, freq, amp in ((0.0, 2100.0, 0.7), (0.25, 1500.0, 0.55)):
        lt = t - at
        if lt >= 0:
            v += amp * math.sin(2 * math.pi * freq * lt) * math.exp(-lt * 90)
            v += 0.5 * amp * math.sin(2 * math.pi * freq * 0.31 * lt) * math.exp(-lt * 60)
    return v


def gen_jingle(dur: float = 0.7) -> list[float]:
    """Coins and jewellery stirred by hand: a scatter of small metal pings."""
    rnd = random.Random(77)
    out = [0.0] * int(dur * SAMPLE_RATE)
    for _ in range(16):
        i0 = int(rnd.uniform(0.0, dur - 0.16) * SAMPLE_RATE)
        f = rnd.uniform(2600, 6800)
        amp = rnd.uniform(0.12, 0.4)
        for j in range(int(0.15 * SAMPLE_RATE)):
            lt = j / SAMPLE_RATE
            env = math.exp(-lt * 34) * min(1.0, lt / 0.002)
            out[i0 + j] += amp * env * (math.sin(2 * math.pi * f * lt) + 0.4 * math.sin(2 * math.pi * f * 1.51 * lt))
    peak = max(abs(v) for v in out) or 1.0
    return [0.7 * v / peak for v in out]


def synth_bells(t: float, p: float) -> float:
    """Sleigh bells: a shaken cluster of small high bells, five shakes."""
    v = 0.0
    for k in range(5):
        lt = t - k * 0.24
        if lt < 0:
            continue
        for freq, amp in ((3150.0, 0.3), (4020.0, 0.24), (5230.0, 0.16), (6110.0, 0.1)):
            v += amp * math.sin(2 * math.pi * (freq + 13 * k) * lt) * math.exp(-lt * 13) * min(1.0, lt / 0.004)
    return 0.6 * v


def gen_thud(dur: float = 0.45) -> list[float]:
    """Shoulder against a stuck wooden door: a dull thump and a short rattle of the frame."""
    rnd = random.Random(23)
    out: list[float] = []
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.8 * math.sin(2 * math.pi * (70 + 50 * math.exp(-t * 30)) * t) * math.exp(-t * 18)
        v += 0.35 * rnd.uniform(-1, 1) * math.exp(-t * 45)
        lt = t - 0.05
        if lt > 0:
            v += 0.12 * math.sin(2 * math.pi * 420 * lt) * math.exp(-lt * 22) * (1 if int(lt * 60) % 2 == 0 else 0.4)
        out.append(v)
    peak = max(abs(v) for v in out) or 1.0
    return [0.85 * v / peak for v in out]


def gen_firework(dur: float = 1.5) -> list[float]:
    """A shell going up far away: a short whistle, a deep boom, a crackle that dies away."""
    rnd = random.Random(57)
    pops = [(0.5 + rnd.random() * 0.8, 0.3 + rnd.random() * 0.7) for _ in range(42)]
    out: list[float] = []
    low = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        n = rnd.uniform(-1, 1)
        low += 0.06 * (n - low)
        v = 0.0
        if t < 0.3:
            f = 900 + 1500 * t
            v += 0.1 * math.sin(2 * math.pi * f * t) * math.sin(math.pi * t / 0.3)
        lt = t - 0.3
        if lt > 0:
            v += 0.9 * math.sin(2 * math.pi * (48 + 60 * math.exp(-lt * 22)) * lt) * math.exp(-lt * 6)
            v += 2.2 * low * math.exp(-lt * 7)
        for p0, amp in pops:
            pt = t - p0
            if 0 <= pt < 0.02:
                v += 0.22 * amp * n * math.exp(-pt * 260) * max(0.0, 1.45 - t)
        out.append(v)
    peak = max(abs(v) for v in out) or 1.0
    return [0.85 * v / peak for v in out]


def gen_ringback(dur: float = 1.1) -> list[float]:
    """What a caller hears while the other phone rings (US ringback, 440 + 480 Hz)."""
    out: list[float] = []
    n = int(dur * SAMPLE_RATE)
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.02, (dur - t) / 0.05)
        out.append(0.4 * env * (math.sin(2 * math.pi * 440 * t) + math.sin(2 * math.pi * 480 * t)))
    return out


def gen_snap(dur: float = 0.7) -> list[float]:
    """A brass handle tearing off a window: wood crack, metal clank, the screw tinkling down."""
    rnd = random.Random(41)
    out: list[float] = []
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.7 * rnd.uniform(-1, 1) * math.exp(-t * 70)
        v += 0.45 * math.sin(2 * math.pi * 1850 * t) * math.exp(-t * 26)
        v += 0.3 * math.sin(2 * math.pi * 2930 * t) * math.exp(-t * 34)
        for t0, f in ((0.22, 4200.0), (0.34, 4600.0), (0.43, 4400.0)):
            lt = t - t0
            if lt > 0:
                v += 0.22 * math.sin(2 * math.pi * f * lt) * math.exp(-lt * 40)
        out.append(v)
    peak = max(abs(v) for v in out) or 1.0
    return [0.85 * v / peak for v in out]


def gen_door_burst(dur: float = 1.0) -> list[float]:
    """Stuck door giving way: a crack, the hinge squeal, the door banging the wall."""
    rnd = random.Random(29)
    out: list[float] = []
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        v = 0.0
        if t < 0.06:
            v += 0.9 * rnd.uniform(-1, 1) * math.exp(-t * 60)
        lt = t - 0.04
        if 0 < lt < 0.4:
            f = 900 + 500 * math.sin(lt * 14)
            v += 0.16 * math.sin(2 * math.pi * f * lt) * math.sin(math.pi * lt / 0.4)
        bt = t - 0.42
        if bt > 0:
            v += 0.8 * math.sin(2 * math.pi * (80 + 60 * math.exp(-bt * 30)) * bt) * math.exp(-bt * 14)
            v += 0.3 * rnd.uniform(-1, 1) * math.exp(-bt * 40)
        out.append(v)
    peak = max(abs(v) for v in out) or 1.0
    return [0.85 * v / peak for v in out]


def gen_bulb_buzz(dur: float = 1.6) -> list[float]:
    """Failing light bulb: mains hum that cuts in and out with little ticks."""
    rnd = random.Random(31)
    out: list[float] = []
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        k = int(t * 15)
        on = 1.0 if random.Random(k * 7 + 3).random() > 0.42 else 0.1
        hum = math.sin(2 * math.pi * 120 * t) + 0.5 * math.sin(2 * math.pi * 240 * t) + 0.25 * math.sin(2 * math.pi * 360 * t)
        tick = 0.6 * rnd.uniform(-1, 1) * math.exp(-((t * 15) % 1.0) * 30)
        out.append(0.16 * on * hum + 0.12 * tick)
    return out


def gen_train(dur: float = 3.2) -> list[float]:
    """Elevated subway car going past: a low rumble that swells and fades, wheel clacks in pairs
    over the rail joints, and a thin squeal of steel."""
    rnd = random.Random(37)
    out: list[float] = []
    lp1 = lp2 = 0.0
    for i in range(int(dur * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        p = t / dur
        env = math.sin(math.pi * min(1.0, p)) ** 0.8
        n = rnd.uniform(-1, 1)
        lp1 += 0.035 * (n - lp1)
        lp2 += 0.06 * (lp1 - lp2)
        v = lp2 * 7.0 + 0.25 * math.sin(2 * math.pi * 46 * t) * (0.6 + 0.4 * math.sin(t * 9))
        ct = t % 0.42  # bogies over a joint: clack-clack
        for c0 in (0.0, 0.11):
            dt = ct - c0
            if 0 <= dt < 0.05:
                v += 0.55 * math.sin(2 * math.pi * 180 * dt) * math.exp(-dt * 80) + 0.25 * rnd.uniform(-1, 1) * math.exp(-dt * 120)
        v += 0.035 * math.sin(2 * math.pi * (2300 + 120 * math.sin(t * 3)) * t) * math.sin(math.pi * p) ** 3
        out.append(v * env)
    peak = max(abs(v) for v in out) or 1.0
    return [0.9 * v / peak for v in out]


def ensure_sfx_pack(cache_dir: Path) -> dict[str, Path]:
    specs = {
        "pop": (0.20, synth_pop),
        "buzzer": (0.58, synth_buzzer),
        "boing": (0.52, synth_boing),
        "ding": (0.72, synth_ding),
        "levelup": (0.85, synth_levelup),
        "whoosh": (0.30, synth_whoosh),
        "drama_piano": (2.4, synth_drama_piano),
        "record_scratch": (0.46, synth_record_scratch),
        "zoom_hit": (0.7, synth_zoom_hit),
        "heart_crack": (0.6, synth_heart_crack),
        "sparkle": (0.7, synth_sparkle),
        "keypad_ok": (1.1, synth_keypad_ok),
        "door": (0.9, synth_door),
        "brand_sting": (1.4, synth_brand_sting),
        "shop_bell": (0.9, synth_shop_bell),
        "tick": (0.45, synth_tick),
        "bells": (1.5, synth_bells),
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
    crickets = cache_dir / "sfx_crickets.wav"
    if not crickets.exists():
        _write_wav(crickets, gen_crickets())
    paths["crickets"] = crickets
    for name, gen in (("plane", gen_plane), ("steps", gen_steps), ("steam", gen_steam),
                      ("crash", gen_crash), ("drip", gen_drip), ("tape", gen_tape),
                      ("creak", gen_creak), ("thud", gen_thud), ("door_burst", gen_door_burst),
                      ("bulb_buzz", gen_bulb_buzz), ("train", gen_train), ("snap", gen_snap), ("ringback", gen_ringback),
                      ("zip", gen_zip), ("rustle", gen_rustle), ("jingle", gen_jingle), ("sigh", gen_sigh),
                      ("firework", gen_firework)):
        p = cache_dir / f"sfx_{name}.wav"
        if not p.exists():
            _write_wav(p, gen())
        paths[name] = p
    return paths


BGM_STYLES = ("upbeat", "romance")


def ensure_romance_bed(cache_dir: Path, duration_sec: float) -> Path:
    """Slow K-drama piano loop (Fmaj7 -> Em7 -> Dm7 -> Cmaj7) over a soft pad, 68 BPM."""
    dur = max(5.0, math.ceil(duration_sec + 1.0))
    out_path = cache_dir / f"bgm_romance_{int(dur)}s.wav"
    if out_path.exists():
        return out_path
    beat = 60.0 / 68.0
    chords = [
        (87.31, [174.61, 220.0, 261.63, 329.63]),  # Fmaj7
        (82.41, [164.81, 196.0, 246.94, 293.66]),  # Em7
        (73.42, [146.83, 174.61, 220.0, 261.63]),  # Dm7
        (65.41, [130.81, 164.81, 196.0, 246.94]),  # Cmaj7
    ]
    total = int(dur * SAMPLE_RATE)
    buf = [0.0] * total
    bar = beat * 4
    n_bars = int(dur / bar) + 1
    arp = [0, 1, 2, 3, 2, 1, 2, 3]  # eighth notes
    for b in range(n_bars):
        root, notes = chords[b % 4]
        t0 = b * bar
        events = [(t0, root, 0.32, 1.4)]
        for i, idx in enumerate(arp):
            events.append((t0 + i * beat / 2, notes[idx] * 2, 0.17, 2.4))
        for start, f, amp, decay in events:
            i0 = int(start * SAMPLE_RATE)
            n = int(min(2.2, dur - start) * SAMPLE_RATE)
            for k in range(max(0, n)):
                idx = i0 + k
                if idx >= total:
                    break
                buf[idx] += amp * _piano(f, k / SAMPLE_RATE, decay)
        # Soft pad under the bar
        i0 = int(t0 * SAMPLE_RATE)
        n = int(bar * SAMPLE_RATE)
        for k in range(n):
            idx = i0 + k
            if idx >= total:
                break
            lt = k / SAMPLE_RATE
            env = math.sin(math.pi * lt / bar) ** 0.7
            buf[idx] += 0.035 * env * sum(math.sin(2 * math.pi * f * lt) for f in notes)
    fade_in = int(0.6 * SAMPLE_RATE)
    fade_out = int(1.2 * SAMPLE_RATE)
    for i in range(min(fade_in, total)):
        buf[i] *= i / max(1, fade_in)
    for i in range(min(fade_out, total)):
        buf[total - 1 - i] *= i / max(1, fade_out)
    return _write_wav(out_path, buf)


def ensure_bgm(cache_dir: Path, style: str, duration_sec: float) -> Path:
    if style == "romance":
        return ensure_romance_bed(cache_dir, duration_sec)
    return ensure_bgm_bed(cache_dir, duration_sec)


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
