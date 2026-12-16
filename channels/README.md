# Chiến lược đa kênh mạng xã hội: OPIc Practice

Thư mục `channels/` lưu trọn bộ cấu hình, nội dung hồ sơ và quy tắc vận hành cho từng nền tảng của **OPIc Practice** (thị trường Việt Nam, website chính thức **`https://opicpractice.com/`**).

---

## 1. Ma trận phân phối theo thứ tự ưu tiên (Giai đoạn 1: Video dài `16:9` trước)

Hiện tại chiến lược ưu tiên **phủ kho Video dài `16:9` trên YouTube và Facebook Fanpage trước** chia thành 5 Playlist theo đúng 5 chế độ xuất video của app; toàn bộ tuyến **Video ngắn `9:16` (Shorts, TikTok, Reels)** được xếp vào giai đoạn cuối.

| Giai đoạn | Nguồn nội dung | Định dạng gốc | YouTube | Facebook | TikTok |
|---|---|---|---|---|---|
| **GĐ 1 (Chính)** | **Video dài `16:9` theo 5 Playlist luyện OPIc:** Thi thử hỏi đáp theo từng chủ đề, Luyện nghe câu hỏi, Bài mẫu có câu hỏi và câu trả lời, Luyện nói Shadowing và Luyện nghe OPIc 3 phần | `16:9` (`1920×1080`) và Thumbnail `1280×720` | **Kênh chủ lực:** Video dài SEO tìm kiếm, mốc Chapters `00:00`, tích đồng thời 2 Playlist và đặt link bấm trực tiếp | Tải trực tiếp bản MP4 lên Fanpage *(không chỉ dán link YouTube, đặt link ở bình luận 1)* | Không đăng nguyên video dài *(chờ GĐ 2)* |
| **GĐ 1 (Mở kênh)** | **Video giới thiệu kênh** (`output/channel-trailer/final.mp4`, `0:59`) và **Hướng dẫn web** (`guide-vi.mp4`) | `16:9` (`1920×1080`) | Video giới thiệu kênh (Channel Trailer) cho người chưa đăng ký | Ghim video giới thiệu đầu Fanpage | Không cần đăng nguyên bản dài |
| **GĐ 1 (Hỗ trợ)** | **Bài chia sẻ dạng chữ và bảng tóm tắt mẫu câu** (theo chủ đề tuần) | Văn bản và ảnh | Tab Bài đăng (Posts) trên YouTube | Bài viết Fanpage và chia sẻ giá trị trong Group ôn thi OPIc | *(Bổ sung ảnh trượt ở GĐ 2)* |
| **GĐ 2 (Làm sau)** | **Mẹo nâng band OPIc 30 giây** (`short-studio`) | `9:16` (`1080×1920`) | YouTube Shorts (gắn Related Video trỏ về Video dài `16:9` cùng chủ đề) | Facebook Reels (link ở bình luận 1) | Video ngắn sạch không watermark |
| **GĐ 2 (Làm sau)** | **Phim ngắn 3D *"Tòa nhà nhỏ ở Seoul"*** (`short-studio`) | `9:16` (`1080×1920`) | YouTube Shorts (Playlist riêng và nối Related Video tập tiếp theo) | Facebook Reels (link ở bình luận 1) | Video ngắn sạch không watermark |

---

## 2. Nguyên tắc đặt liên kết theo từng nền tảng

- **YouTube Long-form (`16:9`):** Link `https://opicpractice.com/` bấm được trực tiếp → đặt ngay **2 dòng đầu mô tả** và **bình luận ghim**.
- **Facebook Page Video và Bài viết:** Không đặt link ngoài trực tiếp trong caption (giảm phân phối tự nhiên) → luôn đặt link `https://opicpractice.com/` ở **bình luận đầu tiên rồi ghim lên đầu**.
- **YouTube Shorts (GĐ 2):** Link trong mô tả và bình luận ghim **không bấm được** → hướng người xem sang **Bio kênh** hoặc gắn **Related Video** trỏ về Video dài `16:9`.
- **TikTok (GĐ 2):** Dưới 1.000 người theo dõi ở tài khoản Cá nhân chưa có link bấm được trên Bio → giữ tên miền gọn `opicpractice.com` dạng chữ trong Bio và bình luận ghim, kết nối nút YouTube trên hồ sơ.

---

## 3. Quy tắc ngôn ngữ và vùng an toàn chung

- **Tách kênh theo ngôn ngữ:** Toàn bộ hệ kênh này tập trung **100% khán giả Việt Nam**. Khi mở thị trường Hàn Quốc (`kr`), lập bộ kênh phụ riêng (`OPIc Practice KR`), không đăng trộn ngôn ngữ chung một kênh.
- **Nguồn bài học chuẩn:** Mọi video luyện nghe nói đều lấy từ kho **80 chủ đề học (`topic_bank`)**, tuyệt đối không xuất câu hỏi từ bộ đề phòng thi (`question_bank`).
- **Vùng an toàn cho video dọc `1080×1920` (GĐ 2):** Khi xuất từ `short-studio` (`hud_mode: "story"`), chữ và phụ đề chừa lề an toàn (`288px` trên, `460px` dưới, `190px` phải). Riêng Facebook Reels phần giao diện phía dưới có thể cao tới ~35% màn hình (`672px`), nên hạn chế đặt chữ quan trọng thấp hơn `bottom: 500px`.

---

## 4. Danh sách hồ sơ từng nền tảng

- [YouTube](./youtube.md): Thiết lập Brand Account, xác minh 3 tầng, Video giới thiệu kênh, 4 định dạng Video dài `16:9` và cấu trúc Playlist.
- [Facebook](./facebook.md): Thiết lập Fanpage, bài ghim, tải Video dài trực tiếp và chiến lược chia sẻ giá trị trong cộng đồng ôn thi OPIc.
- [TikTok](./tiktok.md): Chọn loại tài khoản (Cá nhân và Doanh nghiệp), hồ sơ Bio và quy tắc cho tuyến video ngắn ở Giai đoạn 2.
