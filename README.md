# OPIc Social & Shorts Studio

Xưởng sản xuất nội dung mạng xã hội đa kênh (**YouTube**, **Facebook**, **TikTok**) và dựng video ngắn hoạt hình 3D (`9:16` · `1080×1920` · `30fps`) cùng video giới thiệu kênh (`16:9` · `1920×1080`) về tiếng Anh giao tiếp và luyện thi OPIc cho **OPIc Practice** (`https://opicpractice.com/`) bằng **code 100% miễn phí** (**Three.js + Playwright + FFmpeg + Neural TTS**, không cần Blender, không cần card đồ họa rời).

> **Lưu ý độc lập:** Đây là repo độc lập dùng cho nội dung học tập và chia sẻ cộng đồng, không chứa secret, không chứa mã nguồn backend hay dữ liệu nội bộ của ứng dụng chính. Công cụ học tập độc lập, không trực thuộc ACTFL hay LTI.

---

## 1. Cấu trúc thư mục

```text
short-studio/
├── AGENTS.md               # Quy ước kỹ thuật cho agent và cộng tác viên
├── brand/                  # Quy chuẩn thương hiệu, ngôn từ và tài nguyên gốc (logo, avatar, poster)
├── channels/               # Hồ sơ thiết lập và quy tắc riêng cho YouTube, Facebook, TikTok
├── content/                # Lịch đăng đa kênh (CALENDAR.md), mẫu bài (templates/) và từng gói bài đăng (posts/)
├── .agents/skills/         # Bộ kỹ năng agent (Three.js Stickman, Shot Director, Critique Frame, Social Publisher)
├── cast/characters.json    # Thư viện nhân vật: giọng đọc theo ngôn ngữ, bảng tên
├── engine/                 # Bộ dựng 3D Three.js (nhân vật, 10 bối cảnh) + camera + HUD 9:16
├── episodes/               # Kịch bản từng tập dạng JSON (30–55 giây)
├── series/                 # Tài liệu series phim ngắn (nhân vật, quy tắc viết, dàn ý)
├── scripts/                # Pipeline TTS + SFX + render MP4 + kiểm duyệt ngôn từ + tạo ảnh bìa kênh
├── STYLE_BIBLE.md          # Quy chuẩn thẩm mỹ, nhịp dựng và vùng an toàn TikTok/Reels/Shorts
└── output/                 # Thành phẩm .mp4, .srt, contact_sheet.jpg, brand_art/*.png (được gitignore)
```

### Quy trình nhanh cho đa kênh Social

```powershell
cd short-studio

# 1. Xuất bộ ảnh nhận diện kênh (Avatar 800x800, YouTube Banner 2560x1440, Facebook Cover 1640x624)
python scripts/generate_channel_art.py

# 2. Dựng video giới thiệu kênh YouTube 16:9 (output/channel-trailer/final.mp4, subtitles.vtt, thumbnail-1280x720.png)
python scripts/render_channel_trailer.py

# 3. Kiểm tra tự động quy chuẩn ngôn từ, độ dài tiêu đề YouTube/TikTok và quy tắc link Facebook
python scripts/check_copy.py
```

Tài liệu thiết lập từng kênh xem tại [channels/README.md](./channels/README.md) ([YouTube](./channels/youtube.md) · [Facebook](./channels/facebook.md) · [TikTok](./channels/tiktok.md)) và lịch đăng tại [content/CALENDAR.md](./content/CALENDAR.md).

---

## 2. Cài đặt 1 lần trên máy mới (macOS / Windows)

Yêu cầu sẵn: **Node.js 20+**, **Python 3.11+**, **FFmpeg** (có trong `PATH`).

### macOS / Linux
```bash
cd short-studio
npm install

# Nếu nằm trong opic-practice đã có ../.venv thì có thể dùng thẳng ../.venv/bin/python
# Hoặc tạo môi trường riêng cho máy mới:
python3 -m venv .venv
./.venv/bin/pip install -r requirements.txt
./.venv/bin/playwright install chromium
```

### Windows (PowerShell)
```powershell
cd short-studio
npm install
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\playwright install chromium
```

