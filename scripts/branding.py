"""Brand protection added to every Short at render time (rules: AGENTS.md, section 5).

- closing screen with the logo, the name and the site, appended after the last beat
- opening mark: drawn by engine/hud.js for the first seconds only (`"opening_mark": false` switches it off)
- author and copyright fields in the MP4
- a warning when the episode does not say where the logo stands inside the set (`"brand_in_scene"`)
"""
from __future__ import annotations

import copy
import hashlib
import json
import time
from pathlib import Path
from typing import Any, Dict, List

BRAND = "OPIc Practice"
SITE = "opicpractice.com"
END_ID = "brand_end"
END_SECONDS = 2.8


def add_brand_end(episode: Dict[str, Any]) -> Dict[str, Any]:
    """Copy of the episode with the closing brand screen. `"brand_end": false` leaves it out,
    `"brand_end": {"button": ..., "tagline": ...}` changes its text."""
    ep = copy.deepcopy(episode)
    want = ep.get("brand_end", True)
    beats: List[Dict[str, Any]] = ep.get("beats") or []
    if want is False or not beats or any("brand_outro" in (b.get("fx") or []) for b in beats):
        return ep
    last = beats[-1]
    beat: Dict[str, Any] = {k: copy.deepcopy(last[k]) for k in ("set", "camera", "no_lift", "mood") if k in last}
    for cid in ep.get("cast") or {}:
        if isinstance(last.get(cid), dict):
            beat[cid] = {"hidden": True}
    beat.update(
        id=END_ID,
        cut=True,
        fx=["brand_outro"],
        min_duration=END_SECONDS,
        lead_pad=0,
        tail_pad=0,
        sfx=[{"name": "brand_sting", "offset": 0.05, "volume": 0.6}],
        brand={"button": "Theo dõi để xem chuyện mới", "tagline": f"Video gốc do {BRAND} sản xuất", "site": SITE, **(want if isinstance(want, dict) else {})},
    )
    beats.append(beat)
    return ep


def warnings(episode: Dict[str, Any]) -> List[str]:
    out = []
    if not episode.get("brand_in_scene"):
        out.append('no "brand_in_scene": put the logo on something in the set (engine/brandMark.js) and say where')
    if episode.get("opening_mark") is False:
        out.append("the opening logo mark is switched off")
    if episode.get("brand_end") is False:
        out.append("the closing brand screen is switched off")
    return out


def metadata_args(episode: Dict[str, Any]) -> List[str]:
    year = time.strftime("%Y")
    tags = {
        "title": episode.get("title") or episode.get("id") or "",
        "artist": BRAND,
        "album_artist": BRAND,
        "copyright": f"© {year} {BRAND}. All rights reserved.",
        "comment": f"Original video by {BRAND}, https://{SITE}/ ({episode.get('id', '')})",
    }
    return [a for k, v in tags.items() for a in ("-metadata", f"{k}={v}")]


def write_proof(mp4: Path, episode: Dict[str, Any]) -> Path:
    """Fingerprint of the exact file that goes online, kept next to it for takedown requests."""
    proof = {
        "id": episode.get("id"),
        "title": episode.get("title"),
        "owner": BRAND,
        "rendered_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "file": mp4.name,
        "bytes": mp4.stat().st_size,
        "sha256": hashlib.sha256(mp4.read_bytes()).hexdigest(),
    }
    path = mp4.with_name("ownership.json")
    path.write_text(json.dumps(proof, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return path
