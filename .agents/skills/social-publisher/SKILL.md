---
name: social-publisher
description: Draft, adapt, and lint multi-platform social content (YouTube Shorts/Long, Facebook Page/Reels/Group, TikTok) for OPIc Practice following brand guardrails and platform algorithm rules.
---

# Social Publisher Skill

Use this skill whenever creating channel profiles (`channels/*.md`), weekly plans (`content/CALENDAR.md`), or multi-platform post packs (`content/posts/*.md`).

## 1. Platform Adaptation Rules (Never Copy-Paste Blindly)

| Platform | Primary Goal | Link Placement Rule | Format & Safe Zone |
|---|---|---|---|
| **YouTube Shorts** | Discovery & subscribers | URLs in description & pinned comment are **not clickable**. Point viewers to Channel Bio or attach a **Related Video** (next episode or matching 16:9 3-part video). | `9:16` (`1080×1920`), clear top `288px`, bottom `460px`, right `190px`. Title <= 100 chars (target 60–82 chars). |
| **YouTube Long-form (16:9)** | Search SEO, Watch Time & conversion | Put clickable `https://opicpractice.com/` in the **first 2 lines** of description and in the **pinned comment**. Always include `00:00` Chapters (3+ chapters, each >= 10s). | `16:9` (`1920×1080` from Admin YouTube export), custom `1280×720` thumbnail. |
| **TikTok** | Fast reach & community | No clickable bio link under 1,000 followers (unless Verified Business). Use Personal account early for full audio access; mention `opicpractice.com` subtly in bio text & pinned comment. **Never** upload videos with another platform's watermark. | `9:16` (`1080×1920`), clear bottom `30%` and right `15%`. Short punchy caption + 4–6 targeted hashtags. |
| **Facebook Page & Reels** | Warm community & sharing | **Never** put outbound links in the Reel/post caption (hurts organic reach). Put `https://opicpractice.com/` in the **first comment** and pin it. | Reels `9:16` (clear top `14%`, bottom `35%`, sides `6%`). Also re-upload 16:9 long videos natively to Facebook Page Video (not YouTube links). |
| **Facebook Groups** | Direct beta/learner acquisition | Lead with 90% standalone value (3 useful phrases, Survey matrix, Vietlish fix table). Place link only if group rules allow, or offer in comment when asked. | Clean scannable text + 1 crisp image/carousel or native clip. |

## 2. One-Asset Multi-Platform Workflow

1. Every vertical 3D video rendered in `output/<episode>/final.mp4` carries only our own OPIc Practice marks (no platform watermark; see `AGENTS.md` section 5) and publishes natively to **YouTube Shorts + TikTok + Facebook Reels** from one post pack in `content/posts/`.
2. Every 3-part listening video (`16:9`, 1080p) exported from OPIc Practice Admin publishes natively to **YouTube Long-form** (with auto-generated Chapters + `1280×720` thumbnail) and optionally **Facebook Page Video**.
3. Keep channels strictly single-language (**Vietnamese** for this workspace). Do not mix Korean or English-only audience videos on the same Shorts/TikTok feed.

## 3. Mandatory Brand Guardrails & Automated Verification

Before finalizing any post pack:
- Enforce all rules in `brand/BRAND_GUIDE.md` (no `&` in Vietnamese copy, no em-dashes `—` / en-dashes `–` / ` - ` separators in titles, playlists, or posts, no `"AI"` / `"trí tuệ nhân tạo"`, no `"thật"` claims like `"đề thi thật"` / `"phòng thi thật"` / `"kết quả thật"`, no ✨ 🪄 🤖 emojis, sentence case Vietnamese headings, ACTFL/LTI disclaimer where introducing the platform).
- List the upload settings against copying (`brand/BRAND_GUIDE.md` section 5) in the post pack.
- Run `python scripts/check_copy.py` and fix every reported error.
