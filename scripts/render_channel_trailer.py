"""Deterministic 16:9 Motion-Graphics Channel Trailer Renderer for OPIc Practice.

Renders a ~50s 1920x1080 (30fps) YouTube Channel Trailer with:
  - Neural Vietnamese voiceover + proper English pronunciation (via tts_engine.py)
  - Royalty-free upbeat background bed + transition SFX (via sfx_synth.py, -16 LUFS)
  - Crisp deterministic HTML5 Canvas 2D motion graphics (Playwright + FFmpeg)
  - Ready-to-upload outputs in output/channel-trailer/:
      final.mp4, subtitles.vtt, subtitles.srt, contact_sheet.jpg, thumbnail-1280x720.png

Usage:
    python scripts/render_channel_trailer.py
    python scripts/render_channel_trailer.py --speaker narrator   # male voice (Nam Minh)
    python scripts/render_channel_trailer.py --preview-sheet      # fast 3x2 visual QA sheet
    python scripts/render_channel_trailer.py --draft              # fast 1280x720 MP4 preview
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple

import requests
from playwright.sync_api import sync_playwright

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

from render_short import mix_master_audio
from sfx_synth import ensure_sfx_pack
from tts_engine import VoiceCast, display_text, probe_duration, synthesize_mixed_line

ASSETS_DIR = STUDIO_ROOT / "brand" / "assets"
OUT_DIR = STUDIO_ROOT / "output" / "channel-trailer"
CACHE_DIR = STUDIO_ROOT / "cache"


def _data_uri(path: Path) -> str:
    if not path.exists():
        return ""
    ext = path.suffix.lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/webp" if ext == ".webp" else "image/png"
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def _fmt_srt_ts(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    return f"{ms // 3600000:02d}:{(ms % 3600000) // 60000:02d}:{(ms % 60000) // 1000:02d},{ms % 1000:03d}"


def _fmt_vtt_ts(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    return f"{ms // 3600000:02d}:{(ms % 3600000) // 60000:02d}:{(ms % 60000) // 1000:02d}.{ms % 1000:03d}"


def build_scenes(speaker: str) -> List[Dict[str, Any]]:
    """6-scene (~50s) YouTube Channel Trailer script compliant with all brand copy rules."""
    return [
        {
            "id": "hook",
            "lead_pad": 0.35,
            "tail_pad": 0.45,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Học tiếng Anh nhiều năm nhưng lúc cần nói lại ngập ngừng, hay bạn đang chuẩn bị thi {OPIc} mà chưa biết bắt đầu từ đâu?",
                }
            ],
            "sfx": [{"name": "pop", "offset": 0.25, "volume": 0.45}, {"name": "pop", "offset": 1.85, "volume": 0.4}],
        },
        {
            "id": "intro_brand",
            "lead_pad": 0.45,
            "tail_pad": 0.5,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Chào mừng bạn đến với kênh {OPIc Practice}, nơi luyện nghe nói tiếng Anh và ôn thi {OPIc} mỗi ngày.",
                    "gemini_spoken": "Chào mừng bạn đến với kênh Ô-píc Practice, nơi luyện nghe nói tiếng Anh và ôn thi Ô-píc mỗi ngày.",
                }
            ],
            "sfx": [{"name": "brand_sting", "offset": 0.08, "volume": 0.72}],
        },
        {
            "id": "pillar_3part",
            "lead_pad": 0.35,
            "tail_pad": 0.5,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Mỗi tuần, kênh mang đến loạt video luyện nghe {OPIc} ba phần: nghe tiếng Anh chạy chữ từng từ, nghe lại kèm phụ đề tiếng Việt, rồi nghe không phụ đề với bốn giọng giám khảo Mỹ.",
                    "caption": "Mỗi tuần, kênh mang đến loạt video luyện nghe OPIc 3 phần: nghe tiếng Anh chạy chữ từng từ, nghe lại kèm phụ đề tiếng Việt, rồi nghe không phụ đề với 4 giọng giám khảo Mỹ.",
                    "gemini_spoken": "Mỗi tuần, kênh mang đến loạt video luyện nghe O-pic ba phần: nghe tiếng Anh chạy chữ từng từ, nghe lại kèm phụ đề tiếng Việt, rồi nghe không phụ đề với bốn giọng giám khảo Mỹ.",
                }
            ],
            "sfx": [{"name": "whoosh", "offset": 0.0, "volume": 0.55}, {"name": "ding", "offset": 5.4, "volume": 0.45}],
        },
        {
            "id": "pillar_shorts",
            "lead_pad": 0.35,
            "tail_pad": 0.5,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Bên cạnh đó là loạt phim ngắn hoạt hình {3D} xoay quanh nhiều tình huống giao tiếp đời sống, cùng các mẹo ba mươi giây sửa lỗi diễn đạt kiểu Việt giúp bạn nói tự nhiên hơn mỗi ngày.",
                    "caption": "Bên cạnh đó là loạt phim ngắn hoạt hình 3D xoay quanh nhiều tình huống giao tiếp đời sống, cùng các mẹo 30 giây sửa lỗi diễn đạt kiểu Việt giúp bạn nói tự nhiên hơn mỗi ngày.",
                }
            ],
            "sfx": [{"name": "whoosh", "offset": 0.0, "volume": 0.55}, {"name": "pop", "offset": 4.8, "volume": 0.48}],
        },
        {
            "id": "pillar_web",
            "lead_pad": 0.35,
            "tail_pad": 0.5,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Bạn còn có thể tự học miễn phí tại {opicpractice.com|opic practice dot com} với sáu mươi lăm chủ đề bốn mức, ghép {MP3} nghe tắt màn hình và phòng thi thử mười lăm câu kèm báo cáo {PDF}.",
                    "caption": "Bạn còn có thể tự học miễn phí tại opicpractice.com với 65 chủ đề 4 mức, ghép MP3 nghe tắt màn hình và phòng thi thử 15 câu kèm báo cáo PDF.",
                }
            ],
            "sfx": [{"name": "whoosh", "offset": 0.0, "volume": 0.55}, {"name": "levelup", "offset": 4.6, "volume": 0.45}],
        },
        {
            "id": "outro",
            "lead_pad": 0.35,
            "tail_pad": 1.6,
            "lines": [
                {
                    "lang": "vi",
                    "speaker": speaker,
                    "text": "Nhấn đăng ký kênh ngay để không bỏ lỡ tập mới mỗi tuần, và bắt đầu luyện nói tự tin ngay hôm nay nhé.",
                }
            ],
            "sfx": [{"name": "brand_sting", "offset": 0.05, "volume": 0.65}, {"name": "ding", "offset": 2.4, "volume": 0.45}],
        },
    ]


GEMINI_TTS_MODELS = ("gemini-2.5-flash-preview-tts", "gemini-3.8-flash-lite-tts")


def _synthesize_gemini_line(
    text: str,
    speaker: str,
    cache_dir: Path,
    api_key: str,
    spoken_override: str | None = None,
) -> Tuple[Path, float]:
    """Synthesizes a Vietnamese+English line in one seamless studio voice via Gemini TTS (cached by MD5)."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    voice_name = "Charon" if speaker == "narrator" else "Kore"
    clean_spoken = (
        spoken_override
        if spoken_override is not None
        else display_text(text).replace("opicpractice.com", "opic practice dot com")
    )
    sig = hashlib.md5(f"gem_v1|{voice_name}|{clean_spoken}".encode("utf-8")).hexdigest()[:16]
    wav_path = cache_dir / f"gem_{voice_name.lower()}_{sig}.wav"
    if wav_path.exists() and wav_path.stat().st_size > 2000:
        return wav_path, probe_duration(wav_path)

    director = (
        "Read aloud warmly, clearly, naturally, and energetically in standard Northern Vietnamese "
        "like a friendly speaking coach introducing a YouTube channel in a quiet studio. "
        'Always pronounce "O-pic" smoothly as "OH-pik" (Vietnamese: "ô píc"), never spelling out individual letters:\n\n'
    )
    payload = {
        "contents": [{"parts": [{"text": director + clean_spoken}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}},
            },
        },
    }
    last_err: Exception | None = None
    for model in GEMINI_TTS_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(4):
            try:
                resp = requests.post(url, params={"key": api_key}, json=payload, timeout=90)
                if resp.status_code == 429:
                    if "PerDay" in resp.text or "per day" in resp.text.lower():
                        last_err = RuntimeError(f"429 daily quota on {model}")
                        break
                    time.sleep(8 * (attempt + 1))
                    continue
                if resp.status_code != 200:
                    raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:240]}")
                part = resp.json()["candidates"][0]["content"]["parts"][0]
                inline = part["inlineData"]
                mime = inline.get("mimeType", "audio/L16;rate=24000")
                raw_bytes = base64.b64decode(inline["data"])
                raw_p = wav_path.with_suffix(".pcm")
                raw_p.write_bytes(raw_bytes)
                af = (
                    "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,"
                    "areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,areverse,"
                    "apad=pad_dur=0.05"
                )
                cmd = ["ffmpeg", "-y", "-v", "error"]
                if "L16" in mime or "pcm" in mime.lower():
                    cmd.extend(["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", str(raw_p)])
                else:
                    cmd.extend(["-i", str(raw_p)])
                cmd.extend(["-af", af, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)])
                subprocess.run(cmd, check=True)
                raw_p.unlink(missing_ok=True)
                print(f"      [Gemini TTS OK] {model}/{voice_name}: {clean_spoken[:48]}...")
                time.sleep(1.2)
                return wav_path, probe_duration(wav_path)
            except Exception as exc:
                last_err = exc
                time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"Gemini TTS failed: {last_err}")


