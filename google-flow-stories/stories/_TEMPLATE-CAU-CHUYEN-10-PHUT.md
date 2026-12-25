# [MÃ TẬP - VD: EP09]: [Tên Tiếng Anh] ([Tên Tiếng Việt]) — Tập Phim Hoạt Hình 2D 10 Phút (Mùa __ · Tập __)

> **Khuôn mẫu chuẩn bắt buộc cho mọi tập mới trong `stories/` (Mỗi tập phim = 1 tệp riêng).**
> - **Phong cách khóa cứng (Phương án B):** **Hoạt hình 2D phẳng Cel-Shading + Viền mực than sắc nét + Bảng màu Pastel ấm dịu**, chiều sâu 3 tầng `2D Multiplane Parallax` (**KHÔNG người thật, KHÔNG 3D Pixar/Disney bóng loáng, KHÔNG bokeh**).
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Mọi chuyển đổi giữa các Hồi đều phải có **`[Exit Beat]`** (nhân vật chốt hướng đi + động tác rời đi) nối khớp sang **`[Entry Beat]`** (động tác bước tới địa điểm mới), kết hợp **`xfade 0,45s`** và **`--check-audio`** Whisper QA trong `merge_10min.py`.
> - **Bảo vệ bản quyền và pháp lý:** Tự động đóng **Logo `OPIc Practice · opicpractice.com`** góc trên phải qua `merge_10min.py`, nhãn `OPIc Practice` góc dưới trái thẻ học và Thumbnail, tuyên bố độc lập ACTFL/LTI trong mô tả YouTube.

---

## 1. Hồ sơ tập phim và cài đặt Google Flow Ultra

- **Mã tập:** `EP__` *(Mùa __ · nối tiếp trực tiếp từ `EP__`, mở cầu nối sang `EP__`)*
- **Chủ đề tiếng Anh:** `[...]` · **Trình độ:** `[A2–B1 / B1 / B1–B2]`
- **Thời lượng đích:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads)
- **Quy trình tối ưu:** Tạo **1 `Bộ sưu tập` riêng** (`EPxx_Final`) ở cột trái Google Flow → tạo ảnh bằng **`/image`** (`Nano Banana 3`, `16:9`, `2K`, `x1`, `0 cr`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) và gom toàn bộ tệp chốt vào `EPxx_Final` → bấm **`⋮` → `Tải bộ sưu tập xuống`** tải trọn gói 1 lần duy nhất → cắt `Block 09` từ 5 cảnh phim gốc → chạy **`merge_10min.py --check-audio`** rồi ghép master `1080p` kèm `xfade 0,45s` và Logo `OPIc Practice`.

---

## 2. Bộ 3–4 đại cảnh 2D nối liền không gian (`@Set1` → `@Set4`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ `master-ingredients/`:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@[Nhân_vật_phụ]`.
2. **Tạo tuần tự 3–4 đại cảnh nối liền vật lý với nhau và 1 đạo cụ `@Prop` (mỗi ảnh chia rõ `Foreground` → `Midground` → `Background`):**
   - `@Set1_[Tên]`: `Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: ... Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.`
   - `@Set2_[Tên]`, `@Set3_[Tên]`, `@Set4_[Tên]`, `@Prop_[Tên]`: cùng cấu trúc 3 tầng chiều sâu.

---

## 3. Bộ 10 khối lệnh sản xuất (`7 Hồi phim liền mạch` + `3 Khối thực hành`)

> **Quy tắc chuyển cảnh và âm thanh bắt buộc:**
> - **Cuối mỗi Hồi 1–6 phải có `[Exit Beat]`** (nêu quyết định di chuyển + hành động rời đi); **đầu mỗi Hồi 2–7 phải có `[Entry Beat]`** (động tác tới nơi khớp liền mạch).
> - Mỗi cảnh thoại `12s` chỉ **1 người nói**, kết thúc câu trong `7–9 giây` đầu rồi giữ `2–3 giây` phản ứng im lặng (không lẩm bẩm thừa), không tự đốt phụ đề hay logo trong lệnh `/video`.
> - **`Block 09` Shadowing:** Tạo 5 ảnh thẻ `Card_Shadow1..5` (`0 tín dụng`) và cắt trực tiếp 5 câu gốc rõ nhất từ các Hồi phim (`0 tín dụng`, 100% chuẩn giọng).

