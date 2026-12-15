# Lịch sản xuất và đăng bài đa kênh: OPIc Practice

Nhịp đăng bền vững dành cho solo founder: **1 nguồn video tạo một lần → xuất bản bản gốc sạch lên 3 nền tảng (YouTube, Facebook, TikTok)**.

---

## 1. Nhịp đăng tuần chuẩn

| Ngày | Nội dung | YouTube | TikTok | Facebook |
|---|---|---|---|---|
| **Thứ 2** | Phim ngắn 3D *"Tòa nhà nhỏ ở Seoul"* (Tập mới) | Shorts + thêm Playlist | Video ngắn | Reels (link ở bình luận 1) |
| **Thứ 3** | Bài chia sẻ giá trị (mẹo Survey, sửa lỗi Vietlish, cụm câu IH) | Tab Bài đăng (Posts) | (Nghỉ) | Bài viết Fanpage và chia sẻ Group |
| **Thứ 4** | Video dài *"Luyện nghe OPIc 3 phần"* (`16:9`, 1080p từ app) | Video dài + Chapters `00:00` | (Nghỉ) | Tải bản MP4 trực tiếp lên Fanpage |
| **Thứ 5** | *"Mẹo nâng band OPIc 30 giây"* (cùng chủ đề với video Thứ 4) | Shorts + gắn Related Video sang video Thứ 4 | Video ngắn | Reels (link ở bình luận 1) |
| **Thứ 6** | Phim ngắn 3D *"Tòa nhà nhỏ ở Seoul"* (Tập tiếp theo) | Shorts + nối Related Video | Video ngắn | Reels (link ở bình luận 1) |
| **Chủ nhật** | Video dài *"Luyện nghe OPIc 3 phần"* số 2 *(tuần rảnh)* hoặc tổng hợp câu hỏi hay gặp | Video dài 16:9 | Ảnh trượt / Short mẹo | Bài viết hoặc Video Fanpage |

> **Giờ đăng gợi ý (giờ Việt Nam):**
> - **Shorts / TikTok / Reels:** `11:30` đến `12:15` (giờ nghỉ trưa) hoặc `19:30` đến `20:30` (buổi tối).
> - **Video dài luyện nghe 3 phần:** `20:00` đến `21:00` (khung giờ người đi làm và sinh viên bắt đầu ôn bài hoặc nghe trước khi ngủ).

---

## 2. Hàng đợi ra mắt 4 tuần đầu (Starter Queue)

| Mã | Loại | Nội dung | Tệp bài đăng | Trạng thái |
|---|---|---|---|---|
| `000` | Video giới thiệu (`16:9`) | Channel Trailer giới thiệu kênh OPIc Practice (`output/channel-trailer/final.mp4`, `0:59`) | [000-youtube-channel-intro.md](./posts/000-youtube-channel-intro.md) | Đã render, sẵn sàng đăng |
| `001` | Shorts / TikTok / Reels | Tòa nhà nhỏ ở Seoul · Tập 1: Lá thư gửi bà Lan | [001-tnn01-la-thu-gui-ba-lan.md](./posts/001-tnn01-la-thu-gui-ba-lan.md) | Đã có kịch bản, chờ render MP4 |
| `002` | Shorts / TikTok / Reels | Tòa nhà nhỏ ở Seoul · Tập 2: Bà Lan chỉ nói tiếng Việt | [002-tnn02-ba-lan-chi-noi-tieng-viet.md](./posts/002-tnn02-ba-lan-chi-noi-tieng-viet.md) | Đã có kịch bản, chờ render MP4 |
| `003` | Video dài 3 phần (`16:9`) | Luyện nghe OPIc IH · Đi quán cà phê (`going_to_cafes`, Combo 3 câu D1, R1, P1, giọng Claire) | *(dùng nút Sao chép trong app)* | Kế hoạch Tuần 1 |
| `004` | Shorts / TikTok / Reels | Mẹo OPIc 30 giây: Đừng nói "My job is very funny" (`funny` và `fun`) | *(tạo từ `short-studio`)* | Kế hoạch Tuần 1 |
| `005` | Video dài 3 phần (`16:9`) | Luyện nghe OPIc IM · Nhà ở và gia đình (`home_living`, Combo 3 câu, giọng Hannah) | *(dùng nút Sao chép trong app)* | Kế hoạch Tuần 2 |
| `006` | Shorts / TikTok / Reels | Tòa nhà nhỏ ở Seoul · Tập 3: Người mua chỉ nói tiếng Anh | *(viết tiếp trong `build_tnn_episodes.py`)* | Kế hoạch Tuần 2 |
| `007` | Video dài 3 phần (`16:9`) | Luyện nghe OPIc IH · Công việc và văn phòng (`work_office`, Combo 3 câu, giọng Andrew) | *(dùng nút Sao chép trong app)* | Kế hoạch Tuần 3 |
| `008` | Shorts / TikTok / Reels | Tòa nhà nhỏ ở Seoul · Tập 4: Lá thư | *(viết tiếp trong `build_tnn_episodes.py`)* | Kế hoạch Tuần 3 |
| `009` | Video dài 3 phần (`16:9`) | Luyện nghe OPIc IH · Nhập vai Đặt phòng khách sạn (`rp_hotel`, 3 câu RP1 đến RP3, giọng Brian) | *(dùng nút Sao chép trong app)* | Kế hoạch Tuần 4 |

---

## 3. Quy tắc giữ nhịp trước khi bấm Công khai

- Với series phim *"Tòa nhà nhỏ ở Seoul"*, nên render dự phòng sẵn **ít nhất 3 đến 4 tập** trước khi công khai tập 1 để bảo đảm lịch ra đều 2 tập/tuần không bị đứt mạch câu chuyện.
- Trước khi đăng bất kỳ bài nào, chạy `python scripts/check_copy.py` để kiểm tra tự động quy chuẩn ngôn từ và độ dài tiêu đề YouTube.
