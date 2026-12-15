"""Generates ready-to-upload social channel brand art PNGs for OPIc Practice.

Outputs (saved in output/brand_art/):
  - avatar-800x800.png                  (YouTube, Facebook Page, TikTok)
  - youtube-banner-2560x1440.png        (YouTube Channel Banner; mobile-safe 1546x423 center)
  - facebook-cover-1640x624.png         (Facebook Page Cover 2x; mobile-safe 1280x624 center)
  - youtube-intro-thumbnail-1280x720.png (Thumbnail for guide-vi.mp4 Channel Trailer)

Usage:
    python scripts/generate_channel_art.py
    python scripts/generate_channel_art.py --safezone   # draw crop guide boxes for review
"""
from __future__ import annotations

import argparse
import base64
from pathlib import Path
from typing import Optional

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSETS_DIR = ROOT / "brand" / "assets"
OUT_DIR = ROOT / "output" / "brand_art"


def _data_uri(path: Path) -> str:
    if not path.exists():
        return ""
    mime = "image/jpeg" if path.suffix.lower() in (".jpg", ".jpeg") else "image/png"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


BASE_CSS = """
@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800;900&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 100%; height: 100%; overflow: hidden;
  font-family: "Be Vietnam Pro", "Segoe UI", system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  color: #f8fafc;
}
.canvas {
  position: relative; width: 100%; height: 100%; overflow: hidden;
  background:
    radial-gradient(circle at 22% 28%, rgba(79, 70, 229, 0.50) 0%, rgba(79, 70, 229, 0) 46%),
    radial-gradient(circle at 78% 70%, rgba(16, 185, 129, 0.36) 0%, rgba(16, 185, 129, 0) 48%),
    radial-gradient(circle at 55% 18%, rgba(56, 189, 248, 0.22) 0%, rgba(56, 189, 248, 0) 40%),
    linear-gradient(145deg, #070b1e 0%, #101742 52%, #092530 100%);
}
.grid-bg {
  position: absolute; inset: 0; opacity: 0.08;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.5) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.5) 1px, transparent 1px);
  background-size: 48px 48px;
}
.safe-guide {
  position: absolute; border: 3px dashed rgba(250, 204, 21, 0.85);
  pointer-events: none; z-index: 99;
}
"""


def _html_avatar(logo_uri: str, safezone: bool) -> str:
    guide = '<div class="safe-guide" style="inset:40px;border-radius:50%;"></div>' if safezone else ""
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.wrap {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }}
.ring {{
  width: 630px; height: 630px; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, rgba(56,189,248,0.22), rgba(15,23,42,0.55) 70%);
  border: 6px solid rgba(125,211,252,0.24);
  display:flex; align-items:center; justify-content:center;
  box-shadow: 0 28px 90px rgba(0,0,0,0.55), inset 0 0 60px rgba(56,189,248,0.16);
}}
.logo {{ width: 470px; height: auto; filter: drop-shadow(0 18px 40px rgba(56,189,248,0.45)); }}
</style></head><body>
<div class="canvas"><div class="grid-bg"></div>
  <div class="wrap"><div class="ring"><img class="logo" src="{logo_uri}" /></div></div>
  {guide}
