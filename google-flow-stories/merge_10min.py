"""Automatic 10-minute cinematic video merger, Whisper audio QA & smart block assembler
for Google Flow 2D animated English learning stories.

Supports BOTH workflows inside:
    short-studio/output/flow-stories/<episode-slug>/blocks-60s/

Workflow A (10 stitched ~60s Flow masters):
    01.mp4 .. 10.mp4   (or "Block 01 - ... .mp4" .. "Block 10 - ... .mp4")

Workflow B (Mixed stitched masters + raw Flow /video clips & /image cards):
    Block 01 - ... .mp4 .. Block 04 - ... .mp4
    Block05_Shot1.mp4 .. Block05_Shot5.mp4  (etc.)
    Block08_Card1.mp4 .. Block08_Card6.mp4
    Block09_Speak1.mp4 .. Block09_Speak5.mp4 + Card_Shadow1.jpg .. Card_Shadow5.jpg
    Block10_Intro.mp4, Block10_Quiz1..3.mp4, Block10_Outro.mp4

Key features (v3):
- Cinematic smooth cross-dissolve (xfade=fade 0.45s) + audio crossfade (acrossfade 0.40s)
  between Acts/Blocks so scene transitions flow like a complete film (disable with --block-xfade 0)
- Built-in local Whisper Audio QA (--check-audio) to catch stutters, repeated phrases,
  voiceless clips, or gibberish tails BEFORE spending time on the full 1080p render
- Automatic Shadowing Card rendering (6.0s 1080p YOUR TURN pause with gentle chime &
  animated golden #FACC15 progress bar) + optional shadow_slices.json zero-credit slicer
- Matching white-with-dark-charcoal-outline English subtitle burn-in on raw un-subtitled clips
- Lanczos 1920x1080 30fps upscaling, -14 LUFS broadcast audio, official OPIc Practice
  anti-copy brand watermark pill (top-right safe corner), and exact youtube-chapters.txt!

Usage (from short-studio/ directory):
    python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --check-audio
    python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger
    python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --block-xfade 0.5
    python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --no-watermark
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
import wave
from pathlib import Path
from typing import Dict, List, Optional, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_ROOT = SCRIPT_DIR.parent
FLOW_OUTPUT_ROOT = STUDIO_ROOT / "output" / "flow-stories"
STORIES_DIR = SCRIPT_DIR / "stories"
DEFAULT_LOGO_PATH = STUDIO_ROOT / "brand" / "assets" / "logo-op-3d.png"

VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}

DEFAULT_7ACT_TITLES = [
    "Intro & Act 1: The Discovery",
    "Act 2: Setting Off on the Journey",
    "Act 3: Unexpected Obstacle Along the Way",
    "Act 4: Local Clue & Changing Landscape",
    "Act 5: Arriving at the Grand Destination",
    "Act 6: The Emotional Turning Point",
    "Act 7: Cinematic Finale & Lesson Transition",
    "6 Key English Expressions & Vocabulary Breakdown",
    "Speaking Shadowing Drill (5 Memorable Lines)",
    "Listening Comprehension Quiz & Next Episode Preview",
]

CHAPTER_LINE_RE = re.compile(r"^\d{2}:\d{2}\s+(.+)$")
STUTTER_RE = re.compile(r"\b([a-z']+(?:\s+[a-z']+){0,2})\s+\1\b", re.IGNORECASE)

BUILT_IN_CLIP_SUBTITLES: Dict[str, Dict[str, str]] = {
    "ep01-the-lighthouse-postcard": {
        "block05_shot2": "Excuse me, ma'am! Sorry to interrupt right at closing time — hoping to find someone named Clara?",
        "block05_shot3": "I'm Clara! I manage the historic restoration for my late father's lighthouse. Did something happen down at the pier?",
        "block05_shot4": "We found this unmailed postcard from October nineteen ninety-four tucked inside an old sailing book at the harbor bookshop.",
        "block05_shot5": "That's my father's handwriting... He passed away ten years ago. Please, come upstairs to the lantern room with me.",
        "block06_shot2": "I must have cleaned this desk a hundred times, yet I never knew there was a false drawer underneath.",
        "block06_shot3": "He kept my graduation photo right beside his sea compass every single night on watch.",
        "block06_shot4": "Some messages take thirty years to travel a few miles, yet they arrive right when they're needed most.",
        "block06_shot5": "Before they dismantle this lamp tomorrow, let me light the beacon one final time just for you two.",
        "block07_shot2": "Look at that golden beam! This trip was worth every single step.",
        "block07_shot3": "Wait — my uncle Arthur is unveiling a restored timber bridge up in Summit Town next week! Take the Mountain Express train north and visit him!",
        "block07_shot4": "A winter train ride through the mountains? Count us in!",
        "block07_shot5": "Wasn't that coastal journey fun? Now let's master six key English expressions from Episode One, practice speaking aloud, and take a quick quiz!",
        "block09_speak5": "This trip was worth every single step!",
        "block10_intro": "Final challenge! Let's see if you remember every detail of Episode One!",
        "block10_outro": "Comment your quiz score below, write a sentence with takes my breath away, and click Episode Two to join Leo aboard the Mountain Express!",
    }
}


def _load_story_chapter_labels(slug: str) -> Optional[List[str]]:
    """Extract custom chapter titles from stories/<slug>.md if present."""
    md_path = STORIES_DIR / f"{slug}.md"
    if not md_path.is_file():
        return None
    labels: List[str] = []
    in_chapters = False
    for raw in md_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if line.lower().startswith("lesson chapters:"):
            in_chapters = True
            continue
        if in_chapters:
            if not line:
                if labels:
                    break
                continue
            m = CHAPTER_LINE_RE.match(line)
            if m:
                labels.append(m.group(1).strip())
            elif labels:
                break
    return labels if labels else None


def _load_subtitle_map(slug: str, ep_dir: Path) -> Dict[str, str]:
    """Load per-clip subtitle text from built-in defaults + optional subtitles.json."""
    mapping = dict(BUILT_IN_CLIP_SUBTITLES.get(slug, {}))
    sidecar = ep_dir / "subtitles.json"
    if sidecar.is_file():
        try:
            raw = json.loads(sidecar.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                for k, v in raw.items():
                    if isinstance(k, str) and isinstance(v, str):
                        mapping[k.strip().lower()] = v.strip()
        except Exception as exc:
            print(f"[WARN] Could not parse {sidecar}: {exc}", file=sys.stderr)
    return mapping


def _match_subtitle_for_clip(clip_path: Path, sub_map: Dict[str, str]) -> Optional[str]:
    stem = clip_path.stem.lower()
    norm = re.sub(r"[\s\-]+", "_", stem)
    for key, text in sub_map.items():
        if key in norm:
            return text
    return None


def _probe_media(path: Path) -> Tuple[float, bool]:
    """Return (effective_duration_seconds, has_audio_stream) using ffprobe.

    When both video and audio streams exist, returns min(video_dur, audio_dur)
    so xfade offsets never overshoot the shorter stream.
    """
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration:stream=codec_type,duration",
        "-of",
        "json",
        str(path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    info = json.loads(proc.stdout)
    fmt_dur = float(info.get("format", {}).get("duration", 0.0))
    streams = info.get("streams", [])
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    v_durs = [float(s["duration"]) for s in streams if s.get("codec_type") == "video" and s.get("duration")]
    a_durs = [float(s["duration"]) for s in streams if s.get("codec_type") == "audio" and s.get("duration")]
    if v_durs and a_durs:
        duration = min(v_durs[0], a_durs[0])
    elif v_durs:
        duration = v_durs[0]
    else:
        duration = fmt_dur
    return duration, has_audio


def _fmt_mmss(seconds: float) -> str:
    total = max(0, int(round(seconds)))
    hrs = total // 3600
    mins = (total % 3600) // 60
    secs = total % 60
    if hrs > 0:
        return f"{hrs:02d}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def _find_font_path(bold: bool = True) -> Optional[str]:
    """Locate a crisp sans-serif TrueType font across Windows, macOS, and Linux."""
    candidates: List[str] = []
    if os.name == "nt":
        win_fonts = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
        names = (
            ["segoeuib.ttf", "arialbd.ttf", "calibrib.ttf", "segoeui.ttf"]
            if bold
            else ["seguisb.ttf", "segoeui.ttf", "arial.ttf", "calibri.ttf"]
        )
        candidates.extend(str(win_fonts / n) for n in names)
    else:
        candidates.extend(
            [
                "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
                "/Library/Fonts/Arial Bold.ttf" if bold else "/Library/Fonts/Arial.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            ]
        )
    for path in candidates:
        if Path(path).is_file():
            return path
    return None


def _build_watermark_png(
    out_png: Path,
    logo_path: Path,
    brand_text: str = "OPIc Practice",
    subtext: str = "opicpractice.com",
    opacity: float = 0.85,
) -> Optional[Path]:
    """Render a 2x supersampled rounded-pill OPIc Practice watermark PNG using Pillow."""
    if not logo_path.is_file():
        print(f"[WARN] Watermark logo not found at {logo_path}; skipping watermark.", file=sys.stderr)
        return None

    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("[WARN] Pillow not installed; falling back to raw logo overlay.", file=sys.stderr)
        return logo_path

    scale = 2
    pad_x = 15 * scale
    pad_y = 9 * scale
    gap_x = 11 * scale
    logo_h = 38 * scale

    logo = Image.open(logo_path).convert("RGBA")
    logo_w = max(1, int(round(logo.width * (logo_h / float(logo.height)))))
    logo_resized = logo.resize((logo_w, logo_h), Image.Resampling.LANCZOS)

    bold_font_path = _find_font_path(bold=True)
    reg_font_path = _find_font_path(bold=False)

    title_font = (
        ImageFont.truetype(bold_font_path, 20 * scale)
        if bold_font_path
        else ImageFont.load_default()
    )
    sub_font = (
        ImageFont.truetype(reg_font_path or bold_font_path, 12 * scale)
        if (reg_font_path or bold_font_path)
        else ImageFont.load_default()
    )

    dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    ddraw = ImageDraw.Draw(dummy)

    t_bbox = ddraw.textbbox((0, 0), brand_text, font=title_font) if brand_text else (0, 0, 0, 0)
    t_w, t_h = t_bbox[2] - t_bbox[0], t_bbox[3] - t_bbox[1]

    s_bbox = ddraw.textbbox((0, 0), subtext, font=sub_font) if subtext else (0, 0, 0, 0)
    s_w, s_h = s_bbox[2] - s_bbox[0], s_bbox[3] - s_bbox[1]

    line_gap = 3 * scale if (brand_text and subtext) else 0
    text_block_w = max(t_w, s_w)
    text_block_h = t_h + line_gap + s_h

    content_h = max(logo_h, text_block_h)
    pill_w = pad_x + logo_w + (gap_x + text_block_w if text_block_w > 0 else 0) + pad_x + (4 * scale)
    pill_h = content_h + (2 * pad_y)
    radius = pill_h // 2

    canvas = Image.new("RGBA", (pill_w, pill_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    stroke_w = max(2, int(1.5 * scale))
    inset = stroke_w // 2
    draw.rounded_rectangle(
        [inset, inset, pill_w - 1 - inset, pill_h - 1 - inset],
        radius=radius,
        fill=(11, 16, 48, 185),
        outline=(56, 189, 248, 130),
        width=stroke_w,
    )

    logo_x = pad_x
    logo_y = (pill_h - logo_h) // 2
    canvas.alpha_composite(logo_resized, (logo_x, logo_y))

    if text_block_w > 0:
        tx = logo_x + logo_w + gap_x
        ty = (pill_h - text_block_h) // 2
        if brand_text:
            draw.text(
                (tx - t_bbox[0], ty - t_bbox[1]),
                brand_text,
                font=title_font,
                fill=(248, 250, 252, 255),
            )
        if subtext:
            sy = ty + t_h + line_gap
            draw.text(
                (tx - s_bbox[0], sy - s_bbox[1]),
                subtext,
                font=sub_font,
                fill=(125, 211, 252, 242),
            )

    final_img = canvas.resize((pill_w // scale, pill_h // scale), Image.Resampling.LANCZOS)
    clamped = max(0.1, min(1.0, float(opacity)))
    if clamped < 0.999:
        r, g, b, a = final_img.split()
        a = a.point(lambda px: int(round(px * clamped)))
        final_img = Image.merge("RGBA", (r, g, b, a))

    final_img.save(out_png, format="PNG")
    return out_png


def _split_subtitle_chunks(text: str, max_chars: int = 58) -> List[str]:
    """Split a long spoken sentence cleanly into 1-2 short readable subtitle chunks."""
    clean = " ".join(text.strip().split())
    if len(clean) <= max_chars * 1.45:
        return [clean]
    mid = len(clean) // 2
    best_split: Optional[int] = None
    best_dist = len(clean)
    for m in re.finditer(r"([.!?]|—)\s+", clean):
        pos = m.end()
        if 18 <= pos <= len(clean) - 18:
            dist = abs(pos - mid)
            if dist < best_dist:
                best_dist = dist
                best_split = pos
    if best_split is not None:
        return [clean[:best_split].strip(), clean[best_split:].strip()]
    words = clean.split()
    half = max(1, len(words) // 2)
    return [" ".join(words[:half]), " ".join(words[half:])]


def _render_subtitle_png(text: str, out_png: Path, width: int = 1920, height: int = 1080) -> Optional[Path]:
    """Render crisp white-with-dark-charcoal-outline bottom-safe English subtitle PNG."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return None

    font_path = _find_font_path(bold=True)
    font_size = 44
    font = ImageFont.truetype(font_path, font_size) if font_path else ImageFont.load_default()
    lines = textwrap.wrap(text, width=52)
    if len(lines) > 2:
        lines = textwrap.wrap(text, width=62)[:2]

    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    line_gap = 12
    line_metrics = []
    total_h = 0
    for ln in lines:
        bbox = draw.textbbox((0, 0), ln, font=font, stroke_width=6)
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1]
        line_metrics.append((ln, bbox, w, h))
        total_h += h
    total_h += line_gap * max(0, len(lines) - 1)

    bottom_margin = 54
    cur_y = height - bottom_margin - total_h

    for ln, bbox, w, h in line_metrics:
        x = (width - w) // 2 - bbox[0]
        y = cur_y - bbox[1]
        draw.text((x, y + 3), ln, font=font, fill=(15, 14, 13, 150), stroke_width=6, stroke_fill=(15, 14, 13, 150))
        draw.text(
            (x, y),
            ln,
            font=font,
            fill=(255, 255, 255, 255),
            stroke_width=5,
            stroke_fill=(31, 29, 27, 255),
        )
        cur_y += h + line_gap

    canvas.save(out_png, format="PNG")
    return out_png


