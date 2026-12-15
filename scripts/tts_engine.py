"""Multi-provider TTS synthesizer with MD5 disk caching, FFmpeg tempo control, and fallbacks.

Providers:
  - `edge` (default, free): Microsoft Neural voices (`vi-VN-NamMinhNeural`, `en-US-GuyNeural`, etc.)
  - `kokoro` (optional for EN): local Kokoro-82M container (`KOKORO_URL=http://127.0.0.1:8002`)
  - Offline safety fallback on macOS (`say -v Linh` / `Samantha`) if Edge TTS is unreachable.

Voices are chosen per character: `cast/characters.json` is the shared library and an
episode may add or override characters in its own `"cast"` (see `VoiceCast`).
"""
from __future__ import annotations

import asyncio
import copy
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import edge_tts
import requests

STUDIO_ROOT = Path(__file__).resolve().parent.parent
CAST_LIBRARY_PATH = STUDIO_ROOT / "cast" / "characters.json"

# Voice used when a character has no voice of its own for a language (by gender)
LANG_DEFAULT_VOICES: Dict[str, Dict[str, List[str]]] = {
    "vi": {"male": ["vi-VN-NamMinhNeural", "vi-VN-HoaiMyNeural"], "female": ["vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"]},
    "en": {"male": ["en-US-GuyNeural", "en-US-AndrewNeural"], "female": ["en-US-AvaNeural", "en-US-JennyNeural"]},
    "ko": {"male": ["ko-KR-InJoonNeural", "ko-KR-HyunsuMultilingualNeural"], "female": ["ko-KR-SunHiNeural"]},
}
KOKORO_DEFAULT_VOICES: Dict[str, str] = {"male": "am_michael", "female": "af_heart"}
# Default ffmpeg atempo per language (Vietnamese Neural voices read slowly)
LANG_DEFAULT_TEMPO: Dict[str, float] = {"vi": 1.08}
DEFAULT_TEMPO = 1.02

_PROSODY_FORMATS = {
    "rate": re.compile(r"^[+-]\d+%$"),
    "pitch": re.compile(r"^[+-]\d+Hz$"),
    "volume": re.compile(r"^[+-]\d+%$"),
}
_PROSODY_DEFAULTS = {"rate": "+0%", "pitch": "+0Hz", "volume": "+0%"}
_LANG_KEYS = ("vi", "en", "ko")
_CHAR_VOICE_KEYS = {"kokoro", "tempo", *_PROSODY_FORMATS}


@dataclass(frozen=True)
class VoiceChoice:
    """One character's voice for one language."""

    voices: Tuple[str, ...]  # Edge voices, first = primary, rest = fallbacks
    rate: str = "+0%"
    pitch: str = "+0Hz"
    volume: str = "+0%"
    tempo: Optional[float] = None
    kokoro: Optional[str] = None

    @property
    def primary(self) -> str:
        return self.voices[0]

    def prosody_tag(self) -> str:
        """Cache-key suffix; empty for plain voices so caches made before prosody stay valid."""
        if (self.rate, self.pitch, self.volume) == ("+0%", "+0Hz", "+0%"):
            return ""
        return f"|r{self.rate}|p{self.pitch}|v{self.volume}"

    def describe(self) -> str:
        extra = [f"{k} {v}" for k, v in (("rate", self.rate), ("pitch", self.pitch), ("volume", self.volume)) if v != _PROSODY_DEFAULTS[k]]
        if self.tempo is not None:
            extra.append(f"tempo {self.tempo}")
        return self.primary + (f" ({', '.join(extra)})" if extra else "")


def _normalize_lang_spec(spec: Any, where: str) -> Dict[str, Any]:
    """`"voice"` | `["voice", "fallback"]` | `{"voice": ..., "rate": ..., ...}` -> dict."""
    if isinstance(spec, str):
        spec = {"voice": spec}
    elif isinstance(spec, list):
        spec = {"voice": spec}
    elif not isinstance(spec, dict):
        raise ValueError(f"{where}: voice must be a name, a list of names or an object")
    voices = spec.get("voice")
    if isinstance(voices, str):
        voices = [voices]
    if not voices or not all(isinstance(v, str) and v for v in voices):
        raise ValueError(f"{where}: missing \"voice\"")
    out: Dict[str, Any] = {"voices": list(voices)}
    for key in ("rate", "pitch", "volume", "tempo"):
        if key in spec:
            out[key] = spec[key]
    unknown = set(spec) - {"voice", "rate", "pitch", "volume", "tempo"}
    if unknown:
        raise ValueError(f"{where}: unknown keys {sorted(unknown)}")
    return out