</div></body></html>"""


def _html_youtube_banner(logo_uri: str, safezone: bool) -> str:
    # Safe area for all devices: centered 1546x423 inside 2560x1440 (left=507, top=508)
    guide = (
        '<div class="safe-guide" style="left:507px;top:508px;width:1546px;height:423px;"></div>'
        if safezone
        else ""
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.safe {{
  position:absolute; left:507px; top:508px; width:1546px; height:423px;
  display:flex; align-items:center; justify-content:space-between;
  padding: 0 38px; gap: 34px;
}}
.left {{ display:flex; align-items:center; gap: 32px; min-width: 0; }}
.logo-box {{
  width: 210px; height: 210px; border-radius: 50px;
  background: rgba(255,255,255,0.97);
  display:flex; align-items:center; justify-content:center;
  box-shadow: 0 22px 60px rgba(56,189,248,0.34);
  flex-shrink: 0;
}}
.logo-box img {{ width: 170px; height: auto; }}
.copy {{ display:flex; flex-direction:column; gap: 14px; }}
.brand {{ font-size: 86px; font-weight: 900; line-height: 1.02; letter-spacing: -0.01em; white-space: nowrap; }}
.brand span {{ color: #38bdf8; }}
.tagline {{ font-size: 30px; font-weight: 800; color: #fde68a; line-height: 1.25; white-space: nowrap; }}
.pills {{ display:flex; gap: 12px; margin-top: 4px; flex-wrap: nowrap; }}
.pill {{
  padding: 10px 20px; border-radius: 999px; font-size: 21px; font-weight: 800; white-space: nowrap;
  background: rgba(15,23,42,0.72); border: 2.5px solid rgba(125,211,252,0.45); color: #e0f2fe;
}}
.pill.gold {{ border-color: rgba(250,204,21,0.55); color: #fef08a; }}
.pill.green {{ border-color: rgba(52,211,153,0.55); color: #a7f3d0; }}
.right {{
  display:flex; flex-direction:column; align-items:flex-end; gap: 10px; flex-shrink: 0;
  padding: 24px 30px; border-radius: 26px;
  background: rgba(10,16,38,0.68); border: 2px solid rgba(125,211,252,0.3);
}}
.domain {{ font-size: 32px; font-weight: 900; color: #38bdf8; white-space: nowrap; }}
.sub {{ font-size: 21px; font-weight: 700; color: #cbd5e1; text-align:right; white-space: nowrap; }}
.note {{ font-size: 16px; font-weight: 600; color: #94a3b8; text-align:right; white-space: nowrap; }}
.bar {{
  position:absolute; left:0; right:0; bottom:0; height:14px;
  background: linear-gradient(90deg, #4f46e5, #38bdf8, #10b981);
}}
</style></head><body>
<div class="canvas"><div class="grid-bg"></div>
  <div class="safe">
    <div class="left">
      <div class="logo-box"><img src="{logo_uri}" /></div>
      <div class="copy">
        <div class="brand">OPIc <span>Practice</span></div>
        <div class="tagline">Luyện nghe OPIc 3 phần · Phim ngắn 3D học tiếng Anh</div>
        <div class="pills">
          <div class="pill gold">65 chủ đề IL đến AL</div>
          <div class="pill">Thi thử 15 câu</div>
          <div class="pill green">Tự học miễn phí</div>
        </div>
      </div>
    </div>
    <div class="right">
      <div class="domain">opicpractice.com</div>
      <div class="sub">Tập mới mỗi tuần</div>
      <div class="note">Độc lập · Không trực thuộc ACTFL / LTI</div>
    </div>
  </div>
  <div class="bar"></div>
  {guide}
</div></body></html>"""


