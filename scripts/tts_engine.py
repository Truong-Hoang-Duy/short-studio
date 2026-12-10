"""Multi-provider TTS synthesizer with MD5 disk caching, FFmpeg tempo control, and fallbacks.

Providers:
  - `edge` (default, free): Microsoft Neural voices (`vi-VN-NamMinhNeural`, `en-US-GuyNeural`, etc.)
  - `kokoro` (optional for EN): local Kokoro-82M container (`KOKORO_URL=http://127.0.0.1:8002`)
  - Offline safety fallback on macOS (`say -v Linh` / `Samantha`) if Edge TTS is unreachable.
"""
from __future__ import annotations

import asyncio
import hashlib
import os
import platform
import re
import shutil
import subprocess
import time
from pathlib import Path
from typing import Dict, List, Optional

import edge_tts
import requests

EDGE_VOICE_MAP: Dict[str, Dict[str, List[str]]] = {
    "vi": {
        "narrator": ["vi-VN-NamMinhNeural", "vi-VN-HoaiMyNeural"],
        "female": ["vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"],
        "learner": ["vi-VN-NamMinhNeural", "vi-VN-HoaiMyNeural"],
        "examiner": ["vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"],
    },
    "en": {
        "learner": ["en-US-GuyNeural", "en-US-JennyNeural", "en-US-AvaNeural"],
        "examiner": ["en-US-AvaNeural", "en-US-JennyNeural"],
        "narrator": ["en-US-GuyNeural", "en-US-JennyNeural"],
        "female": ["en-US-AvaNeural", "en-US-JennyNeural"],
    },
    "ko": {
        "narrator": ["ko-KR-InJoonNeural", "ko-KR-SunHiNeural"],
        "female": ["ko-KR-SunHiNeural", "ko-KR-InJoonNeural"],
    },
}

# Spellings that make the English Neural voice say exam terms the way learners hear them
# on test day (verified by transcribing edge-tts output with Whisper): bare "IL" reads
# as "I'll", "AL" as "Hail", "OPIc Practice" as "Hope it practice".
EN_PRONUNCIATION: List[tuple[str, str]] = [
    (r"\bOPIc\b", "OPIC"),  # read as one word "oh-pick", not spelled letters
    (r"\bIM([123])\b", r"I-M \1"),
    (r"\b(N|I|A)(L|M|H)\b", r"\1-\2"),
]

# Terms that must always leave the Vietnamese voice and be spoken by the English voice,
# even when the script forgets to wrap them in {braces}. Longest first.
AUTO_EN_TERMS: List[str] = [
    r"OPIc Practice",
    r"OPIc",
    r"Vietlish",
    r"(?:NL|NM|NH|IL|IM[123]?|IH|AL)",
]

_BRACE_RE = re.compile(r"\{([^{}|]+)(?:\|([^{}]+))?\}")


def display_text(text: str) -> str:
    """Script text with {english|spoken} markers removed, for subtitles and the HUD."""
    return _BRACE_RE.sub(lambda m: m.group(1), text or "")


def apply_en_pronunciation(text: str) -> str:
    out = text
    for pattern, repl in EN_PRONUNCIATION:
        out = re.sub(pattern, repl, out)
    return out


def split_mixed_segments(text: str, base_lang: str) -> List[tuple[str, str]]:
    """Split a line into (lang, spoken_text) segments.

    `{word}` or `{display|spoken}` marks an English segment inside a Vietnamese line.
    Known exam terms (OPIc, IL/IM/IH/AL, Vietlish) are marked automatically.
    English lines are returned whole, with the pronunciation fixes applied.
    """
    if base_lang != "vi":
        spoken = _BRACE_RE.sub(lambda m: m.group(2) or m.group(1), text)
        return [(base_lang, apply_en_pronunciation(spoken) if base_lang == "en" else spoken)]

    auto_re = re.compile(r"(?<![\w{|])(" + "|".join(AUTO_EN_TERMS) + r")(?![\w}|])")
    marked = auto_re.sub(lambda m: "{" + m.group(1) + "}", text)

    segments: List[tuple[str, str]] = []
    pos = 0
    for m in _BRACE_RE.finditer(marked):
        before = marked[pos : m.start()]
        if before.strip():
            segments.append(("vi", before.strip()))
        en_spoken = (m.group(2) or m.group(1)).strip()
        # Keep trailing punctuation that hugs the English word with that segment
        tail = re.match(r"^[,.:;!?]+", marked[m.end() :])
        if tail:
            en_spoken += tail.group(0)
            pos = m.end() + len(tail.group(0))
        else:
            pos = m.end()
        segments.append(("en", apply_en_pronunciation(en_spoken)))
    rest = marked[pos:]
    if rest.strip():
        segments.append(("vi", rest.strip()))

    # Merge neighbours of the same language
    merged: List[tuple[str, str]] = []
    for lang, seg in segments:
        if merged and merged[-1][0] == lang:
            merged[-1] = (lang, f"{merged[-1][1]} {seg}")
        else:
            merged.append((lang, seg))
    return merged or [("vi", text)]


