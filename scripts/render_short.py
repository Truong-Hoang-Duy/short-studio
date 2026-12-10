"""Deterministic 3D Stickman Short-Video Renderer (9:16 MP4 + TTS + SFX + SRT + Contact Sheet).

Usage:
    python scripts/render_short.py episodes/ep01-funny-vs-fun.json
    python scripts/render_short.py episodes/ep01-funny-vs-fun.json --draft
    python scripts/render_short.py episodes/ep01-funny-vs-fun.json --en-provider kokoro
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any, Dict, List

from playwright.sync_api import sync_playwright

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

from critique_sheet import build_contact_sheet
from sfx_synth import ensure_bgm_bed, ensure_sfx_pack
from tts_engine import display_text, probe_duration, synthesize_mixed_line


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        return


def _start_static_server(root_dir: Path) -> tuple[http.server.ThreadingHTTPServer, int]:
    port = _find_free_port()
    handler = functools.partial(_QuietHandler, directory=str(root_dir))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def _format_srt_ts(sec: float) -> str:
    ms_total = max(0, int(round(sec * 1000)))
    h = ms_total // 3600000
    m = (ms_total % 3600000) // 60000
    s = (ms_total % 60000) // 1000
    ms = ms_total % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_audio_and_timeline(
    episode: Dict[str, Any],
    cache_dir: Path,
    en_provider: str,
) -> tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Synthesizes all voice lines & resolves exact beat/line timestamps."""
    tts_cache = cache_dir / "tts"
    sfx_cache = cache_dir / "sfx"
    sfx_paths = ensure_sfx_pack(sfx_cache)

    resolved = json.loads(json.dumps(episode))
    audio_events: List[Dict[str, Any]] = []
    sfx_events: List[Dict[str, Any]] = []

    cursor = 0.0
    for beat in resolved["beats"]:
        lead_pad = float(beat.get("lead_pad", 0.14))
        tail_pad = float(beat.get("tail_pad", 0.24))
        line_gap = float(beat.get("line_gap", 0.14))
        min_dur = float(beat.get("min_duration", 1.8))

        beat_start = cursor
        line_cursor = beat_start + lead_pad

        # Queue beat SFX cues
        for cue in beat.get("sfx", []):
            if isinstance(cue, str):
                sfx_name, offset, vol = cue, 0.04, 0.72
            else:
                sfx_name = cue["name"]
                offset = float(cue.get("offset", 0.04))
                vol = float(cue.get("volume", 0.72))
            if sfx_name in sfx_paths:
                sfx_events.append(
                    {
                        "path": sfx_paths[sfx_name],
                        "start": beat_start + offset,
                        "volume": vol,
                    }
                )

        # Synthesize each spoken line in the beat
        for ln in beat.get("voice_lines", []):
            spoken_text = ln.get("tts_text") or ln["text"]
            wav_path, dur, cached, segments = synthesize_mixed_line(
                text=spoken_text,
                lang=ln.get("lang", "vi"),
                speaker=ln.get("speaker", "narrator"),
                cache_dir=tts_cache,
                tempo=ln.get("tempo"),
                en_provider=en_provider,
            )
            ln["text"] = display_text(ln["text"])
            if ln.get("subtitle"):
                ln["subtitle"] = display_text(ln["subtitle"])
            ln["segments"] = [{"lang": l, "text": t} for l, t in segments]
            tag = "cache" if cached else "synth"
            mix = " + ".join(f"{l}:{t}" for l, t in segments) if len(segments) > 1 else ""
            print(f"      [TTS {tag}] ({ln.get('lang','vi')}/{ln.get('speaker','narrator')}, {dur:.2f}s) {ln['text'][:52]}")
            if mix:
                print(f"                  {mix}")
            ln["start"] = round(line_cursor, 4)
            ln["end"] = round(line_cursor + dur, 4)
            audio_events.append({"path": wav_path, "start": line_cursor, "volume": 1.0})
            line_cursor += dur + line_gap

        beat_content_end = (line_cursor - line_gap + tail_pad) if beat.get("voice_lines") else (beat_start + min_dur)
        beat_end = max(beat_start + min_dur, beat_content_end)
        beat["start"] = round(beat_start, 4)
        beat["end"] = round(beat_end, 4)
        beat["duration"] = round(beat_end - beat_start, 4)
        cursor = beat_end

    resolved["total_duration"] = round(cursor, 4)
    return resolved, audio_events, sfx_events


