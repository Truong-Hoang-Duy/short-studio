"""Character voice tool: list the cast, audition voices, check an episode's voices.

Usage:
    python scripts/voices.py list                               # library characters and their voices
    python scripts/voices.py list --episode episodes/ep03.json  # including the episode's own cast
    python scripts/voices.py sample jiho kang --lang vi         # listen: output/voice_samples/
    python scripts/voices.py sample sooah --lang en --text "Will you go out with me?"
    python scripts/voices.py check episodes/tnn01-la-thu-gui-ba-lan.json --online
    python scripts/voices.py available --lang en-GB             # every Edge voice of a locale
"""
from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

import edge_tts  # noqa: E402

from tts_engine import VoiceCast, synthesize_mixed_line  # noqa: E402

SAMPLE_TEXT = {
    "vi": "Anh ơi, em xin lỗi, em không cố ý đâu mà. Mình đi uống cà phê nhé?",
    "en": "Wait, you thought I meant go outside? I was asking you out!",
    "ko": "오빠, 진짜 미안해. 일부러 그런 거 아니야.",
}


def _load_episode(path: Optional[str]) -> Optional[Dict[str, Any]]:
    if not path:
        return None
    p = Path(path)
    if not p.is_absolute():
        p = (STUDIO_ROOT / p).resolve()
    return json.loads(p.read_text(encoding="utf-8"))


def cmd_list(args: argparse.Namespace) -> None:
    cast = VoiceCast.load(_load_episode(args.episode))
    for cid in cast.ids():
        char = cast.characters[cid]
        fig = char.get("figure")
        print(f"{cid}  · {cast.name(cid)} · {char.get('gender', 'male')}" + (f" · 3D: {fig}" if fig else ""))
        for lang in ("vi", "en", "ko"):
            print(f"    {lang}  {cast.resolve(cid, lang).describe()}")


def cmd_sample(args: argparse.Namespace) -> None:
    cast = VoiceCast.load(_load_episode(args.episode))
    out_dir = STUDIO_ROOT / "output" / "voice_samples"
    out_dir.mkdir(parents=True, exist_ok=True)
    speakers = args.speakers or cast.ids()
    text = args.text or SAMPLE_TEXT[args.lang]
    made: List[Path] = []
    for speaker in speakers:
        choice = cast.resolve(speaker, args.lang)
        wav, dur, cached, _ = synthesize_mixed_line(
            text=text, lang=args.lang, speaker=speaker, cache_dir=STUDIO_ROOT / "cache" / "tts", cast=cast
        )
        dst = out_dir / f"{speaker}_{args.lang}.wav"
        dst.write_bytes(wav.read_bytes())
        made.append(dst)
        print(f"  {speaker:10} {dur:5.2f}s  {choice.describe()}  -> {dst}")
    if len(made) > 1:
        joined = out_dir / f"_all_{args.lang}.wav"
        cmd = ["ffmpeg", "-y", "-v", "error"]
        for p in made:
            cmd += ["-i", str(p)]
        chain = "".join(f"[{i}:a]apad=pad_dur=0.7[a{i}];" for i in range(len(made)))
        chain += "".join(f"[a{i}]" for i in range(len(made))) + f"concat=n={len(made)}:v=0:a=1[out]"
        subprocess.run(cmd + ["-filter_complex", chain, "-map", "[out]", str(joined)], check=True)
        print(f"\n  All in one file (order above): {joined}")


def _edge_voice_names() -> set:
    return {v["ShortName"] for v in asyncio.run(edge_tts.list_voices())}


def cmd_check(args: argparse.Namespace) -> None:
    from render_short import load_voice_cast

    episode = _load_episode(args.episode)
    cast = load_voice_cast(episode)  # prints the cast table, raises on bad speakers or settings
    if args.online:
        known = _edge_voice_names()
        missing = set()
        for cid in cast.ids():
            for lang in ("vi", "en", "ko"):
                try:
                    missing.update(v for v in cast.resolve(cid, lang).voices if v not in known)
                except ValueError:
                    pass
        if missing:
            raise SystemExit(f"Voices that Edge TTS does not offer: {', '.join(sorted(missing))}")
        print("      All voice names exist on Edge TTS.")
    print("OK")


def cmd_available(args: argparse.Namespace) -> None:
    voices = asyncio.run(edge_tts.list_voices())
    for v in voices:
        if v["Locale"].lower().startswith(args.lang.lower()):
            traits = ", ".join(v.get("VoiceTag", {}).get("VoicePersonalities", []) or [])
            print(f"  {v['ShortName']:38} {v['Gender']:7} {traits}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Character voices for OPIc shorts.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("list", help="Show characters and the voice each one uses per language")
    p.add_argument("--episode")
    p.set_defaults(func=cmd_list)

    p = sub.add_parser("sample", help="Synthesize a short line per character to compare voices")
    p.add_argument("speakers", nargs="*", help="Character ids (default: all)")
    p.add_argument("--lang", choices=sorted(SAMPLE_TEXT), default="vi")
    p.add_argument("--text")
    p.add_argument("--episode")
    p.set_defaults(func=cmd_sample)

    p = sub.add_parser("check", help="Check every voice line of an episode resolves to a voice")
    p.add_argument("episode")
    p.add_argument("--online", action="store_true", help="Also confirm voice names with Edge TTS")
    p.set_defaults(func=cmd_check)

    p = sub.add_parser("available", help="List Edge TTS voices for a locale (vi, en-US, en-GB, ko...)")
    p.add_argument("--lang", default="vi")
    p.set_defaults(func=cmd_available)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
