# STYLE BIBLE — OPIc 3D Stickman Shorts (9:16)

Quy chuẩn hình ảnh, nhịp dựng và diễn hoạt theo công thức **REAS (Reverse Engineer Any Style)** kết hợp phong cách **Rick Clips (3D Stickman hài hước)** và **Vox Explainer (chữ nổi sắc nét, thông điệp học tập rõ ràng)**.

---

## 1. Tỷ lệ khung hình và Vùng an toàn (Safe Zones — `1080×1920`)

TikTok / YouTube Shorts / Instagram Reels phủ các nút tương tác ở mép phải và caption ở cạnh dưới. Toàn bộ chữ quan trọng **bắt buộc nằm trong vùng an toàn**:

| Vùng | Tọa độ dọc (`%` chiều cao) | Dùng cho |
|---|---|---|
| Đệm trên (Status bar / tab nền tảng) | `0% – 10%` | Để thoáng, chỉ đặt nền 3D |
| Header gọn (Chủ đề + Thanh Band OPIc) | `10% – 19%` | Pill chủ đề + đồng hồ `IL / IM / IH / AL` |
| Sân khấu 3D chính (Stickman + đạo cụ) | `20% – 60%` | Hai nhân vật 3D, biểu cảm, đạo cụ, bóng đèn, dấu X/V |
| Thẻ so sánh / Câu tiếng Anh nổi bật | `57% – 73%` | Hộp lỗi đỏ / hộp nâng cấp xanh, chữ lớn đậm dễ đọc |
| Phụ đề lời dẫn (Karaoke) | `73% – 82%` | Tối đa 2 dòng, không chạm mép dưới |
| Vùng cấm chữ (UI của TikTok/Shorts) | `83% – 100%` và `12%` mép phải phía dưới | Chỉ để nền 3D sạch |

**Phim kể chuyện đăng YouTube Shorts** (`"hud_mode": "story"`) dùng vùng an toàn chặt hơn, vì tên kênh,
nút đăng ký và tiêu đề của YouTube phủ phần dưới, các nút thích, bình luận, chia sẻ phủ mép phải:
chừa **288px trên**, **460px dưới**, **190px phải**. Logo mở đầu (2,6 giây) nằm ở `top: 300px`, phụ đề ở `bottom: 500–540px`.
Xem khung đỏ bằng `?safezone=1` khi xem trước.

---

## 2. Phong cách hình (Cartoon cel-shading, tham chiếu Rick Clips)

- **Vật liệu:** `MeshToonMaterial` 3 bậc sáng + viền mực đen dày (`engine/toon.js`, inverted hull giữ độ dày gần như cố định trên màn hình). Không dùng chất liệu bóng/kim loại.
- **Bối cảnh mặc định:** quán cà phê ấm (giấy dán tường vàng mù tạt, ốp gỗ, cửa sổ trời xanh có mây và phố, bảng menu phấn, kệ cốc, đèn thả, cây xanh, bàn tròn có 2 ly cà phê đá).
- **Đổi tông theo cảm xúc của beat** (đèn, không đổi nền): `error` = đèn đỏ nhấp nháy + viền đỏ; `upgrade` = ánh vàng; `celebrate` = sáng rực.
- **Nhân vật:**
  - **Học viên (Minh):** đầu tròn màu da, tóc đen có mái và một sợi tóc vểnh, hoodie xanh `#3b82f6`, quần tối, giày trắng, tay tròn đen.
  - **Giám khảo:** hói, tóc bạc hai bên, kính tròn, ria mép, vest xám, cà vạt tím `#7c3aed`, kẹp bảng điểm.
  - Mắt chấm đen có mí trên (vẻ mặt "tỉnh bơ"), lông mày dày, miệng nhép theo lời. Cảm xúc: `happy`, `confident`, `proud`, `eureka`, `shocked` (có vạch sốc trên đầu), `confused`, `awkward` (miệng lượn sóng + giọt mồ hôi), `sad`.
- **Hiệu ứng truyện tranh:** `props`: `burst` / `burst_examiner` (tia bung nền xoay theo màu mood), `question_marks`, `red_cross`, `lightbulb`, `stars`, `confetti`; `fx`: `flash` (chớp trắng khi cắt vào punchline), `focus_lines` (tia tập trung giật 12 hình/giây).
- **Chữ trên hình:** thẻ giấy kem viền mực + bóng đổ cứng; phụ đề trắng viền đen kiểu Shorts, hiện từng cụm ngắn, từ đang đọc vàng, từ tiếng Anh trong câu Việt màu xanh.

## 3. Nhịp dựng (30–40 giây chuẩn giữ chân)

1. **Hook (0 – 4 giây):** Vào thẳng tình huống phòng thi hoặc câu tiếng Anh sai gây cười — không chào hỏi dài dòng *"Xin chào các bạn..."*.
2. **Buzzer & Cú twist hài (4 – 12 giây):** Ngắt nhịp bằng hiệu ứng chuông sai + góc máy zoom cận biểu cảm bối rối của giám khảo + đạo cụ gây cười 3D (ví dụ mũi chú hề / dấu hỏi chấm khổng lồ). Giải thích ngắn gọn trong 1 câu tại sao bị hiểu nhầm.
3. **Nâng cấp Band (12 – 28 giây):** Hiệu ứng bóng đèn bật sáng (`ding!`), thanh band nhảy từ `IL → IM → IH/AL`. Cho giọng Mỹ đọc rõ câu chuẩn, highlight màu vàng đúng từ khóa ăn điểm.
4. **Chốt nhớ nhanh + CTA sạch (28 – 38 giây):** Tóm tắt công thức 2 dòng dễ chụp màn hình + màn kết thương hiệu **OPIc Practice** nhẹ nhàng (tuân thủ quy chuẩn: không nói "AI", không nói "đề thi thật", không dùng ký hiệu `&` trong tiếng Việt).

---

## 4. Ngôn ngữ máy quay (Shot Director)

- Không để camera đứng yên quá **3,5 giây**: luôn có chuyển động `dolly-in` chậm, `orbit` nhẹ hoặc cắt góc máy giữa 2 nhân vật khi đổi lượt nói.
- Chuyển cảnh mượt bằng easing `cubic-out` (hoặc cắt nhanh `cut` khi vào cú punchline hài).
- Khi có SFX `buzzer`: kích hoạt rung camera ngắn `0.28s` + nghiêng góc nhẹ (`dutch tilt`).