def mix_master_audio(
    *,
    total_duration: float,
    audio_events: List[Dict[str, Any]],
    sfx_events: List[Dict[str, Any]],
    cache_dir: Path,
    out_wav: Path,
    bgm_volume: float = 0.14,
) -> Path:
    """Mixes voiceover + timed SFX + quiet procedural BGM and normalizes to -16 LUFS."""
    bgm_path = ensure_bgm_bed(cache_dir / "sfx", total_duration)

    cmd: List[str] = ["ffmpeg", "-y", "-v", "error"]
    cmd.extend(["-i", str(bgm_path)])
    all_events = audio_events + sfx_events
    for ev in all_events:
        cmd.extend(["-i", str(ev["path"])])

    filters: List[str] = []
    # Trim BGM to exact video length and keep gently under narration
    filters.append(f"[0:a]atrim=0:{total_duration:.3f},volume={bgm_volume:.3f}[bgm]")

    mix_labels = ["[bgm]"]
    for idx, ev in enumerate(all_events, start=1):
        delay_ms = max(0, int(round(ev["start"] * 1000)))
        vol = float(ev.get("volume", 1.0))
        lbl = f"[a{idx}]"
        filters.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},volume={vol:.3f}{lbl}")
        mix_labels.append(lbl)

    filters.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        f"atrim=0:{total_duration:.3f},"
        "loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    )

    cmd.extend(
        [
            "-filter_complex",
            ";".join(filters),
            "-map",
            "[out]",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ]
    )
    subprocess.run(cmd, check=True)
    return out_wav


def write_srt(resolved: Dict[str, Any], srt_path: Path) -> None:
    lines_out: List[str] = []
    idx = 1
    for beat in resolved["beats"]:
        for ln in beat.get("voice_lines", []):
            txt = (ln.get("subtitle") or ln.get("text") or "").strip()
            if not txt:
                continue
            lines_out.append(str(idx))
            lines_out.append(f"{_format_srt_ts(ln['start'])} --> {_format_srt_ts(ln['end'])}")
            lines_out.append(txt)
            lines_out.append("")
            idx += 1
    srt_path.write_text("\n".join(lines_out), encoding="utf-8")