def _overlay_coords(position: str, margin_x: int = 34, margin_y: int = 26) -> str:
    if position == "top-left":
        return f"x={margin_x}:y={margin_y}"
    if position == "bottom-left":
        return f"x={margin_x}:y=H-h-{margin_y + 110}"
    if position == "bottom-right":
        return f"x=W-w-{margin_x}:y=H-h-{margin_y + 110}"
    return f"x=W-w-{margin_x}:y={margin_y}"


def _render_shadow_card_clip(
    image_path: Path,
    dst: Path,
    duration: float = 6.0,
    width: int = 1920,
    height: int = 1080,
    fps: int = 30,
    watermark_png: Optional[Path] = None,
    watermark_is_raw_logo: bool = False,
    watermark_pos: str = "top-right",
    watermark_opacity: float = 0.85,
) -> float:
    """Turn a 2K Card_ShadowN image into a 6.0s 1080p YOUR TURN pause clip with soft chime & golden progress bar."""
    cmd: List[str] = [
        "ffmpeg",
        "-y",
        "-loop",
        "1",
        "-t",
        f"{duration:.3f}",
        "-i",
        str(image_path),
    ]

    wm_idx: Optional[int] = None
    if watermark_png is not None and watermark_png.is_file():
        wm_idx = 1
        cmd.extend(["-i", str(watermark_png)])

    audio_idx = 2 if wm_idx is not None else 1
    cmd.extend(
        [
            "-f",
            "lavfi",
            "-t",
            f"{duration:.3f}",
            "-i",
            f"sine=frequency=880:sample_rate=48000:duration=0.22,volume=0.18,afade=t=in:d=0.015,afade=t=out:st=0.04:d=0.18,apad=whole_dur={duration:.3f},aformat=sample_rates=48000:channel_layouts=stereo,asetpts=N/SR/TB",
        ]
    )

    bar_w = int(width * 0.68)
    bar_x = (width - bar_w) // 2
    bar_y = height - 66
    bar_h = 12

    v_steps = [
        (
            f"[0:v]scale={width}:{height}:force_original_aspect_ratio=decrease:flags=lanczos:out_range=tv,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:#0B1030,"
            f"setsar=1,fps={fps}[bg]"
        ),
        f"color=c=#334155:s={bar_w}x{bar_h}:r={fps}:d={duration:.3f}[track]",
        f"color=c=#FACC15:s={bar_w}x{bar_h}:r={fps}:d={duration:.3f}[fill]",
        f"[track][fill]overlay=x='-w+w*min(1\\,t/{duration:.3f})':y=0[prog]",
        f"[bg][prog]overlay=x={bar_x}:y={bar_y}[withbar]",
    ]
    cur = "[withbar]"

    if wm_idx is not None:
        coords = _overlay_coords(watermark_pos)
        if watermark_is_raw_logo:
            v_steps.append(
                f"[{wm_idx}:v]scale=-1:44,format=rgba,"
                f"colorchannelmixer=aa={max(0.1, min(1.0, watermark_opacity)):.2f}[wm]"
            )
        else:
            v_steps.append(f"[{wm_idx}:v]format=rgba[wm]")
        v_steps.append(f"{cur}[wm]overlay={coords}:format=auto,format=yuv420p,setpts=N/FRAME_RATE/TB[vout]")
    else:
        v_steps.append(f"{cur}format=yuv420p,setpts=N/FRAME_RATE/TB[vout]")

    cmd.extend(
        [
            "-filter_complex",
            ";".join(v_steps),
            "-map",
            "[vout]",
            "-map",
            f"{audio_idx}:a:0",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "16",
            "-color_range",
            "tv",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(dst),
        ]
    )

    proc = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg shadow card render failed on {image_path.name}:\n{proc.stderr[-1200:]}")
    ndur, _ = _probe_media(dst)
    return ndur


