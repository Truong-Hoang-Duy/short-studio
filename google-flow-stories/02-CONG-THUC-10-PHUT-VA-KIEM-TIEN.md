# Công thức series hoạt hình 2D 10 phút (`Mùa 1: 8 tập`), chuyển cảnh mượt và chiến lược tăng trưởng YouTube

Tài liệu này chuẩn hóa kiến trúc dựng **Series hoạt hình 2D dài tập học tiếng Anh 10 phút (`09:20` – `10:00`)** mang thương hiệu **OPIc Practice** theo **Phương án B**, nâng cấp toàn diện **chuyển cảnh phim liền mạch (`Exit → Entry Beat` + `xfade 0,45s`)** và lộ trình **8 tập Mùa 1 (`EP01` → `EP08`)** để sớm cán mốc `1.000 người đăng ký` và `4.000 giờ xem công khai`.

---

## 1. Kiến trúc bộ phim hoạt hình 2D liền mạch `7 Hồi có cầu nối + 3 Khối Thực hành = ~10 phút`

Mỗi tập từ `EP02` đến `EP08` thiết kế như **một phim ngắn hoạt hình hoàn chỉnh nối liền không gian**, tránh nhồi nhét quá nhiều địa điểm tách rời:

```text
[PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH KHÔNG CẮT HẪNG (00:00 - ~06:40)]
 ├── Block 01: Toàn cảnh mở màn (9s) + @Hannah dẫn nhập (13s) + Hồi 1 [Exit Beat: khởi hành]
 ─────── ~0,45s chuyển mờ hình và hòa âm thanh môi trường (xfade + acrossfade) ───────
 ├── Block 02: Hồi 2 [Entry Beat: bước vào bối cảnh] → Khám phá và đối thoại → [Exit Beat]
 ├── Block 03: Hồi 3 [Entry Beat] → Sự cố bất ngờ → [Exit Beat: quyết định xử lý]
 ├── Block 04: Hồi 4 [Entry Beat] → Bước ngoặt giải quyết tình huống → [Exit Beat]
 ─────── 📍 MỐC ĐẶT QUẢNG CÁO GIỮA VIDEO (MID-ROLL AD #1) (~03:45) ───────
 ├── Block 05: Hồi 5 [Entry Beat] → Tiến gần đích đến / khoảnh khắc đồng cảm → [Exit Beat]
 ├── Block 06: Hồi 6 [Entry Beat] → Cao trào cảm xúc và mở nút thắt → [Exit Beat]
 └── Block 07: Hồi 7 [Entry Beat] → Kết tập ấm áp + Cầu nối Tập tiếp theo + @Hannah chuyển chặng
 ─────── 📍 MỐC ĐẶT QUẢNG CÁO GIỮA VIDEO (MID-ROLL AD #2) (~06:35) ───────

[PHẦN 2: THỰC HÀNH TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (~06:40 - ~09:40)]
 ├── Block 08: 6 Cụm từ đắt giá (6 Thẻ 2K sắc nét + nhãn OPIc Practice + Voiceover @Hannah)
 ├── Block 09: Shadowing 5 câu hay nhất (Cắt trực tiếp 5 cảnh phim gốc chuẩn giọng → 5 thẻ YOUR TURN 6s có thanh đếm vàng)
 └── Block 10: Đố vui 3 câu Nghe hiểu (Thẻ Ask → tô xanh ngọc Ans) + Nhá hàng Tập tiếp theo và Chào kết
```

---

## 2. Lộ trình tăng trưởng kênh mới lên mốc bật kiếm tiền (`1.000 sub` và `4.000 giờ xem`)

1. **Sức mạnh của bộ 8 tập liên kết (`EP01` → `EP08`):**
   - Với lịch đăng đều **2 tập/tuần trong 4 tuần**, người xem Tập 1 sẽ liên tục bấm xem tiếp Tập 2 → Tập 8 qua **2 Playlist song song**:
     - **Playlist tổng SEO:** `Learn English Through Story (10-Minute Listening and Speaking)` *(xếp `Date published (newest)`)*.
     - **Playlist riêng Mùa 1:** `Leo and Maya's Journey (Season 1 Full Animated English Series)` *(bắt buộc xếp **`Date published (oldest)`** để khán giả mới luôn xem đúng mạch `EP 1 → EP 8`)*.
   - Toàn bộ các tập đều đạt **`>= 08:00` (`09:20–10:00`)**: tích lũy giờ xem nhanh gấp nhiều lần Shorts, và ngay khi kênh được duyệt YouTube Partner Program (YPP), toàn bộ các tập cũ đều bật lại quảng cáo giữa video (`Mid-roll Ads`) ngay lập tức.
2. **Bảo vệ bản quyền tự động bằng Logo `OPIc Practice`:**
   - [merge_10min.py](./merge_10min.py) tự động gắn thẻ kính mờ **`OPIc Practice · opicpractice.com`** kèm biểu tượng `logo-op-3d.png` ở góc trên phải khung hình `1080p` xuyên suốt toàn tập.
3. **Tuân thủ chính sách YouTube và pháp lý thương hiệu:**
   - Chọn **`Altered content: No`**, **`Audience: No, it's not made for kids`**, **`Category: Education`**, **`Video language: English (United States)`**.
   - Vào mục **`Languages`** (trước đây tên `Subtitles`) ở cột trái YouTube Studio nạp đủ **Phụ đề Tiếng Anh (`Auto-sync`)**, **Phụ đề Tiếng Việt (`6B`)** và **Tiêu đề Tiếng Việt (`Title & description`)** để kéo mạnh đồng thời khán giả quốc tế và Việt Nam.
   - Mọi mô tả YouTube đều gắn đầy đủ tuyên bố độc lập với ACTFL và LTI theo [brand/BRAND_GUIDE.md](../brand/BRAND_GUIDE.md).

---

## 3. Lệnh kiểm tra giọng đọc và ghép mượt trong 1 dòng lệnh

```powershell
cd d:\Project\opic-practice\short-studio

# Bước 1: Quét Whisper kiểm tra toàn bộ clip (bắt lặp từ, vấp tiếng, clip mất giọng)
python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --check-audio

# Bước 2: Ghép 1080p Lanczos + chuyển mờ xfade 0,45s + -14 LUFS + Logo OPIc Practice + Chapters
python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger
```