def _validate_prosody(values: Dict[str, Any], where: str) -> None:
    for key, fmt in _PROSODY_FORMATS.items():
        if key in values and not fmt.match(str(values[key])):
            example = {"rate": "-10%", "pitch": "+20Hz", "volume": "+5%"}[key]
            raise ValueError(f"{where}: {key} \"{values[key]}\" must look like \"{example}\"")
    if "tempo" in values:
        tempo = values["tempo"]
        if not isinstance(tempo, (int, float)) or not 0.75 <= float(tempo) <= 1.35:
            raise ValueError(f"{where}: tempo must be a number between 0.75 and 1.35")


class VoiceCast:
    """Characters of one episode: the shared library plus the episode's own `"cast"`.

    Episode cast entries:
        "jiho": {}                                   -> library character as is
        "boss": {"preset": "jiho", "name": "Sếp"}    -> copy a library character under a new id
        "kang": {"voice": {"en": "en-GB-LibbyNeural", "rate": "-4%"}}  -> override parts of the voice
        "guest": {"gender": "female", "voice": {"en": "en-IN-NeerjaNeural"}}  -> brand-new character
    `figure` names the on-stage 3D character that lip-syncs the lines ("learner" / "examiner"),
    null for an off-screen voice.
    """

    def __init__(self, characters: Dict[str, Dict[str, Any]]):
        self.characters = characters
        for cid, char in characters.items():
            self._validate(cid, char)

    @classmethod
    def load(cls, episode: Optional[Dict[str, Any]] = None, library_path: Path = CAST_LIBRARY_PATH) -> "VoiceCast":
        library = json.loads(library_path.read_text(encoding="utf-8")).get("characters", {})
        chars: Dict[str, Dict[str, Any]] = copy.deepcopy(library)
        for cid, entry in ((episode or {}).get("cast") or {}).items():
            entry = entry or {}
            base_id = entry.get("preset", cid)
            if "preset" in entry and base_id not in library:
                raise ValueError(f"cast.{cid}: preset \"{base_id}\" is not in {library_path.name}")
            merged = copy.deepcopy(library.get(base_id, {"gender": "male", "figure": None, "voice": {}}))
            for key, value in entry.items():
                if key == "preset":
                    continue
                if key == "voice":
                    voice = merged.setdefault("voice", {})
                    # An episode-level rate/pitch/volume/tempo beats what the library set per
                    # language, so `"voice": {"pitch": "-40Hz"}` deepens every language.
                    general = (set(value) & _CHAR_VOICE_KEYS) - {"kokoro"}
                    for lang in _LANG_KEYS:
                        if lang in voice and lang not in value and general:
                            spec = _normalize_lang_spec(voice[lang], f"cast.{cid}.voice.{lang}")
                            voice[lang] = {"voice": spec.pop("voices"), **{k: v for k, v in spec.items() if k not in general}}
                    voice.update(copy.deepcopy(value))
                else:
                    merged[key] = copy.deepcopy(value)
            chars[cid] = merged
        return cls(chars)

    @staticmethod
    def _validate(cid: str, char: Dict[str, Any]) -> None:
        if char.get("gender", "male") not in ("male", "female"):
            raise ValueError(f"cast.{cid}: gender must be \"male\" or \"female\"")
        voice = char.get("voice") or {}
        _validate_prosody(voice, f"cast.{cid}.voice")
        for key, spec in voice.items():
            if key in _CHAR_VOICE_KEYS:
                continue
            if key not in _LANG_KEYS:
                raise ValueError(f"cast.{cid}.voice: unknown key \"{key}\" (languages: {', '.join(_LANG_KEYS)})")
            _validate_prosody(_normalize_lang_spec(spec, f"cast.{cid}.voice.{key}"), f"cast.{cid}.voice.{key}")

    def __contains__(self, speaker: str) -> bool:
        return speaker in self.characters

    def ids(self) -> List[str]:
        return list(self.characters)

    def name(self, speaker: str) -> str:
        return self.characters.get(speaker, {}).get("name", speaker)

    def figure(self, speaker: str) -> Optional[str]:
        """Staged 3D character that lip-syncs this speaker: its `figure`, or itself when the
        episode puts it on stage with a `slot`; None for an off-screen voice."""
        char = self.characters.get(speaker, {})
        if char.get("figure"):
            return char["figure"]
        return speaker if char.get("slot") else None

    def tag(self, speaker: str) -> Optional[Tuple[str, str]]:
        """(name tag text, colour) shown above captions when the episode sets "name_tags"."""
        char = self.characters.get(speaker, {})
        if not char.get("tag"):
            return None
        return char["tag"], char.get("tag_color", "#2563eb")

    def resolve(self, speaker: str, lang: str) -> VoiceChoice:
        if speaker not in self.characters:
            raise ValueError(f"Unknown speaker \"{speaker}\". Known: {', '.join(self.ids())}")
        lang = (lang or "vi").lower()
        char = self.characters[speaker]
        gender = char.get("gender", "male")
        voice = char.get("voice") or {}

        spec: Optional[Dict[str, Any]] = None
        if lang in voice:
            spec = _normalize_lang_spec(voice[lang], f"cast.{speaker}.voice.{lang}")
        else:
            # A Multilingual voice the character already uses can read this language too,
            # which keeps the character sounding like one person.
            for key in _LANG_KEYS:
                if key in voice:
                    other = _normalize_lang_spec(voice[key], f"cast.{speaker}.voice.{key}")
                    if "Multilingual" in other["voices"][0]:
                        spec = {"voices": other["voices"][:1]}
                        break
        if spec is None:
            defaults = LANG_DEFAULT_VOICES.get(lang)
            if not defaults:
                raise ValueError(f"cast.{speaker}: no voice for language \"{lang}\"")
            spec = {"voices": defaults.get(gender) or defaults["male"]}

        def pick(key: str) -> Any:
            return spec.get(key, voice.get(key))

        tempo = pick("tempo")
        return VoiceChoice(
            voices=tuple(spec["voices"]),
            rate=pick("rate") or "+0%",
            pitch=pick("pitch") or "+0Hz",
            volume=pick("volume") or "+0%",
            tempo=float(tempo) if tempo is not None else None,
            kokoro=voice.get("kokoro") or KOKORO_DEFAULT_VOICES[gender],
        )


