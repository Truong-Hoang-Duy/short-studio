"""Automated brand copy & social publishing linter for OPIc Social & Shorts Studio.

Scans channels/, content/, series/, and episodes/ for:
  1. Forbidden "AI" / "trí tuệ nhân tạo" / "AI가" phrasing in learner-facing copy
  2. Forbidden "&" (or "&amp;") in Vietnamese copy (use "và" or ",")
  3. Forbidden "thật" / "real exam/test/results" claims
  4. Forbidden AI-look emojis (✨, 🪄, 🤖)
  5. YouTube title length (> 100 chars error, > 85 chars warn)
  6. TikTok bio length (> 80 chars error)
  7. External URLs placed directly in Facebook captions (must go in first comment)
  8. Accidental API keys / secrets leaks

Usage:
    python scripts/check_copy.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parents[1]
SCAN_DIRS = ("channels", "content", "series", "episodes")

FORBIDDEN_EMOJIS = ("\u2728", "\U0001fa84", "\U0001f916")  # sparkles, magic wand, robot
# Case-sensitive \bAI\b avoids false positives on Vietnamese "ai" ("who")
FORBIDDEN_AI_UPPER_RE = re.compile(r"\bAI\b")
FORBIDDEN_AI_PHRASE_RE = re.compile(r"(?:trí tuệ nhân tạo|AI가)", re.IGNORECASE)
FORBIDDEN_REAL_RE = re.compile(
    r"(?:đề thi thật|phòng thi thật|kết quả thật|y như thật|\bthi thật\b|"
    r"real\s+exam|real\s+test|real\s+results?|real\s+prompts?|actual\s+exam|"
    r"실제\s*기출|실제\s*시험|실제\s*성적|실제\s*후기)",
    re.IGNORECASE,
)
SECRET_RE = re.compile(r"(?:sk-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|BEGIN\s+[A-Z ]*PRIVATE KEY)")
URL_RE = re.compile(r"https?://\S+", re.IGNORECASE)
INLINE_CODE_RE = re.compile(r"`[^`]+`")
RULE_DOC_RE = re.compile(r"(?:không dùng|tránh|tuyệt đối không|never use|forbidden)", re.IGNORECASE)

# Allow common English proper names/phrases that legitimately contain "&"
EN_AMP_ALLOW_RE = re.compile(r"(?:Q&A|R&D|AT&T|Home\s*&\s*Living|Work\s*&\s*Office)", re.IGNORECASE)


def _strip_urls_and_code(text: str) -> str:
    return URL_RE.sub("", INLINE_CODE_RE.sub("", text))


def _check_text_line(rel: str, lineno: int, raw: str, errors: List[str]) -> None:
    if SECRET_RE.search(raw):
        errors.append(f"{rel}:{lineno}: possible secret/token detected")
        return

    # Skip meta lines documenting forbidden rules themselves
    if RULE_DOC_RE.search(raw):
        return

    for em in FORBIDDEN_EMOJIS:
        if em in raw:
            errors.append(f"{rel}:{lineno}: forbidden AI-look emoji {em!r}")

    cleaned = _strip_urls_and_code(raw)

    m_ai = FORBIDDEN_AI_UPPER_RE.search(cleaned) or FORBIDDEN_AI_PHRASE_RE.search(cleaned)
    if m_ai:
        errors.append(f"{rel}:{lineno}: forbidden term {m_ai.group(0)!r} in learner-facing copy")

    m_real = FORBIDDEN_REAL_RE.search(cleaned)
    if m_real:
        errors.append(f"{rel}:{lineno}: forbidden authenticity claim {m_real.group(0)!r}")

    amp_check = EN_AMP_ALLOW_RE.sub("", cleaned)
    if "&" in amp_check or "&amp;" in amp_check.lower():
        errors.append(f"{rel}:{lineno}: avoid '&' in Vietnamese copy (use 'và' or ',')")

    if rel.startswith(("channels/", "content/")):
        prose = re.sub(r"^\s*(?:>\s*)*(?:[-*+]|\d+\.)\s+", "", cleaned)
        if "\u2014" in prose or "\u2013" in prose or re.search(r"\S\s+-\s+\S", prose):
            errors.append(f"{rel}:{lineno}: avoid dash separators ('—', '–', ' - ') in social copy (use ':', ',', '()', '·', or '|')")


def _check_markdown(path: Path, errors: List[str], warnings: List[str]) -> None:
    rel = path.relative_to(ROOT).as_posix()
    lines = path.read_text(encoding="utf-8").splitlines()

    in_code_block = False
    code_kind = ""  # "yt_title" | "tiktok_bio" | "fb_caption" | ""
    code_buf: List[Tuple[int, str]] = []
    in_fb_section = False

    for idx, line in enumerate(lines, start=1):
        stripped = line.strip()

        if stripped.startswith("#"):
            low = stripped.lower()
            if "facebook" in low:
                in_fb_section = True
            elif any(k in low for k in ("youtube", "tiktok")):
                in_fb_section = False

        if stripped.startswith("```"):
            if not in_code_block:
                in_code_block = True
                code_buf = []
                prev = lines[idx - 2].strip().lower() if idx >= 2 else ""
                if "**tiêu đề**" in prev and not in_fb_section:
                    code_kind = "yt_title"
                elif "mô tả kênh" in prev:
                    code_kind = "yt_channel_desc"
                elif "tiểu sử tiktok" in prev:
                    code_kind = "tiktok_bio"
                elif in_fb_section and ("**caption**" in prev or "nội dung bài ghim" in prev):
                    code_kind = "fb_caption"
                else:
                    code_kind = ""
            else:
                in_code_block = False
                block_text = "\n".join(txt for _, txt in code_buf).strip()
                first_ln = code_buf[0][0] if code_buf else idx
                if code_kind == "yt_title" and block_text and not block_text.startswith("["):
                    length = len(block_text)
                    if length > 100:
                        errors.append(f"{rel}:{first_ln}: YouTube title too long ({length}/100 chars): {block_text!r}")
                    elif length > 85:
                        warnings.append(f"{rel}:{first_ln}: YouTube title is long for mobile ({length}/100 chars)")
                elif code_kind == "yt_channel_desc" and block_text:
                    length = len(block_text)
                    if length > 1000:
                        errors.append(f"{rel}:{first_ln}: YouTube channel description exceeds 1000 chars ({length}/1000)")
                elif code_kind == "tiktok_bio" and block_text:
                    length = len(block_text)
                    if length > 80:
                        errors.append(f"{rel}:{first_ln}: TikTok bio exceeds 80 chars ({length}/80)")
                elif code_kind == "fb_caption" and URL_RE.search(block_text):
                    errors.append(f"{rel}:{first_ln}: avoid outbound URL directly inside Facebook caption (move link to first comment)")
                code_kind = ""
                code_buf = []
            continue

        if in_code_block:
            code_buf.append((idx, line))

        # Also catch inline "**Tiêu đề:** ..." style used in series/ files
        m_inline_title = re.match(r"^\*\*Tiêu đề:\*\*\s*(.+)$", stripped)
        if m_inline_title:
            title_val = m_inline_title.group(1).strip()
            if len(title_val) > 100:
                errors.append(f"{rel}:{idx}: YouTube title too long ({len(title_val)}/100 chars)")
            elif len(title_val) > 85:
                warnings.append(f"{rel}:{idx}: YouTube title is long for mobile ({len(title_val)}/100 chars)")

        _check_text_line(rel, idx, line, errors)


def _walk_json_strings(obj, prefix: str = ""):
    if isinstance(obj, str):
        yield prefix, obj
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            yield from _walk_json_strings(item, f"{prefix}[{i}]")
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k in ("id", "set", "camera", "fx", "props", "speaker", "lang", "look", "slot", "figure", "preset"):
                continue
            yield from _walk_json_strings(v, f"{prefix}.{k}" if prefix else k)


def _check_episode_json(path: Path, errors: List[str]) -> None:
    rel = path.relative_to(ROOT).as_posix()
    data = json.loads(path.read_text(encoding="utf-8"))
    for field_path, text in _walk_json_strings(data):
        if SECRET_RE.search(text):
            errors.append(f"{rel} ({field_path}): possible secret detected")
        for em in FORBIDDEN_EMOJIS:
            if em in text:
                errors.append(f"{rel} ({field_path}): forbidden AI-look emoji {em!r}")
        if FORBIDDEN_AI_UPPER_RE.search(text) or FORBIDDEN_AI_PHRASE_RE.search(text):
            errors.append(f"{rel} ({field_path}): forbidden term 'AI' in episode copy: {text!r}")
        if FORBIDDEN_REAL_RE.search(text):
            errors.append(f"{rel} ({field_path}): forbidden authenticity claim: {text!r}")
        if "&" in EN_AMP_ALLOW_RE.sub("", text):
            errors.append(f"{rel} ({field_path}): avoid '&' in copy: {text!r}")


def main() -> int:
    errors: List[str] = []
    warnings: List[str] = []
    scanned = 0

    for folder in SCAN_DIRS:
        base = ROOT / folder
        if not base.exists():
            continue
        for md in sorted(base.rglob("*.md")):
            scanned += 1
            _check_markdown(md, errors, warnings)
        for js in sorted(base.rglob("*.json")):
            scanned += 1
            _check_episode_json(js, errors)

    for w in warnings:
        print(f"[WARN] {w}")
    for e in errors:
        print(f"[ERR]  {e}")

    if errors:
        print(f"\nFAILED: {len(errors)} error(s), {len(warnings)} warning(s) across {scanned} file(s).")
        return 1

    print(f"OK: checked {scanned} file(s), 0 errors, {len(warnings)} warning(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