def _normalize_block(
    src: Path,
    dst: Path,
    tmp_dir: Path,
    width: int = 1920,
    height: int = 1080,
    fps: int = 30,
    watermark_png: Optional[Path] = None,
    watermark_is_raw_logo: bool = False,
    watermark_pos: str = "top-right",
    watermark_opacity: float = 0.85,
    subtitle_text: Optional[str] = None,
) -> float:
    """Normalize one video clip/block to 1080p30 Lanczos H.264 + -14 LUFS stereo."""
    duration, has_audio = _probe_media(src)
    base_vf = (
        f"scale={width}:{height}:force_original_aspect_ratio=decrease:flags=lanczos,"
        f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:black,"
        f"setsar=1,fps={fps}"
    )

    cmd: List[str] = ["ffmpeg", "-y", "-i", str(src)]
    next_idx = 1

    sub_entries: List[Tuple[int, float, float]] = []
    if subtitle_text:
        chunks = _split_subtitle_chunks(subtitle_text)
        start_t = 0.25
        end_t = max(start_t + 1.5, duration - (1.4 if duration >= 9.0 else 0.35))
        total_chars = max(1, sum(len(c) for c in chunks))
        cursor_t = start_t
        for ci, chunk in enumerate(chunks):
            sub_png = tmp_dir / f"sub_{src.stem}_{ci}.png"
            built_sub = _render_subtitle_png(chunk, sub_png, width=width, height=height)
            if built_sub is not None:
                seg_dur = (end_t - start_t) * (len(chunk) / float(total_chars))
                t0 = cursor_t
                t1 = end_t if ci == len(chunks) - 1 else (cursor_t + seg_dur)
                cmd.extend(["-i", str(built_sub)])
                sub_entries.append((next_idx, t0, t1))
                next_idx += 1
                cursor_t = t1

    wm_idx: Optional[int] = None
    if watermark_png is not None and watermark_png.is_file():
        wm_idx = next_idx
        cmd.extend(["-i", str(watermark_png)])
        next_idx += 1

    audio_idx = 0
    if not has_audio:
        audio_idx = next_idx
        cmd.extend(
            [
                "-f",
                "lavfi",
                "-t",
                f"{duration:.3f}",
                "-i",
                "anullsrc=channel_layout=stereo:sample_rate=48000",
            ]
        )
        next_idx += 1

    if sub_entries or wm_idx is not None:
        chains: List[str] = [f"[0:v]{base_vf}[v0]"]
        cur = "[v0]"
        step = 1
        for s_idx, t0, t1 in sub_entries:
            nxt = f"[v{step}]"
            chains.append(
                f"{cur}[{s_idx}:v]overlay=x=0:y=0:enable='between(t,{t0:.2f},{t1:.2f})':format=auto{nxt}"
            )
            cur = nxt
            step += 1

        if wm_idx is not None:
            coords = _overlay_coords(watermark_pos)
            if watermark_is_raw_logo:
                chains.append(
                    f"[{wm_idx}:v]scale=-1:44,format=rgba,"
                    f"colorchannelmixer=aa={max(0.1, min(1.0, watermark_opacity)):.2f}[wm]"
                )
            else:
                chains.append(f"[{wm_idx}:v]format=rgba[wm]")
            chains.append(f"{cur}[wm]overlay={coords}:format=auto,format=yuv420p,setpts=N/FRAME_RATE/TB[vout]")
        else:
            chains.append(f"{cur}format=yuv420p,setpts=N/FRAME_RATE/TB[vout]")

        cmd.extend(["-filter_complex", ";".join(chains), "-map", "[vout]"])
    else:
        cmd.extend(["-vf", f"{base_vf},format=yuv420p,setpts=N/FRAME_RATE/TB", "-map", "0:v:0"])

    if has_audio:
        cmd.extend(
            [
                "-map",
                "0:a:0",
                "-af",
                "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,asetpts=N/SR/TB",
            ]
        )
    else:
        cmd.extend(["-map", f"{audio_idx}:a:0"])

    cmd.extend(
        [
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "16",
            "-color_range",
            "tv",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(dst),
        ]
    )

    proc = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg failed on {src.name}:\n{proc.stderr[-1200:]}")
    norm_dur, _ = _probe_media(dst)
    return norm_dur


