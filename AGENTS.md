# AGENTS.md: OPIc Social & Shorts Studio

Tài liệu kỹ thuật dành cho agent và cộng tác viên làm việc trong repo `short-studio`, xưởng nội dung đa kênh (**YouTube**, **Facebook**, **TikTok**) và dựng video 3D Stickman của **OPIc Practice**.

## 1. Cấu trúc dự án

- `brand/`: Quy chuẩn thương hiệu (`BRAND_GUIDE.md`) và tài nguyên gốc (`logo-op-3d.png`, `avatar-512.png`, `guide-poster-vi.jpg`, `poster-mobile-vi.jpg`, `auth-hero-3d.webp`, `opic-guide-hero.jpg`, `examiners/`).
- `channels/`: Hồ sơ thiết lập, quy tắc thuật toán và mẫu nội dung cho từng nền tảng (`README.md`, `youtube.md`, `facebook.md`, `tiktok.md`).
- `content/`: Lịch đăng đa kênh (`CALENDAR.md`), mẫu bài đăng (`templates/`) và bộ nội dung xuất bản từng tập (`posts/`).
- `series/`: Tài liệu kịch bản series phim dài kỳ (`toa-nha-nho-o-seoul.md`, `toa-nha-nho-o-seoul-youtube.md`).
- `cast/`: Thư viện giọng đọc và bảng tên nhân vật (`characters.json`).
- `engine/`: Bộ dựng 3D Stickman Three.js (`9:16`, `1080×1920`, `30fps`) và sơ đồ sàn (`stage_layout.json`).
- `episodes/`: Kịch bản tập JSON (sinh từ `scripts/build_tnn_episodes.py` cho series phim, hoặc viết riêng cho tuyến Mẹo OPIc 30 giây).
- `scripts/`: Công cụ dòng lệnh:
  - `build_tnn_episodes.py`: Sinh JSON các tập phim *"Tòa nhà nhỏ ở Seoul"*.
  - `staging.py`: Kiểm tra dàn cảnh tránh xuyên vật thể trước khi render.
  - `voices.py`: Kiểm tra và nghe thử giọng TTS từng nhân vật.
  - `render_short.py`: Render MP4 `1080×1920` (hoặc `--draft`, `--preview-sheet`) kèm TTS, SFX, `.srt` và `contact_sheet.jpg`.
  - `render_channel_trailer.py`: Dựng video giới thiệu kênh YouTube `16:9` (`1920×1080`, ~1 phút) kèm giọng đọc Gemini/Edge TTS, phụ đề `.vtt`/`.srt`, ảnh `thumbnail-1280x720.png` và `contact_sheet.jpg` vào `output/channel-trailer/`.
  - `check_copy.py`: Kiểm tra tự động quy chuẩn ngôn từ, độ dài tiêu đề YouTube và rò rỉ thông tin nhạy cảm trên toàn bộ bài đăng.
  - `generate_channel_art.py`: Xuất bộ ảnh đại diện, ảnh bìa YouTube/Facebook và ảnh bìa video giới thiệu vào `output/brand_art/`.
- `.agents/skills/`: Bộ kỹ năng chuyên biệt: `threejs-stickman`, `shot-director`, `critique-frame`, `social-publisher`.

## 2. Quy chuẩn nội dung bắt buộc (không ngoại lệ)

Đọc đầy đủ tại [brand/BRAND_GUIDE.md](./brand/BRAND_GUIDE.md):
- Không dùng `&` trong nội dung tiếng Việt (viết `"và"` hoặc dấu phẩy `,`).
- Không dùng dấu gạch ngang (`—`, `–`, hoặc ` - ` ngắt vế) trong tiêu đề, tên danh sách phát, mô tả và bài đăng (dùng `:`, `,`, `(...)`, `·`, `|` hoặc chữ `"đến"`).
- Không dùng `"AI"` / `"trí tuệ nhân tạo"` / `"AI가"` trong nội dung hướng tới người học.
- Không dùng tuyên bố kiểu `"thật"` (*"đề thi thật"*, *"phòng thi thật"*, *"kết quả thật"*, *"y như thật"*, *"real exam/results"*).
- Không dùng emoji kiểu tự động hóa (✨ 🪄 🤖).
- Viết hoa chữ cái đầu cho tiêu đề tiếng Việt (sentence case).
- Mọi hồ sơ kênh và bài giới thiệu nền tảng phải giữ tuyên bố độc lập với **ACTFL / LTI**.
- Không công khai Gmail quản trị kênh; chỉ dùng `opicpractice.team@gmail.com` làm email liên hệ.

## 3. Kiểm tra trước khi xuất bản

```powershell
# Kiểm tra quy chuẩn ngôn từ toàn bộ kênh, bài đăng và kịch bản
python scripts/check_copy.py

# Xuất bộ ảnh nhận diện kênh vào output/brand_art/
python scripts/generate_channel_art.py

# Dựng video giới thiệu kênh 16:9 vào output/channel-trailer/
python scripts/render_channel_trailer.py

# Kiểm tra dàn cảnh và giọng đọc cho 1 tập video 3D
python scripts/staging.py check episodes/<tap>.json
python scripts/voices.py check episodes/<tap>.json --online
```

## 4. Quy tắc Git và bảo mật

- Repo này có `.git` độc lập với dự án web chính; tuyệt đối không commit tệp `.env`, khóa API, mật khẩu, ảnh/video trong `output/` hay `cache/`.
- Chỉ commit/push khi người dùng trực tiếp yêu cầu; gộp thành 1 commit tiếng Anh ngắn gọn, không kèm chữ agents hay Co-Authored-By.