def _html_facebook_cover(logo_uri: str, safezone: bool) -> str:
    # 1640x624 (2x 820x312); mobile-safe horizontal center ~1280px (left=180)
    guide = (
        '<div class="safe-guide" style="left:180px;top:32px;width:1280px;height:560px;"></div>'
        if safezone
        else ""
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.safe {{
  position:absolute; left:185px; right:185px; top:48px; bottom:48px;
  display:flex; align-items:center; justify-content:space-between; gap: 38px;
}}
.left {{ display:flex; flex-direction:column; gap: 16px; max-width: 820px; }}
.brand-row {{ display:flex; align-items:center; gap: 22px; }}
.logo-box {{
  width: 92px; height: 92px; border-radius: 24px; background: #fff;
  display:flex; align-items:center; justify-content:center;
  box-shadow: 0 12px 30px rgba(56,189,248,0.35);
}}
.logo-box img {{ width: 74px; height: auto; }}
.brand {{ font-size: 60px; font-weight: 900; }}
.brand span {{ color: #38bdf8; }}
.headline {{ font-size: 40px; font-weight: 900; color: #fde68a; line-height: 1.2; }}
.sub {{ font-size: 23px; font-weight: 700; color: #e2e8f0; line-height: 1.4; }}
.pills {{ display:flex; gap: 12px; margin-top: 4px; }}
.pill {{
  padding: 9px 20px; border-radius: 999px; font-size: 20px; font-weight: 800; white-space: nowrap;
  background: rgba(15,23,42,0.75); border: 2px solid rgba(125,211,252,0.45); color: #bae6fd;
}}
.card {{
  width: 390px; padding: 28px 30px; border-radius: 28px; flex-shrink: 0;
  background: rgba(9,15,36,0.78); border: 2px solid rgba(125,211,252,0.35);
  box-shadow: 0 24px 60px rgba(0,0,0,0.45);
  display:flex; flex-direction:column; gap: 16px;
}}
.scale-title {{ font-size: 20px; font-weight: 800; color: #cbd5e1; white-space: nowrap; }}
.bands {{ display:grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }}
.band {{
  text-align:center; padding: 12px 0; border-radius: 14px; font-size: 24px; font-weight: 900;
  background: rgba(30,41,59,0.9); color: #cbd5e1;
}}
.band.ih {{ background: #38bdf8; color: #0b1030; }}
.band.al {{ background: #10b981; color: #ffffff; }}
.domain-btn {{
  text-align:center; padding: 14px 18px; border-radius: 16px;
  background: linear-gradient(90deg, #4f46e5, #0ea5e9);
  font-size: 26px; font-weight: 900; color: #fff;
}}
.disc {{ font-size: 15px; color: #94a3b8; text-align:center; font-weight: 600; white-space: nowrap; }}
.bar {{
  position:absolute; left:0; right:0; bottom:0; height:10px;
  background: linear-gradient(90deg, #4f46e5, #38bdf8, #10b981);
}}
</style></head><body>
<div class="canvas"><div class="grid-bg"></div>
  <div class="safe">
    <div class="left">
      <div class="brand-row">
        <div class="logo-box"><img src="{logo_uri}" /></div>
        <div class="brand">OPIc <span>Practice</span></div>
      </div>
      <div class="headline">Tự học 65 chủ đề OPIc<br/>và thi thử trọn bài 15 câu</div>
      <div class="sub">Phim ngắn 3D học tiếng Anh · Video nghe 3 phần · Mẹo nâng band OPIc</div>
      <div class="pills">
        <div class="pill">4 giọng giám khảo miễn phí</div>
        <div class="pill">Báo cáo 6 tiêu chí PDF</div>
      </div>
    </div>
    <div class="card">
      <div class="scale-title">Lộ trình nâng band OPIc</div>
      <div class="bands">
        <div class="band">IL</div>
        <div class="band">IM</div>
        <div class="band ih">IH</div>
        <div class="band al">AL</div>
      </div>
      <div class="domain-btn">opicpractice.com</div>
      <div class="disc">Độc lập · Không trực thuộc ACTFL / LTI</div>
    </div>
  </div>
  <div class="bar"></div>
  {guide}
</div></body></html>"""


def _html_intro_thumbnail(logo_uri: str, poster_uri: str, safezone: bool) -> str:
    guide = (
        '<div class="safe-guide" style="right:20px;bottom:20px;width:150px;height:56px;"></div>'
        if safezone
        else ""
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{BASE_CSS}
.wrap {{
  position:absolute; inset:0; padding: 48px 54px;
  display:flex; align-items:center; justify-content:space-between; gap: 38px;
}}
.left {{ width: 615px; display:flex; flex-direction:column; gap: 20px; z-index: 2; }}
.brand-pill {{
  display:inline-flex; align-items:center; gap: 16px; width: fit-content;
  padding: 10px 24px 10px 12px; border-radius: 20px;
  background: rgba(8,13,28,0.82); border: 2px solid rgba(125,211,252,0.4);
}}
.logo-sq {{
  width: 54px; height: 54px; border-radius: 14px; background: #fff;
  display:flex; align-items:center; justify-content:center;
}}
.logo-sq img {{ width: 44px; height: auto; }}
.brand-txt {{ display:flex; flex-direction:column; }}
.brand-name {{ font-size: 26px; font-weight: 900; line-height: 1.1; }}
.brand-name span {{ color: #38bdf8; }}
.brand-url {{ font-size: 17px; font-weight: 700; color: #bae6fd; }}
.kicker {{
  font-size: 26px; font-weight: 900; color: #38bdf8; letter-spacing: 0.02em;
}}
.title {{
  font-size: 68px; font-weight: 900; line-height: 1.1; color: #ffffff;
  text-shadow: 0 8px 24px rgba(0,0,0,0.55);
}}
.title em {{ font-style: normal; color: #fde047; }}
.chips {{ display:flex; flex-wrap:wrap; gap: 12px; margin-top: 6px; }}
.chip {{
  padding: 12px 22px; border-radius: 16px; font-size: 22px; font-weight: 800;
  background: rgba(15,23,42,0.84); border: 2.5px solid rgba(56,189,248,0.55); color: #e0f2fe;
}}
.chip.y {{ border-color: rgba(250,204,21,0.65); color: #fef08a; }}
.chip.g {{ border-color: rgba(52,211,153,0.65); color: #a7f3d0; }}
.right {{
  flex: 1; display:flex; flex-direction:column; align-items:center; justify-content:center;
  padding-bottom: 34px;
}}
.device {{
  width: 560px; border-radius: 22px; padding: 10px;
  background: linear-gradient(145deg, rgba(125,211,252,0.55), rgba(99,102,241,0.45));
  box-shadow: 0 28px 70px rgba(0,0,0,0.65);
  transform: perspective(1200px) rotateY(-8deg) rotateX(2deg);
}}
.device img {{
  display:block; width: 100%; height: auto; border-radius: 14px;
}}
.badge-free {{
  margin-top: 22px; padding: 10px 26px; border-radius: 999px;
  background: #10b981; color: #052e16; font-size: 23px; font-weight: 900;
  box-shadow: 0 10px 26px rgba(16,185,129,0.4);
}}
.bar {{
  position:absolute; left:0; right:0; bottom:0; height:10px;
  background: linear-gradient(90deg, #4f46e5, #38bdf8, #10b981);
}}
</style></head><body>
<div class="canvas"><div class="grid-bg"></div>
  <div class="wrap">
    <div class="left">
      <div class="brand-pill">
        <div class="logo-sq"><img src="{logo_uri}" /></div>
        <div class="brand-txt">
          <div class="brand-name">OPIc <span>Practice</span></div>
          <div class="brand-url">opicpractice.com</div>
        </div>
      </div>
      <div class="kicker">Hướng dẫn tự học trong 3 phút</div>
      <div class="title">Luyện nói OPIc<br/>từ <em>IL lên IH, AL</em></div>
      <div class="chips">
        <div class="chip y">65 chủ đề 4 mức</div>
        <div class="chip">Video nghe 3 phần</div>
        <div class="chip g">Thi thử 15 câu · PDF</div>
      </div>
    </div>
    <div class="right">
      <div class="device"><img src="{poster_uri}" /></div>
      <div class="badge-free">Trải nghiệm miễn phí trên web</div>
    </div>
  </div>
  <div class="bar"></div>
  {guide}
</div></body></html>"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate OPIc Practice social channel brand art PNGs.")
    parser.add_argument("--safezone", action="store_true", help="Overlay platform safe-zone debug outlines.")
    args = parser.parse_args()

    logo_path = ASSETS_DIR / "logo-op-3d.png"
    poster_path = ASSETS_DIR / "guide-poster-vi.jpg"
    if not logo_path.exists():
        raise FileNotFoundError(f"Missing {logo_path}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    logo_uri = _data_uri(logo_path)
    poster_uri = _data_uri(poster_path)

    jobs = [
        ("avatar-800x800.png", 800, 800, _html_avatar(logo_uri, args.safezone)),
        ("youtube-banner-2560x1440.png", 2560, 1440, _html_youtube_banner(logo_uri, args.safezone)),
        ("facebook-cover-1640x624.png", 1640, 624, _html_facebook_cover(logo_uri, args.safezone)),
    ]
    if poster_uri:
        jobs.append(
            (
                "youtube-intro-thumbnail-1280x720.png",
                1280,
                720,
                _html_intro_thumbnail(logo_uri, poster_uri, args.safezone),
            )
        )

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            for filename, width, height, html in jobs:
                page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
                page.set_content(html, wait_until="networkidle")
                page.evaluate("() => document.fonts ? document.fonts.ready : Promise.resolve()")
                out_file = OUT_DIR / filename
                page.screenshot(path=str(out_file), type="png")
                page.close()
                print(f"[OK] {out_file.relative_to(ROOT).as_posix()} ({width}x{height})")
        finally:
            browser.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
