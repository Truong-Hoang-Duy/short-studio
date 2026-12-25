# EP07: The Clockmaker's Rooftop (Xưởng đồng hồ trên tầng áp mái) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 7)

> **Tệp kịch bản sản xuất độc lập — Tập 07 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi nối liền thẳng đứng bên trong và trên đỉnh Tháp Đồng Hồ Đông (**Leo bậc đá cầu thang xoắn → Đẩy cửa bước vào Xưởng áp mái sau mặt kính đồng hồ → Trèo thang lên Giàn bánh răng đồng → Mở cửa vòm bước ra Ban công đón tiếng chuông giữa trưa**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1:** Nối tiếp bước chân lên cầu thang xoắn cuối **Tập 06**, `@Leo`, `@Maya` và `@Arthur` cùng `@Chloe` kịp thời phục hồi bộ chuông đồng cổ trước giờ trưa → Cuối tập tiếng chuông vang rền khắp thị trấn, mở đường thẳng xuống **Tập 08: The Harbor Lantern Festival (Tập kết Mùa 1)**!

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP07` *(Mùa 1 · Tập 7 — nối tiếp `EP06`, dẫn thẳng sang Tập kết `EP08`)*
- **Chủ đề tiếng Anh:** Hẹn giờ, sửa chữa tỉ mỉ, chạy đua với thời gian và tận hưởng thành quả (`B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 4 đại cảnh nối liền + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 4 đại cảnh 2D nối liền trong Tháp Đồng Hồ (`@Set1` → `@Set4`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Arthur`, `@Chloe` *(Clara mang hộp đồ nghề phục dựng từ Ngọn hải đăng tới hỗ trợ lễ hội)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 5 tài nguyên tháp đồng hồ dưới đây:**

### Đại cảnh 1: `@Set_SpiralStaircase` — Cầu thang xoắn đá cổ đầy nắng dẫn lên tầng áp mái
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: upper landing of a sunlit stone spiral staircase inside a historic brick town clocktower. Foreground: dark-inked worn stone steps curving upward beside a smooth iron handrail. Midground: heavy arched oak workshop door studded with muted brass hinges and a small carved gear emblem at the top landing, bathed in flat diagonal pastel-gold sunbeams from tall narrow arched windows. Background through the slit window: softer desaturated terracotta town roofs and calm blue morning sky. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable text.
```

### Đại cảnh 2: `@Set_ClockWorkshop` — Xưởng đồng hồ áp mái phía sau mặt kính đồng hồ khổng lồ
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: warm sunlit rooftop clockmaker's workshop directly behind a giant translucent circular clockface window. Foreground: dark-inked timber workbench holding neatly arranged brass tweezers, tiny oil cans, gear calipers, and an antique table lamp. Midground: hanging wall pendulums, shelves of vintage clocks, a sturdy wooden ladder climbing toward the upper gear loft, and the glowing giant Roman-numeral frosted glass clockface casting soft flat pastel sunlight across wooden floorboards. Background through the giant glass clockface: softer desaturated silhouette of harbor rooftops and sunlit clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable text.
```

### Đại cảnh 3: `@Set_GearGallery` — Giàn bánh răng đồng khổng lồ và quả chuông cổ trên đỉnh tháp
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: elevated wooden timber catwalk high inside the upper gear gallery of a historic clocktower. Foreground: dark-inked sturdy timber railing and top rungs of the wooden access ladder. Midground: interlocking muted-brass mechanical clockwork cogwheels, balanced escapement lever, heavy counterweights on taut cables, and a large weathered bronze bell hanging beneath timber rafters. Background: arched open wooden door leading out to the sunlit stone tower balcony overlooking bright pastel clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_TowerBalcony` — Ban công đá đỉnh tháp nhìn trọn thị trấn bến cảng và kênh đào
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: panoramic open stone wraparound balcony atop the brick town clocktower at sunny midday. Foreground: dark-inked carved stone balustrade and the edge of the arched tower doorway framing the breathtaking view. Midground: winding red-roof harbor lanes, the arched stone canal bridge, and the harbor pier far below where tiny strings of festive cream-and-gold paper lanterns stretch along the waterfront. Background: softer desaturated pastel-teal harbor bay, distant white Cape Wind headland, and bright cream clouds drifting across a serene sky. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_BrassGearKey` — Bánh răng đồng, chốt đồng dự phòng và chìa khóa lên dây cót cổ
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up on a warm timber clockmaker's workbench showing an intricate muted-brass escapement gear wheel, a gleaming tiny spare brass pivot pin, and a classic ornate brass winding key resting directly atop an open cream hand-inked clockwork diagram notebook, crisp dark-charcoal ink outlines, soft diagonal sunlight shaft — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Toàn cảnh Ban công Tháp + `@Hannah` nối mạch Tập 6 + Hồi 1: Leo bậc xoắn vào Xưởng đồng hồ
- **Tài nguyên `@`:** `@Set_TowerBalcony`, `@Hannah`, `@StudioSet`, `@Set_SpiralStaircase`, `@Leo`, `@Maya`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Sunlit Clocktower Opening Vista: Slow smooth 2D multiplane glide along @Set_TowerBalcony overlooking the red-roof harbor town and sunlit bay far below as warm noon clouds drift calmly overhead. Coastal wind & distant harbor seagulls, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP06): Medium shot of @Hannah smiling warmly at her desk: "Welcome back to Episode Seven! Carrying the missing clockmaker's notebook they found aboard the floating bookboat, Leo, Maya, and Arthur climb East Clocktower to restart the silent town bell before noon!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Reaching the Top Spiral Steps: Inside @Set_SpiralStaircase as diagonal sunbeams stream through narrow arched windows; @Arthur, @Leo, and @Maya climb the final curved stone steps catching their breath happily: "Only five steps left! Keep track of your footing on these worn stones."
  4. [36s-48s] [Transition: Direct cut to Leo holding the wrapped sketchbook at the top landing] Almost Noon Already: @Leo glances down at his watch then toward the arched oak workshop door: "It's eleven-fifteen already — we're running out of time if we want the bell ready for the noon test chime!"
  5. [48s-60s] [Exit Beat — Knocking & Swinging Open the Heavy Oak Workshop Door] Opening the Rooftop Door: @Arthur smiles turning the big brass latch on the arched oak door at the top of @Set_SpiralStaircase and pushes it wide open into a blaze of golden circular clockface sunlight as all three step inside. Heavy timber door creak, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, stone footsteps, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Bước vào Xưởng áp mái sau mặt đồng hồ khổng lồ (`@Set_ClockWorkshop`)
- **Tài nguyên `@`:** `@Set_ClockWorkshop`, `@Leo`, `@Maya`, `@Arthur`, `@Prop_BrassGearKey`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping straight through the oak door into @Set_ClockWorkshop] Behind the Giant Clockface: Sweeping 2D interior pan of @Set_ClockWorkshop as @Leo and @Maya look up in sheer awe at the giant frosted circular clockface window glowing softly behind motionless brass hands and dozens of hanging wall pendulums. Quiet ticking of small clocks, no speech.
  2. [12s-24s] [Transition: Smooth camera settle onto the timber workbench] Spreading Out the Restored Diagram: @Leo unwraps the brass-clasped notebook on the workbench beside @Prop_BrassGearKey while @Arthur inspects the hand-inked escapement chart behind his round glasses: "There it is! Thomas's exact calibration notes — look at tooth twelve on the main escapement wheel."
  3. [24s-36s] [Transition: Direct cut to Maya looking up at the silent upper rafters] Why the Great Chime Stopped: @Maya points upward toward the wooden loft ladder where the giant brass gears sit frozen in mid-turn: "Wait — if the diagram is right here, what caused the big bell mechanism to jam last week?"
  4. [36s-48s] [Transition: Direct cut to Arthur picking up brass calipers & oil can] Checking the Upper Mechanism: @Arthur places the calipers into his coat pocket smiling calmly: "When a small brass pivot pin bends even one millimeter, the whole pendulum locks safely so the gears don't break."
  5. [48s-60s] [Exit Beat — Climbing the Wooden Ladder Up to the Gear Gallery] Heading Up the Loft Ladder: @Arthur gestures upward toward the upper gear catwalk: "Bring the notebook up to the gear gallery — let's inspect tooth twelve together!" @Arthur climbs up the sturdy wooden ladder first as @Leo tucks the sketchbook under his arm and climbs right behind. Ladder footsteps, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Kiểm tra giàn bánh răng đồng và phát hiện chốt gãy (`@Set_GearGallery`)
- **Tài nguyên `@`:** `@Set_GearGallery`, `@Arthur`, `@Leo`, `@Maya`, `@Prop_BrassGearKey`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Climbing off the top ladder rungs onto @Set_GearGallery catwalk] Inside the Towering Brass Gears: Wide 2D multiplane view of @Set_GearGallery as @Arthur, @Leo, and @Maya step onto the timber catwalk surrounded by massive interlocking brass cogwheels beneath the great bronze bell. Wood creaks & subtle wind, no speech.
  2. [12s-24s] [Transition: Cut-in beside the stalled escapement wheel] Spotting the Worn Brass Pin: @Arthur shines a small hand lamp onto the central cogwheel hub and gently slides out a visibly bent tiny brass pin: "Aha! Right where the notebook warned — this brass pivot pin wore completely flat after sixty years."
  3. [24s-36s] [Transition: Direct cut to Leo reading the exact spec from Maya's backup notes] Checking the Exact Size: @Leo holds open the notebook sketching beside the wheel looking worried: "We need a three-millimeter solid brass pin to get this back up and running — does the workbench downstairs have a spare?"
  4. [36s-48s] [Transition: Direct cut to Arthur shaking his head ruefully] No Spare Pin in the Workshop: @Arthur glances down toward the workbench drawer with a thoughtful frown: "The last spare pin was used five years ago, and the hardware shop won't open until Monday."
  5. [48s-60s] [Exit Beat — Familiar Footsteps & Cheerful Call From the Workshop Door Below] Unexpected Arrival Downstairs: From below in @Set_ClockWorkshop, the heavy oak door swings open and @Chloe's cheerful voice calls up the ladder: "Hello up there! Anyone home in the clocktower?" Hearing her voice, @Maya peers smiling over the timber railing and starts climbing back down to greet her!

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, metallic clink & distant door creak, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Clara mang hộp đồ nghề Ngọn hải đăng tới cứu nguy (`@Set_ClockWorkshop`)
- **Tài nguyên `@`:** `@Set_ClockWorkshop`, `@Chloe`, `@Leo`, `@Maya`, `@Arthur`, `@Prop_BrassGearKey`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Climbing down the ladder to greet Clara inside @Set_ClockWorkshop] Clara Joins the Rooftop Team: @Leo, @Maya, and @Arthur step off the ladder into @Set_ClockWorkshop where @Chloe (Clara, carrying her neat canvas lighthouse restoration tool bag!) stands smiling beside the workbench: "Uncle Arthur! Leo and Maya! I heard down at the harbor that you found Thomas's gear notebook!"
  2. [12s-24s] [Transition: Direct cut to Arthur showing the bent brass pin] Explaining the Missing Piece: @Arthur holds up the worn little brass pin in his fingers: "We found the exact fault, Clara, though we're running out of time — we need a solid three-millimeter brass pin before noon."
  3. [24s-36s] [Transition: Match-cut onto Clara clicking open her canvas restoration kit] The Lighthouse Lens Spare Tin: @Chloe's face lights up as she opens a tidy metal tin from Cape Wind Lighthouse filled with gleaming marine brass fasteners: "Wait — Cape Wind Lighthouse uses the exact same antique brass lens pins! Look right here — three millimeters on the dot!"
  4. [36s-48s] [Transition: Crisp overhead insert of @Prop_BrassGearKey on the notebook] Perfect Match: Close-up of the gleaming spare brass pivot pin laid beside the ornate brass winding key (@Prop_BrassGearKey) atop the inked diagram — an identical fit! @Leo grins brightly: "Cape Wind Lighthouse saves the day twice in one season!"
  5. [48s-60s] [Exit Beat — Carrying the Spare Pin & Winding Key Straight Back Up the Ladder] Race Against Noon: @Arthur carefully picks up the spare brass pin and heavy brass winding key, glancing at the glowing clockface reading 11:52: "Eight minutes till noon — let's climb back up and get this grand bell back up and running!" All four head swiftly up the wooden ladder.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, metal tin click, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Khớp chốt bánh răng và đánh thức quả lắc khổng lồ (`@Set_GearGallery`)
- **Tài nguyên `@`:** `@Set_GearGallery`, `@Arthur`, `@Leo`, `@Maya`, `@Chloe`, `@Prop_BrassGearKey`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Arriving back onto @Set_GearGallery catwalk around the great wheel] Precision Installation: Tight focused shot around the giant brass gear hub as @Leo holds the open diagram steady while @Arthur carefully slides the gleaming spare brass pin into tooth twelve with steady 2D hands: "Easy does it... align tooth twelve right with the brass lever."
  2. [12s-24s] [Transition: Match-cut onto @Prop_BrassGearKey sliding into the winding shaft] Turning the Winding Key: Close-up of @Arthur and @Leo turning the heavy ornate brass winding key smoothly clockwise with a crisp metallic ratchet sound, releasing tension back into the great cables. Crisp ratchet clicks, no speech.
  3. [24s-36s] [Transition: Direct cut widening to the giant bronze pendulum below] Running Like Clockwork: @Arthur gives the massive brass pendulum a gentle steady nudge — TICK... TOCK... TICK... TOCK! Every interlocking gear wheel begins rotating smoothly in quiet harmony! @Maya beams amazed: "Listen to that steady rhythm — every single gear is running like clockwork!"
  4. [36s-48s] [Transition: Direct cut to Chloe glancing at her pocket watch smiling] Thirty Seconds to Noon: @Chloe grins holding up her pocket watch beside the big bronze bell overhead: "Twelve o'clock in thirty seconds! If our calibration is right, it'll chime at noon on the dot!"
  5. [48s-60s] [Exit Beat — Opening the Arched Wooden Balcony Door Together] Stepping Out Into Midday Sun: @Arthur pulls open the arched wooden door at the end of @Set_GearGallery flooding the catwalk with bright blue sky light: "Come out onto the balcony — you've got to hear this echo across the harbor!" All four walk out into the sunlight together.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, rhythmic steady tick-tock & ratchet clicks, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Tiếng chuông 12 giờ vang vọng cả thị trấn bến cảng (`@Set_TowerBalcony`)
- **Tài nguyên `@`:** `@Set_TowerBalcony`, `@Leo`, `@Maya`, `@Arthur`, `@Chloe`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping out through the arched tower door onto @Set_TowerBalcony] Midday Over Harbor Town: Wide breathtaking 2D shot as @Leo, @Maya, @Arthur, and @Chloe walk out to the carved stone balustrade of @Set_TowerBalcony overlooking the entire sunlit red-roof town, canal bridge, and turquoise harbor bay. Warm midday breeze, no speech.
  2. [12s-24s] [Transition: Cut briefly up to the bronze bell striking smoothly at 12:00] Twelve O'Clock On the Dot: The great bronze hammer swings cleanly against the bell — BOOOONG! A rich warm resonant chime rings across the valley as white seagulls lift happily into the pastel sky! @Arthur pumps his fist smiling broadly: "Twelve o'clock on the dot! All that careful work really paid off!"
  3. [24s-36s] [Transition: Cut down toward the sunny harbor promenade far below] Townspeople Cheering Below: Looking down from @Set_TowerBalcony over the canal bridge and harbor pier as tiny pastel townspeople pause on the cobblestones looking up toward the clocktower waving and clapping warmly. Cheerful distant applause & bell echo, no speech.
  4. [36s-48s] [Transition: Clean two-shot of Leo and Maya smiling along the stone railing] Hard Work Paying Off: @Maya snaps a crisp panorama of the sunlit harbor with her vintage camera while @Leo grins leaning on the balustrade: "Watching the whole town smile up at this tower — every single step up those spiral stairs paid off!"
  5. [48s-60s] [Exit Beat — Clara Pointing Down to the Paper Lanterns Along Harbor Pier] Spotting Tonight's Festival Preparations: @Chloe leans beside them pointing straight down toward the long waterfront pier where dozens of warm cream-and-gold paper lanterns are being strung between timber arches: "Look down at Harbor Pier — crews are already hanging the arches for tonight's Lantern Festival!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, warm resonant bronze bell chime, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Lời hẹn Lễ hội Đèn lồng (Cầu nối Tập kết `EP08`) và `@Hannah` chuyển chặng
- **Tài nguyên `@`:** `@Set_TowerBalcony`, `@Leo`, `@Maya`, `@Arthur`, `@Chloe`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-15s] [Entry Beat — Continuous along the sunlit tower balcony railing] Season 1 Bridge to Episode 8 (The Season Finale): @Chloe smiles warmly turning to @Leo, @Maya, and @Arthur: "Now that our town bell is back up and running, come down to the Harbor Boathouse before sunset — we saved four lanterns for all of us to paint together!"
  2. [15s-30s] [Transition: Direct cut to Leo and Maya smiling eagerly] Accepting the Finale Invitation: @Leo grins exchanging a bright glance with @Maya as @Arthur picks up his sketchbook heading toward the arched balcony door: "Painting lanterns with the whole crew at sunset? Lead the way down to the harbor!"
  3. [30s-45s] [Exit Beat — Graceful Pull-Back From the Chiming Clocktower Toward the Harbor Pier] Panoramic Pull-Back: Slow sweeping 2D multiplane pull-back drifting from @Set_TowerBalcony across sunlit red roofs straight toward the lantern-decorated Harbor Pier and calm turquoise bay beneath soft afternoon clouds. Gentle bell fade & breeze, no speech.
  4. [45s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling brightly at her desk in @StudioSet: "Everything ran like clockwork in Episode Seven! Now let's master six essential time and teamwork expressions, practice shadowing aloud, and take our quick quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 07 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. RUNNING OUT OF TIME`** | `/ˈrʌnɪŋ aʊt əv taɪm/` | `Having very little time left before a deadline (Sắp hết thời gian rồi)` — Hannah: `"Number one: running out of time. We're running out of time before the noon test chime!"`
2. **`2. KEEP TRACK OF`** | `/kiːp træk əv/` | `Pay close attention to something so you don't lose or miss it (Theo sát, chú ý giữ kỹ)` — Hannah: `"Number two: keep track of. Keep track of your footing on these worn stone steps."`
3. **`3. BACK UP AND RUNNING`** | `/bæk ʌp ənd ˈrʌnɪŋ/` | `Working smoothly again after breaking down (Hoạt động trơn tru trở lại sau khi hỏng)` — Hannah: `"Number three: back up and running. Let's get this grand bell back up and running!"`
4. **`4. LIKE CLOCKWORK`** | `/laɪk ˈklɑːkwɜːrk/` | `Smoothly, reliably, and exactly on schedule (Trơn tru chính xác như một cỗ máy đồng hồ)` — Hannah: `"Number four: like clockwork. Every single gear is running like clockwork!"`
5. **`5. ON THE DOT`** | `/ɑːn ðə dɑːt/` | `At the exact minute — not a second early or late (Đúng giờ không sai một giây)` — Hannah: `"Number five: on the dot. Twelve o'clock on the dot — listen to that bell!"`
6. **`6. PAY OFF`** | `/peɪ ɔːf/` | `Bring great rewards after hard effort (Đền đáp xứng đáng công sức bỏ ra)` — Hannah: `"Number six: pay off. All that careful work really paid off!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Leo` *(từ Block 01 Shot 4)*: `"We're running out of time if we want the bell ready for the noon test chime!"` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Arthur` *(từ Block 04 Shot 5)*: `"Let's climb back up and get this grand bell back up and running!"` → `Card_Shadow2` (`6s`).
3. `@Maya` *(từ Block 05 Shot 3)*: `"Every single gear is running like clockwork!"` → `Card_Shadow3` (`6s`).
4. `@Arthur` *(từ Block 06 Shot 2)*: `"Twelve o'clock on the dot! All that careful work really paid off!"` → `Card_Shadow4` (`6s`).
5. `@Leo` *(từ Block 06 Shot 4)*: `"Every single step up those spiral stairs paid off!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Quiz time! Let's check how closely you followed Episode Seven atop East Clocktower!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: Why had the giant town clock stopped chiming?"` · A) A bird built a nest in the bell · **B) A tiny brass pivot pin inside tooth twelve had worn flat and bent** · C) The tower lost electricity → `"Correct: B! One tiny bent brass pivot pin locked the entire wheel safely!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: Where did the exact three-millimeter spare brass pin come from?"` · **A) Clara's antique Cape Wind Lighthouse restoration kit** · B) A downtown bicycle store · C) Leo's backpack pocket → `"It's A! Clara's Cape Wind Lighthouse kit carried the exact same size!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: What does 'on the dot' mean?"` · A) Covered in small spots · B) About ten minutes late · **C) At the exact minute, right on schedule** → `"Yes, C — twelve o'clock on the dot!"`
- `Block10_Outro` (`10s`): `"Share your quiz score below, write a sentence using like clockwork, and click Episode Eight for our Grand Season One Finale at the Harbor Lantern Festival!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep07-the-clockmakers-rooftop --check-audio
python google-flow-stories/merge_10min.py ep07-the-clockmakers-rooftop
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Maya`, `@Arthur`, `@Set_ClockWorkshop`, `@Prop_BrassGearKey`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): on the right two-thirds, inside glowing sunlit @Set_ClockWorkshop directly behind the giant circular glass clockface, 2D cartoon @Arthur and @Leo fit a gleaming brass gear key (@Prop_BrassGearKey) while @Maya smiles holding the open clock notebook. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "RACE AGAINST NOON!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 07 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `88/100` ký tự):**
  `Learn English Through Story: The Clockmaker's Rooftop (EP 7, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 7): The Clockmaker's Rooftop, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 7: The Clockmaker's Rooftop! Climbing 120 spiral stone steps with Thomas's missing notebook from Episode 6, Leo, Maya, Arthur, and Clara race against noon to get the historic town bell running like clockwork before the Lantern Festival.

Lesson Chapters:
00:00 Intro & Act 1: Climbing the Spiral Clocktower Stairs
01:00 Act 2: Behind the Giant Sunlit Clockface
02:00 Act 3: Up in the Brass Gear Gallery
03:00 Act 4: Clara's Lighthouse Kit Saves the Day
04:00 Act 5: Winding the Great Wheel Back to Life
05:00 Act 6: Twelve O'Clock On the Dot Over Harbor Town
06:00 Act 7: Lanterns Below & Invite to the Season 1 Finale
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 8 (Finale)

6 Useful Time & Teamwork Expressions in Episode 7:
1. running out of time: having very little time left before a deadline
2. keep track of: pay close attention so you don't lose or miss something
3. back up and running: working smoothly again after breaking down
4. like clockwork: smoothly, reliably, and right on schedule
5. on the dot: at the exact minute, not a second late
6. pay off: bring wonderful rewards after hard effort

Watch the Grand Season 1 Finale next (Episode 8: The Harbor Lantern Festival)!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #EnglishIdioms #EnglishListening #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, time expressions english, animated english story, shadowing english, 10 minute english listening, everyday american english, b1 english story, opic practice, the clockmakers rooftop
```

- **Bình luận ghim:**
```text
Welcome to Episode 7 of Season 1 on OPIc Practice! Did you love how Clara's Cape Wind Lighthouse kit saved the clocktower bell? Share your quiz score (1/3, 2/3, or 3/3) and write a sentence with "like clockwork" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 07 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep07-the-clockmakers-rooftop/final-10min-youtube.mp4` và ảnh bìa `RACE AGAINST NOON!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 08 (`The Harbor Lantern Festival`)** + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 7 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Seven! Carrying the missing clockmaker's notebook they found aboard the floating bookboat, Leo, Maya, and Arthur climb East Clocktower to restart the silent town bell before noon!
Only five steps left! Keep track of your footing on these worn stones.
It's eleven-fifteen already — we're running out of time if we want the bell ready for the noon test chime!
There it is! Thomas's exact calibration notes — look at tooth twelve on the main escapement wheel.
Wait — if the diagram is right here, what caused the big bell mechanism to jam last week?
When a small brass pivot pin bends even one millimeter, the whole pendulum locks safely so the gears don't break.
Bring the notebook up to the gear gallery — let's inspect tooth twelve together!
Aha! Right where the notebook warned — this brass pivot pin wore completely flat after sixty years.
We need a three-millimeter solid brass pin to get this back up and running — does the workbench downstairs have a spare?
The last spare pin was used five years ago, and the hardware shop won't open until Monday.
Hello up there! Anyone home in the clocktower?
Uncle Arthur! Leo and Maya! I heard down at the harbor that you found Thomas's gear notebook!
We found the exact fault, Clara, though we're running out of time — we need a solid three-millimeter brass pin before noon.
Wait — Cape Wind Lighthouse uses the exact same antique brass lens pins! Look right here — three millimeters on the dot!
Cape Wind Lighthouse saves the day twice in one season!
Eight minutes till noon — let's climb back up and get this grand bell back up and running!
Easy does it... align tooth twelve right with the brass lever.
Listen to that steady rhythm — every single gear is running like clockwork!
Twelve o'clock in thirty seconds! If our calibration is right, it'll chime at noon on the dot!
Come out onto the balcony — you've got to hear this echo across the harbor!
Twelve o'clock on the dot! All that careful work really paid off!
Watching the whole town smile up at this tower — every single step up those spiral stairs paid off!
Look down at Harbor Pier — crews are already hanging the arches for tonight's Lantern Festival!
Now that our town bell is back up and running, come down to the Harbor Boathouse before sunset — we saved four lanterns for all of us to paint together!
Painting lanterns with the whole crew at sunset? Lead the way down to the harbor!
Everything ran like clockwork in Episode Seven! Now let's master six essential time and teamwork expressions, practice shadowing aloud, and take our quick quiz!
Number one: running out of time. We're running out of time before the noon test chime!
Number two: keep track of. Keep track of your footing on these worn stone steps.
Number three: back up and running. Let's get this grand bell back up and running!
Number four: like clockwork. Every single gear is running like clockwork!
Number five: on the dot. Twelve o'clock on the dot — listen to that bell!
Number six: pay off. All that careful work really paid off!
We're running out of time if we want the bell ready for the noon test chime!
Let's climb back up and get this grand bell back up and running!
Every single gear is running like clockwork!
Twelve o'clock on the dot! All that careful work really paid off!
Every single step up those spiral stairs paid off!
Quiz time! Let's check how closely you followed Episode Seven atop East Clocktower!
Question one: Why had the giant town clock stopped chiming?
Correct: B! One tiny bent brass pivot pin locked the entire wheel safely!
Question two: Where did the exact three-millimeter spare brass pin come from?
It's A! Clara's Cape Wind Lighthouse kit carried the exact same size!
Question three: What does on the dot mean?
Yes, C — twelve o'clock on the dot!
Share your quiz score below, write a sentence using like clockwork, and click Episode Eight for our Grand Season One Finale at the Harbor Lantern Festival!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 7! Mang theo cuốn sổ thợ đồng hồ thất lạc vừa tìm thấy trên thuyền sách nổi, Leo, Maya và bác Arthur leo lên Tháp Đồng Hồ Đông để khởi động lại tiếng chuông thị trấn trước giữa trưa!
Chỉ còn năm bậc nữa thôi! Chú ý giữ chắc bước chân trên những bậc đá mòn này nhé.
Đã mười một giờ mười lăm rồi, chúng ta sắp hết thời gian nếu muốn chuông kịp đổ thử vào giữa trưa!
Đây rồi! Chính xác là ghi chú cân chỉnh của bác Thomas, nhìn răng số mười hai trên bánh xe hồi chính kìa.
Khoan đã, nếu bản vẽ đã có ngay đây, điều gì khiến bộ máy chuông lớn bị kẹt tuần trước ạ?
Khi một chiếc chốt trục bằng đồng nhỏ cong đi dù chỉ một mi-li-mét, toàn bộ quả lắc sẽ tự khóa an toàn để tránh gãy bánh răng.
Mang cuốn sổ lên giàn bánh răng nào, cùng kiểm tra răng số mười hai nhé!
À ha! Đúng ngay chỗ cuốn sổ cảnh báo, chiếc chốt trục đồng này đã mòn phẳng hoàn toàn sau sáu mươi năm.
Chúng ta cần một chiếc chốt đồng đặc ba mi-li-mét để bộ máy chạy trơn tru trở lại, bàn đồ nghề dưới kia có cái dự phòng nào không ạ?
Chiếc chốt dự phòng cuối cùng đã dùng cách đây năm năm rồi, mà tiệm kim khí thì thứ Hai mới mở cửa.
Xin chào trên đó! Có ai ở trên tháp đồng hồ không ạ?
Chú Arthur! Leo và Maya! Dưới bến cảng mọi người đồn rằng hai bạn đã tìm thấy cuốn sổ bánh răng của bác Thomas!
Chúng ta tìm ra đúng lỗi rồi Clara ạ, nhưng sắp hết giờ mất rồi, chú cần một chiếc chốt đồng đặc ba mi-li-mét trước mười hai giờ trưa.
Khoan đã, Ngọn hải đăng Cape Wind dùng đúng loại chốt đồng thấu kính cổ này luôn! Nhìn đây này, chuẩn ba mi-li-mét không sai một ly!
Ngọn hải đăng Cape Wind cứu nguy tận hai lần trong cùng một mùa luôn!
Còn tám phút nữa tới giữa trưa, mau trèo lên lại để chiếc chuông lớn hoạt động trở lại nào!
Thật nhẹ tay nhé... căn thẳng răng số mười hai khớp ngay với cần đồng.
Lắng nghe nhịp tích tắc đều đặn kia xem, từng chiếc bánh răng đang chạy trơn tru như một cỗ máy đồng hồ!
Ba mươi giây nữa tới mười hai giờ! Nếu chúng ta căn chuẩn, chuông sẽ đổ đúng mười hai giờ không sai một giây!
Ra ngoài ban công đi nào, các bạn nhất định phải nghe âm vang này dội khắp bến cảng!
Đúng mười hai giờ không sai một giây! Toàn bộ công sức tỉ mỉ thực sự đã được đền đáp xứng đáng!
Nhìn cả thị trấn mỉm cười ngước lên tòa tháp này, từng bước leo lên cầu thang xoắn đó thật quá xứng đáng!
Nhìn xuống Cầu cảng kia kìa, các đội tình nguyện đã bắt đầu treo cổng đèn cho Lễ hội Đèn lồng tối nay rồi!
Giờ tiếng chuông thị trấn đã hoạt động trở lại, trước hoàng hôn mọi người xuống Nhà thuyền Bến cảng nhé, cháu đã giữ riêng bốn chiếc đèn lồng để cả nhóm cùng vẽ!
Cùng cả nhóm vẽ đèn lồng lúc hoàng hôn sao? Dẫn đường xuống bến cảng thôi!
Mọi thứ ở Tập 7 diễn ra trơn tru như đồng hồ phải không bạn? Giờ hãy nắm vững sáu cụm từ rất hay về thời gian và làm việc nhóm, luyện đọc Shadowing và làm bài đố vui nhanh nhé!
Số một: running out of time, sắp hết thời gian. Chúng ta sắp hết thời gian trước giờ thử chuông trưa!
Số hai: keep track of, chú ý theo sát. Chú ý giữ chắc bước chân trên những bậc đá mòn này nhé.
Số ba: back up and running, hoạt động trở lại bình thường. Hãy giúp chiếc chuông lớn hoạt động trở lại nào!
Số bốn: like clockwork, trơn tru chính xác như đồng hồ. Từng chiếc bánh răng đang chạy đều như đồng hồ!
Số năm: on the dot, đúng giờ từng giây. Đúng mười hai giờ không sai một giây, nghe tiếng chuông kìa!
Số sáu: pay off, được đền đáp xứng đáng. Toàn bộ công sức tỉ mỉ đã được đền đáp xứng đáng!
Chúng ta sắp hết thời gian nếu muốn chuông kịp đổ thử vào giữa trưa!
Mau trèo lên lại để chiếc chuông lớn hoạt động trở lại nào!
Từng chiếc bánh răng đang chạy trơn tru như một cỗ máy đồng hồ!
Đúng mười hai giờ không sai một giây! Toàn bộ công sức tỉ mỉ thực sự đã được đền đáp xứng đáng!
Từng bước chân leo cầu thang xoắn đó thật xứng đáng!
Đến giờ đố vui rồi! Hãy kiểm tra xem bạn theo dõi Tập 7 trên đỉnh Tháp Đồng Hồ Đông kỹ đến đâu nhé!
Câu hỏi một: Vì sao chiếc đồng hồ thị trấn khổng lồ ngừng đổ chuông?
Đáp án đúng là B! Một chiếc chốt trục đồng nhỏ bên trong răng số mười hai bị mòn và cong làm bánh xe tự khóa!
Câu hỏi hai: Chiếc chốt đồng dự phòng chuẩn ba mi-li-mét lấy từ đâu ra?
Đó là đáp án A! Hộp đồ nghề trùng tu Ngọn hải đăng Cape Wind cổ của Clara có đúng kích cỡ đó!
Câu hỏi ba: Cụm từ on the dot có nghĩa là gì?
Đúng rồi, đáp án C: đúng chính xác từng phút không lệch một giây!
Hãy chia sẻ điểm đố vui bên dưới, đặt một câu với cụm like clockwork và bấm sang Tập 8 đón xem Tập kết Mùa 1 tại Lễ hội Đèn lồng Bến cảng nhé!
```