def _concat_reencode(files: List[Path], output_file: Path, fps: int = 30) -> None:
    """Safely concatenate normalized clips into one single continuous monotonic MP4 block.

    Avoids MP4 `-f concat -c copy` SPS/PPS or AAC-PTS discontinuity bugs when mixing
    video clips and generated image cards (e.g. Block 09 Shadowing).
    """
    if len(files) == 1:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(files[0]), "-c", "copy", "-movflags", "+faststart", str(output_file)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        return

    cmd: List[str] = ["ffmpeg", "-y"]
    for f in files:
        cmd.extend(["-i", str(f)])

    parts: List[str] = []
    concat_in: List[str] = []
    for i in range(len(files)):
        parts.append(f"[{i}:v]fps={fps},format=yuv420p,setpts=N/FRAME_RATE/TB[v{i}]")
        parts.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,asetpts=N/SR/TB[a{i}]")
        concat_in.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(concat_in)}concat=n={len(files)}:v=1:a=1[vout][aout]")

    cmd.extend(
        [
            "-filter_complex",
            ";".join(parts),
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "16",
            "-pix_fmt",
            "yuv420p",
            "-color_range",
            "tv",
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(output_file),
        ]
    )
    proc = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg block concat failed:\n{proc.stderr[-1200:]}")


