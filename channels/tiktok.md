# Kênh TikTok: OPIc Practice

Hồ sơ thiết lập và quy tắc vận hành kênh TikTok cho **OPIc Practice** (`https://opicpractice.com/`).

---

## 1. Chọn loại tài khoản TikTok phù hợp ngay từ đầu

| Tiêu chí | Tài khoản Cá nhân (Personal / Creator) | Tài khoản Doanh nghiệp (Business) |
|---|---|---|
| **Kho âm thanh** | Dùng được đầy đủ kho nhạc thịnh hành và âm thanh cộng đồng | Chỉ giới hạn trong Kho nhạc thương mại (Commercial Music Library) |
| **Link bấm được trên Bio** | Tự mở khi đạt **1.000 người theo dõi** | Mở sớm **chỉ khi hoàn tất xác minh giấy phép doanh nghiệp** (đổi sang Business mà chưa xác minh vẫn chưa có link) |
| **Đề xuất cho giai đoạn đầu** | **Khuyên dùng** khi mới lập kênh để tối đa độ tiếp cận và linh hoạt âm thanh | Chuyển sang khi đã có giấy phép hộ kinh doanh hoặc doanh nghiệp muốn xác minh chính thức |

**Lưu ý khi dùng video từ `short-studio`:** Nhạc nền và hiệu ứng âm thanh trong `short-studio` được tự sinh không dính bản quyền (`scripts/sfx_synth.py`), nên tệp `final.mp4` đăng an toàn trên cả tài khoản Cá nhân lẫn Doanh nghiệp.

---

## 2. Thiết lập hồ sơ kênh TikTok (sẵn sàng sao chép)

- **Tên hiển thị (Name):** `OPIc Practice`
- **ID TikTok (`@username`):** `@opicpractice` *(dự phòng: `@opicpracticevn`, `@opicpracticeofficial`)*
- **Ảnh đại diện:** `output/brand_art/avatar-800x800.png`
- **Liên kết YouTube / Instagram:** Kết nối trực tiếp sang kênh YouTube `@opicpractice` ngay trong phần *Chỉnh sửa hồ sơ* (hiển thị nút biểu tượng YouTube bấm được ngay cả khi dưới 1.000 người theo dõi!).

### Tiểu sử TikTok (Bio, giới hạn 80 ký tự)
```text
Luyện nói tiếng Anh 30 giây · OPIc IM→AL
Tự học miễn phí: opicpractice.com
```
*(Độ dài: 74 ký tự, vừa khít giới hạn 80 ký tự của TikTok).*

---

## 3. Quy tắc đăng video và kéo người dùng từ TikTok

1. **Tuyệt đối không đăng lại video có logo nền tảng khác:** Luôn tải lên tệp `output/<id>/final.mp4` xuất trực tiếp (chỉ có dấu OPIc Practice) từ `short-studio` (không tải từ YouTube hay Reels về đăng chéo vì thuật toán TikTok bóp đề xuất video dính watermark).
2. **Định dạng tối ưu cho TikTok:**
   - Ưu tiên các video ngắn `9:16` độc lập (20 đến 40 giây) tập trung vào **nói tiếng Anh giao tiếp đa chủ đề**: hội thoại 2 lượt *Bạn đọc câu màu vàng*, đố nhanh 3 giây *Câu này tiếng Anh nói sao?*, nâng cấp câu nói tự nhiên và tình huống hài 3D Stickman.
   - Video dài `16:9` (4 đến 15 phút) **không** nên đăng nguyên bản lên TikTok; thay vào đó hãy ghim bình luận dẫn sang kênh YouTube hoặc trang `opicpractice.com`.
3. **Tạo Danh sách phát (Playlist) trên TikTok ngay khi đủ điều kiện:** Gom riêng Playlist **`Luyện nói tiếng Anh theo vai`** (tuyến `S01`, người xem đọc theo) và **`Học tiếng Anh qua chuyện ngắn`** (tuyến `S02`, xem truyện có cái kết bất ngờ), không trộn 2 loại vào nhau.
4. **Cấu trúc Caption ngắn gọn cho TikTok (tối đa 1 đến 2 dòng và 4 đến 6 hashtag):**
   - Dòng 1: Câu hỏi gợi tò mò hoặc câu tiếng Anh trọng tâm của video.
   - Dòng 2: Hashtag đúng ngách (không nhồi 15 đến 20 hashtag loãng tệp).
   - **Hashtag chuẩn:** `#hoctienganh #tienganhgiaotiep #luyennoitienganh #opic #opicpractice`
5. **Bình luận ghim ngay sau khi đăng:** Đặt một câu hỏi ngắn mời người xem trả lời bằng tiếng Anh để kích hoạt tương tác trong 30 phút đầu (giúp video đẩy sang vòng phân phối lớn hơn).
6. **Giai đoạn dưới 1.000 người theo dõi:** Chưa gắn được link web bấm trực tiếp trên Bio → tận dụng nút liên kết **YouTube** trên hồ sơ TikTok + dòng chữ `opicpractice.com` trong Bio và bình luận ghim.