def resolve_timeline(
    scenes: List[Dict[str, Any]],
    tts_provider: str = "auto",
    en_provider: str = "edge",
) -> Tuple[Dict[str, Any], List[Dict[str, Any]], List[Dict[str, Any]]]:
    cast = VoiceCast.load({})
    sfx_pack = ensure_sfx_pack(CACHE_DIR / "sfx")
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    use_gemini = tts_provider == "gemini" or (tts_provider == "auto" and bool(gemini_key))
    if use_gemini and not gemini_key:
        raise RuntimeError("GEMINI_API_KEY is required for --tts-provider gemini")

    audio_events: List[Dict[str, Any]] = []
    sfx_events: List[Dict[str, Any]] = []
    resolved_scenes: List[Dict[str, Any]] = []
    cursor = 0.0

    for sc in scenes:
        sc_start = cursor
        t = sc_start + float(sc.get("lead_pad", 0.35))
        resolved_lines = []
        for idx, ln in enumerate(sc.get("lines", [])):
            if use_gemini:
                wav_path, dur = _synthesize_gemini_line(
                    ln["text"],
                    ln["speaker"],
                    CACHE_DIR / "tts",
                    gemini_key,
                    spoken_override=ln.get("gemini_spoken"),
                )
                segs = [("vi", display_text(ln["text"]))]
            else:
                wav_path, dur, _cached, segs = synthesize_mixed_line(
                    text=ln["text"],
                    lang=ln.get("lang", "vi"),
                    speaker=ln["speaker"],
                    cache_dir=CACHE_DIR / "tts",
                    cast=cast,
                    en_provider=en_provider,
                )
            if idx > 0:
                t += 0.22
            audio_events.append({"path": str(wav_path), "start": t, "duration": dur, "volume": 1.0})
            resolved_lines.append(
                {
                    "text": ln.get("caption") or display_text(ln["text"]),
                    "start": round(t, 4),
                    "end": round(t + dur, 4),
                    "duration": round(dur, 4),
                    "segments": [{"lang": sl, "text": st} for sl, st in segs],
                }
            )
            t += dur

        sc_end = t + float(sc.get("tail_pad", 0.45))
        for sfx in sc.get("sfx", []):
            sfx_path = sfx_pack.get(sfx["name"])
            if sfx_path:
                sfx_events.append(
                    {
                        "name": sfx["name"],
                        "path": str(sfx_path),
                        "start": round(sc_start + float(sfx.get("offset", 0.0)), 4),
                        "volume": float(sfx.get("volume", 0.6)),
                    }
                )

        resolved_scenes.append(
            {
                "id": sc["id"],
                "start": round(sc_start, 4),
                "end": round(sc_end, 4),
                "duration": round(sc_end - sc_start, 4),
                "lines": resolved_lines,
            }
        )
        cursor = sc_end

    timeline = {
        "total_duration": round(cursor, 4),
        "scenes": resolved_scenes,
    }
    return timeline, audio_events, sfx_events


def write_subtitles(timeline: Dict[str, Any], vtt_path: Path, srt_path: Path) -> None:
    """Split each voice line cleanly into readable 2-line caption chunks for both VTT and SRT."""
    cues: List[Tuple[float, float, str]] = []
    for sc in timeline["scenes"]:
        for ln in sc["lines"]:
            text = ln["text"].strip()
            parts = [p.strip() for p in text.replace(": ", ":\n").replace(", ", ",\n").split("\n") if p.strip()]
            # Merge very short chunks so captions stay comfortable to read
            merged: List[str] = []
            for p in parts:
                if merged and len(merged[-1]) + len(p) <= 64:
                    merged[-1] = f"{merged[-1]} {p}"
                else:
                    merged.append(p)
            total_chars = max(1, sum(len(x) for x in merged))
            cur = ln["start"]
            dur = ln["duration"]
            for i, chunk in enumerate(merged):
                seg_d = dur * (len(chunk) / total_chars)
                end = ln["end"] if i == len(merged) - 1 else cur + seg_d
                cues.append((cur, end, chunk))
                cur = end

    vtt_lines = ["WEBVTT", ""]
    srt_lines: List[str] = []
    for idx, (s, e, txt) in enumerate(cues, start=1):
        vtt_lines.append(f"{_fmt_vtt_ts(s)} --> {_fmt_vtt_ts(e)}")
        vtt_lines.append(txt)
        vtt_lines.append("")
        srt_lines.append(str(idx))
        srt_lines.append(f"{_fmt_srt_ts(s)} --> {_fmt_srt_ts(e)}")
        srt_lines.append(txt)
        srt_lines.append("")

    vtt_path.write_text("\n".join(vtt_lines), encoding="utf-8")
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")


TRAILER_HTML = r"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800;900&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #070b1e; }
  canvas { display: block; width: 100vw; height: 100vh; }
</style>
</head>
<body>
<canvas id="c" width="1920" height="1080"></canvas>
<script>
const FONT = '"Be Vietnam Pro", "Segoe UI", system-ui, -apple-system, sans-serif';
const W = 1920, H = 1080;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: false });

let DATA = null;
const IMGS = {};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const backOut = (t, c1 = 1.65) => {
  const x = clamp01(t) - 1;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};

