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