---

## 3. Chạy thử và xuất video mẫu (Episode 1)

### Xem trước trực tiếp trong trình duyệt (Preview nhanh)
```bash
npm run preview
# Mở: http://127.0.0.1:8765/engine/?episode=../episodes/tnn01-la-thu-gui-ba-lan.json
```

### Xuất file MP4 `1080×1920` (kèm giọng đọc + hiệu ứng âm thanh + phụ đề + bảng kiểm khung hình)
```bash
# macOS (dùng .venv của shorts-studio hoặc ../.venv của repo cha)
../.venv/bin/python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json

# Kiểm tra nhanh bố cục tất cả các cảnh trong vài giây (1 ảnh preview_sheet.jpg)
../.venv/bin/python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json --preview-sheet

# Bản nhanh 720x1280 để duyệt chuyển động trước (render nhanh gấp ~2 lần)
../.venv/bin/python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json --draft
```

Thành phẩm xuất ra trong `output/tnn01-la-thu-gui-ba-lan/`:
- `final.mp4` — Video dọc `9:16`, H.264, âm lượng chuẩn `-16 LUFS`, đăng thẳng TikTok / YouTube Shorts / Reels.
- `subtitles.srt` — Phụ đề khớp từng câu.
- `contact_sheet.jpg` — Bảng 3×3 khung hình đại diện kèm mốc thời gian để kiểm tra nhanh lỗi bố cục/vùng an toàn trước khi đăng.

---

## 4. Tùy chọn giọng đọc (TTS)

Mặc định dùng **`edge-tts`** (miễn phí, khoảng 300 giọng Neural: tiếng Việt `vi-VN-NamMinhNeural` / `vi-VN-HoaiMyNeural`, 17 giọng Anh Mỹ, Anh-Anh, Anh-Úc, 3 giọng Hàn...).

### Giọng theo nhân vật

Mỗi `voice_lines[].speaker` là **id một nhân vật**. Thư viện nhân vật dùng chung nằm ở `cast/characters.json`:

| id | Nhân vật | Giọng chính |
|---|---|---|
| `narrator` / `female` | Người dẫn nam / nữ | NamMinh, Guy / HoaiMy, Ava |
| `learner` | Minh (3D: learner) | NamMinh, Guy |
| `examiner` | Giám khảo (3D: examiner) | NamMinh trầm, Christopher |
| `jiho` | Ji-ho, con nhà chaebol | Hyunsu nói tiếng Việt giọng Hàn, Andrew trầm chậm |
| `sooah` | Soo-ah, nữ chính lạc quan | Emma (Multilingual), SunHi |
| `kang` | Phu nhân Kang | HoaiMy trầm chậm, Sonia (Anh-Anh) |
| `lan` | Lan, bạn thân nhiều chuyện | HoaiMy cao, nhanh, Jenny |
| `chris` | Chris, bạn người Úc | William (Úc, nói được tiếng Việt) |
| `minh` | Minh, chàng trai Việt mới sang Seoul (series) | NamMinh, Brian |
| `park` | Ông Park, chủ quán cà phê Việt (series) | Hyunsu trầm chậm (tiếng Anh giọng Hàn), InJoon |

Mỗi giọng khai báo theo ngôn ngữ (`vi` / `en` / `ko`): tên giọng, danh sách giọng dự phòng, hoặc object có `rate` (`"-10%"`), `pitch` (`"+20Hz"`), `volume` (`"+5%"`), `tempo` (`0.75–1.35`). `rate` / `pitch` / `volume` / `tempo` đặt ngoài ngôn ngữ thì áp cho mọi ngôn ngữ; `kokoro` là giọng Kokoro khi chạy `--en-provider kokoro`. Từ `{tiếng Anh}` trong câu Việt được đọc bằng giọng tiếng Anh **của chính nhân vật đó**.

Tập phim chọn hoặc chỉnh nhân vật trong khóa `cast` (tùy chọn, không có thì dùng nguyên thư viện):

