"""Generates a 3x3 visual QA contact sheet from a rendered short video.

Uses only universal FFmpeg filters (`fps`, `scale`, `tile`) so it works on every
macOS/Windows/Linux FFmpeg build (even without libfreetype/drawtext).
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from tts_engine import probe_duration


def build_contact_sheet(video_path: Path, out_jpg: Path, cols: int = 3, rows: int = 3) -> Path:
    dur = probe_duration(video_path)
    total_cells = cols * rows
    # Sample evenly across the video (offset slightly so frame 1 isn't at t=0.00s)
    fps_sample = total_cells / max(1.0, dur)
    vf = (
        f"fps={fps_sample:.5f},"
        "scale=360:640,"
        f"tile={cols}x{rows}:padding=12:margin=12:color=0x090e1a"
    )
    cmd = [
        "ffmpeg",
        "-y",
        "-v",
        "error",
        "-i",
        str(video_path),
        "-vf",
        vf,
        "-frames:v",
        "1",
        "-q:v",
        "2",
        str(out_jpg),
    ]
    subprocess.run(cmd, check=True)
    return out_jpg


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scripts/critique_sheet.py <path/to/final.mp4>")
        sys.exit(1)
    vid = Path(sys.argv[1]).resolve()
    out = vid.parent / "contact_sheet.jpg"
    build_contact_sheet(vid, out)
    print(f"[OK] Contact sheet saved to: {out}")
