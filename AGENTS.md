# AGENTS.md: OPIc Social & Shorts Studio

Tài liệu kỹ thuật dành cho agent và cộng tác viên làm việc trong repo `short-studio`, xưởng nội dung đa kênh (**YouTube**, **Facebook**, **TikTok**) và dựng video 3D Stickman của **OPIc Practice**.

## 1. Cấu trúc dự án

- `brand/`: Quy chuẩn thương hiệu (`BRAND_GUIDE.md`) và tài nguyên gốc (`logo-op-3d.png`, `avatar-512.png`, `guide-poster-vi.jpg`, `poster-mobile-vi.jpg`, `auth-hero-3d.webp`, `opic-guide-hero.jpg`, `examiners/`).
- `channels/`: Hồ sơ thiết lập, quy tắc thuật toán và mẫu nội dung cho từng nền tảng (`README.md`, `youtube.md`, `facebook.md`, `tiktok.md`).
- `content/`: Lịch đăng đa kênh (`CALENDAR.md`), mẫu bài đăng (`templates/`) và bộ nội dung xuất bản từng video (`posts/`).
- `cast/`: Thư viện giọng đọc và bảng tên nhân vật (`characters.json`).
- `engine/`: Bộ dựng 3D Stickman Three.js (`9:16`, `1080×1920`, `30fps`) và sơ đồ sàn (`stage_layout.json`).
- `episodes/`: Kịch bản video ngắn độc lập dạng JSON (20 đến 40 giây, nói tiếng Anh đa chủ đề).
- `scripts/`: Công cụ dòng lệnh:
  - `branding.py`: Màn kết, thông tin chủ sở hữu và tệp bằng chứng, `render_short.py` tự gọi (mục 5).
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

## 5. Nhận diện thương hiệu và chống sao chép (bắt buộc với mọi tập mới)

Không có cách nào chặn hẳn việc tải video hay quay màn hình. Mục tiêu là: bản sao nào cũng vẫn mang tên **OPIc Practice**, và luôn có bằng chứng để yêu cầu gỡ. Mỗi tập có đủ 5 lớp:

| Lớp | Cách làm | Tự động |
|---|---|---|
| 1. Logo nằm trong bối cảnh | Đặt ít nhất một `brandPlaque()` ([engine/brandMark.js](./engine/brandMark.js)) lên đồ vật hợp lý của set (biển tường, cờ, áp phích), ở chỗ nhiều cảnh nhìn thấy và không che mặt hay đồ vật quan trọng của chuyện. Ghi vị trí vào khóa `"brand_in_scene"` của tập | Không: làm khi dựng bối cảnh. `render_short.py` cảnh báo nếu thiếu |
| 2. Logo mở đầu | Logo nhỏ và `opicpractice.com` ở góc trong 2,6 giây đầu rồi mờ đi. Nếu góc đó đã có chữ hay mặt nhân vật thì đặt `"mark": "topLeft" / "topRight" / "low" / "foot"` cho beat đầu | Có |
| 3. Màn kết thương hiệu | 2,8 giây cuối: logo, tên, trang web, nút theo dõi, dòng "Video gốc do OPIc Practice sản xuất", tiếng nhạc hiệu `brand_sting`. Đổi chữ bằng `"brand_end": {"button", "tagline"}` | Có |
| 4. Thông tin chủ sở hữu trong tệp MP4 | `title`, `artist`, `copyright`, `comment` (nền tảng có thể xóa khi đăng, nhưng tệp gốc vẫn giữ) | Có |
| 5. Bằng chứng gốc | `output/<id>/ownership.json` ghi ngày render và mã SHA-256 của `final.mp4`. Giữ nguyên tệp gốc và kịch bản, không xóa sau khi đăng | Có |

- **Không chèn logo hay dấu mờ đè lên hình trong suốt câu chuyện:** người dùng thấy cách đó gây khó chịu cho người xem (2026-12-25). Giữa phim, logo chỉ nằm trên đồ vật trong bối cảnh, ở khoảng trống, đọc được chữ và không bị nhân vật che trong ít nhất một cảnh đứng lâu.
- Không tắt `"opening_mark"` hay `"brand_end"` nếu người dùng không yêu cầu.
- Khi pitch kịch bản hoặc dựng bối cảnh mới, nêu luôn logo sẽ nằm ở đồ vật nào.
- Cài đặt lúc đăng và cách xử lý khi bị sao chép: [brand/BRAND_GUIDE.md](./brand/BRAND_GUIDE.md) mục 5.