```json
"cast": {
  "jiho":  { "figure": "learner" },
  "boss":  { "preset": "kang", "name": "Sếp Kang", "voice": { "pitch": "-40Hz" } },
  "guest": { "gender": "female", "voice": { "en": "en-IN-NeerjaNeural" } }
}
```

- `preset`: sao chép một nhân vật trong thư viện sang id mới. `voice` ghi đè từng phần.
- `figure`: nhân vật 3D nào nhép miệng cho người này (`learner` / `examiner`); `null` = giọng ngoài hình.
- Nhân vật thiếu giọng cho một ngôn ngữ: dùng giọng Multilingual sẵn có của nhân vật, nếu không thì giọng mặc định theo `gender`.
- Gõ sai id hay sai định dạng `pitch`/`rate` sẽ báo lỗi ngay trước khi tổng hợp giọng.

**Lưu ý giọng Multilingual đọc tiếng Việt** (Hyunsu, Emma, Ava, Andrew, William): câu đủ dài đọc tốt, nhưng mảnh ngắn dưới khoảng 5 từ dễ bị đọc sai ngôn ngữ hoặc sai dấu (đã kiểm tra bằng Whisper), và từ tiếng Anh để chung trong câu bị đọc kiểu Việt. Với các nhân vật này hãy viết câu tiếng Việt trọn vẹn và tách câu tiếng Anh ra `voice_lines` riêng. Render sẽ in `[WARN]` khi gặp mảnh ngắn.

### Công cụ giọng đọc

```bash
python scripts/voices.py list                              # nhân vật và giọng theo từng ngôn ngữ
python scripts/voices.py sample jiho kang --lang vi        # nghe thử: output/voice_samples/
python scripts/voices.py sample sooah --lang en --text "Will you go out with me?"
python scripts/voices.py check episodes/tnn01-la-thu-gui-ba-lan.json --online   # kiểm tra giọng của 1 tập
python scripts/voices.py available --lang en-GB            # mọi giọng Edge của 1 locale
```

Edge TTS thỉnh thoảng trả lỗi `No audio was received` theo đợt: engine thử lại **đúng giọng đó** tối đa 5 lần (chờ 1, 2, 4, 8 giây) rồi mới chuyển sang giọng dự phòng, nên nhân vật không bị đổi giọng vì lỗi mạng.

Nếu đang bật container Kokoro local của dự án chính (`http://127.0.0.1:8002`), có thể bật ưu tiên giọng Mỹ Kokoro cho các câu tiếng Anh:
```bash
KOKORO_URL=http://127.0.0.1:8002 ../.venv/bin/python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json --en-provider kokoro
```

---

### Câu tiếng Việt có chèn từ tiếng Anh

Trong `voice_lines[].text` của câu tiếng Việt, bọc từ tiếng Anh bằng `{...}` để giọng Mỹ đọc đoạn đó, phần còn lại vẫn là giọng Việt (ghép tự động, có ngắt nghỉ):

```json
{ "lang": "vi", "speaker": "narrator", "text": "Muốn lên {IM}, chỉ cần đổi sang {fun}:" }
```

- `{chữ hiển thị|cách đọc}` khi cần đọc khác chữ hiển thị.
- `OPIc`, `OPIc Practice`, `IL/IM/IH/AL`, `Vietlish` luôn được tách sang giọng Anh kể cả khi quên `{}`.
- Từ điển phát âm `EN_PRONUNCIATION` trong `scripts/tts_engine.py`: `OPIc` → `OPIC` (đọc "Ô-pick"), `IL` → `I-L`, `AL` → `A-L`... (nếu để nguyên, giọng Mỹ đọc `IL` thành "I'll", `AL` thành "Hail").
- Không dùng `tts_text` kiểu phiên âm Việt ("ô pích") nữa.

## 5. Series K-drama: bối cảnh, nhân vật 3D, hiệu ứng

Phim kể chuyện nhiều tập "Tòa nhà nhỏ ở Seoul": `episodes/tnn01-la-thu-gui-ba-lan.json`, `episodes/tnn02-ba-lan-chi-noi-tieng-viet.json` (các tập sau thêm dần), xem nhân vật, quy tắc viết và dàn ý trong [series/toa-nha-nho-o-seoul.md](series/toa-nha-nho-o-seoul.md). Hai file tập được tạo từ `scripts/build_tnn_episodes.py`: sửa kịch bản trong file đó rồi chạy `python scripts/build_tnn_episodes.py`, đừng sửa tay file JSON.

