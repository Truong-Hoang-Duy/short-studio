# Quy chuẩn thương hiệu và ngôn từ mạng xã hội: OPIc Practice

Tài liệu dùng chung cho mọi kênh mạng xã hội (**YouTube**, **Facebook**, **TikTok** và các kênh mở rộng sau này) của **OPIc Practice**.

---

## 1. Thông tin định danh thống nhất

| Hạng mục | Giá trị chuẩn |
|---|---|
| Tên thương hiệu | **OPIc Practice** |
| Handle ưu tiên | `@opicpractice` *(dự phòng: `@opicpracticevn`, `@opicpracticeofficial`)* |
| Website chính thức | `https://opicpractice.com/` |
| Trang xem trước 80 chủ đề | `https://opicpractice.com/topics` |
| Email liên hệ công khai | `opicpractice.team@gmail.com` *(tuyệt đối không công khai Gmail đăng nhập quản trị kênh)* |
| Tuyên bố pháp lý bắt buộc | *OPIc Practice là nền tảng học tập độc lập, không trực thuộc, không được tài trợ hay bảo trợ bởi ACTFL hoặc Language Testing International (LTI).* |

---

## 2. Quy chuẩn ngôn từ bắt buộc

Mọi tiêu đề, mô tả, bình luận ghim, chữ trên ảnh bìa, kịch bản lời thoại và phụ đề đều phải tuân thủ 6 nguyên tắc sau (được kiểm tự động bởi `python scripts/check_copy.py`):

1. **Không dùng ký tự `&` trong tiếng Việt:** Luôn viết `"và"` hoặc dấu phẩy `,` để tự nhiên khi đọc và tốt cho tìm kiếm.
2. **Viết liền tự nhiên, không dùng ký tự ngắt vế (`—`, `–`, ` - `, `|`, `·`):** Trong tiêu đề, tên danh sách phát, mô tả và bài đăng, luôn viết thành câu liền mạch bằng dấu phẩy `,`, dấu hai chấm `:`, dấu ngoặc đơn `(...)` hoặc chữ `"đến"` cho khoảng số để dễ đọc và chuẩn tìm kiếm trên YouTube.
3. **Không dùng từ `"AI"` hay `"trí tuệ nhân tạo"` ở nội dung hướng tới người học:** Thay bằng `"ứng dụng"`, `"nền tảng"`, `"nhận xét chi tiết"`, `"gợi ý nâng cấp"`, `"phân tích bài nói"`.
4. **Không dùng các tuyên bố kiểu `"thật"`:** Tránh các cụm *"đề thi thật"*, *"phòng thi thật"*, *"kết quả thật"*, *"thi thật"*, *"y như thật"*, *"real exam/test/results"*. Thay bằng *"chủ đề đi thi gần đây"*, *"phòng thi thử 15 câu có bấm giờ"*, *"mô phỏng sát kỳ thi OPIc"*, *"kết quả OPIc của học viên"*.
5. **Không dùng biểu tượng mang cảm giác tự động hóa:** Không dùng các emoji ✨ 🪄 🤖 hoặc các biểu tượng phép thuật/robot. Dùng biểu tượng trung tính, rõ nghĩa (✉️ 🎧 🎯 📌 👇) ở mức tiết chế.
6. **Viết hoa chữ cái đầu cho tiêu đề tiếng Việt (sentence case):** Chỉ viết hoa chữ cái đầu câu và danh từ riêng (`OPIc`, `YouTube`, `TikTok`, `Facebook`, `MP3`, `PDF`, `Seoul`, `ACTFL`, `LTI`).

---

## 3. Hệ màu, phông chữ và tài nguyên hình ảnh

- **Tài nguyên gốc lưu trong repo:**
  - Logo 3D nền trong suốt: `brand/assets/logo-op-3d.png`
  - Ảnh đại diện vuông nền tối: `brand/assets/avatar-512.png`
  - Ảnh màn hình ứng dụng cho video giới thiệu: `brand/assets/guide-poster-vi.jpg`
- **Phông chữ chính:** `Be Vietnam Pro` (đậm `700` đến `900` cho tiêu đề, `500` đến `600` cho mô tả).
- **Bảng màu thương hiệu:**
  - Nền đêm chính: `#0B1030` → `#141A4A` → `#0C2A33`
  - Xanh thương hiệu: `#4F46E5` (indigo) và `#38BDF8` (sky)
  - Xanh ngọc điểm nhấn: `#10B981`
  - Vàng nổi bật: `#FDE047` / `#FACC15`
  - Đỏ lỗi / nhấn mạnh: `#E11D48`
  - Tím Phần 3 nghe không chữ: `#A78BFA`

---

## 4. Kích thước ảnh chuẩn theo từng nền tảng

Chạy `python scripts/generate_channel_art.py` để tự động xuất trọn bộ ảnh PNG sắc nét vào `output/brand_art/`:

| Tệp xuất ra | Kích thước | Nền tảng sử dụng | Vùng an toàn chữ và logo |
|---|---|---|---|
| `avatar-800x800.png` | `800×800` | YouTube, Facebook Page, TikTok | Căn giữa vòng tròn, chừa lề ~18% |
| `youtube-banner-2560x1440.png` | `2560×1440` | Ảnh bìa kênh YouTube | Toàn bộ chữ và logo nằm gọn trong `1546×423` chính giữa |
| `facebook-cover-1640x624.png` | `1640×624` | Ảnh bìa Fanpage Facebook (2× của `820×312`) | Khung hiển thị di động `1280×624` chính giữa |
| `output/channel-trailer/thumbnail-1280x720.png` | `1280×720` | Ảnh bìa Video giới thiệu kênh (`python scripts/render_channel_trailer.py`) | Chừa góc dưới phải cho nhãn thời lượng YouTube |

---

## 5. An toàn bảo mật khi lưu repo trên GitHub

Repo `short-studio` là xưởng nội dung độc lập. **Tuyệt đối không lưu** vào repo này:
- Khóa API (`.env`, `*.key`), mật khẩu, cookie phiên đăng nhập hay mã khôi phục 2FA.
- Địa chỉ Gmail đăng nhập quản trị kênh YouTube, Facebook hoặc TikTok.
- Mã nguồn backend, dữ liệu người dùng hoặc bộ đề phòng thi (`question_bank`) từ dự án chính.