- **`Block 01` (`00:00 – 01:00`):** Toàn cảnh 2D `@Set1` + `@Hannah` dẫn nhập + **Hồi 1** → **`[Exit Beat]`** rời `@Set1`.
- **`Block 02` (`01:00 – 02:00`):** **`[Entry Beat]`** bước vào `@Set2` + **Hồi 2** → **`[Exit Beat]`**.
- **`Block 03` (`02:00 – 03:00`):** **`[Entry Beat]`** + **Hồi 3: Bước ngoặt sự cố** → **`[Exit Beat]`** quyết định hướng đi.
- **`Block 04` (`03:00 – 04:00`):** **`[Entry Beat]`** tới nơi xử lý + **Hồi 4** → **`[Exit Beat]`**.
- **`Block 05` (`04:00 – 05:00`):** **`[Entry Beat]`** + **Hồi 5** → **`[Exit Beat]`**.
- **`Block 06` (`05:00 – 06:00`):** **`[Entry Beat]`** + **Hồi 6: Cao trào cảm xúc** → **`[Exit Beat]`**.
- **`Block 07` (`06:00 – 07:00`):** **`[Entry Beat]`** + **Hồi 7: Kết tập + Cầu nối Tập kế tiếp** + `@Hannah` chuyển chặng.
- **`Block 08` (`07:00 – 08:00`):** **6 Cụm từ đắt giá** (`6` thẻ `2K` + `6` clip `10s` thuyết minh `@Hannah`).
- **`Block 09` (`08:00 – 09:00`):** **Luyện nói Shadowing 5 câu gốc** (cắt từ 5 cảnh phim gốc → 5 thẻ `Card_Shadow1..5` nghỉ 6 giây kèm thanh tiến trình vàng).
- **`Block 10` (`09:00 – 10:00`):** **3 Câu đố vui Nghe hiểu (`Card_Quiz1..3` Ask/Ans tô xanh ngọc) + Nhá hàng tập tiếp theo và `@Hannah` chào kết**.

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

1. **Quét Whisper và ghép bản master `1080p` mượt:**
   ```powershell
   python google-flow-stories/merge_10min.py epXX-ten-truyen --check-audio
   python google-flow-stories/merge_10min.py epXX-ten-truyen
   ```
2. **Prompt Thumbnail 2D `16:9` có nhãn `OPIc Practice` góc dưới trái.**
3. **Tiêu đề SEO (`Learn English Through Story: ...` và bản Tiếng Việt dùng chữ `"và"`).**
4. **Mô tả YouTube (mở đầu bằng `Learn English through story`, kèm `Lesson Chapters`, `https://opicpractice.com/` và tuyên bố độc lập ACTFL/LTI).**
5. **Từ khóa `Tags` và Bình luận ghim.**

---

## 5. Hướng dẫn 9 bước đăng tập này lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `final-10min-youtube.mp4` *(đã đóng Logo `OPIc Practice` và `xfade` mượt)* và ảnh bìa `2K`.
2. **Tiêu đề và Mô tả:** Copy từ **Mục 4** *(cập nhật mốc giờ chuẩn theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Chọn cả 2 Playlist (`Learn English Through Story` và `Leo and Maya's Journey - Season 1` xếp `Date published (oldest)`) → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề `CC` Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen:** Gắn `1 video` (trỏ sang tập kế tiếp) + `1 nút Subscribe` ở 20 giây cuối.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`** (hoặc lên lịch).
8. **Nạp phụ đề và tiêu đề Tiếng Việt (cột trái **`Languages`**):** Chọn video → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và thêm tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán Bình luận ghim ở Mục 4 → bấm `⋮` chọn **`Pin`**. *(Khi kênh bật YPP, quay lại đặt 2 mốc `Mid-roll Ads` theo `youtube-chapters.txt`.)*

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
[Toàn bộ câu nói tiếng Anh từ Block 01 đến Block 10, mỗi câu 1 dòng]
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
[Toàn bộ câu dịch tiếng Việt tự nhiên khớp đúng thứ tự từng dòng với 6A]
```
