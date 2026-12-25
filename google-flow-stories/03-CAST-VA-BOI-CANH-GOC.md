# Thư viện nhân vật hoạt hình 2D Phương án B (`@Cast`) và quy chuẩn đạo diễn phim liền mạch

> **Quy chuẩn hình ảnh khóa cứng toàn dự án (Phương án B — đã sản xuất và xuất bản thành công `EP01`):**
> **Hoạt hình 2D phẳng Cel-Shading + Viền mực than đậm đồng đều (`Dark-Charcoal Ink Lineart`) + Bảng màu Pastel ấm dịu (`Warm Muted Pastel Palette`, tinh thần Rick's Clips kết hợp Psych2Go) + Tỷ lệ thanh niên 4.5 đầu + Mắt chấm bầu dục biểu cảm + Bàn tay 2D sạch gọn.**
> **TUYỆT ĐỐI KHÔNG làm người thật, KHÔNG làm 3D Pixar/Disney bóng loáng, KHÔNG làm mờ nền bokeh (`NO 3D rendering`, `NO Pixar/Disney CGI`, `NO glossy highlights`, `NO photorealism`, `NO background bokeh blur`).**

---

## 1. DNA đồ họa Phương án B (đã khóa chuẩn từ Tập 01)

1. **Nét viền mực than đồng nhất (`Crisp Uniform Dark-Charcoal Ink Lineart`):** Toàn bộ nhân vật, trang phục, đạo cụ, khung cửa, tán cây hay mặt nước đều dùng nét mực than mảnh đều kiểu hoạt hình 2D vẽ tay độc lập.
2. **Bảng màu Pastel ấm dịu dễ xem suốt 10 phút (`Warm Muted Pastel Palette`):** Tông kem ấm, xanh ô-liu trầm, nâu đất caramel, xanh ngọc dịu, cam san hô hoàng hôn — tạo cảm giác dễ chịu, giàu chiều sâu nghệ thuật.
3. **Tỷ lệ 4.5 đầu thanh lịch và giàu biểu cảm:** Mắt chấm bầu dục tối có mí trên phẳng, lông mày gọn, má ửng đào nhẹ và bàn tay 2D sạch gọn giúp cầm nắm đạo cụ (bưu thiếp, ống bản vẽ, lọ mứt, la bàn, ổ bánh mì, đồng hồ cổ, đèn lồng) cực tự nhiên.
4. **Sắc nét toàn khung hình — chiều sâu 3 tầng `2D Multiplane Parallax` thay cho bokeh:** Tiền cảnh đậm nét → Trung cảnh ấm rõ → Hậu cảnh dịu màu hơn theo phối cảnh khí quyển (*atmospheric perspective*).

---

## 2. Quy tắc đạo diễn phim liền mạch (`Continuous Movie Flow` — bài học cốt lõi từ `EP01`)

Để bộ phim 10 phút xem trôi chảy như một tác phẩm hoàn chỉnh (không bị cảm giác cắt hẫng giữa các phút như đoạn `1:53 → 1:55` ở Tập 01), mọi kịch bản từ **`EP02` → `EP08`** bắt buộc tuân thủ **6 nguyên tắc đạo diễn**:

1. **Nguyên tắc Cầu nối 2 đầu (`[Exit Beat]` cuối Hồi N → `[Entry Beat]` đầu Hồi N+1):**
   - **Không bao giờ để nhân vật "dịch chuyển tức thời" sang địa điểm mới.**
   - Cảnh cuối của mỗi Hồi (`[Exit Beat]`) phải thể hiện rõ **câu chốt quyết định + hành động rời đi** (quay xe, đứng dậy cầm túi, bước lên tàu, đẩy cửa bước ra).
   - Cảnh đầu của Hồi tiếp theo (`[Entry Beat]`) phải mở bằng **hành động đến nơi nối khớp** (xe đỗ tắt máy mở cửa bước xuống, đẩy cửa kính bước vào, đặt chân lên bến thuyền) trước khi vào hội thoại.
2. **Thu gọn không gian vật lý nối liền nhau (`3–4` không gian liên thông mỗi tập):**
   - Các bối cảnh trong cùng một tập phải nối liền nhau về mặt không gian (ví dụ: Sân ga → Cửa toa → Khoang tàu → Trạm dừng → Sảnh ga) để người xem luôn cảm thấy mình đang đi cùng nhân vật từng bước một.
3. **Chuyển cảnh êm giữa các Hồi (`xfade 0,45s` + `acrossfade 0,40s`) và cắt thẳng giữ trục 180 độ trong hội thoại:**
   - Trong cùng cảnh nói chuyện: dùng **Cắt thẳng giữ trục trái - phải** hoặc **Match-cut nối đạo cụ**.
   - Khi sang Hồi mới hoặc nhảy thời gian: dùng **chuyển mờ hình `0,45s` + hòa âm thanh nền `0,40s`** tự động qua [merge_10min.py](./merge_10min.py), hoặc kèm lời dẫn chuyển nhịp ngắn 2 giây khi nhảy thời gian dài.
4. **Kỷ luật 1 người nói mỗi nhịp + kết thoại sạch trước cuối clip:**
   - Mỗi cảnh `12 giây` chỉ 1 nhân vật nói rõ (~110 WPM), **kết thúc câu ở giây thứ `7–9` rồi giữ `2–3` giây phản ứng im lặng** (ngăn tuyệt đối lỗi lẩm bẩm thừa cuối clip). Nhân vật còn lại diễn phản ứng im lặng (gật đầu, nhướn mày, mỉm cười).
5. **Khối `Block 09` Shadowing cắt trực tiếp từ 5 cảnh phim gốc chuẩn giọng:**
   - Không tạo mới 5 clip `/video` dễ bị mất tiếng; chỉ tạo 5 ảnh thẻ `Card_Shadow1..5` (`0 tín dụng`) rồi cắt 5 câu hay nhất từ các Hồi phim đã kiểm định Whisper để ghép xen kẽ.
6. **Khung hình phim sạch hoàn toàn + Logo `OPIc Practice` tự động khi ghép:**
   - Luôn khóa `No logos, no watermarks, no subtitles` trong lệnh `/video` cảnh lẻ; [merge_10min.py](./merge_10min.py) sẽ tự kiểm định Whisper (`--check-audio`), đốt phụ đề chữ trắng viền than đồng bộ và đóng **Logo `OPIc Practice · opicpractice.com`** sắc nét ở góc trên phải.

---

## 3. Khối từ khóa khóa phong cách bắt buộc (`Option B Style Lock`)

- **Khóa cho Nhân vật (`/image` · `Nano Banana 3`):**
  `Clean 2D flat cel-shaded indie cartoon animation in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation), appealing young-adult 4.5-head cartoon proportions, expressive minimalist dark oval dot eyes with clean flat upper eyelids, neat dark eyebrows, subtle warm peach cheek blush, clean stylized 2D hands, flat 2-step cel shading only, sharp focus foreground to background — strictly flat 2D hand-drawn ink cartoon illustration, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO background bokeh blur.`
- **Khóa cho Đại cảnh 3 tầng chiều sâu (`/image` · `Nano Banana 3`):**
  `Clean 2D flat cel-shaded indie cartoon illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth (crisp dark-inked foreground framing elements, clear warm-toned midground architecture and pathways, softer desaturated atmospheric-perspective background vista), flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO background bokeh blur.`

---

## 4. Dàn 5 nhân vật 2D Phương án B cố định của Mùa 1 (`@Cast` — đã tạo chuẩn từ Tập 01)

Toàn bộ 6 ảnh gốc này đã tạo đạt chuẩn trong Project Google Flow của Tập 01 — tái sử dụng xuyên suốt cho **`EP01` → `EP08`**:

### 1. `@Hannah` — Người dẫn chuyện tại Studio 2D ấm áp (`Hannah.png`)
```text
Clean 2D flat cel-shaded indie cartoon character reference in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation): a friendly young-adult female host named Hannah sitting at a neat oak desk in a warm minimalist 2D study studio, appealing 4.5-head cartoon proportions, warm fair skin, neat chestnut-brown hair loosely tied back with soft side-swept bangs, expressive minimalist dark oval dot eyes with clean flat upper eyelids, neat dark eyebrows, subtle warm peach cheek blush, encouraging warm smile, wearing a soft cream knit sweater over a crisp pastel-sky collared shirt, clean stylized 2D hands resting warmly on the desk. Background in sharp crisp 2D focus: soft muted sage-and-cream wall, tidy wooden bookshelf with muted pastel book spines, potted leafy green plant, and a warm ochre desk lamp. Flat 2-step cel shading only, strictly flat 2D hand-drawn ink cartoon illustration — NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO background bokeh blur, no text.
```
- **Chuẩn khóa giọng:** `Hannah's voice: warm friendly 29-year-old American female educational host voice, clear unhurried pace (~110 WPM), natural encouraging intonation.`

### 2. `@Leo` — Nam chính áo khoác xanh ô-liu trầm (`Leo.png`)
```text
Clean 2D flat cel-shaded indie cartoon character reference in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation): a likable young-adult male character named Leo standing in a relaxed three-quarter waist-up pose against a clean soft warm-cream flat paper backdrop, appealing 4.5-head cartoon proportions, neat dark-charcoal hair with a slight playful side sweep, expressive minimalist dark oval dot eyes with clean flat upper eyelids, neat dark eyebrows, subtle warm peach cheek blush, friendly calm smile, wearing a muted olive-sage overshirt jacket over a soft cream t-shirt and slate-navy trousers, clean stylized 2D hands. Flat 2-step cel shading only, sharp crisp outlines everywhere — strictly flat 2D hand-drawn ink cartoon illustration, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO bokeh blur, no text.
```
- **Chuẩn khóa giọng:** `Leo's voice: natural warm 26-year-old American male conversational voice, polite steady unhurried pace (~112 WPM).`

### 3. `@Maya` — Nữ chính áo cardigan nâu đất caramel kèm máy ảnh (`Maya.png`)
```text
Clean 2D flat cel-shaded indie cartoon character reference in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation): a cheerful young-adult female character named Maya standing in a relaxed three-quarter waist-up pose against a clean soft warm-cream flat paper backdrop, appealing 4.5-head cartoon proportions, neat dark-brown hair tied in a relaxed low ponytail with soft side bangs, expressive minimalist dark oval dot eyes with subtle clean lashes, neat eyebrows, subtle warm peach cheek blush, bright friendly smile, wearing a warm terracotta-caramel knit cardigan over a soft cream-and-navy striped top and slate trousers, clean stylized 2D hands, carrying a compact vintage-style 2D illustrated camera hanging on a thin strap. Flat 2-step cel shading only, sharp crisp outlines everywhere — strictly flat 2D hand-drawn ink cartoon illustration, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO bokeh blur, no text.
```
- **Chuẩn khóa giọng:** `Maya's voice: bright expressive 27-year-old American female voice, clear natural articulation, unhurried conversational rhythm (~112 WPM).`

### 4. `@Arthur` — Kiến trúc sư, thợ bánh, thợ đồng hồ đeo kính tròn (`Arthur.png`)
```text
Clean 2D flat cel-shaded indie cartoon character reference in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation): a kindly distinguished older male character named Arthur standing in a relaxed three-quarter waist-up pose against a clean soft warm-cream flat paper backdrop, appealing 4.5-head adult cartoon proportions, neat silver-gray side-parted hair, crisp thin dark-charcoal round eyeglasses, neat silver mustache, expressive minimalist dark oval dot eyes with warm kind eyelids, neat gray eyebrows, subtle warm peach cheek blush, gentle wise smile, wearing a muted charcoal-taupe tweed blazer over a soft dusty-blue collared shirt and warm gray trousers, clean stylized 2D hands. Flat 2-step cel shading only, sharp crisp outlines everywhere — strictly flat 2D hand-drawn ink cartoon illustration, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO bokeh blur, no text.
```
- **Chuẩn khóa giọng:** `Arthur's voice: calm resonant 58-year-old American male baritone voice, measured and thoughtful speaking pace, classic clear diction.`

### 5. `@Chloe` — Clara (bảo tồn / kiểm lâm), trưởng tàu, chủ hiệu sách thuyền (`Chloe.png`)
```text
Clean 2D flat cel-shaded indie cartoon character reference in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern adult educational 2D animation): a poised helpful young-adult female character named Chloe standing in a relaxed three-quarter waist-up pose against a clean soft warm-cream flat paper backdrop, appealing 4.5-head cartoon proportions, neat warm honey-blonde chin-length bob haircut, expressive minimalist dark oval dot eyes with clean flat upper eyelids, neat eyebrows, subtle warm peach cheek blush, confident welcoming smile, wearing a crisp muted navy-blue tailored field jacket over a soft ivory collared shirt and dark slate trousers, clean stylized 2D hands. Flat 2-step cel shading only, sharp crisp outlines everywhere — strictly flat 2D hand-drawn ink cartoon illustration, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO photorealism, NO bokeh blur, no text.
```
- **Chuẩn khóa giọng:** `Chloe's voice: polished courteous 32-year-old American female voice, crisp clear diction, calm reassuring pace.`

### 6. `@StudioSet` — Phòng Studio 2D Pastel ấm áp của `@Hannah` (`StudioSet.png`)
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: an empty cozy modern educational study studio. Foreground: crisp dark-inked corner of a warm oak desk holding a neat ceramic mug, open notebook, and warm mustard-ochre desk lamp. Midground: soft sage-cream wall with a tidy tall wooden bookshelf filled with muted pastel book spines, framed minimalist coastal postcard sketches, and a leafy potted monstera plant. Background: a large clean ink-outlined window letting in soft flat diagonal pastel-gold sunbeams and revealing soft desaturated pastel-blue sky with gentle drifting cream clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```
