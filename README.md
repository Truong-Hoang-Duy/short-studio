# OPIc Shorts Studio (3D Stickman 9:16)

Xưởng tạo video ngắn (`9:16` · `1080×1920` · `30fps`) vui nhộn về tiếng Anh giao tiếp và luyện thi OPIc bằng **code 100% miễn phí** (**Three.js + Playwright + FFmpeg + Neural TTS** — không cần Blender, không cần card đồ họa rời).

> **Lưu ý độc lập:** Đây là repo độc lập dùng cho nội dung học tập và chia sẻ cộng đồng, không chứa secret, không chứa mã nguồn backend hay dữ liệu nội bộ của ứng dụng chính. Công cụ học tập độc lập, không trực thuộc ACTFL hay LTI.

---

## 1. Cấu trúc thư mục

```text
shorts-studio/
├── .agents/skills/         # Bộ kỹ năng cho agent (Three.js Stickman, Shot Director, Critique Frame)
├── engine/                 # Bộ dựng 3D Three.js + điều khiển camera + HUD phụ đề 9:16
├── episodes/               # Kịch bản từng tập dạng JSON (30–45 giây)
├── scripts/                # Pipeline TTS + SFX tự sinh + render MP4 + tạo bảng kiểm tra khung hình
├── STYLE_BIBLE.md          # Quy chuẩn thẩm mỹ, nhịp dựng và vùng an toàn TikTok/Reels/Shorts
└── output/                 # Thành phẩm .mp4, .srt, contact_sheet.jpg (được gitignore)
```

---

## 2. Cài đặt 1 lần trên máy mới (macOS / Windows)

Yêu cầu sẵn: **Node.js 20+**, **Python 3.11+**, **FFmpeg** (có trong `PATH`).

### macOS / Linux
```bash
cd shorts-studio
npm install

# Nếu nằm trong opic-practice đã có ../.venv thì có thể dùng thẳng ../.venv/bin/python
# Hoặc tạo môi trường riêng cho máy mới:
python3 -m venv .venv
./.venv/bin/pip install -r requirements.txt
./.venv/bin/playwright install chromium
```

### Windows (PowerShell)
```powershell
cd shorts-studio
npm install
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\playwright install chromium
```

---

## 3. Chạy thử và xuất video mẫu (Episode 1)

### Xem trước trực tiếp trong trình duyệt (Preview nhanh)
```bash
npm run preview
# Mở: http://127.0.0.1:8765/engine/?episode=../episodes/ep01-funny-vs-fun.json
```

### Xuất file MP4 `1080×1920` (kèm giọng đọc + hiệu ứng âm thanh + phụ đề + bảng kiểm khung hình)
```bash
# macOS (dùng .venv của shorts-studio hoặc ../.venv của repo cha)
../.venv/bin/python scripts/render_short.py episodes/ep01-funny-vs-fun.json

# Kiểm tra nhanh bố cục tất cả các cảnh trong vài giây (1 ảnh preview_sheet.jpg)
../.venv/bin/python scripts/render_short.py episodes/ep01-funny-vs-fun.json --preview-sheet

# Bản nhanh 720x1280 để duyệt chuyển động trước (render nhanh gấp ~2 lần)
../.venv/bin/python scripts/render_short.py episodes/ep01-funny-vs-fun.json --draft
```

Thành phẩm xuất ra trong `output/ep01-funny-vs-fun/`:
- `final.mp4` — Video dọc `9:16`, H.264, âm lượng chuẩn `-16 LUFS`, đăng thẳng TikTok / YouTube Shorts / Reels.
- `subtitles.srt` — Phụ đề khớp từng câu.
- `contact_sheet.jpg` — Bảng 3×3 khung hình đại diện kèm mốc thời gian để kiểm tra nhanh lỗi bố cục/vùng an toàn trước khi đăng.

---

## 4. Tùy chọn giọng đọc (TTS)

Mặc định dùng **`edge-tts`** (miễn phí, giọng Neural tiếng Việt `vi-VN-NamMinhNeural` / `vi-VN-HoaiMyNeural` và tiếng Anh Mỹ `en-US-AndrewMultilingualNeural` / `en-US-AvaNeural`).

Nếu đang bật container Kokoro local của dự án chính (`http://127.0.0.1:8002`), có thể bật ưu tiên giọng Mỹ Kokoro cho các câu tiếng Anh:
```bash
KOKORO_URL=http://127.0.0.1:8002 ../.venv/bin/python scripts/render_short.py episodes/ep01-funny-vs-fun.json --en-provider kokoro
```

---

### Câu tiếng Việt có chèn từ tiếng Anh

Trong `voice_lines[].text` của câu tiếng Việt, bọc từ tiếng Anh bằng `{...}` để giọng Mỹ đọc đoạn đó, phần còn lại vẫn là giọng Việt (ghép tự động, có ngắt nghỉ):

```json
{ "lang": "vi", "speaker": "narrator", "text": "Muốn lên {IM}, chỉ cần đổi sang {fun}:" }
```

- `{chữ hiển thị|cách đọc}` khi cần đọc khác chữ hiển thị.
- `OPIc`, `OPIc Practice`, `IL/IM/IH/AL`, `Vietlish` luôn được tách sang giọng Anh kể cả khi quên `{}`.
- Từ điển phát âm `EN_PRONUNCIATION` trong `scripts/tts_engine.py`: `OPIc` → `OPIC` (đọc "Ô-pick"), `IL` → `I-L`, `AL` → `A-L`... (nếu để nguyên, giọng Mỹ đọc `IL` thành "I'll", `AL` thành "Hail").
- Không dùng `tts_text` kiểu phiên âm Việt ("ô pích") nữa.

## 5. Đẩy repo `shorts-studio` lên GitHub riêng

Repo này đã có `.git` độc lập và được chặn trong `.gitignore` của repo cha. Luôn `cd shorts-studio` trước khi thao tác Git:

```bash
cd shorts-studio
git status
git add .
git commit -m "Initialize 3D stickman shorts studio with episode 1"
git remote add origin https://github.com/Truong-Hoang-Duy/short-studio.git
git push -u origin main
```

Khi sang máy khác:
```bash
# Kéo vào đúng bên trong opic-practice/ để tiện tra cứu nghiệp vụ:
cd opic-practice
git clone https://github.com/Truong-Hoang-Duy/short-studio.git shorts-studio
```

> **Cảnh báo bảo mật nếu để Public:** Tuyệt đối không commit file `.env`, API key hay dữ liệu nội bộ từ repo chính vào đây.