```bash
python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json --preview-sheet   # duyệt bố cục
python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json                   # xuất MP4
```

**Khóa cấp tập**

| Khóa | Giá trị |
|---|---|
| `set` | `cafe` (mặc định; quầy và máy pha cà phê bên trái, cửa sổ lớn ở giữa) · `cafe_night` (quán sau giờ đóng cửa, đèn bàn, khung ảnh cũ trên bàn) · `rooftop_night` (sân thượng có hai căn oktapbang: trái phòng 2 tối đèn, phải phòng 1 sáng đèn; cửa mở được) · `vn_home` (trước nhà ở Hà Nội lúc rạng sáng) · `airport` (sảnh Nội Bài, bảng giờ bay) · `immigration` (quầy nhập cảnh Incheon) · `sky_flight` (máy bay bay qua mây, không nhân vật) · `seoul_street` (hẻm Seoul ban đêm, tòa nhà gạch 4 tầng) · `stairwell` (cầu thang đi lên bên phải) · `care_home` (phòng bà Lan ở viện dưỡng lão: giường bên trái, tủ đầu giường có ảnh LAN CAFÉ, xe lăn cạnh cửa sổ, tay vịn dọc tường) |
| `cast.<id>.slot` | `left` · `right` · `center` · `far_left` · `far_right`: đưa nhân vật lên sân khấu 3D (không có nhân vật nào có `slot` thì dùng Minh + Giám khảo như ep01) |
| `cast.<id>.look` | ngoại hình 3D: `learner` · `examiner` · `jiho` · `sooah` · `park` · `mom` · `officer` · `tourist_f` · `tourist_m` · `lan` (bà Lan: tóc bạc búi, kính, áo len tím; cử động chậm) (mặc định = id). Nhiều nhân vật có thể dùng chung một slot nếu không cùng lên hình |
| `name_tags` | `true`: hiện bảng tên người nói (lấy `tag` / `tag_color` trong `cast/characters.json`; `cast.<id>.tag` trong tập ghi đè, ví dụ "Ji-ho · cháu nội ông Park") |
| `music` | nhạc nền mở đầu: `upbeat` · `romance` · `none` |
| `hud_mode` | `story`: phim kể chuyện. Ẩn thanh tiến trình, nhãn chủ đề, thanh band, dòng chữ chân video và logo; logo OPIc Practice chỉ hiện ở màn intro/outro (`fx: brand_intro` / `brand_outro`) |
| `staging` | `facing`: nhân vật quay về phía nhau và nhìn người đang nói; cận cảnh (`left_close`, `right_close`, `center_close`) quay từ phía người đối diện, theo vị trí đứng thực tế. Bỏ trống = kiểu cũ (đứng theo slot, nhìn về máy quay) |
| `series_title` / `series_subtitle` / `episode_title` | chữ trên thẻ mở đầu `fx: ["title_card"]` (tên phim, tên tiếng Anh nhỏ, tên tập) |

**Khóa cấp beat**

