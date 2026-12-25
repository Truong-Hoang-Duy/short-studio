# EP04: Echoes of Redwood Lake (Đêm cắm trại dưới rừng tùng và hồ sao đêm) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 4)

> **Tệp kịch bản sản xuất độc lập — Tập 04 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi nối bước chân thực tế dọc tuyến đi bộ đường dài (**Qua cầu gỗ rừng tùng → Bước xuống bờ suối chụp hươu → Leo dốc lên Mỏm đá Granite → Đi đường dốc chữ chi xuống Bến thuyền Hồ Gương → Dọc bờ cuội sang Bãi cắm trại → Bước ra bến ngắm Dải Ngân Hà → Bình minh thu lều lên đường**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1 (8 tập):** Mang đúng **chiếc la bàn đồng cổ bác Arthur tặng cuối Tập 03**, `@Leo` và `@Maya` hội ngộ cùng **Clara (`@Chloe`)** tại Hồ Gương → Cuối tập trước cơn mưa chiều, Clara giới thiệu tiệm bánh đêm huyền thoại ở phố cổ bến cảng trên tuyến xe buýt về (nối thẳng sang **Tập 05: The Rainy Night Bakery**!).

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP04` *(Mùa 1 · Tập 4 — nối tiếp `EP03` và `EP01`, mở cầu nối sang `EP05`)*
- **Chủ đề tiếng Anh:** Dã ngoại cắm trại, miêu tả thiên nhiên, bình tĩnh tìm phương hướng và trò chuyện bên lửa trại (`B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 5 đại cảnh + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 5 đại cảnh 2D nối liền tuyến đi bộ (`@Set1` → `@Set5`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Chloe` *(Clara — tình nguyện viên Kiểm lâm Vườn Quốc gia)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 6 tài nguyên thiên nhiên dưới đây:**

### Đại cảnh 1: `@Set_RedwoodForest` — Rừng tùng cổ thụ chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: inside a majestic giant Redwood national park forest. Foreground: dark-inked lush sage-green fern fronds, mossy fallen logs, and a neat rustic timber footbridge crossing a clear pastel-blue forest creek. Midground: towering warm terracotta-brown redwood tree trunks rising tall with delicate vertical ink bark lines. Background: softer desaturated misty pale-mint forest layers pierced by delicate flat diagonal pastel-gold sunbeams. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 2: `@Set_CanyonOverlook` — Mỏm đá cao nhìn toàn cảnh thung lũng rừng và hồ chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: panoramic granite rocky overlook high above a sweeping wilderness valley. Foreground: dark-inked warm gray granite boulders, delicate ochre wildflowers, and silhouetted pine boughs framing the cliff edge. Midground: layered undulating ridges of muted sage and pine-green forest descending into the valley. Background: a serene pastel turquoise alpine lake nestled far below softer desaturated slate-blue mountain peaks beneath a clear pale-blue sky with gently drifting cream clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 3: `@Set_MirrorLake` — Bến thuyền gỗ bên Hồ Gương phẳng lặng chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a serene mirror-still alpine lake at golden sunset. Foreground: dark-inked weathered wooden plank dock with a charming wooden rowboat moored beside a piling topped with a warm butter-yellow lantern. Midground: glassy flat-shaded pastel lake surface mirroring pine trees and distant peaks cleanly upside down. Background: softer desaturated pine silhouettes beneath layered dusty-coral, soft peach, and muted lavender sunset sky bands. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_LakesideCamp` — Lều vải và bếp lửa trại giờ chạng vạng chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a cozy lakeshore campsite at calm twilight. Foreground: dark-inked ring of river stones holding stylized warm apricot-and-amber campfire flames, smooth cedar log seats, and a dusty-blue enamel kettle over a neat grate. Midground: a warm cream triangular canvas tent glowing softly golden inside beneath tall inked pine trees. Background: softer desaturated calm indigo lake water and muted plum-violet twilight ridges. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 5: `@Set_StarryNightLake` — Bầu trời sao Dải Ngân Hà soi bóng Hồ Gương chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a breathtaking storybook night sky with a hand-painted pastel periwinkle-and-cream Milky Way ribbon and crisp tiny white stars arching over an alpine mirror lake. Foreground: dark-indigo inked pine shoreline framing the wooden rowboat holding one warm honey-yellow lantern. Midground: calm deep-slate mirror lake reflecting the Milky Way ribbon and crisp stars cleanly on the water. Background: softer desaturated twilight mountain peak silhouettes. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_CompassMap` — Chiếc la bàn đồng cổ bác Arthur tặng đặt trên bản đồ giấy
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up of a round antique muted-brass hinged pocket compass with a crisp terracotta-red and cream arrow needle open atop a folded cream-and-sage topographic hiking trail map resting on a mossy granite rock, clean dark-charcoal ink outlines, sharp focus — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable brand text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Mở màn Hồ Sao Đêm + `@Hannah` nối mạch từ Tập 3 + Hồi 1: Vào rừng cổ thụ
- **Tài nguyên `@`:** `@Set_StarryNightLake`, `@Hannah`, `@StudioSet`, `@Set_RedwoodForest`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Storybook Starry Lake 2D Parallax Teaser: Slow smooth multiplane glide across @Set_StarryNightLake showing the lantern-lit wooden rowboat and pastel Milky Way reflected cleanly on still water. Night breeze, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP03): Medium shot of @Hannah smiling warmly at her desk: "Welcome back to Episode Four! Carrying the antique brass compass Arthur gifted them last episode, Leo and Maya unplug inside giant Redwood forest on their way to Mirror Lake!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Entering the Giant Redwoods: Downward 2D parallax tilt along colossal redwood trunks inside @Set_RedwoodForest settling onto the wooden footbridge as @Leo and @Maya cross wearing camping daypacks: "Standing beneath three-hundred-foot redwoods makes every work email feel tiny."
  4. [36s-48s] [Transition: Side-tracking shot continuing past sage ferns] Unplugging for the Weekend: @Maya walks happily through diagonal sunbeams glancing ahead along the creek trail: "Best decision ever to unplug for the weekend. Mirror Lake Camp should be three miles east along Creek Trail."
  5. [48s-60s] [Exit Beat — Stepping Off Trail Down Through the Ferns] Spotting Wildlife by the Creek: Two charming flat-shaded deer step beside the babbling creek downstream; @Maya whispers lifting her vintage camera, and both step carefully off the main dirt trail down through tall sage ferns toward the water: "Shh — look by the creek! Let's step down closer for just one shot!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, creek water & birdsong, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Lạc khỏi lối mòn và dùng chiếc la bàn bác Arthur tặng (`@Set_RedwoodForest`)
- **Tài nguyên `@`:** `@Set_RedwoodForest`, `@Leo`, `@Maya`, `@Prop_CompassMap`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Emerging from the deep ferns after taking the deer photo] Deep Forest Fork: @Maya lowers her camera with a happy click as both step out of the tall ferns into an unfamiliar unmarked mossy fork deep inside @Set_RedwoodForest where afternoon shadows stretch long. Quiet forest breeze, no speech.
  2. [12s-24s] [Transition: Camera settles as Leo stops beside a mossy boulder] Realizing They Wandered Off Trail: @Leo looks left and right down both unmarked paths with furrowed eyebrows while @Maya checks the tree trunks: "Hold on, Maya. I haven't seen a wooden trail marker in twenty minutes. I think we wandered off the main trail chasing that deer photo."
  3. [24s-36s] [Transition: Clean direct cut to Maya tapping her phone] Dead Battery & Damp Paper Map: @Maya holds up her 2D phone showing a small red empty-battery icon fading dark: "My phone battery just died in the cold, and yours is back in the car! Good thing you packed a paper map."
  4. [36s-48s] [Transition: Match-cut onto the mossy rock as Leo unfolds map & compass] Pulling Out Arthur's Brass Compass: Crisp overhead insert of @Prop_CompassMap open on the boulder — a pale water smudge covers one paper corner while the terracotta-red needle points steadily north: "Part of the creek junction got smudged with water, though the brass compass Arthur gave us never runs out of battery."
  5. [48s-60s] [Exit Beat — Folding the Map & Starting Uphill Toward the Ridge] Smart Wilderness Strategy: @Maya points upward through a sunlit canopy gap toward a rocky granite ridge: "Rule number one: stay calm and climb to higher ground so we can get our bearings before sunset!" @Leo folds the map nodding decisively, and both start hiking briskly uphill along the rocky slope.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, brass lid click & map rustle, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Mỏm đá toàn cảnh và định vị Hồ Gương (`@Set_CanyonOverlook`)
- **Tài nguyên `@`:** `@Set_CanyonOverlook`, `@Leo`, `@Maya`, `@Prop_CompassMap`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-14s] [Entry Beat — Climbing over the final mossy boulders onto @Set_CanyonOverlook] Sweeping Canyon Overlook Reveal: Dramatic upward 2D crane rise behind @Leo and @Maya stepping out from the pine slope onto @Set_CanyonOverlook — endless sage pine ridges and a bright pastel turquoise lake unfold far beneath alpine peaks! High-ridge breeze, no speech.
  2. [14s-26s] [Transition: Direct cut to Maya catching her breath smiling] Awe at the Panorama: Medium close-up of @Maya shielding her smiling dot eyes against golden sunset light: "Whoa... Getting slightly lost led us to the best view in the entire national park!"
  3. [26s-38s] [Transition: Match-cut down to Leo holding @Prop_CompassMap level] Reading the Terrain with the Compass: Crisp cutaway of @Prop_CompassMap aligned with the valley below, tilting up as @Leo points toward the turquoise cove and wooden pier: "Now we have our bearings! The sun is setting due west, which means that turquoise water due east is Mirror Lake — and look, there's the ranger dock!"
  4. [38s-50s] [Transition: Direct cut panning along the sunlit zigzag path] Spotting the Switchback Trail: @Maya points enthusiastically down a clear dirt switchback winding through the pines toward the shore: "And that ridge trail right below us connects straight down to the lakeshore in thirty minutes."
  5. [50s-60s] [Exit Beat — Hiking Cheerfully Down the Switchback Toward the Lake] Heading Downhill: Wide 2D multiplane shot watching @Leo and @Maya step onto the switchback path and hike steadily downhill through wildflowers toward the shimmering Mirror Lake pier below. Crisp gravel footsteps, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Hội ngộ Clara tại Bến thuyền gỗ Hồ Gương (`@Set_MirrorLake`)
- **Tài nguyên `@`:** `@Set_MirrorLake`, `@Chloe`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-13s] [Entry Beat — Emerging from the lower pine switchback straight onto @Set_MirrorLake dock] Symmetrical Mirror Lake Arrival: Wide 2D multiplane shot as @Leo and @Maya walk out from the pine shoreline onto the weathered wooden dock planks of @Set_MirrorLake where glass-still water reflects coral sunset clouds cleanly upside down. Hollow dock footsteps & water lap, no speech.
  2. [13s-25s] [Transition: Smooth camera settle onto Clara lighting the yellow pier lantern] Reuniting with Clara from Episode 1: On the dock, @Chloe (Clara, navy field jacket with small sage park ranger patch) lights the dock lantern and turns waving happily: "Evening, hikers! Leo and Maya — I knew my uncle Arthur's compass would bring you right down to my ranger dock!"
  3. [25s-38s] [Transition: Clean direct cut preserving eyeline] Sharing Their Detour Story: @Leo laughs lifting the antique brass compass proudly while @Maya smiles beside him: "Guilty as charged! We took an unplanned detour up Granite Overlook after our phone died, though Arthur's brass compass brought us right down."
  4. [38s-50s] [Transition: Direct cut to Clara against the pastel sunset lake] Ranger Clara's Approval: @Chloe nods proudly with a warm welcoming smile: "Smart move climbing to the overlook to get your bearings! Most visitors panic when GPS fails, yet a map and compass never let you down."
  5. [50s-60s] [Exit Beat — Pointing Along the Pebbled Cove & Walking to Camp] Pointing to the Best Shoreline Spot: @Chloe gestures along the peaceful pine-lined cove right beside the dock: "Your lakeside site is right under those pines — pitch your tent before dark, because tonight's clear sky is going to put on a show!" @Leo and @Maya wave thanks and walk off the wooden dock right along the pebbled shoreline toward the pines.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Dựng lều và nhóm lửa trại bên hồ giờ chạng vạng (`@Set_LakesideCamp`)
- **Tài nguyên `@`:** `@Set_LakesideCamp`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-13s] [Entry Beat — Walking along the pebbled cove straight into @Set_LakesideCamp] Setting Up Camp at Twilight: Wide 2D shot as @Leo and @Maya arrive under the tall shoreline pines of @Set_LakesideCamp, drop their daypacks beside the stone fire ring, and unroll their cream canvas tent as twilight deepens. Quiet lake lap & rustling canvas, no speech.
  2. [13s-25s] [Transition: Smooth cut-in to finished tent & kindling] Pitching Camp Like Pros: @Leo taps the final wooden tent peg firmly into the ground while @Maya stacks dry kindling in the stone ring; @Leo dusts off his hands grinning: "Tent is pitched and tight! Not bad for two city designers without internet."
  3. [25s-38s] [Transition: Match-cut onto the stone ring now glowing with warm flames] Crackling Campfire & Kettle: Cozy close-up of warm apricot-and-amber 2D campfire flames dancing beneath the dusty-blue enamel kettle puffing gentle cream steam curls. Crisp firewood crackle, no speech.
  4. [38s-50s] [Transition: Pull-back to cedar log seats by the fire] Warming Hands by the Fire: @Leo and @Maya sit peacefully holding warm tin mugs as night settles calmly over the lake; @Maya exhales happily: "Listen to that quiet... Just crackling firewood and water lapping against the shore."
  5. [50s-60s] [Exit Beat — Switching Off Flashlight & Stepping Back Out Toward the Pier] First Stars Emerging Overhead: @Leo tilts his head upward as first crisp white stars twinkle above the pines: "Maya... turn off the camp flashlight for a second and let's walk down to the pier!" @Maya clicks off the camp lantern and both stand up walking down the short path toward the dark lake dock.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, crackling fire, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Bầu trời sao Dải Ngân Hà soi bóng Hồ Gương (`@Set_StarryNightLake`)
- **Tài nguyên `@`:** `@Set_StarryNightLake`, `@Set_MirrorLake`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-14s] [Entry Beat — Stepping onto the dark wooden pier as the Milky Way unfolds] The Milky Way Arching Over Mirror Lake: Slow vertical 2D pan across @Set_StarryNightLake revealing crisp white stars and the hand-painted pastel Milky Way arching overhead and mirrored identically on the glass-still lake below! Quiet night breeze, no speech.
  2. [14s-26s] [Transition: Camera settles onto Leo and Maya on the pier beside one soft lantern] Speechless Beneath the Stars: Medium two-shot looking up in wonder as @Maya whispers happily while @Leo listens smiling silently: "I have lived in the city my whole life, and I have never seen the Milky Way reflected on water like this."
  3. [26s-38s] [Transition: Smooth cut-in to Maya setting her camera on a travel tripod] Taking the Night Photo: Crisp close-up of @Maya placing her vintage illustrated camera on a small tripod along the pier planks facing the starry reflection beside the rowboat, pressing the shutter gently. Soft click, no speech.
  4. [38s-50s] [Transition: Clean direct cut to Leo in soft lantern glow] Leo's Quiet Insight: @Leo smiles warmly looking from the starry sky toward @Maya: "Funny thing is, if our phone battery hadn't died today, we probably would have spent half the evening scrolling instead of looking up."
  5. [50s-60s] [Exit Beat — Shooting Star & Serene Night Fade Into Morning] A Shooting Star Across the Peaks: Symmetrical wide shot of @Set_StarryNightLake as a bright cream shooting star arcs smoothly across the sky and mirrors on the calm water below, holding peacefully as night softens toward dawn. No speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Bình minh Hồ Gương + Cầu nối sang Tập 05 (`The Rainy Night Bakery`) và Chuyển Chặng
- **Tài nguyên `@`:** `@Set_MirrorLake`, `@Set_LakesideCamp`, `@Leo`, `@Maya`, `@Chloe`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-14s] [Entry Beat — Pastel morning sunrise over the same pier & cove] Morning Sunrise Over Mirror Lake: Serene wide shot of @Set_MirrorLake at golden apricot sunrise as the wooden rowboat bobs gently on turquoise ripples while morning birdsong rises; @Leo and @Maya pack their tent by @Set_LakesideCamp sipping warm morning coffee: "Next time life gets overwhelming, we know exactly where to unplug and reset."
  2. [14s-30s] [Transition: Smooth pan as Ranger Clara walks up to see them off with backpacks on] Season 1 Bridge to Episode 5 (The Rainy Night Bakery): @Chloe walks up smiling warmly and hands @Maya a small hand-drawn map card as gray rain clouds gather on the distant western ridge: "Rain is rolling in tonight! If your coastal bus gets delayed in Old Port Town, duck into Harbor Lane Bakery — the old baker stays open past midnight!"
  3. [30s-45s] [Exit Beat — Shouldering Daypacks & Walking Up the Trailhead Home] Accepting the Tip: @Leo laughs slinging on his pack beside @Maya as they wave goodbye to @Chloe and head up the sunlit trailhead: "Fresh sourdough on a rainy night? Count us in!" Wide graceful pull-back over Mirror Lake and the towering Redwoods.
  4. [45s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling warmly at her desk in @StudioSet: "What an unforgettable Redwood adventure! Now let's review six great everyday expressions from Episode Four, practice speaking aloud, and take our quick quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, morning birdsong, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 04 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. UNPLUG (FOR THE WEEKEND)`** | `/ˌʌnˈplʌɡ/` | `Take a break from phones, computers, and work stress (Tạm rời xa màn hình để nghỉ ngơi)` — Hannah: `"Number one: unplug for the weekend. Best decision ever to unplug for the weekend!"`
2. **`2. WANDER OFF THE TRAIL`** | `/ˈwɑːndər ɔːf ðə treɪl/` | `Accidentally walk away from the marked path (Đi lạc khỏi lối mòn chính)` — Hannah: `"Number two: wander off the trail. I think we wandered off the main trail."`
3. **`3. GET OUR BEARINGS`** | `/ɡet aʊər ˈberɪŋz/` | `Figure out our exact direction and position (Xác định lại phương hướng)` — Hannah: `"Number three: get our bearings. Climb higher so we can get our bearings!"`
4. **`4. NEVER LET YOU DOWN`** | `/ˈnevər let juː daʊn/` | `Always reliable; never fail or disappoint you (Không bao giờ làm bạn thất vọng)` — Hannah: `"Number four: never let you down. A map and compass never let you down."`
5. **`5. PITCH A TENT`** | `/pɪtʃ ə tent/` | `Set up a camping tent securely outdoors (Dựng lều cắm trại)` — Hannah: `"Number five: pitch a tent. Pitch your tent before dark by the lakeshore."`
6. **`6. PUT ON A SHOW`** | `/pʊt ɑːn ə ʃoʊ/` | `Give an amazing visual display — like stars or sunset (Trình diễn một khung cảnh mãn nhãn)` — Hannah: `"Number six: put on a show. Tonight's starry sky is going to put on a show!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Maya` *(từ Block 01 Shot 4)*: `"Best decision ever to unplug for the weekend."` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Leo` *(từ Block 02 Shot 2)*: `"I think we wandered off the main trail chasing that deer photo."` → `Card_Shadow2` (`6s`).
3. `@Maya` *(từ Block 02 Shot 5)*: `"Rule number one: stay calm and climb to higher ground so we can get our bearings before sunset!"` → `Card_Shadow3` (`6s`).
4. `@Chloe` *(từ Block 04 Shot 4)*: `"A map and compass never let you down."` → `Card_Shadow4` (`6s`).
5. `@Chloe` *(từ Block 04 Shot 5)*: `"Pitch your tent before dark, because tonight's clear sky is going to put on a show!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Quiz time! Let's check how well you remember Episode Four at Redwood Mirror Lake!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: How did Leo and Maya accidentally wander off the main trail?"` · A) Running from a rainstorm · **B) They stepped closer to a creek clearing to photograph two wild deer** · C) Followed the wrong bus → `"Correct: B! Following those two wild deer by the creek!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: What smart step did they take when Maya's phone battery died?"` · **A) They climbed to Granite Overlook and used Arthur's brass compass to get their bearings** · B) They shouted in the dark · C) They walked in circles → `"It's A! Higher ground plus Arthur's reliable brass compass!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: What does 'unplug for the weekend' mean?"` · A) Fix a broken power outlet · **B) Take a break from phones, screens, and work stress** · C) Sell your laptop → `"Yes, B — stepping away from screens to recharge in nature!"`
- `Block10_Outro` (`10s`): `"Drop your quiz score below, write a sentence using unplug, and click Episode Five to step inside the Rainy Night Bakery with Leo and Maya!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep04-lost-in-redwood-canyon --check-audio
python google-flow-stories/merge_10min.py ep04-lost-in-redwood-canyon
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Maya`, `@Set_StarryNightLake`, `@Prop_CompassMap`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): in the crisp storybook background, @Set_StarryNightLake reflects tiny white stars and the pastel Milky Way ribbon beside a softly glowing cream tent; in the right foreground, 2D cartoon @Leo holds up open brass @Prop_CompassMap beside @Maya looking up amazed at the starry sky. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "NO PHONE SIGNAL!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 04 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `85/100` ký tự):**
  `Learn English Through Story: Echoes of Redwood Lake (EP 4, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 4): Echoes of Redwood Lake, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 4: Echoes of Redwood Lake! Carrying the antique brass compass Arthur gifted them in Episode 3, Leo and Maya unplug inside giant Redwood forest, navigate without phone signal, and reunite with Ranger Clara under a starry Milky Way sky at Mirror Lake.

Lesson Chapters:
00:00 Intro & Act 1: Entering the Giant Redwoods
01:00 Act 2: Off the Trail with Arthur's Brass Compass
02:00 Act 3: Granite Canyon Overlook & Finding Mirror Lake
03:00 Act 4: Reuniting with Ranger Clara at the Dock
04:00 Act 5: Pitching Tent & Campfire at Twilight
05:00 Act 6: The Milky Way Reflected on Mirror Lake
06:00 Act 7: Morning Sunrise & Invite to Episode 5
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 5

6 Outdoor & Everyday English Expressions in Episode 4:
1. unplug (for the weekend): take a break from phones, computers, and work
2. wander off the trail: accidentally walk away from the marked path
3. get our bearings: figure out our exact direction and position
4. never let you down: always reliable and trustworthy
5. pitch a tent: set up a camping tent outdoors
6. put on a show: display an amazing natural spectacle

Watch Episode 5 next (The Rainy Night Bakery) in our Season 1 Playlist!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #EnglishListening #NationalPark #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, camping and outdoor english, national park story english, shadowing english, 10 minute english listening, everyday american english, b1 english story, opic practice, echoes of redwood lake
```

- **Bình luận ghim:**
```text
Welcome to Episode 4 of Season 1 on OPIc Practice! Have you ever camped under a starry sky without phone signal? Drop your quiz score (1/3, 2/3, or 3/3) and write a sentence with "unplug" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 04 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep04-lost-in-redwood-canyon/final-10min-youtube.mp4` và ảnh bìa `NO PHONE SIGNAL!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 05 (`The Rainy Night Bakery`)** + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 4 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Four! Carrying the antique brass compass Arthur gifted them last episode, Leo and Maya unplug inside giant Redwood forest on their way to Mirror Lake!
Standing beneath three-hundred-foot redwoods makes every work email feel tiny.
Best decision ever to unplug for the weekend. Mirror Lake Camp should be three miles east along Creek Trail.
Shh — look by the creek! Let's step down closer for just one shot!
Hold on, Maya. I haven't seen a wooden trail marker in twenty minutes. I think we wandered off the main trail chasing that deer photo.
My phone battery just died in the cold, and yours is back in the car! Good thing you packed a paper map.
Part of the creek junction got smudged with water, though the brass compass Arthur gave us never runs out of battery.
Rule number one: stay calm and climb to higher ground so we can get our bearings before sunset!
Whoa... Getting slightly lost led us to the best view in the entire national park!
Now we have our bearings! The sun is setting due west, which means that turquoise water due east is Mirror Lake — and look, there's the ranger dock!
And that ridge trail right below us connects straight down to the lakeshore in thirty minutes.
Evening, hikers! Leo and Maya — I knew my uncle Arthur's compass would bring you right down to my ranger dock!
Guilty as charged! We took an unplanned detour up Granite Overlook after our phone died, though Arthur's brass compass brought us right down.
Smart move climbing to the overlook to get your bearings! Most visitors panic when GPS fails, yet a map and compass never let you down.
Your lakeside site is right under those pines — pitch your tent before dark, because tonight's clear sky is going to put on a show!
Tent is pitched and tight! Not bad for two city designers without internet.
Listen to that quiet... Just crackling firewood and water lapping against the shore.
Maya... turn off the camp flashlight for a second and let's walk down to the pier!
I have lived in the city my whole life, and I have never seen the Milky Way reflected on water like this.
Funny thing is, if our phone battery hadn't died today, we probably would have spent half the evening scrolling instead of looking up.
Next time life gets overwhelming, we know exactly where to unplug and reset.
Rain is rolling in tonight! If your coastal bus gets delayed in Old Port Town, duck into Harbor Lane Bakery — the old baker stays open past midnight!
Fresh sourdough on a rainy night? Count us in!
What an unforgettable Redwood adventure! Now let's review six great everyday expressions from Episode Four, practice speaking aloud, and take our quick quiz!
Number one: unplug for the weekend. Best decision ever to unplug for the weekend!
Number two: wander off the trail. I think we wandered off the main trail.
Number three: get our bearings. Climb higher so we can get our bearings!
Number four: never let you down. A map and compass never let you down.
Number five: pitch a tent. Pitch your tent before dark by the lakeshore.
Number six: put on a show. Tonight's starry sky is going to put on a show!
Best decision ever to unplug for the weekend.
I think we wandered off the main trail chasing that deer photo.
Rule number one: stay calm and climb to higher ground so we can get our bearings before sunset!
A map and compass never let you down.
Pitch your tent before dark, because tonight's clear sky is going to put on a show!
Quiz time! Let's check how well you remember Episode Four at Redwood Mirror Lake!
Question one: How did Leo and Maya accidentally wander off the main trail?
Correct: B! Following those two wild deer by the creek!
Question two: What smart step did they take when Maya's phone battery died?
It's A! Higher ground plus Arthur's reliable brass compass!
Question three: What does unplug for the weekend mean?
Yes, B — stepping away from screens to recharge in nature!
Drop your quiz score below, write a sentence using unplug, and click Episode Five to step inside the Rainy Night Bakery with Leo and Maya!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 4! Mang theo chiếc la bàn đồng cổ bác Arthur tặng ở tập trước, Leo và Maya tạm rời xa màn hình tiến vào rừng tùng cổ thụ trên đường tới Hồ Gương!
Đứng dưới những thân cây tùng cao gần trăm mét khiến mọi email công việc bỗng trở nên nhỏ bé.
Tạm rời xa màn hình dịp cuối tuần đúng là quyết định sáng suốt nhất. Khu trại Hồ Gương chắc cách ba dặm về hướng đông dọc Đường mòn Bên Suối.
Suỵt, nhìn bên bờ suối kìa! Hãy bước xuống gần hơn một chút để chụp đúng một tấm thôi nhé!
Khoan đã, Maya. Hai mươi phút rồi mình chưa thấy cọc gỗ chỉ đường nào cả. Hình như chúng ta đã đi lạc khỏi lối mòn chính lúc đuổi theo chụp ảnh đôi hươu rồi.
Điện thoại của mình vừa sập nguồn vì trời lạnh, còn máy của bạn thì để ngoài xe mất rồi! May mà bạn có mang theo bản đồ giấy.
Đoạn ngã ba suối trên giấy hơi bị nhòe nước một chút, nhưng chiếc la bàn đồng bác Arthur tặng thì chẳng bao giờ hết pin cả.
Quy tắc số một: giữ bình tĩnh và leo lên chỗ đất cao hơn để xác định lại phương hướng trước khi mặt trời lặn!
Chà... Đi lạc một chút hóa ra lại đưa chúng ta tới góc nhìn đẹp nhất toàn khu vườn quốc gia!
Giờ thì xác định rõ phương hướng rồi! Mặt trời đang lặn thẳng hướng tây, nghĩa là mặt nước xanh ngọc thẳng hướng đông kia chính là Hồ Gương, nhìn kìa, bến thuyền trạm kiểm lâm kia rồi!
Và lối mòn uốn lượn ngay bên dưới chúng ta nối thẳng xuống bờ hồ chỉ mất ba mươi phút thôi.
Chào buổi chiều hai bạn đi bộ đường dài! Leo và Maya đây rồi, tôi biết ngay chiếc la bàn của chú Arthur sẽ dẫn hai bạn xuống thẳng bến thuyền kiểm lâm của tôi mà!
Đúng là chúng tôi đây ạ! Chúng tôi lỡ đi vòng lên Mỏm đá Granite sau khi điện thoại hết pin, may nhờ chiếc la bàn đồng của bác Arthur dẫn thẳng xuống đây.
Leo lên mỏm đá cao để xác định phương hướng là nước đi rất thông minh đấy! Đa số du khách thường hoảng hốt khi mất định vị GPS, trong khi bản đồ và la bàn không bao giờ làm bạn thất vọng.
Vị trí cắm trại ven hồ của hai bạn nằm ngay dưới rặng thông kia, hãy dựng lều trước khi trời tối nhé, vì bầu trời quang đãng đêm nay sẽ trình diễn một khung cảnh mãn nhãn đấy!
Lều đã dựng căng và chắc chắn rồi! Không tệ chút nào cho hai nhà thiết kế thành phố không có mạng internet nhỉ.
Lắng nghe sự tĩnh lặng này xem... Chỉ có tiếng củi thông nổ lách tách và tiếng nước vỗ khẽ vào bờ.
Maya ơi... thử tắt đèn pin cắm trại một giây rồi mình đi xuống bến thuyền nhé!
Mình sống ở thành phố cả đời rồi mà chưa bao giờ được thấy Dải Ngân Hà phản chiếu xuống mặt nước đẹp đến nhường này.
Nghĩ cũng thú vị thật, nếu chiều nay điện thoại không hết pin, có khi chúng ta lại mất nửa buổi tối lướt màn hình thay vì ngước nhìn lên bầu trời.
Lần tới khi cuộc sống trở nên quá tải, chúng ta biết chính xác nơi để tạm ngắt kết nối và nạp lại năng lượng rồi.
Tối nay trời sắp đổ mưa lớn đấy! Nếu xe buýt ven biển bị trễ ở Phố Cảng Cổ, hai bạn cứ ghé Tiệm bánh Ngõ Cảng nhé, ông thợ bánh mở cửa tới quá nửa đêm luôn!
Bánh mì nướng nóng giòn giữa đêm mưa sao? Cho chúng mình tham gia ngay!
Một chuyến phiêu lưu rừng tùng thật khó quên phải không bạn? Giờ hãy ôn lại sáu cụm từ tiếng Anh rất hay từ Tập 4, luyện đọc to và làm bài đố vui nhanh nhé!
Số một: unplug for the weekend, tạm rời xa thiết bị điện tử dịp cuối tuần. Quyết định tuyệt nhất là tạm ngắt kết nối cuối tuần!
Số hai: wander off the trail, vô tình đi lạc khỏi lối mòn. Hình như chúng ta đã đi lạc khỏi lối mòn chính.
Số ba: get our bearings, xác định lại phương hướng. Hãy leo cao hơn để xác định lại phương hướng!
Số bốn: never let you down, không bao giờ làm bạn thất vọng. Bản đồ và la bàn không bao giờ phụ lòng bạn.
Số năm: pitch a tent, dựng lều cắm trại. Hãy dựng lều bên bờ hồ trước khi trời tối.
Số sáu: put on a show, trình diễn một khung cảnh mãn nhãn. Bầu trời đầy sao đêm nay sẽ trình diễn một màn tuyệt đẹp!
Quyết định sáng suốt nhất là tạm rời xa màn hình dịp cuối tuần.
Hình như chúng ta đã đi lạc khỏi lối mòn chính lúc đuổi theo chụp ảnh đôi hươu rồi.
Quy tắc số một: giữ bình tĩnh và leo lên chỗ đất cao hơn để xác định lại phương hướng trước khi mặt trời lặn!
Một tấm bản đồ và chiếc la bàn không bao giờ làm bạn thất vọng.
Hãy dựng lều trước khi trời tối, vì bầu trời quang đãng đêm nay sẽ trình diễn một màn mãn nhãn đấy!
Đến giờ đố vui rồi! Hãy kiểm tra xem bạn nhớ Tập 4 ở Hồ Gương Rừng Tùng kỹ đến đâu nhé!
Câu hỏi một: Vì sao Leo và Maya vô tình đi lạc khỏi lối mòn chính?
Đáp án đúng là B! Vì bước xuống gần bãi suối để chụp ảnh hai chú hươu rừng!
Câu hỏi hai: Họ đã xử lý thông minh như thế nào khi điện thoại của Maya sập nguồn?
Đáp án đúng là A! Leo lên Mỏm đá Granite kết hợp dùng chiếc la bàn đồng đáng tin cậy của bác Arthur!
Câu hỏi ba: Cụm từ unplug for the weekend có nghĩa là gì?
Đúng rồi, đáp án B: tạm rời xa màn hình điện thoại và máy tính để nạp lại năng lượng giữa thiên nhiên!
Hãy bình luận điểm đố vui của bạn bên dưới, đặt một câu với từ unplug và bấm sang Tập 5 để cùng Leo và Maya bước vào Tiệm bánh đêm mưa nhé!
```