function rrect(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapLines(text, maxW) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const out = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? cur + ' ' + w : w;
    if (ctx.measureText(cand).width <= maxW) cur = cand;
    else { if (cur) out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  return out;
}

function drawLogoTile(x, y, size, glow = true) {
  ctx.save();
  if (glow) {
    ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
    ctx.shadowBlur = 38;
  }
  rrect(x, y, size, size, Math.round(size * 0.25));
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
  const img = IMGS.logo;
  if (img && img.naturalWidth) {
    const pad = Math.round(size * 0.11);
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const box = size - pad * 2;
    const s = Math.min(box / iw, box / ih);
    const dw = iw * s, dh = ih * s;
    ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  }
}

function drawTopBrandPill(alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const x = 68, y = 44, h = 76, w = 370;
  rrect(x, y, w, h, 22);
  ctx.fillStyle = 'rgba(8, 13, 30, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawLogoTile(x + 12, y + 11, 54, false);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `900 28px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  const w1 = ctx.measureText('OPIc ').width;
  ctx.fillText('OPIc ', x + 80, y + 29);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('Practice', x + 80 + w1, y + 29);

  ctx.font = `700 18px ${FONT}`;
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('opicpractice.com', x + 80, y + 55);
  ctx.restore();
}

function drawBackdrop(t) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#070b1e');
  g.addColorStop(0.52, '#101742');
  g.addColorStop(1, '#092530');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const orbs = [
    ['rgba(79, 70, 229, 0.44)', 0.20 + Math.sin(t * 0.25) * 0.05, 0.26 + Math.cos(t * 0.2) * 0.04, 620],
    ['rgba(16, 185, 129, 0.30)', 0.80 + Math.cos(t * 0.22) * 0.05, 0.72 + Math.sin(t * 0.18) * 0.05, 640],
    ['rgba(56, 189, 248, 0.24)', 0.54 + Math.sin(t * 0.19) * 0.06, 0.20, 480],
  ];
  for (const [col, rx, ry, rad] of orbs) {
    const og = ctx.createRadialGradient(W * rx, H * ry, 20, W * rx, H * ry, rad);
    og.addColorStop(0, col);
    og.addColorStop(1, 'rgba(7,11,30,0)');
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle architectural grid
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.restore();
}

function drawCaption(t, scene) {
  const line = (scene.lines || []).find((l) => t >= l.start - 0.05 && t <= l.end + 0.25);
  if (!line) return;
  const text = line.text;
  const prog = clamp01((t - line.start) / Math.max(0.1, line.duration));
  // Split into clean short chunks so max 2 lines show at once
  const words = text.split(/\s+/);
  const chunks = [];
  let cur = [], len = 0;
  for (const w of words) {
    cur.push(w);
    len += w.length + 1;
    if ((/[,.:?]$/.test(w) && len >= 34) || len >= 62) {
      chunks.push(cur.join(' '));
      cur = []; len = 0;
    }
  }
  if (cur.length) chunks.push(cur.join(' '));
  const weights = chunks.map((c) => Math.max(8, c.length));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let acc = 0, chosen = chunks[chunks.length - 1];
  for (let i = 0; i < chunks.length; i++) {
    acc += weights[i] / totalW;
    if (prog <= acc) { chosen = chunks[i]; break; }
  }

  ctx.save();
  ctx.font = `700 32px ${FONT}`;
  const lines = wrapLines(chosen, 1420).slice(0, 2);
  const lh = 44;
  const maxTw = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pw = maxTw + 68;
  const ph = lines.length * lh + 32;
  const px = (W - pw) / 2;
  const py = H - ph - 36;

  rrect(px, py, pw, ph, 22);
  ctx.fillStyle = 'rgba(5, 9, 22, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, W / 2, py + 16 + lh / 2 + idx * lh);
  });
  ctx.restore();
}

function drawCircleAvatar(cx, cy, r, img, ringCol = '#38bdf8') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();
  if (img && img.naturalWidth) {
    const s = Math.max((r * 2) / img.naturalWidth, (r * 2) / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = ringCol;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

// ---------- Scene 1: Hook ----------
function drawSceneHook(lt, dur, t) {
  const aIn = easeOut(lt / 0.45);
  const aOut = 1 - easeOut((lt - (dur - 0.35)) / 0.35);
  ctx.save();
  ctx.globalAlpha = Math.min(aIn, aOut);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Kicker badge
  const kP = easeOut(lt / 0.4);
  rrect(W / 2 - 220, 128 + (1 - kP) * 20, 440, 52, 26);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('Tự học tiếng Anh và OPIc', W / 2, 155 + (1 - kP) * 20);

  // Big empathetic headline
  const hP = easeOut((lt - 0.15) / 0.45);
  ctx.font = `900 72px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Bạn có đang gặp cảnh này?', W / 2, 252 + (1 - hP) * 26);

  // 3 floating pain-point cards
  const cards = [
    {
      delay: 0.45,
      x: 130, y: 370, w: 515, h: 310,
      badge: '01', color: '#facc15', border: 'rgba(250, 204, 21, 0.55)',
      title: 'Biết nhiều từ vựng',
      body: 'nhưng mở miệng nói lại ngập ngừng, mất nhịp tự nhiên',
    },
    {
      delay: 1.55,
      x: 702, y: 370, w: 515, h: 310,
      badge: '02', color: '#38bdf8', border: 'rgba(56, 189, 248, 0.55)',
      title: 'Sắp thi OPIc',
      body: 'nhưng lo đề đột xuất và câu nhập vai không kịp phản xạ',
    },
    {
      delay: 2.65,
      x: 1274, y: 370, w: 515, h: 310,
      badge: '03', color: '#34d399', border: 'rgba(52, 211, 153, 0.55)',
      title: 'Muốn tự ôn lên IH, AL',
      body: 'mà chưa có lộ trình luyện nghe nói gọn nhẹ mỗi ngày',
    },
  ];

  cards.forEach((c, idx) => {
    const p = backOut((lt - c.delay) / 0.45, 1.35);
    const al = clamp01((lt - c.delay) / 0.25);
    if (al <= 0) return;
    const fy = Math.sin(t * 2.2 + idx * 1.6) * 6;
    const cy = c.y + (1 - easeOut((lt - c.delay) / 0.45)) * 45 + fy;
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.translate(c.x + c.w / 2, cy + c.h / 2);
    ctx.scale(0.92 + 0.08 * p, 0.92 + 0.08 * p);
    ctx.translate(-(c.x + c.w / 2), -(cy + c.h / 2));

    rrect(c.x, cy, c.w, c.h, 30);
    ctx.fillStyle = 'rgba(10, 16, 38, 0.82)';
    ctx.fill();
    ctx.strokeStyle = c.border;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Number pill
    rrect(c.x + 34, cy + 34, 72, 46, 14);
    ctx.fillStyle = c.color;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `900 24px ${FONT}`;
    ctx.fillStyle = '#070b1e';
    ctx.fillText(c.badge, c.x + 70, cy + 58);

    ctx.textAlign = 'left';
    ctx.font = `900 36px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.title, c.x + 34, cy + 132);

    ctx.font = `600 27px ${FONT}`;
    ctx.fillStyle = '#cbd5e1';
    wrapLines(c.body, c.w - 68).forEach((ln, i) => {
      ctx.fillText(ln, c.x + 34, cy + 190 + i * 38);
    });
    ctx.restore();
  });

  ctx.restore();
}