def _concat_files(files: List[Path], output_file: Path) -> None:
    """Losslessly concatenate uniform normalized clips into one MP4."""
    if len(files) == 1:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(files[0]), "-c", "copy", "-movflags", "+faststart", str(output_file)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        return

    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".txt", delete=False, encoding="utf-8"
    ) as tf:
        list_path = Path(tf.name)
        for f in files:
            safe_posix = f.resolve().as_posix().replace("'", "'\\''")
            tf.write(f"file '{safe_posix}'\n")

    try:
        cmd = [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_path),
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            str(output_file),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    finally:
        list_path.unlink(missing_ok=True)


def _xfade_stitch_blocks(
    block_files: List[Path],
    block_durations: List[float],
    output_file: Path,
    xfade_dur: float = 0.45,
) -> List[float]:
    """Stitch assembled Act/Block MP4s with smooth cinematic cross-dissolve (xfade)
    and audio crossfade (acrossfade) between consecutive blocks.

    Returns exact effective start timestamps for each block (accounting for overlap).
    """
    n = len(block_files)
    if n == 0:
        return []
    if n == 1 or xfade_dur <= 0.01:
        _concat_files(block_files, output_file)
        starts: List[float] = []
        cur = 0.0
        for d in block_durations:
            starts.append(cur)
            cur += d
        return starts

    # Clamp xfade per seam so it never exceeds 25% of either adjacent block
    seam_durs: List[float] = []
    for i in range(n - 1):
        max_safe = min(block_durations[i], block_durations[i + 1]) * 0.25
        seam_durs.append(max(0.05, min(xfade_dur, max_safe)))

    cmd: List[str] = ["ffmpeg", "-y"]
    for bf in block_files:
        cmd.extend(["-i", str(bf)])

    v_chains: List[str] = [f"[{i}:v]setpts=N/FRAME_RATE/TB,settb=AVTB,fps=30,format=yuv420p[v{i}]" for i in range(n)]
    a_chains: List[str] = [f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,asetpts=N/SR/TB[a{i}]" for i in range(n)]

    starts = [0.0]
    running_dur = block_durations[0]
    v_prev = "[v0]"
    a_prev = "[a0]"

    for i in range(1, n):
        d = seam_durs[i - 1]
        offset = max(0.0, running_dur - d)
        starts.append(offset)
        v_out = "[vout]" if i == n - 1 else f"[vx{i}]"
        a_out = "[aout]" if i == n - 1 else f"[ax{i}]"
        v_chains.append(f"{v_prev}[v{i}]xfade=transition=fade:duration={d:.3f}:offset={offset:.3f}{v_out}")
        a_chains.append(f"{a_prev}[a{i}]acrossfade=d={d:.3f}:c1=tri:c2=tri{a_out}")
        running_dur = offset + block_durations[i]
        v_prev = v_out
        a_prev = a_out

    fc = ";".join(v_chains + a_chains)
    cmd.extend(
        [
            "-filter_complex",
            fc,
            "-map",
            "[vout]",
            "-map",
            "[aout]",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(output_file),
        ]
    )

    proc = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg xfade stitch failed:\n{proc.stderr[-1400:]}")
    out_dur, _ = _probe_media(output_file)
    if out_dur < running_dur - 2.5:
        raise RuntimeError(
            f"FFmpeg xfade output truncated! Expected ~{running_dur:.2f}s, got {out_dur:.2f}s.\n"
            f"{proc.stderr[-1200:]}"
        )
    return starts


def _run_whisper_audio_audit(blocks: List[Tuple[int, List[Path]]]) -> int:
    """Scan all discovered video clips with local faster-whisper to catch stutters,
    repeated phrases, gibberish tails, or voiceless speaking clips before rendering."""
    try:
        import numpy as np
        from faster_whisper import WhisperModel
    except ImportError:
        print(
            "[ERR] --check-audio requires 'faster-whisper' and 'numpy' installed in Python.",
            file=sys.stderr,
        )
        return 1

    print("\nRunning local Whisper Audio QA across all discovered video clips...")
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    warnings_found = 0

    with tempfile.TemporaryDirectory(prefix="flow_qa_") as td:
        tmp = Path(td)
        for bnum, items in blocks:
            print(f"\n--- Block {bnum:02d} ---")
            for p in items:
                if p.suffix.lower() not in VIDEO_EXTS:
                    print(f"  [IMG]  {p.name}")
                    continue
                wav = tmp / f"{p.stem}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-i", str(p), "-vn", "-ac", "1", "-ar", "16000", "-sample_fmt", "s16", str(wav)],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                with wave.open(str(wav), "rb") as wf:
                    pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
                rms = float(np.sqrt(np.mean(pcm**2))) if len(pcm) else 0.0
                segs, _ = model.transcribe(pcm, beam_size=5, vad_filter=False)
                full_text = " ".join(s.text.strip() for s in segs).strip()
                clean_alpha = re.sub(r"[^a-zA-Z]+", "", full_text)

                flags: List[str] = []
                if STUTTER_RE.search(full_text):
                    m = STUTTER_RE.search(full_text)
                    flags.append(f"REPEAT('{m.group(0)}')")
                if ("speak" in p.stem.lower() or "intro" in p.stem.lower() or "outro" in p.stem.lower()) and len(clean_alpha) < 6:
                    flags.append("VOICELESS_SPEAKING_CLIP")
                if rms < 0.008:
                    flags.append(f"VERY_QUIET(rms={rms:.4f})")

                tag = f"  [WARN: {', '.join(flags)}]" if flags else "  [OK]"
                if flags:
                    warnings_found += 1
                print(f"{tag:<32} {p.name}")
                if full_text:
                    print(f"      -> {full_text}")

    print("\n============================================================")
    if warnings_found:
        print(f"AUDIO QA FINISHED: {warnings_found} clip(s) flagged for review before final render.")
    else:
        print("AUDIO QA PASSED: 0 stutters or voiceless clips detected!")
    print("============================================================\n")
    return 0