| Khóa | Tác dụng |
|---|---|
| `<id>`: `{pose, emotion, x, z, turn, hidden}` | Trạng thái từng nhân vật (ví dụ `"jiho": {...}`). `x`/`z` lệch khỏi vị trí slot (nhân vật bước tới, chân tự đánh), `turn` xoay người (radian). `hidden: true` = chưa lên hình; cho bước vào bằng `from` |
| `<id>`: `{move_dur, move_delay, face, path}` | `move_dur` = thời gian đi (bỏ trống thì tự tính theo quãng đường, khoảng 0,95 m/giây, có lúc bắt đầu và lúc dừng). `move_delay` = chờ N giây rồi mới đi (người đi sau người). `face` = khóa hướng thân (radian, dùng cho người ngồi xe lăn). `path` do `scripts/staging.py` tự điền: đường đi vòng qua đồ vật và người đứng yên, không cần viết tay |
| `<id>`: `{hold, mask, y, on_stairs, from}` | `hold`: `suitcase` · `phone` · `photo` · `wrench` (cờ lê) · `phin` · `cup` (ly cà phê) · `notice` (tờ FOR SALE) · `letter` (phong bì thư máy bay) cầm tay phải; `cup_drop` = ly tuột khỏi tay ở giây 0,3 rồi vỡ dưới sàn (ghép SFX `crash` khoảng giây 0,7). `mask: true` = mặt nạ giấy. `y` = độ cao; `on_stairs: true` = chân bám bậc cầu thang của set `stairwell`. `from: {x, z}` = nhân vật bắt đầu ở đó rồi đi bộ tới `x`/`z`, khi vừa cắt sang set mới hoặc khi beat trước nhân vật còn ẩn (bước vào quán) |
| `camera` | tên góc máy, hoặc một góc máy riêng cố định `{pos, target, drift, fov}` (toạ độ thế giới) để quay cận đồ vật: máy pha, cái phin, tờ giấy trên cửa kính |
| `set` | đổi bối cảnh từ beat này (tập đi qua nhiều nơi); mỗi set có ánh sáng riêng, máy quay cắt thẳng |
| `location` | thẻ địa điểm góc trên: `["Hà Nội", "5:00 sáng"]` |
| `big_text` | chữ lớn giữa màn hình trên nền tối, gõ từng chữ ("16 tiếng trước...", chưa dùng ở tập nào) |
| `phone` | màn hình ứng dụng dịch: `{from, to, src, out, type_dur, out_at}` |
| `insert` / `insert_caption` | `"photo"`: chèn cận tấm ảnh cũ của bà · `"letter"`: chèn cận phong bì "Gửi Lan · LAN CAFÉ, số 37 · Seoul" (cả hai vẽ trong `engine/oldPhoto.js`) |
| `recap` | thẻ "TẬP TRƯỚC" kèm một câu tóm tắt, hiện suốt beat (đặt ở beat đầu của tập 2 trở đi) |
| `brand` | chữ trên màn intro/outro: `{series, episode}` / `{next, button, tagline}` |
| `night_at` / `night_radius` | tâm và độ rộng vùng sáng của `fx: night` |
| `music` | đổi nhạc từ beat này: `upbeat` · `romance` · `none` (giữ đến khi beat khác đổi) |
| `slowmo` | `0.45` = hành động chậm lại (giọng và phụ đề vẫn chạy bình thường) |
| `freeze_at` | đứng hình sau N giây, ảnh chuyển sepia; kèm `fx: ["to_be_continued"]` để hiện mũi tên "To be continued" |
| `voice_lines[].translation` | dòng dịch tiếng Việt nhỏ dưới câu tiếng Anh |
| `card` (`type: "cta"`) | thẻ cuối tập: `brand`, `title`, `button`; `logo: true` thêm logo OPIc Practice |

