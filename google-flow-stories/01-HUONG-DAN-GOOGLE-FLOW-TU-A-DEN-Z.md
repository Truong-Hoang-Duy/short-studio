# Cẩm nang thực chiến Google Flow Ultra (`Phương án B` · `/video` tốc độ cao · Chuyển cảnh phim liền mạch)

Tài liệu này tổng hợp **kinh nghiệm vận hành thực tế sau khi sản xuất và đăng thành công trọn vẹn Tập 01 (`09:25`)** trên tài khoản Google Flow Ultra, giúp các tập `EP02` → `EP08` làm **nhanh gấp 3 lần, chuyển cảnh mượt như phim hoàn chỉnh và 0% lỗi giọng đọc**.

---

## 1. Chiến lược công cụ tối ưu trên Google Flow Ultra (bài học từ Tập 01)

Trong thực tế chạy Tập 01, chế độ **`Tư duy sâu` (`Gemini Neon`)** có hạn mức xoay vòng 4 giờ rất nhanh cạn nếu dùng nó để sinh từng cảnh và ghép FFmpeg trên mây. Cách làm tối ưu nhất là **tách đôi vai trò**:

1. **Tạo toàn bộ ảnh gốc, đại cảnh, đạo cụ, thẻ học và Thumbnail bằng `/image` (`🍌 Nano Banana 3`, `16:9`, `2K`, `x1` — tốn `0 tín dụng`):**
   - Chờ tấm ảnh trước hoàn thành **100%** rồi mới gửi tấm tiếp theo.
   - Đổi tên sạch từng ảnh (`Arthur`, `Set_GrandStation`, `Card_Vocab1`, `Card_Shadow1`, `Card_Quiz1_Ask`...) ngay trong `Tất cả nội dung nghe nhìn`.
2. **Sinh toàn bộ phân cảnh phim bằng lệnh trực tiếp `/video` (`Omni 1.2 Flash`, `16:9`, `720p`, `x1`):**
   - **Tốn `0%` hạn mức `Tư duy sâu`**, không bị chờ xác nhận, chạy ~38 giây mỗi cảnh `12 giây`, gắn đồng thời tới 4–6 ảnh tham chiếu `@` vẫn giữ chuẩn 100% nét mực than pastel của Phương án B!
   - **Quy tắc chống đuôi lẩm bẩm trên từng cảnh `12 giây`:** Luôn ghi rõ *"finish the exact line naturally within the first 7–9 seconds followed by a calm silent reaction beat with zero extra words, no subtitles, no logos"* — giúp lời thoại dừng gọn đẹp.
   - **Thẻ từ vựng `Block 08` (`10 giây`) và Quiz `Block 10` (`14–15 giây`):** Chỉ gắn ảnh thẻ `Card_VocabN` hoặc cặp `Card_QuizN_Ask` + `Card_QuizN_Ans` (tuyệt đối không gắn ảnh nhân vật lên trên thẻ) để chữ giữ sắc nét tuyệt đối không méo nét.
3. **Không sinh mới 5 clip nói cho `Block 09` Shadowing:**
   - Kinh nghiệm từ Tập 01: nếu gửi 2 ảnh nhân vật + bối cảnh rời vào `/video` `6 giây`, mô hình dễ hiểu nhầm thành hiệu ứng chuyển hình không có tiếng.
   - **Giải pháp chuẩn:** Chỉ tạo 5 ảnh **`Card_Shadow1..5`** (`0 tín dụng`), còn 5 đoạn thoại mẫu **`Block09_Speak1..5`** thì **cắt trực tiếp từ 5 phân cảnh đắt giá nhất trong chính các Hồi phim của tập đó** — vừa tốn **`0 tín dụng`**, vừa giữ nguyên giọng và khẩu hình chuẩn 100%!

---

## 2. Bí quyết chuyển cảnh phim liền mạch — hết cảm giác cắt hẫng giữa các Hồi

Để khắc phục hoàn toàn lỗi "dịch chuyển tức thời" giữa hai địa điểm (như đoạn xe dừng trước rào chắn rồi cắt thẳng sang đứng ở cầu cảng ở Tập 01), mọi tập từ **`EP02` → `EP08`** áp dụng nghiêm ngặt **3 kỹ thuật nối cảnh**:

1. **Cặp nối hành động 2 đầu (`[Exit Beat]` → `[Entry Beat]`):**
   - Cảnh cuối của Hồi N **luôn cho thấy quyết định + động tác khởi hành** (đứng dậy cầm túi, mở cửa tàu bước ra, rẽ xe xuống cảng, đẩy cánh cửa gỗ).
   - Cảnh đầu của Hồi N+1 **luôn mở bằng đúng động tác tới nơi** (bước chân xuống sân ga, đẩy cửa bước vào nhà kính, xe đỗ tắt máy mở cửa xuống) trước khi nhân vật cất lời.
2. **Cảnh cầu nối hành trình `6 giây` (`BlockXX_Bridge.mp4` nếu cần):**
   - Khi chuyển giữa hai không gian lớn, có thể tạo thêm một clip ngắn `6 giây` thuần chuyển động môi trường (tàu băng qua cầu tuyết, ô-tô rẽ vào thị trấn, hai người bước qua con phố mưa dưới ô) để mắt người xem chuyển nhịp tự nhiên.