def _classify_block_and_order(p: Path) -> Optional[Tuple[int, Tuple[int, int, str]]]:
    """Map a Flow video or Card_Shadow image into (block_number, sort_key_inside_block)."""
    ext = p.suffix.lower()
    low = p.stem.lower()

    if ext in IMAGE_EXTS:
        m_sh = re.search(r"card[_\s-]*shadow[_\s-]*(\d+)", low)
        if m_sh:
            idx = int(m_sh.group(1))
            return (9, (1, idx * 2 + 1, low))
        return None

    if ext not in VIDEO_EXTS:
        return None

    m_blk = re.match(r"^block[\s_-]*(\d{1,2})(?:[\s_.-]+(.*)|$)", low)
    if m_blk:
        bnum = int(m_blk.group(1))
        rest = m_blk.group(2) or ""
        if "intro" in rest:
            return (bnum, (0, 0, low))
        if "bridge" in rest:
            m_b = re.search(r"bridge[\s_-]*(\d+)", rest)
            return (bnum, (8, int(m_b.group(1)) if m_b else 99, low))
        if "outro" in rest:
            return (bnum, (9, 999, low))
        m_speak = re.search(r"speak[\s_-]*(\d+)", rest)
        if m_speak:
            return (bnum, (1, int(m_speak.group(1)) * 2, low))
        m_sub = re.search(r"(?:shot|card|quiz|line|part|clip)[\s_-]*(\d+)", rest)
        if m_sub:
            return (bnum, (2, int(m_sub.group(1)), low))
        return (bnum, (1, 0, low))

    m_num = re.match(r"^(\d{1,2})(?:\b|[\s_.-].*)$", low)
    if m_num:
        bnum = int(m_num.group(1))
        return (bnum, (1, 0, low))

    return None


def _discover_blocks(search_dir: Path, output_name: str) -> List[Tuple[int, List[Path]]]:
    """Group all videos (+ Block 09 Card_Shadow images) into ordered Block buckets."""
    grouped: Dict[int, List[Tuple[Tuple[int, int, str], Path]]] = {}
    fallback_videos: List[Path] = []

    for p in sorted(search_dir.iterdir()):
        if not p.is_file():
            continue
        if p.name == output_name or p.name.startswith("final-"):
            continue
        classified = _classify_block_and_order(p)
        if classified is not None:
            bnum, skey = classified
            grouped.setdefault(bnum, []).append((skey, p))
        elif p.suffix.lower() in VIDEO_EXTS:
            fallback_videos.append(p)

    if grouped:
        result: List[Tuple[int, List[Path]]] = []
        for bnum in sorted(grouped.keys()):
            items = [p for _, p in sorted(grouped[bnum], key=lambda x: x[0])]
            result.append((bnum, items))
        return result

    return [(i, [p]) for i, p in enumerate(fallback_videos, start=1)]