KOKORO_VOICE_MAP: Dict[str, str] = {
    "learner": "am_fenrir",
    "examiner": "af_heart",
    "narrator": "am_michael",
    "female": "af_bella",
}


def probe_duration(audio_path: Path) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return float(out)


async def _synth_edge_async(text: str, voice: str, raw_mp3: Path, timeout_sec: float = 22.0) -> None:
    communicate = edge_tts.Communicate(text=text, voice=voice)
    await asyncio.wait_for(communicate.save(str(raw_mp3)), timeout=timeout_sec)


def _trim_to_wav(src_audio: Path, dst_wav: Path, tempo: float = 1.0) -> None:
    """Convert audio to 48kHz mono WAV, trim sluggish silences, and apply clean FFmpeg atempo."""
    af_parts = [
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB",
        "areverse",
        "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB",
        "areverse",
    ]
    if abs(tempo - 1.0) > 0.005:
        safe_tempo = max(0.75, min(1.35, tempo))
        af_parts.append(f"atempo={safe_tempo:.3f}")
    af_parts.append("apad=pad_dur=0.05")

    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(src_audio),
        "-af",
        ",".join(af_parts),
        "-ar",
        "48000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        str(dst_wav),
    ]
    subprocess.run(cmd, check=True)


def _synth_kokoro(text: str, speaker: str, kokoro_url: str, raw_mp3: Path) -> bool:
    voice = KOKORO_VOICE_MAP.get(speaker, "af_heart")
    try:
        resp = requests.post(
            f"{kokoro_url.rstrip('/')}/v1/audio/speech",
            json={"model": "kokoro", "input": text, "voice": voice, "response_format": "mp3"},
            timeout=20,
        )
        if resp.status_code == 200 and len(resp.content) > 512:
            raw_mp3.write_bytes(resp.content)
            return True
    except Exception:
        pass
    return False


def _synth_macos_fallback(text: str, lang_code: str, raw_aiff: Path) -> bool:
    if platform.system() != "Darwin" or not shutil.which("say"):
        return False
    voice = "Linh" if lang_code == "vi" else "Samantha"
    try:
        subprocess.run(["say", "-v", voice, "-o", str(raw_aiff), text], check=True, timeout=20)
        return raw_aiff.exists() and raw_aiff.stat().st_size > 512
    except Exception:
        return False