// ---------- Scene 2: Brand Intro ----------
function drawSceneIntroBrand(lt, dur, t) {
  const aIn = easeOut(lt / 0.35);
  const aOut = 1 - easeOut((lt - (dur - 0.35)) / 0.35);
  ctx.save();
  ctx.globalAlpha = Math.min(aIn, aOut);

  const logoP = backOut((lt - 0.05) / 0.45, 2.0);
  const logoSize = 210;
  ctx.save();
  ctx.translate(W / 2, 240);
  ctx.scale(Math.max(0.01, logoP), Math.max(0.01, logoP));
  drawLogoTile(-logoSize / 2, -logoSize / 2, logoSize, true);
  ctx.restore();

  const nameP = easeOut((lt - 0.3) / 0.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 104px ${FONT}`;
  const w1 = ctx.measureText('OPIc ').width;
  const w2 = ctx.measureText('Practice').width;
  const sx = W / 2 - (w1 + w2) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('OPIc ', sx, 435 + (1 - nameP) * 28);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('Practice', sx + w1, 435 + (1 - nameP) * 28);

  const subP = easeOut((lt - 0.55) / 0.4);
  ctx.textAlign = 'center';
  ctx.font = `800 38px ${FONT}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('Luyện nghe nói tiếng Anh và ôn thi OPIc mỗi ngày', W / 2, 535 + (1 - subP) * 20);

  // Illuminated 4-band ladder IL -> IM -> IH -> AL
  const bands = [
    { code: 'IL', col: '#f43f5e', fg: '#fff', at: 0.9 },
    { code: 'IM', col: '#facc15', fg: '#0f172a', at: 1.35 },
    { code: 'IH', col: '#38bdf8', fg: '#0f172a', at: 1.8 },
    { code: 'AL', col: '#10b981', fg: '#ffffff', at: 2.25 },
  ];
  const trackY = 690;
  const gap = 250;
  const startX = W / 2 - (gap * 3) / 2;

  // Connecting rail
  rrect(startX, trackY - 6, gap * 3, 12, 6);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fill();
  const railProg = clamp01((lt - 0.9) / 1.5);
  const rg = ctx.createLinearGradient(startX, 0, startX + gap * 3, 0);
  rg.addColorStop(0, '#f43f5e');
  rg.addColorStop(0.35, '#facc15');
  rg.addColorStop(0.7, '#38bdf8');
  rg.addColorStop(1, '#10b981');
  rrect(startX, trackY - 6, gap * 3 * railProg, 12, 6);
  ctx.fillStyle = rg;
  ctx.fill();

  bands.forEach((b, i) => {
    const cx = startX + i * gap;
    const on = clamp01((lt - b.at) / 0.28);
    const sc = 0.85 + 0.15 * backOut(on, 1.8);
    ctx.save();
    ctx.translate(cx, trackY);
    ctx.scale(sc, sc);
    if (on > 0.2) {
      ctx.shadowColor = b.col;
      ctx.shadowBlur = 28 * on;
    }
    rrect(-64, -44, 128, 88, 26);
    ctx.fillStyle = on > 0.1 ? b.col : 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = on > 0.1 ? '#ffffff' : 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = `900 38px ${FONT}`;
    ctx.fillStyle = on > 0.1 ? b.fg : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.code, 0, 2);
    ctx.restore();
  });

  ctx.restore();
}