- **Pose mới:** `sit` / `sit_reach` (ngồi xe lăn, với tay ra), `hug`, `give`, `phone`, `bow`, `tired`, `drag` (kéo va li), `cool_stand`, `confess`, `hand_on_heart`, `shy`, `shrug`, `look_up`, `frozen`, `wave`. **Emotion mới:** `cool`, `shy`, `love`, `blank`.
- **Mood mới:** `romance` (ánh hồng), `sad` (ánh xanh lạnh).
- **Góc máy mới:** `romance_orbit`, `left_close` / `right_close`, `over_shoulder_left` / `over_shoulder_right`, `drama_zoom_left` / `drama_zoom_right` (zoom giật 3 nhịp ở 0,3 / 0,6 / 0,9 giây, ghép với 3 SFX `zoom_hit`), `wide_lonely`, `center_close`, `drama_zoom_center`; `left_focus` / `right_focus` là tên khác của `learner_focus` / `examiner_focus`. Cảnh đi đường: `establish` (toàn cảnh địa điểm), `sky_wide` (bầu trời), `follow_wide` (giữ mọi người trong khung, dùng cho hẻm, cầu thang), `photo_push` (đẩy vào khung ảnh trên bàn quán ban đêm).
- **Đạo cụ mới:** `petals`, `hearts_left` / `hearts_right`, `heart_break_left` / `heart_break_right`, `sparkles_left` / `sparkles_right`, `leaf_blow`, `lightbulb_left` / `lightbulb_right`, `suitcase_left` / `suitcase_right`, cửa phòng trên sân thượng: `door_open_left/right` (mở ra), `door_opened_left/right` (đang mở), `door_close_left/right` (đóng lại). Quán `cafe`: `machine_smoke` (máy pha rung và phụt khói), `phin` (phin và ly trên quầy), `phin_brew` (cà phê nhỏ giọt, ly đầy dần trong khoảng 3 giây), `for_sale` (tờ "매매 · FOR SALE" trên cửa sổ), `for_sale_slap` (tờ giấy được đập lên kính ở giây 0,35), `no_table` (cất bàn tròn ở giữa cho cận cảnh thoáng).
- **FX mới:** `dreamy` (viền hồng mơ màng), `to_be_continued`, `title_card` (tên series và tên tập, tự tắt sau ~3 giây), `brand_intro` (màn intro OPIc Practice 2 giây), `brand_outro` (màn outro 4 giây: tập sau, nút theo dõi), `fade_in` / `fade_out` (qua màn đen), `night` (phòng tối, chỉ sáng quanh đèn), `focus_lines`, `flash`.
- **SFX mới** (tự sinh, không bản quyền): `steam` (máy hỏng xì hơi), `shop_bell` (chuông cửa quán), `crash` (ly vỡ), `drip` (phin nhỏ giọt), `tape` (đập giấy lên kính, dán băng keo), `plane`, `steps`, `keypad_ok`, `door`, `brand_sting`, `drama_piano`, `record_scratch`, `zoom_hit`, `heart_crack`, `sparkle`, `crickets`. Thẻ `compare` có thêm dòng `"tone": "info"` (★ xanh) cho nghĩa trung tính.

**Dàn cảnh không xuyên vật (`scripts/staging.py`)**

Sơ đồ sàn của từng set (vùng đi lại `bounds`, vật cản `obstacles`: quầy, bàn, giường, xe lăn, xe máy...) nằm trong `engine/stage_layout.json`. Khi render một tập có `"staging": "facing"`, `render_short.py` gọi `staging.annotate()`: ai đi thì được tìm đường vòng qua vật cản và người đứng yên, thời gian đi tính theo quãng đường, beat tự kéo dài để người tới nơi rồi mới cắt. Kiểm tra trước khi render (không tạo video):

```bash
python scripts/staging.py check episodes/tnn02-ba-lan-chi-noi-tieng-viet.json
```

Lệnh báo khi nhân vật tự dưng hiện ra (thiếu `from`), đứng chồng lên nhau (trừ khi ôm), đứng trong đồ vật, đứng ngoài sàn, không lách qua được vật cản, hoặc đi nhanh quá 1,6 lần bình thường. Thêm đồ vật mới vào set thì thêm cả vào `stage_layout.json`; vật cản có `owner` (xe lăn của bà Lan) không chặn chính người đó, có `unless` thì bị bỏ khi beat có prop đó (`no_table`).

## 6. Đẩy repo `short-studio` lên GitHub riêng

Repo này đã có `.git` độc lập và được chặn trong `.gitignore` của repo cha. Luôn `cd short-studio` trước khi thao tác Git:

```bash
cd short-studio
git status
git add .
git commit -m "Set up multi-platform social and shorts studio"
git remote add origin https://github.com/Truong-Hoang-Duy/short-studio.git
git push -u origin main
```

Khi sang máy khác:
```bash
# Kéo vào đúng bên trong opic-practice/ để tiện tra cứu nghiệp vụ:
cd opic-practice
git clone https://github.com/Truong-Hoang-Duy/short-studio.git short-studio
```

> **Cảnh báo bảo mật nếu để Public:** Tuyệt đối không commit file `.env`, API key hay dữ liệu nội bộ từ repo chính vào đây.