def synthesize_line(
    *,
    text: str,
    lang: str,
    speaker: str,
    cache_dir: Path,
    tempo: Optional[float] = None,
    en_provider: str = "edge",
    kokoro_url: Optional[str] = None,
) -> tuple[Path, float, bool]:
    """Synthesizes a spoken line to trimmed 48kHz mono WAV. Returns (wav_path, duration, from_cache)."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    lang_code = (lang or "vi").lower()
    use_kokoro = (
        lang_code == "en"
        and en_provider == "kokoro"
        and bool(kokoro_url or os.getenv("KOKORO_URL"))
    )
    resolved_tempo = tempo if tempo is not None else (1.08 if lang_code == "vi" else 1.02)
    lang_voices = EDGE_VOICE_MAP.get(lang_code, EDGE_VOICE_MAP["vi"])
    candidate_voices = lang_voices.get(speaker, lang_voices["narrator"])
    primary_voice = candidate_voices[0]
    voice_name = KOKORO_VOICE_MAP.get(speaker, "af_heart") if use_kokoro else primary_voice

    sig = hashlib.md5(
        f"v2|{'kokoro' if use_kokoro else 'edge'}|{lang_code}|{voice_name}|{resolved_tempo:.2f}|{text}".encode("utf-8")
    ).hexdigest()[:16]
    wav_path = cache_dir / f"{lang_code}_{speaker}_{sig}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 1000:
        return wav_path, probe_duration(wav_path), True

    raw_src = cache_dir / f"raw_{sig}.mp3"
    ok = False
    if use_kokoro:
        ok = _synth_kokoro(text, speaker, kokoro_url or os.getenv("KOKORO_URL", ""), raw_src)

    if not ok:
        last_err: Optional[Exception] = None
        for attempt in range(3):
            chosen_voice = candidate_voices[min(attempt, len(candidate_voices) - 1)]
            try:
                raw_src.unlink(missing_ok=True)
                asyncio.run(_synth_edge_async(text, chosen_voice, raw_src))
                if raw_src.exists() and raw_src.stat().st_size > 512:
                    ok = True
                    time.sleep(0.2)
                    break
            except Exception as exc:
                last_err = exc
                raw_src.unlink(missing_ok=True)
                time.sleep(0.8 * (attempt + 1))

        if not ok:
            raw_aiff = cache_dir / f"raw_{sig}.aiff"
            if _synth_macos_fallback(text, lang_code, raw_aiff):
                raw_src = raw_aiff
                ok = True
            else:
                raise RuntimeError(f"TTS failed after retries for '{text[:40]}...': {last_err}")

    _trim_to_wav(raw_src, wav_path, tempo=resolved_tempo)
    try:
        raw_src.unlink(missing_ok=True)
    except Exception:
        pass

    return wav_path, probe_duration(wav_path), False


def _segment_gap(prev_text: str) -> float:
    """Pause inserted between two language segments, longer after punctuation."""
    if re.search(r"[.!?]$", prev_text):
        return 0.22
    if re.search(r"[,:;]$", prev_text):
        return 0.14
    return 0.045


def synthesize_mixed_line(
    *,
    text: str,
    lang: str,
    speaker: str,
    cache_dir: Path,
    tempo: Optional[float] = None,
    en_provider: str = "edge",
    kokoro_url: Optional[str] = None,
) -> tuple[Path, float, bool, List[tuple[str, str]]]:
    """Like `synthesize_line`, but a Vietnamese line can carry English segments.

    Each segment is spoken by the voice of its own language (Vietnamese narrator voice,
    then the US English voice for `{OPIc Practice}`, `{IM}`, `{funny}`...) and the
    pieces are joined with short natural pauses. Returns (wav, duration, cached, segments).
    """
    segments = split_mixed_segments(text, (lang or "vi").lower())
    if len(segments) == 1:
        seg_lang, seg_text = segments[0]
        wav, dur, cached = synthesize_line(
            text=seg_text,
            lang=seg_lang,
            speaker=speaker,
            cache_dir=cache_dir,
            tempo=tempo,
            en_provider=en_provider,
            kokoro_url=kokoro_url,
        )
        return wav, dur, cached, segments

    sig = hashlib.md5(
        ("mix-v1|" + speaker + "|" + f"{tempo}" + "|" + "||".join(f"{l}:{t}" for l, t in segments)).encode("utf-8")
    ).hexdigest()[:16]
    out_wav = cache_dir / f"mix_{speaker}_{sig}.wav"
    if out_wav.exists() and out_wav.stat().st_size > 1000:
        return out_wav, probe_duration(out_wav), True, segments

    parts: List[Path] = []
    gaps: List[float] = []
    for idx, (seg_lang, seg_text) in enumerate(segments):
        wav, _, _ = synthesize_line(
            text=seg_text,
            lang=seg_lang,
            # English words inside narration are read by the matching English narrator voice
            speaker=speaker if seg_lang == lang else "narrator",
            cache_dir=cache_dir,
            tempo=tempo if seg_lang == lang else None,
            en_provider=en_provider,
            kokoro_url=kokoro_url,
        )
        parts.append(wav)
        if idx < len(segments) - 1:
            gaps.append(_segment_gap(seg_text))

    cmd: List[str] = ["ffmpeg", "-y", "-v", "error"]
    for p in parts:
        cmd.extend(["-i", str(p)])
    filters: List[str] = []
    labels: List[str] = []
    for idx in range(len(parts)):
        lbl = f"[p{idx}]"
        if idx < len(gaps):
            # Segment WAVs already end with 0.05s pad; add the rest of the pause
            pad = max(0.0, gaps[idx] - 0.05)
            filters.append(f"[{idx}:a]apad=pad_dur={pad:.3f}{lbl}")
        else:
            filters.append(f"[{idx}:a]anull{lbl}")
        labels.append(lbl)
    filters.append(f"{''.join(labels)}concat=n={len(parts)}:v=0:a=1[out]")
    cmd.extend(["-filter_complex", ";".join(filters), "-map", "[out]", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(out_wav)])
    subprocess.run(cmd, check=True)
    return out_wav, probe_duration(out_wav), False, segments