_DEFAULT_CAST: Optional[VoiceCast] = None


def default_cast() -> VoiceCast:
    global _DEFAULT_CAST
    if _DEFAULT_CAST is None:
        _DEFAULT_CAST = VoiceCast.load()
    return _DEFAULT_CAST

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


async def _synth_edge_async(
    text: str, voice: str, raw_mp3: Path, choice: VoiceChoice, timeout_sec: float = 22.0
) -> None:
    communicate = edge_tts.Communicate(
        text=text, voice=voice, rate=choice.rate, pitch=choice.pitch, volume=choice.volume
    )
    await asyncio.wait_for(communicate.save(str(raw_mp3)), timeout=timeout_sec)


def _edge_attempts(choice: VoiceChoice) -> List[str]:
    """Edge TTS often drops a request ("No audio was received"): retry the character's own
    voice first, and only then its fallbacks, so a hiccup never swaps the character's voice."""
    return [choice.primary] * 8 + [v for v in choice.voices[1:] for _ in range(2)]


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


def _synth_kokoro(text: str, choice: VoiceChoice, kokoro_url: str, raw_mp3: Path) -> bool:
    payload: Dict[str, Any] = {"model": "kokoro", "input": text, "voice": choice.kokoro or "af_heart", "response_format": "mp3"}
    rate_pct = int(choice.rate.rstrip("%"))
    if rate_pct:
        payload["speed"] = round(1 + rate_pct / 100, 3)  # Kokoro has no pitch control
    try:
        resp = requests.post(f"{kokoro_url.rstrip('/')}/v1/audio/speech", json=payload, timeout=20)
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
    cast: Optional[VoiceCast] = None,
) -> tuple[Path, float, bool]:
    """Synthesizes a spoken line to trimmed 48kHz mono WAV. Returns (wav_path, duration, from_cache)."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    lang_code = (lang or "vi").lower()
    choice = (cast or default_cast()).resolve(speaker, lang_code)
    use_kokoro = (
        lang_code == "en"
        and en_provider == "kokoro"
        and bool(kokoro_url or os.getenv("KOKORO_URL"))
    )
    if tempo is not None:
        resolved_tempo = tempo
    elif choice.tempo is not None:
        resolved_tempo = choice.tempo
    else:
        resolved_tempo = LANG_DEFAULT_TEMPO.get(lang_code, DEFAULT_TEMPO)
    voice_name = choice.kokoro if use_kokoro else choice.primary

    sig = hashlib.md5(
        (
            f"v2|{'kokoro' if use_kokoro else 'edge'}|{lang_code}|{voice_name}|{resolved_tempo:.2f}|{text}"
            + choice.prosody_tag()
        ).encode("utf-8")
    ).hexdigest()[:16]
    wav_path = cache_dir / f"{lang_code}_{speaker}_{sig}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 1000:
        return wav_path, probe_duration(wav_path), True

    raw_src = cache_dir / f"raw_{sig}.mp3"
    ok = False
    used_fallback = False
    if use_kokoro:
        ok = _synth_kokoro(text, choice, kokoro_url or os.getenv("KOKORO_URL", ""), raw_src)

    if not ok:
        last_err: Optional[Exception] = None
        for attempt, chosen_voice in enumerate(_edge_attempts(choice)):
            if chosen_voice != choice.primary:
                print(f"      [TTS] {choice.primary} keeps failing, falling back to {chosen_voice}")
            try:
                raw_src.unlink(missing_ok=True)
                asyncio.run(_synth_edge_async(text, chosen_voice, raw_src, choice))
                if raw_src.exists() and raw_src.stat().st_size > 512:
                    ok = True
                    used_fallback = chosen_voice != choice.primary
                    time.sleep(0.2)
                    break
            except Exception as exc:
                last_err = exc
                raw_src.unlink(missing_ok=True)
                # Failures come in bursts that can last a minute: back off 1, 2, 4, 8, 15, 15... s
                time.sleep(min(2.0**attempt, 15.0))

        if not ok:
            raw_aiff = cache_dir / f"raw_{sig}.aiff"
            if _synth_macos_fallback(text, lang_code, raw_aiff):
                raw_src = raw_aiff
                ok = True
                used_fallback = True
            else:
                raise RuntimeError(
                    f"TTS failed after retries for '{text[:40]}...': {last_err}. "
                    "Edge TTS outages come in bursts: wait a few minutes and run again "
                    "(lines already synthesized stay cached)."
                )

    if used_fallback:
        # A fallback voice (often the other gender) must not stick in the cache: keep it out of the
        # cache lookup so the next run tries the character's own voice again.
        wav_path = cache_dir / f"{lang_code}_{speaker}_{sig}_fallback.wav"
        print(f"      [WARN] '{text[:40]}...' was read by a fallback voice, not {choice.primary}. "
              "Render again later for the character's own voice.")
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
    cast: Optional[VoiceCast] = None,
) -> tuple[Path, float, bool, List[tuple[str, str]]]:
    """Like `synthesize_line`, but a Vietnamese line can carry English segments.

    Each segment is spoken by the same character's voice for that segment's language
    (Ji-ho's Vietnamese voice, then Ji-ho's English voice for `{fun}`...) and the
    pieces are joined with short natural pauses. Returns (wav, duration, cached, segments).
    """
    cast = cast or default_cast()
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
            cast=cast,
        )
        return wav, dur, cached, segments

    voices_tag = "|".join(
        cast.resolve(speaker, seg_lang).describe() for seg_lang in sorted({l for l, _ in segments})
    )
    sig = hashlib.md5(
        (
            "mix-v2|" + speaker + "|" + voices_tag + "|" + f"{tempo}" + "|"
            + "||".join(f"{l}:{t}" for l, t in segments)
        ).encode("utf-8")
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
            speaker=speaker,
            cache_dir=cache_dir,
            tempo=tempo if seg_lang == lang else None,
            en_provider=en_provider,
            kokoro_url=kokoro_url,
            cast=cast,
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