def render_video(
    episode_path: Path,
    *,
    draft: bool = False,
    fps: int = 30,
    en_provider: str = "edge",
    safezone_overlay: bool = False,
    preview_sheet_only: bool = False,
) -> Path:
    t0 = time.time()
    episode = json.loads(episode_path.read_text(encoding="utf-8"))
    ep_id = episode.get("id") or episode_path.stem
    out_dir = STUDIO_ROOT / "output" / ep_id
    out_dir.mkdir(parents=True, exist_ok=True)
    cache_dir = STUDIO_ROOT / "cache"

    width, height = (720, 1280) if draft else (1080, 1920)
    print(f"[1/4] Synthesizing TTS & SFX for '{ep_id}' ({width}x{height} @ {fps}fps)...")
    resolved, audio_events, sfx_events = build_audio_and_timeline(episode, cache_dir, en_provider)
    total_dur = resolved["total_duration"]
    (out_dir / "resolved_timeline.json").write_text(
        json.dumps(resolved, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    if preview_sheet_only:
        print(f"[PREVIEW] Capturing 1 keyframe per beat ({len(resolved['beats'])} beats)...")
        server, port = _start_static_server(STUDIO_ROOT)
        url = f"http://127.0.0.1:{port}/engine/index.html?headless=1&safezone={'1' if safezone_overlay else '0'}"
        tmp_frames = out_dir / "_preview_frames"
        tmp_frames.mkdir(parents=True, exist_ok=True)
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(
                    headless=True,
                    args=["--enable-webgl", "--ignore-gpu-blocklist", "--no-sandbox"],
                )
                page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
                page.goto(url, wait_until="networkidle")
                page.wait_for_function("window.__studioReady === true", timeout=20000)
                page.evaluate("(data) => window.__loadResolvedTimeline(data)", resolved)
                for idx, beat in enumerate(resolved["beats"]):
                    ts = beat["start"] + min(beat["duration"] * 0.55, beat["duration"] - 0.15)
                    page.evaluate("(t) => window.__renderAt(t)", ts)
                    page.screenshot(path=str(tmp_frames / f"f_{idx:02d}.jpg"), type="jpeg", quality=90)
                browser.close()
        finally:
            server.shutdown()

        n = len(resolved["beats"])
        cols = min(4, n)
        rows = (n + cols - 1) // cols
        sheet_path = out_dir / "preview_sheet.jpg"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(tmp_frames / "f_%02d.jpg"),
                "-vf",
                f"scale=360:640,tile={cols}x{rows}:padding=12:margin=12:color=0x090e1a",
                "-frames:v",
                "1",
                "-q:v",
                "2",
                str(sheet_path),
            ],
            check=True,
        )
        for f in tmp_frames.glob("*.jpg"):
            f.unlink(missing_ok=True)
        tmp_frames.rmdir()
        print(f"[DONE] Preview sheet saved in {time.time() - t0:.1f}s: {sheet_path}")
        return sheet_path

    master_wav = out_dir / "master_audio.wav"
    print(f"[2/4] Mixing master audio ({total_dur:.2f}s, {len(audio_events)} voice lines, {len(sfx_events)} SFX)...")
    mix_master_audio(
        total_duration=total_dur,
        audio_events=audio_events,
        sfx_events=sfx_events,
        cache_dir=cache_dir,
        out_wav=master_wav,
    )
    write_srt(resolved, out_dir / "subtitles.srt")

    total_frames = int(round(total_dur * fps))
    final_mp4 = out_dir / "final.mp4"
    print(f"[3/4] Rendering {total_frames} deterministic 3D frames via Playwright + FFmpeg...")

    server, port = _start_static_server(STUDIO_ROOT)
    url = f"http://127.0.0.1:{port}/engine/index.html?headless=1&safezone={'1' if safezone_overlay else '0'}"

    ffmpeg_cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-framerate",
        str(fps),
        "-i",
        "-",
        "-i",
        str(master_wav),
        "-c:v",
        "libx264",
        "-preset",
        "veryfast" if draft else "medium",
        "-crf",
        "21" if draft else "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-shortest",
        str(final_mp4),
    ]

    ff_proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert ff_proc.stdin is not None

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=[
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--no-sandbox",
                ],
            )
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.goto(url, wait_until="networkidle")
            page.wait_for_function("window.__studioReady === true", timeout=20000)
            page.evaluate("(data) => window.__loadResolvedTimeline(data)", resolved)

            for frame_idx in range(total_frames):
                t = frame_idx / fps
                page.evaluate("(ts) => window.__renderAt(ts)", t)
                jpg_bytes = page.screenshot(type="jpeg", quality=92)
                ff_proc.stdin.write(jpg_bytes)
                if frame_idx > 0 and frame_idx % (fps * 5) == 0:
                    pct = (frame_idx / total_frames) * 100
                    print(f"      ... {frame_idx}/{total_frames} frames ({pct:.0f}%)")

            browser.close()
    finally:
        ff_proc.stdin.close()
        ret = ff_proc.wait()
        server.shutdown()
        if ret != 0:
            raise RuntimeError(f"FFmpeg exited with code {ret}")

    print("[4/4] Generating 3x3 Critique Contact Sheet...")
    sheet_path = out_dir / "contact_sheet.jpg"
    build_contact_sheet(final_mp4, sheet_path)

    # Clean intermediate wav to keep output folder tidy
    master_wav.unlink(missing_ok=True)
    elapsed = time.time() - t0
    final_dur = probe_duration(final_mp4)
    size_mb = final_mp4.stat().st_size / (1024 * 1024)
    print(f"\n[DONE] Rendered '{ep_id}' in {elapsed:.1f}s")
    print(f"       MP4   : {final_mp4} ({final_dur:.2f}s, {size_mb:.2f} MB)")
    print(f"       SRT   : {out_dir / 'subtitles.srt'}")
    print(f"       Sheet : {sheet_path}")
    return final_mp4


def main() -> None:
    parser = argparse.ArgumentParser(description="Render an OPIc 3D Stickman short video (9:16).")
    parser.add_argument("episode", help="Path to episode JSON (e.g. episodes/ep01-funny-vs-fun.json)")
    parser.add_argument("--draft", action="store_true", help="Faster 720x1280 preview render")
    parser.add_argument("--fps", type=int, default=30, help="Frames per second (default: 30)")
    parser.add_argument("--en-provider", choices=["edge", "kokoro"], default="edge", help="English TTS provider")
    parser.add_argument("--safezone", action="store_true", help="Burn safe-zone debug guides for QA")
    parser.add_argument("--preview-sheet", action="store_true", help="Render 1 keyframe per beat in seconds for visual QA")
    args = parser.parse_args()

    ep_path = Path(args.episode)
    if not ep_path.is_absolute():
        ep_path = (STUDIO_ROOT / ep_path).resolve()
    if not ep_path.exists():
        raise FileNotFoundError(f"Episode file not found: {ep_path}")

    render_video(
        ep_path,
        draft=args.draft,
        fps=args.fps,
        en_provider=args.en_provider,
        safezone_overlay=args.safezone,
        preview_sheet_only=args.preview_sheet,
    )


if __name__ == "__main__":
    main()