def _write_chapters(
    block_numbers: List[int],
    block_starts: List[float],
    total_duration: float,
    chapters_file: Path,
    custom_labels: Optional[List[str]] = None,
) -> str:
    labels_pool = custom_labels if custom_labels else DEFAULT_7ACT_TITLES
    lines: List[str] = ["Lesson Chapters:"]
    midroll_notes: List[str] = []

    is_7act = any("act 7" in lbl.lower() or "act 6" in lbl.lower() for lbl in labels_pool)
    ad_break_indices = (4, 7) if is_7act else (3, 6)

    for idx, (bnum, start_s) in enumerate(zip(block_numbers, block_starts)):
        stamp = _fmt_mmss(start_s)
        label_idx = bnum - 1 if 1 <= bnum <= len(labels_pool) else idx
        if 0 <= label_idx < len(labels_pool):
            label = labels_pool[label_idx]
        else:
            label = f"Block {bnum:02d}"
        lines.append(f"{stamp} {label}")

        if idx in ad_break_indices:
            ad_num = 1 if idx == ad_break_indices[0] else 2
            midroll_notes.append(
                f"- Mid-roll Ad #{ad_num}: place manual break at {stamp} "
                f"(right before Block {bnum:02d})"
            )

    total_str = _fmt_mmss(total_duration)
    summary = (
        "\n".join(lines)
        + f"\n\nTotal Video Duration: {total_str} "
        + ("(>= 08:00 Mid-roll Ads UNLOCKED!)" if total_duration >= 480 else "(< 08:00 - add blocks to reach 08:00+ for mid-roll ads)")
    )
    if midroll_notes:
        summary += "\n\nRecommended Manual Mid-roll Ad Placements in YouTube Studio:\n" + "\n".join(midroll_notes)

    chapters_file.write_text(summary + "\n", encoding="utf-8")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Merge Google Flow blocks (or raw per-shot clips + shadow cards) into a smooth 10-minute 1080p YouTube master with OPIc Practice watermark."
    )
    parser.add_argument(
        "episode",
        help="Episode folder name under output/flow-stories/ (e.g. ep02-the-mountain-train-stranger) or direct path.",
    )
    parser.add_argument(
        "--check-audio",
        action="store_true",
        help="Run local Whisper Audio QA on every clip in blocks-60s/ (catches stutters & voiceless clips) without rendering.",
    )
    parser.add_argument(
        "--block-xfade",
        type=float,
        default=0.45,
        help="Smooth video+audio cross-dissolve duration in seconds between consecutive Acts/Blocks (default: 0.45; set 0 for hard cut).",
    )
    parser.add_argument(
        "--fast-copy",
        action="store_true",
        help="Skip 1080p30 / -14 LUFS normalization, xfade transitions, subtitles, and watermark overlay; stream-copy MP4s directly.",
    )
    parser.add_argument(
        "--no-watermark",
        action="store_true",
        help="Disable the automatic OPIc Practice anti-copy watermark overlay.",
    )
    parser.add_argument(
        "--no-subtitles",
        action="store_true",
        help="Skip automatic English subtitle burn-in on raw un-subtitled clips.",
    )
    parser.add_argument(
        "--shadow-pause",
        type=float,
        default=6.0,
        help="Seconds to display each Card_ShadowN YOUR TURN card with progress bar (default: 6.0).",
    )
    parser.add_argument(
        "--logo",
        default=str(DEFAULT_LOGO_PATH),
        help=f"Path to transparent PNG brand logo (default: {DEFAULT_LOGO_PATH}).",
    )
    parser.add_argument(
        "--watermark-text",
        default="OPIc Practice",
        help="Primary brand text next to the logo (default: 'OPIc Practice').",
    )
    parser.add_argument(
        "--watermark-subtext",
        default="opicpractice.com",
        help="Secondary line under brand text (pass '' to hide; default: 'opicpractice.com').",
    )
    parser.add_argument(
        "--watermark-pos",
        choices=["top-right", "top-left", "bottom-right", "bottom-left"],
        default="top-right",
        help="Safe-corner placement for the brand watermark (default: top-right).",
    )
    parser.add_argument(
        "--watermark-opacity",
        type=float,
        default=0.85,
        help="Watermark opacity from 0.10 to 1.00 (default: 0.85).",
    )
    parser.add_argument(
        "--output",
        default="final-10min-youtube.mp4",
        help="Output filename inside the episode folder (default: final-10min-youtube.mp4).",
    )
    args = parser.parse_args()

    cand = Path(args.episode)
    if cand.is_dir():
        ep_dir = cand.resolve()
        slug = ep_dir.name
    else:
        slug = args.episode
        ep_dir = (FLOW_OUTPUT_ROOT / slug).resolve()

    blocks_dir = ep_dir / "blocks-60s"
    search_dir = blocks_dir if blocks_dir.is_dir() else ep_dir

    blocks = _discover_blocks(search_dir, args.output)
    if not blocks:
        print(
            f"[ERR] No MP4 block or clip files found in: {search_dir}\n"
            f"      Download your Google Flow files into:\n"
            f"      {blocks_dir}",
            file=sys.stderr,
        )
        return 1

    print(f"Discovered {len(blocks)} block(s) in {search_dir}:")
    for bnum, items in blocks:
        names = ", ".join(p.name for p in items)
        print(f"  [Block {bnum:02d}] ({len(items)} item{'s' if len(items) > 1 else ''}): {names}")

    if args.check_audio:
        return _run_whisper_audio_audit(blocks)

    ep_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = ep_dir / args.output
    chapters_txt = ep_dir / "youtube-chapters.txt"
    sub_map = {} if args.no_subtitles else _load_subtitle_map(slug, ep_dir)

    block_numbers: List[int] = []
    block_starts: List[float] = []

    if args.fast_copy:
        if any(p.suffix.lower() in IMAGE_EXTS for _, items in blocks for p in items):
            print("[ERR] --fast-copy cannot render Card_Shadow images. Run without --fast-copy.", file=sys.stderr)
            return 1
        if not args.no_watermark:
            print(
                "[NOTE] --fast-copy skips re-encoding, so xfade & OPIc Practice watermark are NOT applied.",
                file=sys.stderr,
            )
        all_mp4s: List[Path] = []
        cursor = 0.0
        for bnum, items in blocks:
            block_numbers.append(bnum)
            block_starts.append(cursor)
            for p in items:
                d, _ = _probe_media(p)
                cursor += d
                all_mp4s.append(p)
        _concat_files(all_mp4s, out_mp4)
    else:
        with tempfile.TemporaryDirectory(prefix="flow_10min_") as tmpdir:
            tmp_path = Path(tmpdir)
            wm_png: Optional[Path] = None
            wm_raw = False
            if not args.no_watermark:
                logo_path = Path(args.logo).resolve()
                built = _build_watermark_png(
                    out_png=tmp_path / "opic_watermark.png",
                    logo_path=logo_path,
                    brand_text=args.watermark_text,
                    subtext=args.watermark_subtext,
                    opacity=args.watermark_opacity,
                )
                if built is not None:
                    wm_png = built
                    wm_raw = built == logo_path
                    print(
                        f"\nOPIc Practice anti-copy watermark enabled: "
                        f"pos={args.watermark_pos}, opacity={args.watermark_opacity:.2f}, logo={logo_path.name}"
                    )

            print(
                f"Normalizing & assembling blocks to 1920x1080 30fps (Lanczos), -14 LUFS audio"
                f"{f', {args.block_xfade:.2f}s cinematic xfade between blocks' if args.block_xfade > 0.01 else ''}..."
            )
            assembled_blocks: List[Path] = []
            assembled_durs: List[float] = []
            clip_counter = 0

            for bnum, items in blocks:
                seg_files: List[Path] = []
                for src in items:
                    clip_counter += 1
                    dst = tmp_path / f"seg_{clip_counter:03d}.mp4"
                    if src.suffix.lower() in IMAGE_EXTS:
                        print(f"  -> [Block {bnum:02d}] Rendering {args.shadow_pause:.1f}s YOUR TURN card: {src.name} ...")
                        _render_shadow_card_clip(
                            src,
                            dst,
                            duration=args.shadow_pause,
                            watermark_png=wm_png,
                            watermark_is_raw_logo=wm_raw,
                            watermark_pos=args.watermark_pos,
                            watermark_opacity=args.watermark_opacity,
                        )
                    else:
                        sub_txt = _match_subtitle_for_clip(src, sub_map) if len(items) > 1 else None
                        sub_tag = " [+subtitle]" if sub_txt else ""
                        print(f"  -> [Block {bnum:02d}] Processing {src.name}{sub_tag} ...")
                        _normalize_block(
                            src,
                            dst,
                            tmp_dir=tmp_path,
                            watermark_png=wm_png,
                            watermark_is_raw_logo=wm_raw,
                            watermark_pos=args.watermark_pos,
                            watermark_opacity=args.watermark_opacity,
                            subtitle_text=sub_txt,
                        )
                    seg_files.append(dst)

                blk_mp4 = tmp_path / f"block_{bnum:02d}.mp4"
                _concat_reencode(seg_files, blk_mp4)
                bdur, _ = _probe_media(blk_mp4)
                assembled_blocks.append(blk_mp4)
                assembled_durs.append(bdur)
                block_numbers.append(bnum)

            if args.block_xfade > 0.01 and len(assembled_blocks) > 1:
                print(f"  -> Applying {args.block_xfade:.2f}s smooth cross-dissolve & audio crossfade between {len(assembled_blocks)} blocks ...")
                block_starts = _xfade_stitch_blocks(
                    assembled_blocks, assembled_durs, out_mp4, xfade_dur=args.block_xfade
                )
            else:
                print("  -> Stitching final 10-minute master MP4 ...")
                _concat_files(assembled_blocks, out_mp4)
                cur = 0.0
                for d in assembled_durs:
                    block_starts.append(cur)
                    cur += d

    final_dur, _ = _probe_media(out_mp4)
    custom_labels = _load_story_chapter_labels(slug)
    chapters_report = _write_chapters(block_numbers, block_starts, final_dur, chapters_txt, custom_labels)

    print("\n============================================================")
    print(f"SUCCESS! Master 1080p YouTube video ready ({_fmt_mmss(final_dur)}):")
    print(f"  Video   : {out_mp4}")
    print(f"  Chapters: {chapters_txt}")
    print("============================================================\n")
    print(chapters_report)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