// ---------- Scene 3: Pillar 1 (3-Part Listening + 4 Voices) ----------
function drawScenePillar3Part(lt, dur, t) {
  const aIn = easeOut(lt / 0.35);
  const aOut = 1 - easeOut((lt - (dur - 0.35)) / 0.35);
  ctx.save();
  ctx.globalAlpha = Math.min(aIn, aOut);
  drawTopBrandPill(1);

  // Left heading
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 26px ${FONT}`;
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('RÈN PHẢN XẠ NGHE NÓI MỖI TUẦN', 80, 178);

  ctx.font = `900 58px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Luyện nghe OPIc 3 phần', 80, 242);

  const steps = [
    {
      at: 0.8, y: 318, border: '#facc15', badgeBg: '#facc15', badgeFg: '#0f172a',
      num: 'Phần 1', title: 'Nghe tiếng Anh chạy chữ từng từ',
      sub: 'Tô màu theo đúng nhịp giọng đọc, làm quen ngữ điệu tự nhiên',
    },
    {
      at: 3.1, y: 504, border: '#38bdf8', badgeBg: '#38bdf8', badgeFg: '#0f172a',
      num: 'Phần 2', title: 'Nghe lại kèm phụ đề tiếng Việt',
      sub: 'Nắm trọn ý câu trả lời và ghi nhớ cụm từ ăn điểm theo ngữ cảnh',
    },
    {
      at: 5.4, y: 690, border: '#a78bfa', badgeBg: '#a78bfa', badgeFg: '#0f172a',
      num: 'Phần 3', title: 'Nghe không phụ đề',
      sub: 'Nền tối dịu có sóng âm, tập trung nghe hiểu tự nhiên',
      wave: true,
    },
  ];

  steps.forEach((st, idx) => {
    const p = easeOut((lt - st.at) / 0.45);
    const active = lt >= st.at && (idx === 2 || lt < steps[idx + 1].at);
    const sx = 80 - (1 - p) * 40;
    ctx.save();
    ctx.globalAlpha *= 0.28 + 0.72 * p;
    rrect(sx, st.y, 940, 158, 26);
    ctx.fillStyle = active ? 'rgba(15, 23, 52, 0.94)' : 'rgba(10, 16, 36, 0.74)';
    ctx.fill();
    ctx.strokeStyle = active ? st.border : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = active ? 3.5 : 2;
    ctx.stroke();

    rrect(sx + 28, st.y + 28, 124, 42, 12);
    ctx.fillStyle = st.badgeBg;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `900 22px ${FONT}`;
    ctx.fillStyle = st.badgeFg;
    ctx.fillText(st.num, sx + 90, st.y + 50);

    ctx.textAlign = 'left';
    ctx.font = `800 32px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(st.title, sx + 174, st.y + 50);

    ctx.font = `600 23px ${FONT}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(st.sub, sx + 28, st.y + 114);

    if (st.wave) {
      // Live mini violet waveform bars on right edge of card 3
      const wx = sx + 740, wy = st.y + 110;
      for (let b = 0; b < 15; b++) {
        const bh = 10 + Math.abs(Math.sin(t * 7.5 + b * 0.65)) * 34;
        rrect(wx + b * 11, wy - bh / 2, 6, bh, 3);
        ctx.fillStyle = b % 2 === 0 ? '#a78bfa' : '#38bdf8';
        ctx.fill();
      }
    }
    ctx.restore();
  });

  // Right panel: 4 US examiner voices
  const panelX = 1100, panelY = 172, panelW = 740, panelH = 680;
  rrect(panelX, panelY, panelW, panelH, 34);
  ctx.fillStyle = 'rgba(10, 16, 38, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('4 giọng giám khảo Mỹ miễn phí', panelX + panelW / 2, panelY + 62);

  const voices = [
    { key: 'claire', name: 'Claire', sub: 'Giọng nữ tự nhiên', col: '#38bdf8', cx: panelX + 205, cy: panelY + 235, at: 1.2 },
    { key: 'hannah', name: 'Hannah', sub: 'Giọng nữ ấm áp', col: '#f472b6', cx: panelX + 535, cy: panelY + 235, at: 2.2 },
    { key: 'andrew', name: 'Andrew', sub: 'Giọng nam rõ ràng', col: '#34d399', cx: panelX + 205, cy: panelY + 495, at: 3.4 },
    { key: 'brian', name: 'Brian', sub: 'Giọng nam trầm ấm', col: '#a78bfa', cx: panelX + 535, cy: panelY + 495, at: 4.5 },
  ];
  voices.forEach((v, idx) => {
    const p = backOut((lt - v.at) / 0.45, 1.5);
    const al = clamp01((lt - v.at) / 0.25);
    if (al <= 0) return;
    ctx.save();
    ctx.globalAlpha *= al;
    const pulse = 1 + 0.03 * Math.sin(t * 3.5 + idx);
    ctx.translate(v.cx, v.cy);
    ctx.scale(Math.max(0.01, p), Math.max(0.01, p));
    ctx.beginPath();
    ctx.arc(0, 0, 96 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = v.col;
    ctx.globalAlpha *= 0.35;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = Math.min(aIn, aOut) * al;
    drawCircleAvatar(0, 0, 82, IMGS[v.key], v.col);
    ctx.textAlign = 'center';
    ctx.font = `900 28px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(v.name, 0, 114);
    ctx.font = `700 20px ${FONT}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(v.sub, 0, 144);
    ctx.restore();
  });

  ctx.restore();
}

// ---------- Scene 4: Pillar 2 (3D Mini-Drama + 30s OPIc Tips) ----------
function drawScenePillarShorts(lt, dur, t) {
  const aIn = easeOut(lt / 0.35);
  const aOut = 1 - easeOut((lt - (dur - 0.35)) / 0.35);
  ctx.save();
  ctx.globalAlpha = Math.min(aIn, aOut);
  drawTopBrandPill(1);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 26px ${FONT}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('NGẤM CÂU GIAO TIẾP MỖI NGÀY', W / 2, 110);

  ctx.font = `900 54px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Phim ngắn 3D và Mẹo nâng band 30 giây', W / 2, 174);

  // Left card: Evergreen 3D Everyday Dialogue Shorts (multi-story fan stack)
  const lp = easeOut((lt - 0.3) / 0.5);
  const lx = 110, ly = 240 + (1 - lp) * 40 + Math.sin(t * 2.0) * 5;
  ctx.save();
  ctx.globalAlpha *= lp;
  rrect(lx, ly, 810, 625, 34);
  ctx.fillStyle = 'rgba(10, 16, 38, 0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Layered 3-card fan representing multiple 3D short series & everyday topics
  const stackCx = lx + 196, stackCy = ly + 314;

  // Back-left tilted card: Công sở
  ctx.save();
  ctx.translate(stackCx - 66, stackCy + 14);
  ctx.rotate(-0.15);
  rrect(-96, -206, 192, 412, 26);
  ctx.fillStyle = '#141e46';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();
  rrect(-82, -186, 102, 32, 16);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('Công sở', -31, -169);
  ctx.restore();

  // Back-right tilted card: Du lịch
  ctx.save();
  ctx.translate(stackCx + 66, stackCy + 14);
  ctx.rotate(0.15);
  rrect(-96, -206, 192, 412, 26);
  ctx.fillStyle = '#0d2b36';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();
  rrect(-20, -186, 102, 32, 16);
  ctx.fillStyle = 'rgba(52, 211, 153, 0.24)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText('Du lịch', 31, -169);
  ctx.restore();

  // Front hero vertical card (clean 3D speaker + bilingual dialogue overlay)
  const fw = 234, fh = 472;
  const fx0 = stackCx - fw / 2, fy0 = stackCy - fh / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 32;
  rrect(fx0, fy0, fw, fh, 30);
  ctx.fillStyle = '#0b1228';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.save();
  rrect(fx0 + 6, fy0 + 6, fw - 12, fh - 12, 24);
  ctx.clip();
  const hero3dChar = IMGS.guide_hero;
  if (hero3dChar && hero3dChar.naturalWidth) {
    const coverH = fh * 0.68;
    const s = Math.max((fw - 12) / hero3dChar.naturalWidth, coverH / hero3dChar.naturalHeight);
    const dw = hero3dChar.naturalWidth * s, dh = hero3dChar.naturalHeight * s;
    // Focus gently toward the 3D speaker on the left-center of opic-guide-hero.jpg
    ctx.drawImage(hero3dChar, fx0 + 6 - dw * 0.16, fy0 + 6 + (coverH - dh) / 2, dw, dh);
  }
  const fadeG = ctx.createLinearGradient(0, fy0 + fh * 0.44, 0, fy0 + fh);
  fadeG.addColorStop(0, 'rgba(9, 14, 32, 0)');
  fadeG.addColorStop(0.36, 'rgba(9, 14, 32, 0.94)');
  fadeG.addColorStop(1, 'rgba(9, 14, 32, 1)');
  ctx.fillStyle = fadeG;
  ctx.fillRect(fx0, fy0 + fh * 0.44, fw, fh * 0.56);

  // Top-left live Shorts tag
  rrect(fx0 + 18, fy0 + 18, 134, 34, 17);
  ctx.fillStyle = 'rgba(7, 11, 30, 0.82)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillStyle = '#fde047';
  ctx.fillText('▶  Shorts 3D', fx0 + 85, fy0 + 36);

  // Bilingual dialogue sample at bottom of card
  ctx.textAlign = 'center';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillStyle = '#fef08a';
  ctx.fillText('"How\'s your week?"', stackCx, fy0 + fh - 118);
  ctx.font = `600 17px ${FONT}`;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('Tuần này của bạn thế nào?', stackCx, fy0 + fh - 86);

  // Topic tags row inside card
  const miniTags = ['Đời sống', 'Công sở', 'Du lịch'];
  miniTags.forEach((tg, i) => {
    const tw = 66, gx = fx0 + 12 + i * 72, gy = fy0 + fh - 50;
    rrect(gx, gy, tw, 28, 14);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.fill();
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(tg, gx + tw / 2, gy + 15);
  });
  ctx.restore();
  ctx.restore();

  // Left card copy (evergreen, multi-topic)
  const tx = lx + 382;
  rrect(tx, ly + 56, 218, 44, 22);
  ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillStyle = '#fef08a';
  ctx.fillText('Phim ngắn 3D', tx + 109, ly + 79);

  ctx.textAlign = 'left';
  ctx.font = `900 38px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  wrapLines('Tình huống giao tiếp đời sống', 392).forEach((ln, i) => ctx.fillText(ln, tx, ly + 156 + i * 50));

  ctx.font = `600 24px ${FONT}`;
  ctx.fillStyle = '#cbd5e1';
  wrapLines('Ngấm câu tiếng Anh tự nhiên qua nhiều câu chuyện ngắn về đời sống, công sở và du lịch kèm phụ đề song ngữ.', 392).forEach((ln, i) => {
    ctx.fillText(ln, tx, ly + 286 + i * 38);
  });

  rrect(tx, ly + 506, 384, 56, 18);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('Ngắn gọn 30 đến 55 giây mỗi tập', tx + 192, ly + 535);
  ctx.restore();

  // Right card: 30s OPIc Band-Up Tips
  const rp = easeOut((lt - 3.2) / 0.5);
  const rx = 1000, ry = 240 + (1 - rp) * 40 + Math.cos(t * 2.0) * 5;
  ctx.save();
  ctx.globalAlpha *= 0.25 + 0.75 * rp;
  rrect(rx, ry, 810, 625, 34);
  ctx.fillStyle = 'rgba(10, 16, 38, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  rrect(rx + 42, ry + 48, 290, 44, 22);
  ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillStyle = '#a7f3d0';
  ctx.fillText('Mẹo nâng band 30 giây', rx + 187, ry + 71);

  ctx.textAlign = 'left';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Sửa lỗi diễn đạt kiểu Việt', rx + 42, ry + 144);

  // Bad quote box
  rrect(rx + 42, ry + 196, 726, 142, 24);
  ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
  ctx.fill();
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = '#fda4af';
  ctx.fillText('✕  DỄ BỊ HIỂU NHẦM (Mức IL)', rx + 72, ry + 236);
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('"My job is very funny."', rx + 72, ry + 292);

  // Good quote box
  const gp = backOut((lt - 4.4) / 0.45, 1.3);
  ctx.save();
  ctx.translate(rx + 405, ry + 455);
  ctx.scale(0.95 + 0.05 * gp, 0.95 + 0.05 * gp);
  ctx.translate(-(rx + 405), -(ry + 455));
  rrect(rx + 42, ry + 368, 726, 166, 24);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = '#6ee7b7';
  ctx.fillText('✓  TỰ NHIÊN HƠN (Mức IH, AL)', rx + 72, ry + 410);
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = '#fef08a';
  ctx.fillText('"My job is really rewarding and fun."', rx + 72, ry + 468);
  ctx.font = `600 21px ${FONT}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('Ví dụ lỗi quen gặp, áp dụng ngay cho nhiều chủ đề OPIc', rx + 72, ry + 508);
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

// ---------- Scene 5: Free Web Platform (opicpractice.com) ----------
function drawScenePillarWeb(lt, dur, t) {
  const aIn = easeOut(lt / 0.35);
  const aOut = 1 - easeOut((lt - (dur - 0.35)) / 0.35);
  ctx.save();
  ctx.globalAlpha = Math.min(aIn, aOut);
  drawTopBrandPill(1);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 26px ${FONT}`;
  ctx.fillStyle = '#34d399';
  ctx.fillText('THỰC HÀNH TRỌN BỘ MIỄN PHÍ', 80, 178);

  ctx.font = `900 58px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Tự học tại ', 80, 242);
  const wPre = ctx.measureText('Tự học tại ').width;
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('opicpractice.com', 80 + wPre, 242);

  const feats = [
    { at: 1.1, y: 326, col: '#facc15', title: '65 chủ đề soạn sẵn 4 mức (IL đến AL)', sub: 'Đủ nhóm Survey, Đột xuất, Nhập vai kèm thẻ ghi nhớ' },
    { at: 3.1, y: 500, col: '#38bdf8', title: 'Tự tạo Video 3 phần và ghép MP3', sub: 'Nghe tắt màn hình khi di chuyển với 4 giọng giám khảo' },
    { at: 5.0, y: 674, col: '#34d399', title: 'Phòng thi thử 15 câu kèm báo cáo PDF', sub: 'Mô phỏng sát kỳ thi OPIc, nhận xét chi tiết 6 tiêu chí nói' },
  ];

  feats.forEach((f) => {
    const p = easeOut((lt - f.at) / 0.42);
    const fx = 80 - (1 - p) * 36;
    ctx.save();
    ctx.globalAlpha *= 0.22 + 0.78 * p;
    rrect(fx, f.y, 820, 144, 24);
    ctx.fillStyle = 'rgba(10, 16, 38, 0.84)';
    ctx.fill();
    ctx.strokeStyle = f.col;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    rrect(fx + 26, f.y + 42, 12, 60, 6);
    ctx.fillStyle = f.col;
    ctx.fill();

    ctx.font = `900 31px ${FONT}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(f.title, fx + 58, f.y + 54);
    ctx.font = `600 22px ${FONT}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(f.sub, fx + 58, f.y + 102);
    ctx.restore();
  });

  // Right browser mockup showing guide-poster-vi.jpg
  const mp = easeOut((lt - 0.35) / 0.55);
  const mx = 960, my = 230 + (1 - mp) * 35 + Math.sin(t * 1.8) * 6;
  const mw = 880, mh = 540;
  ctx.save();
  ctx.globalAlpha *= mp;
  ctx.shadowColor = 'rgba(56, 189, 248, 0.34)';
  ctx.shadowBlur = 45;
  rrect(mx, my, mw, mh, 28);
  const frameGrad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  frameGrad.addColorStop(0, '#38bdf8');
  frameGrad.addColorStop(1, '#6366f1');
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Browser chrome bar
  rrect(mx + 8, my + 8, mw - 16, mh - 16, 22);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  const dots = ['#fb7185', '#facc15', '#34d399'];
  dots.forEach((dc, i) => {
    ctx.beginPath(); ctx.arc(mx + 34 + i * 20, my + 30, 6, 0, Math.PI * 2);
    ctx.fillStyle = dc; ctx.fill();
  });
  rrect(mx + 110, my + 16, 360, 28, 10);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.fill();
  ctx.font = `700 16px ${FONT}`;
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('https://opicpractice.com/', mx + 128, my + 31);

  ctx.save();
  rrect(mx + 12, my + 52, mw - 24, mh - 64, 16);
  ctx.clip();
  const poster = IMGS.poster;
  if (poster && poster.naturalWidth) {
    const s = Math.max((mw - 24) / poster.naturalWidth, (mh - 64) / poster.naturalHeight);
    const dw = poster.naturalWidth * s, dh = poster.naturalHeight * s;
    ctx.drawImage(poster, mx + 12 + (mw - 24 - dw) / 2, my + 52 + (mh - 64 - dh) / 2, dw, dh);
  }
  ctx.restore();

  // Green floating badge under browser (auto-sized to text width)
  const badgeTxt = 'Mở ngay trên web, không cần cài app';
  ctx.font = `900 24px ${FONT}`;
  const bw = Math.round(ctx.measureText(badgeTxt).width + 64);
  rrect(mx + mw / 2 - bw / 2, my + mh + 26, bw, 56, 28);
  ctx.fillStyle = '#10b981';
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#052e16';
  ctx.fillText(badgeTxt, mx + mw / 2, my + mh + 55);
  ctx.restore();

  ctx.restore();
}

// ---------- Scene 6: Outro & Subscribe CTA ----------
function drawSceneOutro(lt, dur, t) {
  const aIn = easeOut(lt / 0.35);
  ctx.save();
  ctx.globalAlpha = aIn;

  const lp = backOut((lt - 0.05) / 0.45, 2.0);
  ctx.save();
  ctx.translate(W / 2, 225);
  ctx.scale(Math.max(0.01, lp), Math.max(0.01, lp));
  drawLogoTile(-98, -98, 196, true);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 88px ${FONT}`;
  const w1 = ctx.measureText('OPIc ').width;
  const w2 = ctx.measureText('Practice').width;
  const sx = W / 2 - (w1 + w2) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('OPIc ', sx, 396);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('Practice', sx + w1, 396);

  ctx.textAlign = 'center';
  ctx.font = `800 36px ${FONT}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('Tập mới mỗi tuần, luyện nghe nói OPIc tự tin mỗi ngày', W / 2, 480);

  // Pulsing Subscribe button + Website pill side by side
  const pulse = 1 + 0.035 * Math.sin(t * 6.0);
  ctx.save();
  ctx.translate(W / 2 - 235, 608);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = 'rgba(239, 68, 68, 0.45)';
  ctx.shadowBlur = 30;
  rrect(-210, -48, 420, 96, 48);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.font = `900 36px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('▶  Đăng ký kênh', 0, 2);
  ctx.restore();

  ctx.save();
  ctx.translate(W / 2 + 235, 608);
  rrect(-210, -48, 420, 96, 48);
  ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.font = `900 34px ${FONT}`;
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText('opicpractice.com', 0, 2);
  ctx.restore();

  // Independent disclaimer
  ctx.font = `600 22px ${FONT}`;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.fillText('Công cụ học tập độc lập, không trực thuộc, không được tài trợ hay bảo trợ bởi ACTFL hoặc LTI', W / 2, 748);

  ctx.restore();
}

function drawProgressBar(t) {
  const pct = clamp01(t / Math.max(0.01, DATA.total_duration));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
  ctx.fillRect(0, H - 8, W, 8);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#4f46e5');
  g.addColorStop(0.5, '#38bdf8');
  g.addColorStop(1, '#10b981');
  ctx.fillStyle = g;
  ctx.fillRect(0, H - 8, W * pct, 8);
}

window.__initTrailer = async (payload) => {
  DATA = payload.timeline;
  const load = (key, src) => new Promise((res) => {
    if (!src) return res();
    const img = new Image();
    img.onload = () => { IMGS[key] = img; res(); };
    img.onerror = () => res();
    img.src = src;
  });
  await Promise.all(Object.entries(payload.images).map(([k, v]) => load(k, v)));
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  return true;
};

window.__renderTrailerAt = (tSec) => {
  const t = Math.max(0, Math.min(tSec, DATA.total_duration));
  drawBackdrop(t);
  let active = DATA.scenes[DATA.scenes.length - 1];
  for (const sc of DATA.scenes) {
    if (t >= sc.start && t < sc.end) { active = sc; break; }
  }
  const lt = Math.max(0, t - active.start);
  if (active.id === 'hook') drawSceneHook(lt, active.duration, t);
  else if (active.id === 'intro_brand') drawSceneIntroBrand(lt, active.duration, t);
  else if (active.id === 'pillar_3part') drawScenePillar3Part(lt, active.duration, t);
  else if (active.id === 'pillar_shorts') drawScenePillarShorts(lt, active.duration, t);
  else if (active.id === 'pillar_web') drawScenePillarWeb(lt, active.duration, t);
  else if (active.id === 'outro') drawSceneOutro(lt, active.duration, t);

  drawCaption(t, active);
  drawProgressBar(t);
};
</script>
</body>
</html>
"""


def _build_thumbnail_html(images: Dict[str, str]) -> str:
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800;900&display=swap" rel="stylesheet" />
<style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 1280px; height: 720px; overflow: hidden;
  font-family: "Be Vietnam Pro", "Segoe UI", sans-serif; color: #f8fafc;
  background: #050919;
}}
.stage {{
  position: relative; width: 1280px; height: 720px; overflow: hidden;
  background:
    radial-gradient(circle at 16% 24%, rgba(79, 70, 229, 0.48), transparent 44%),
    radial-gradient(circle at 86% 78%, rgba(16, 185, 129, 0.34), transparent 46%),
    linear-gradient(125deg, #05091a 0%, #0d153e 48%, #072230 100%);
}}
/* Subtle studio grid */
.grid {{
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(circle at 60% 50%, black 20%, transparent 80%);
}}
/* Luminous 3D studio microphone + audio ribbons anchored behind the showcase */
.hero3d {{
  position: absolute; right: -45px; top: -70px; width: 820px; height: 820px;
  object-fit: cover; opacity: 0.72; mix-blend-mode: screen;
  filter: saturate(1.18) contrast(1.06);
  mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.65) 26%, black 60%);
  pointer-events: none;
}}
/* Left readability vignette */
.scrim {{
  position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(5,9,26,0.94) 0%, rgba(5,9,26,0.82) 44%, rgba(5,9,26,0.12) 72%, rgba(5,9,26,0) 100%);
}}
.content {{
  position: relative; z-index: 2; width: 100%; height: 100%;
  padding: 56px 58px 54px 64px;
  display: flex; align-items: center; justify-content: space-between;
}}
.left {{
  width: 590px; display: flex; flex-direction: column; align-items: flex-start;
}}
.brand {{
  display: inline-flex; align-items: center; gap: 16px; margin-bottom: 34px;
}}
.logo {{
  width: 64px; height: 64px; border-radius: 18px; background: #ffffff;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 10px 30px rgba(56, 189, 248, 0.42);
}}
.logo img {{ width: 52px; }}
.bname {{ font-size: 31px; font-weight: 900; letter-spacing: -0.02em; line-height: 1.1; }}
.bname span {{ color: #38bdf8; }}
.burl {{ font-size: 18px; font-weight: 700; color: #93c5fd; margin-top: 2px; }}

.headline {{
  font-size: 82px; font-weight: 900; line-height: 1.05; letter-spacing: -0.028em;
  text-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  margin-bottom: 24px;
}}
.headline .l1 {{ display: block; color: #ffffff; }}
.headline .l2 {{
  display: block; color: #fde047;
  text-shadow: 0 8px 34px rgba(250, 204, 21, 0.32), 0 10px 26px rgba(0, 0, 0, 0.55);
}}

.sub {{
  font-size: 29px; font-weight: 700; line-height: 1.38; color: #e2e8f0;
  margin-bottom: 34px; max-width: 540px;
}}

.cta {{
  display: inline-flex; align-items: center; gap: 12px;
  padding: 16px 32px; border-radius: 999px;
  background: linear-gradient(90deg, #10b981 0%, #34d399 100%);
  color: #03261d; font-size: 25px; font-weight: 900; letter-spacing: -0.01em;
  box-shadow: 0 14px 36px rgba(16, 185, 129, 0.44);
  white-space: nowrap;
}}

/* Right commercial product showcase */
.right {{
  position: relative; width: 575px; height: 590px;
  perspective: 1300px;
}}
/* Floating IL -> AL ladder pill at top-right */
.ladder {{
  position: absolute; top: 10px; right: 6px; z-index: 6;
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 16px; border-radius: 18px;
  background: rgba(7, 11, 30, 0.88);
  border: 2px solid rgba(125, 211, 252, 0.48);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.55);
}}
.band {{
  padding: 5px 11px; border-radius: 10px; font-size: 17px; font-weight: 900;
  background: rgba(30, 41, 59, 0.9); color: #94a3b8;
}}
.band.ih {{ background: rgba(56, 189, 248, 0.25); color: #7dd3fc; }}
.band.al {{
  background: linear-gradient(135deg, #facc15, #10b981); color: #051b14;
  box-shadow: 0 0 18px rgba(52, 211, 153, 0.55);
}}
.arrow {{ color: #64748b; font-size: 16px; font-weight: 800; }}

/* Elevated desktop app window */
.desktop-wrap {{
  position: absolute; top: 82px; left: 26px; width: 545px; height: 348px; z-index: 3;
  transform: rotateY(-10deg) rotateX(2.5deg);
  border-radius: 22px; padding: 6px;
  background: linear-gradient(135deg, rgba(56,189,248,0.85), rgba(99,102,241,0.75), rgba(16,185,129,0.75));
  box-shadow: 0 34px 76px rgba(0, 0, 0, 0.72), 0 0 42px rgba(56, 189, 248, 0.22);
}}
.desktop-inner {{
  width: 100%; height: 100%; border-radius: 17px; overflow: hidden;
  background: #0b1124; display: flex; flex-direction: column;
}}
.chrome {{
  height: 26px; background: #0f172a; padding: 0 14px;
  display: flex; align-items: center; gap: 7px;
  border-bottom: 1px solid rgba(148,163,184,0.16);
}}
.d {{ width: 9px; height: 9px; border-radius: 50%; }}
.d.r {{ background: #fb7185; }} .d.y {{ background: #facc15; }} .d.g {{ background: #34d399; }}
.chrome-url {{
  margin-left: 10px; font-size: 11px; font-weight: 700; color: #93c5fd;
  background: rgba(30,41,59,0.85); padding: 2px 12px; border-radius: 6px;
}}
.desktop-inner img {{
  width: 100%; height: calc(100% - 26px); object-fit: cover; object-position: top left;
}}

/* Overlapping mobile app frame on bottom-left of showcase (keeps bottom-right timestamp corner clear) */
.mobile-wrap {{
  position: absolute; left: -12px; bottom: 26px; width: 172px; height: 326px; z-index: 5;
  transform: rotate(-3deg);
  border-radius: 26px; padding: 6px;
  background: linear-gradient(160deg, #34d399, #38bdf8);
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.78);
}}
.mobile-inner {{
  width: 100%; height: 100%; border-radius: 21px; overflow: hidden; background: #0f172a;
}}
.mobile-inner img {{
  width: 100%; height: 100%; object-fit: cover; object-position: top center;
}}

/* Floating compact feature highlight card (mid-bottom center-right, above timestamp safe zone) */
.stat-badge {{
  position: absolute; left: 186px; bottom: 54px; z-index: 6;
  display: flex; align-items: center; gap: 14px;
  padding: 14px 22px; border-radius: 20px;
  background: rgba(8, 13, 30, 0.92);
  border: 2px solid rgba(250, 204, 21, 0.55);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
}}
.stat-num {{
  font-size: 32px; font-weight: 900; color: #fde047; line-height: 1;
}}
.stat-txt {{
  font-size: 16px; font-weight: 800; color: #f8fafc; line-height: 1.25;
}}
.stat-txt span {{ display: block; font-size: 13px; font-weight: 600; color: #94a3b8; }}

.bar {{
  position: absolute; left: 0; right: 0; bottom: 0; height: 9px; z-index: 10;
  background: linear-gradient(90deg, #4f46e5, #38bdf8, #10b981);
}}
</style></head><body>
<div class="stage">
  <div class="grid"></div>
  <img class="hero3d" src="{images['hero3d']}" />
  <div class="scrim"></div>
  <div class="content">
    <div class="left">
      <div class="brand">
        <div class="logo"><img src="{images['logo']}" /></div>
        <div>
          <div class="bname">OPIc <span>Practice</span></div>
          <div class="burl">opicpractice.com</div>
        </div>
      </div>
      <div class="headline">
        <span class="l1">TỰ HỌC OPIc</span>
        <span class="l2">TỪ IL LÊN AL</span>
      </div>
      <div class="sub">Luyện nghe nói mỗi ngày,<br/>thi thử 15 câu miễn phí</div>
      <div class="cta">65 chủ đề, mở web học ngay</div>
    </div>
    <div class="right">
      <div class="ladder">
        <span class="band">IL</span><span class="arrow">→</span>
        <span class="band">IM</span><span class="arrow">→</span>
        <span class="band ih">IH</span><span class="arrow">→</span>
        <span class="band al">AL</span>
      </div>
      <div class="desktop-wrap">
        <div class="desktop-inner">
          <div class="chrome">
            <span class="d r"></span><span class="d y"></span><span class="d g"></span>
            <span class="chrome-url">opicpractice.com</span>
          </div>
          <img src="{images['poster']}" />
        </div>
      </div>
      <div class="mobile-wrap">
        <div class="mobile-inner">
          <img src="{images['mobile_poster']}" />
        </div>
      </div>
      <div class="stat-badge">
        <div class="stat-num">4</div>
        <div class="stat-txt">Giọng giám khảo Mỹ<span>Luyện nghe 3 phần miễn phí</span></div>
      </div>
    </div>
  </div>
  <div class="bar"></div>
</div></body></html>"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Render 1920x1080 OPIc Practice YouTube Channel Trailer.")
    parser.add_argument("--speaker", choices=("female", "narrator"), default="female", help="Vietnamese presenter voice (female=Kore/HoaiMy, narrator=Charon/NamMinh).")
    parser.add_argument("--tts-provider", choices=("auto", "gemini", "edge"), default="auto", help="TTS engine (auto uses Gemini TTS if GEMINI_API_KEY is set, else free edge-tts).")
    parser.add_argument("--en-provider", choices=("edge", "kokoro"), default="edge")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--draft", action="store_true", help="Fast 1280x720 preview render.")
    parser.add_argument("--preview-sheet", action="store_true", help="Only render 3x2 contact sheet + thumbnail (no MP4).")
    args = parser.parse_args()

    t0 = time.time()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    scenes = build_scenes(args.speaker)

    print(f"[1/4] Synthesizing TTS ({args.tts_provider}/{args.speaker}) & building trailer timeline...")
    timeline, audio_events, sfx_events = resolve_timeline(scenes, tts_provider=args.tts_provider, en_provider=args.en_provider)
    total_dur = timeline["total_duration"]
    (OUT_DIR / "resolved_timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    write_subtitles(timeline, OUT_DIR / "subtitles.vtt", OUT_DIR / "subtitles.srt")
    print(f"      Duration: {total_dur:.2f}s across {len(timeline['scenes'])} scenes")

    images = {
        "logo": _data_uri(ASSETS_DIR / "logo-op-3d.png"),
        "poster": _data_uri(ASSETS_DIR / "guide-poster-vi.jpg"),
        "mobile_poster": _data_uri(ASSETS_DIR / "poster-mobile-vi.jpg"),
        "hero3d": _data_uri(ASSETS_DIR / "auth-hero-3d.webp"),
        "guide_hero": _data_uri(ASSETS_DIR / "opic-guide-hero.jpg"),
        "claire": _data_uri(ASSETS_DIR / "examiners" / "claire.webp"),
        "hannah": _data_uri(ASSETS_DIR / "examiners" / "hannah.webp"),
        "andrew": _data_uri(ASSETS_DIR / "examiners" / "andrew.webp"),
        "brian": _data_uri(ASSETS_DIR / "examiners" / "brian.webp"),
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        try:
            # 1. Dedicated 1280x720 Channel Trailer Thumbnail
            tp = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
            tp.set_content(_build_thumbnail_html(images), wait_until="networkidle")
            tp.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
            thumb_path = OUT_DIR / "thumbnail-1280x720.png"
            tp.screenshot(path=str(thumb_path), type="png")
            tp.close()
            print(f"[OK] Thumbnail saved: {thumb_path.relative_to(STUDIO_ROOT).as_posix()}")

            # 2. Initialize deterministic 1920x1080 Canvas page
            vw, vh = (1280, 720) if args.draft else (1920, 1080)
            page = browser.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=1)
            page.set_content(TRAILER_HTML, wait_until="networkidle")
            page.evaluate("(payload) => window.__initTrailer(payload)", {"timeline": timeline, "images": images})

            # 3. Capture 3x2 contact sheet (1 representative frame per scene)
            tmp_dir = OUT_DIR / "_sheet"
            tmp_dir.mkdir(exist_ok=True)
            for idx, sc in enumerate(timeline["scenes"]):
                sample_t = sc["start"] + min(sc["duration"] * 0.62, max(0.2, sc["duration"] - 0.5))
                page.evaluate("(t) => window.__renderTrailerAt(t)", sample_t)
                page.screenshot(path=str(tmp_dir / f"s_{idx:02d}.jpg"), type="jpeg", quality=92)
            sheet_path = OUT_DIR / "contact_sheet.jpg"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(tmp_dir / "s_%02d.jpg"),
                    "-vf", "scale=640:360,tile=3x2:padding=12:margin=12:color=0x070b1e",
                    "-frames:v", "1", "-q:v", "2",
                    str(sheet_path),
                ],
                check=True,
            )
            for f in tmp_dir.glob("*.jpg"):
                f.unlink(missing_ok=True)
            tmp_dir.rmdir()
            print(f"[OK] Contact sheet saved: {sheet_path.relative_to(STUDIO_ROOT).as_posix()}")

            if args.preview_sheet:
                print(f"[DONE] Preview finished in {time.time() - t0:.1f}s")
                return 0

            # 4. Mix master audio (-16 LUFS, upbeat BGM bed + SFX)
            master_wav = OUT_DIR / "master_audio.wav"
            print(f"[2/4] Mixing master audio ({total_dur:.2f}s, {len(audio_events)} voice lines, {len(sfx_events)} SFX)...")
            mix_master_audio(
                total_duration=total_dur,
                audio_events=audio_events,
                sfx_events=sfx_events,
                cache_dir=CACHE_DIR,
                out_wav=master_wav,
                music=[{"start": 0.0, "end": total_dur, "style": "upbeat"}],
            )

            # 5. Stream all deterministic frames to FFmpeg
            total_frames = int(round(total_dur * args.fps))
            partial_mp4 = OUT_DIR / "final.partial.mp4"
            final_mp4 = OUT_DIR / "final.mp4"
            print(f"[3/4] Rendering {total_frames} frames ({vw}x{vh} @ {args.fps}fps)...")

            ffmpeg_cmd = [
                "ffmpeg", "-y", "-v", "error",
                "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(args.fps), "-i", "-",
                "-i", str(master_wav),
                "-c:v", "libx264", "-preset", "veryfast" if args.draft else "medium",
                "-crf", "21" if args.draft else "18",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart",
                "-shortest",
                str(partial_mp4),
            ]
            proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
            assert proc.stdin is not None
            try:
                for fi in range(total_frames):
                    ts = fi / args.fps
                    page.evaluate("(t) => window.__renderTrailerAt(t)", ts)
                    jpg = page.screenshot(type="jpeg", quality=90)
                    proc.stdin.write(jpg)
                    if (fi + 1) % 150 == 0 or fi + 1 == total_frames:
                        pct = int(round((fi + 1) * 100 / total_frames))
                        print(f"      {fi + 1}/{total_frames} frames ({pct}%)")
                proc.stdin.close()
                rc = proc.wait()
                if rc != 0:
                    raise RuntimeError(f"FFmpeg exited with code {rc}")
                partial_mp4.replace(final_mp4)
            finally:
                if proc.poll() is None:
                    proc.kill()
                    proc.wait()
                partial_mp4.unlink(missing_ok=True)
        finally:
            browser.close()

    print(f"[4/4] DONE in {time.time() - t0:.1f}s -> {final_mp4.relative_to(STUDIO_ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