3. **Chuyển mờ điện ảnh tự động `xfade 0,45s` + `acrossfade 0,40s` trong `merge_10min.py`:**
   - Khi ghép 10 khối, `merge_10min.py` v3 tự động làm mờ chuyển hình êm **`0,45 giây`** và hòa tiếng nền **`0,40 giây`** giữa các Hồi (không còn cắt bụp đột ngột `0,00s`).

---

## 3. Mẹo tải trọn gói 1 cú bấm (`Tải bộ sưu tập xuống`) và 3 cách ghép sẵn ngay trên Google Flow

> **Bắt buộc áp dụng từ `EP02` trở đi (để không bao giờ phải bấm tải lẻ 40 lần như `EP01`):**

### A. Tải toàn bộ clip của cả tập chỉ bằng 1 cú bấm qua `Bộ sưu tập`
- Trên màn hình lưới `Tất cả nội dung nghe nhìn`, Google Flow **không** có ô chọn nhiều để tải hàng loạt.
- **Cách chuẩn:**
  1. Ngay khi bắt đầu một tập phim mới, nhìn cột bên trái dưới mục `Tất cả nội dung nghe nhìn` → bấm dấu **`+` (`Tạo bộ sưu tập`)** và đặt tên theo tập (ví dụ: `EP02_Final`).
  2. Toàn bộ clip video đã chốt (`Block01..Block10`), 5 ảnh thẻ **`Card_Shadow1..5`** (`2K`) và ảnh **`Thumbnail_EPxx`** đều gom vào đúng **`Bộ sưu tập`** này (nhớ xóa hoặc không đưa bản lỗi/nháp vào bộ sưu tập chốt).
  3. Khi tạo xong cả tập, chỉ cần bấm dấu **`⋮`** cạnh tên `Bộ sưu tập` ở cột trái → chọn **`Tải bộ sưu tập xuống`** (*Download collection*). Flow sẽ tự tải toàn bộ tệp trong bộ sưu tập đó chỉ bằng **đúng 1 lần bấm**!
  4. Giải nén các clip vào `short-studio/output/flow-stories/<ma-tap>/blocks-60s/` (để riêng tệp `Thumbnail_EPxx` ra thư mục tập phim bên ngoài `blocks-60s/`).

### B. 3 cách ghép clip trực tiếp ngay trên Google Flow (`0 tín dụng`)
Nếu muốn gộp sẵn các cảnh lẻ thành từng Block `60 giây` (hoặc 1 tệp xem trước) trước khi tải về:
1. **Trình `Cảnh` (Timeline tích hợp — không tốn hạn mức `Tư duy sâu`):** Bấm **`⋮`** trên clip đầu → **`Thêm vào cảnh`** → **`+ Cảnh mới`** → mở cảnh lên rồi bấm dấu **`+` (`Thêm đoạn video`)** để nối liên tiếp các clip → bấm **`Tải nội dung nghe nhìn xuống`** (`720p` hoặc `1080p`).
2. **Kho `Công cụ` chính chủ của Google:** Ở cột trái bấm **`Công cụ`** → tab **`Mẫu`** → mục `Video` dùng **`Stringout Creator`** (*nối nhiều clip thành 1 video*) hoặc **`Transition Machine`** (*chuyển cảnh mượt*).
3. **Chế độ `Tư duy sâu` (`Gemini Neon`):** Đính kèm các clip `@` có sẵn để Flow dùng FFmpeg ghép thành từng Block `60 giây` (chỉ dùng khi hạn mức 4 giờ còn dư).

*(Dù ghép sẵn trên Flow hay tải trọn `Bộ sưu tập` clip lẻ, bước cuối vẫn nên chạy qua `merge_10min.py` trên máy tính để kiểm định giọng đọc Whisper `--check-audio`, chèn `xfade 0,45s`, đóng Logo `OPIc Practice · opicpractice.com`, tạo thanh đếm 6 giây Shadowing và xuất mốc giờ `youtube-chapters.txt`.)*

---

## 4. Quy trình kiểm định âm thanh Whisper và ghép 1 lệnh trên máy (`0 tín dụng`)

1. Dùng **`⋮` → `Tải bộ sưu tập xuống`** để kéo toàn bộ clip `720p Kích thước gốc` và 5 ảnh `Card_Shadow1..5` (`2K`) của tập vào `short-studio/output/flow-stories/<ma-tap>/blocks-60s/`.
2. **Bước kiểm định bắt buộc trước khi xuất master (`30 giây`):**
   ```powershell
   cd d:\Project\opic-practice\short-studio
   python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --check-audio
   ```
   - Whisper sẽ in ra nguyên văn lời đọc của từng clip và gắn cờ `[WARN: REPEAT(...)]` hoặc `[WARN: VOICELESS_SPEAKING_CLIP]` nếu có câu nào bị lặp chữ, vấp tiếng hoặc lẩm bẩm cuối câu để xử lý cắt gọn ngay trước khi ghép.
3. **Xuất tệp master `1080p` hoàn chỉnh kèm chuyển cảnh mượt và Logo `OPIc Practice`:**
   ```powershell
   python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger
   ```
   - Tự nâng chuẩn `1920×1080 30fps` (Lanczos), chuyển mờ `0,45s` giữa các Hồi, cân `-14 LUFS`, đốt phụ đề chữ trắng viền than đồng bộ, tạo thẻ nghỉ Shadowing 6 giây có thanh vàng chạy mượt, đóng **Logo `OPIc Practice · opicpractice.com`** góc trên phải và xuất `youtube-chapters.txt`.
