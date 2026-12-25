# EP08: The Harbor Lantern Festival (Lễ hội đèn lồng bến cảng) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 8 — Tập kết Mùa 1)

> **Tệp kịch bản sản xuất độc lập — Tập 08 / Tập kết Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi nối liền một dọc bến cảng trong buổi tối lễ hội rực rỡ (**Phố đi bộ bến cảng chuẩn bị đèn → Bước qua cửa đôi Nhà thuyền vẽ đèn lồng ký ức → Ra phố dạo hội cùng mọi người → Bước ra Cầu cảng gỗ nhìn Ngọn hải đăng Cape Wind xa xa → Thả đèn lồng tỏa sáng cả mặt vịnh đêm**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Tập kết cảm xúc của Mùa 1 (`EP01` → `EP08`):** Hội tụ trọn vẹn cả 4 gương mặt gắn bó suốt Mùa 1 (**`@Leo`**, **`@Maya`**, **Clara `@Chloe`**, **bác `@Arthur`**) dưới biển đèn lồng ấm áp bên vịnh biển có ánh đèn Ngọn hải đăng Cape Wind từ Tập 1 xoay sáng phía chân trời — khép lại Mùa 1 và mở lời hẹn **Mùa 2**!

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP08` *(Tập kết Mùa 1 — nối trực tiếp từ `EP07` và khép trọn vòng cung `EP01 → EP08`)*
- **Chủ đề tiếng Anh:** Lễ hội cộng đồng, cùng nhau vượt khó, nhìn lại hành trình đã qua và chúc mừng kỷ niệm đẹp (`B1 – B2`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 4 đại cảnh nối liền dọc bến cảng + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 4 đại cảnh 2D nối liền dọc bến cảng (`@Set1` → `@Set4`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B hội tụ đầy đủ:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Chloe` *(Clara)*, `@Arthur`.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 5 tài nguyên lễ hội bến cảng dưới đây:**

### Đại cảnh 1: `@Set_FestivalPromenade` — Phố đi bộ bến cảng treo cổng vòm đèn lồng lúc chạng vạng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a festive waterfront cobblestone promenade in Old Port Town at golden late sunset. Foreground: dark-inked timber archway strung with warm butter-yellow and soft apricot paper lanterns framing the walkway. Midground: cozy wooden harbor boathouse with open double doors glowing warm inside beside charming pastry and cider booths, plus the brick town clocktower rising calmly behind the roofs. Background: softer desaturated pastel-lavender dusk sky above calm harbor water. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable text.
```

### Đại cảnh 2: `@Set_LanternWorkshop` — Xưởng Nhà thuyền vẽ đèn lồng giấy ấm áp cạnh mặt nước
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: cozy timber interior of a waterfront harbor boathouse transformed into a lantern-painting workshop at twilight. Foreground: dark-inked long pine craft table holding watercolor tins, fine ink brushes, bamboo lantern frames, and glowing cream paper lanterns. Midground: dozens of hand-painted warm gold, peach, and soft-coral paper lanterns suspended gently from overhead rafters beside wide open waterfront shutters. Background through the open double doorway: softer desaturated twilight promenade and shimmering harbor reflections. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 3: `@Set_LanternPier` — Cầu cảng gỗ lễ hội nhìn ra vịnh đêm và ánh Ngọn hải đăng Cape Wind xa xa
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a long wooden harbor pier lined with glowing warm-gold lantern poles overlooking a calm evening bay. Foreground: dark-inked timber pier railing with warm paper lanterns resting on floating cedar water-trays ready to launch. Midground: calm deep-indigo harbor water reflecting golden lantern ribbons and moored wooden boats. Background across the dark-teal bay: softer desaturated silhouette of Cape Wind cliff headland with a tiny warm golden lighthouse beam sweeping gently across the starry horizon. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_GlowingHarborSky` — Đêm hội biển đèn lồng phản chiếu mặt vịnh dưới bầu trời sao
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a magical storybook night vista of Old Port Harbor during the annual Lantern Festival. Foreground: dark-indigo inked wooden pier edge framed by hanging warm apricot lanterns. Midground: hundreds of warm glowing cream, amber, and peach paper lanterns drifting gently along the glass-still mirror bay water and arching across festive harbor bridges. Background: softer desaturated town clocktower silhouette, distant Cape Wind Lighthouse beam on the rocky headland, and crisp tiny white stars across a calm midnight-indigo sky. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_MemoryLantern` — Chiếc đèn lồng giấy vẽ tay 4 biểu tượng kỷ niệm Mùa 1
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up of a warm glowing cream rice-paper lantern framed in thin dark bamboo resting on a wooden workshop table beside fine paintbrushes, delicately hand-inked around its panels with tiny charming miniature sketches of a red-and-white coastal lighthouse, a mountain train, a Meyer lemon glasshouse, and a starry pine lake, emitting a soft cozy honey-gold flat glow — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — Tập kết Mùa 1)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Biển đèn lồng bến cảng + `@Hannah` chào Tập kết Mùa 1 + Hồi 1: Xuống phố hội bến cảng
- **Tài nguyên `@`:** `@Set_GlowingHarborSky`, `@Hannah`, `@StudioSet`, `@Set_FestivalPromenade`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Storybook Lantern Harbor Teaser: Slow smooth 2D multiplane glide across @Set_GlowingHarborSky as hundreds of warm pastel paper lanterns shimmer across the mirror bay beneath tiny white stars and the distant lighthouse beam. Gentle harbor waves & soft acoustic chime, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Season 1 Grand Finale): Medium shot of @Hannah smiling proudly at her desk: "Welcome to our Season One Grand Finale! From Cape Wind Lighthouse all the way to East Clocktower, Leo, Maya, Clara, and Arthur reunite tonight for the Harbor Lantern Festival!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Strolling Down From the Clocktower Into the Promenade: Medium two-shot on @Set_FestivalPromenade at golden dusk as @Leo and @Maya walk beneath newly strung paper lantern arches while the restored clocktower chimes softly behind them: "Listen to that evening chime! Everything we've done since Episode One feels like it has come full circle."
  4. [36s-48s] [Transition: Direct cut toward the glowing open boathouse doors ahead] Spotting Clara and Arthur Waiting: Ahead at the wide open timber doors of the waterfront boathouse, @Chloe and @Arthur wave brightly holding cream paper lantern frames: "Over here, you two! Come inside before the watercolor brushes dry!"
  5. [48s-60s] [Exit Beat — Stepping Straight Through the Open Boathouse Doors] Entering the Lantern Workshop: Continuous tracking shot as @Leo and @Maya grin, walk quickly across the twilight cobblestones, and step right through the glowing open double doors of the boathouse greeting @Chloe and @Arthur warmly. Cheerful waterfront murmur & footsteps, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Vẽ chiếc đèn lồng ký ức Mùa 1 trong Nhà thuyền (`@Set_LanternWorkshop`)
- **Tài nguyên `@`:** `@Set_LanternWorkshop`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Prop_MemoryLantern`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping inside @Set_LanternWorkshop to the glowing craft table] A Wonderland of Paper Lanterns: Wide 2D interior pan of @Set_LanternWorkshop as warm amber paper lanterns sway softly overhead and all four friends gather happily around the long pine paint table. Warm chatter & gentle water lap, no speech.
  2. [12s-24s] [Transition: Cut-in onto the craft table as Maya dips a fine brush] Painting Their Season 1 Story: Medium two-shot as @Maya carefully inks a tiny red-and-white lighthouse onto a cream lantern panel beside @Leo sketching a snowy mountain train: "I'm painting Cape Wind Lighthouse on one side and Mirror Lake on the other — our whole journey on one lantern!"
  3. [24s-36s] [Transition: Crisp close-up of @Prop_MemoryLantern resting on the table] Looking Back With Gratitude: Overhead insert of @Prop_MemoryLantern glowing softly with miniature sketches of the lighthouse, train, lemon glasshouse, and starry pines; tilting up to @Arthur smiling warmly: "When you look back on this autumn, every single detour brought good people together."
  4. [36s-48s] [Transition: Direct cut as a brisk sea gust rattles the waterfront shutters] Sudden Harbor Gust: A strong evening sea breeze sweeps through the open waterfront shutters, swaying the hanging paper lanterns and shaking the tall bamboo welcome arch right outside the doorway!
  5. [48s-60s] [Exit Beat — Setting Brushes Down & Hurrying Outside to Steady the Arch] Springing Into Action: @Chloe grabs a coil of nautical twine calling out calmly as @Arthur and @Leo hurry right out the double doors beside her: "The evening sea breeze picked up! Let's pull together and reinforce the main promenade lantern arch before sunset!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, rustling paper & brisk sea wind, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Chung tay gia cố cổng đèn lồng giữa gió biển (`@Set_FestivalPromenade`)
- **Tài nguyên `@`:** `@Set_FestivalPromenade`, `@Arthur`, `@Chloe`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping straight out the boathouse doors onto @Set_FestivalPromenade] Steading the Swaying Bamboo Arch: Lively wide shot on @Set_FestivalPromenade as @Leo and @Maya brace the leaning bamboo lantern arch upright while @Arthur loops sturdy nautical twine cleanly around the timber base post. Brisk wind & rope pull, no speech.
  2. [12s-24s] [Transition: Medium close-up of Arthur tying an architect's knot] Teamwork Like Old Pros: @Arthur pulls the timber-bridge knot tight grinning behind his round glasses: "A proper bridge-builder's knot won't budge in a coastal breeze! Pull together on three!"
  3. [24s-36s] [Transition: Balanced four-shot as the arch locks firm and lanterns light up amber] Lighting Up the Boardwalk: As @Chloe flips the boardwalk lantern switch, dozens of warm apricot and honey-gold paper lanterns glow brightly down @Set_FestivalPromenade! @Maya grins amazed: "Whoa — watch the whole harbor promenade light up all at once!"
  4. [36s-48s] [Transition: Direct cut to grateful townspeople clapping along the lane] Ready for Opening Night: Friendly pastel townspeople and Baker Henry wave warmly from the nearby cider stall as the sea breeze settles into a calm twilight calm; @Chloe beams happily: "Just in time — the festival is officially open!"
  5. [48s-60s] [Exit Beat — Ducking Back Into the Boathouse to Fetch Their Painted Lanterns] Picking Up Their Keepsake Lanterns: @Leo grins gesturing back through the glowing open boathouse doorway: "Let's grab our painted lanterns and walk out to the pier before the water launch begins!" All four step back inside to collect their glowing paper lanterns.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, warm applause & gentle switch click, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Dạo bước phố hội đèn lồng và tiến ra Cầu cảng gỗ (`@Set_FestivalPromenade` → `@Set_LanternPier`)
- **Tài nguyên `@`:** `@Set_FestivalPromenade`, `@Set_LanternPier`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Prop_MemoryLantern`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Emerging from the boathouse cradling glowing painted lanterns] Strolling the Glowing Promenade: Warm 2D tracking shot along @Set_FestivalPromenade as @Leo, @Maya, @Chloe, and @Arthur stroll together carrying their lit cedar lantern trays (@Prop_MemoryLantern) past cheerful market carts and soft music under glowing amber arches. Festive murmur & soft violin melody, no speech.
  2. [12s-24s] [Transition: Friendly pause beside a steaming apple cider stand] Spiced Cider & Familiar Faces: @Arthur collects four warm paper cups of spiced apple cider smiling warmly: "Fresh sourdough from Henry's bakery, lemon tarts from my glasshouse, and warm cider — half our adventures are right here on one street!"
  3. [24s-36s] [Transition: Direct cut to Maya taking a candid festival frame] Making Lasting Memories: @Maya lowers her vintage camera smiling fondly at her three friends: "We came out here just looking for a quiet weekend, and we ended up making lasting memories with the kindest friends."
  4. [36s-48s] [Transition: Distant resonant chime from East Clocktower echoes warmly over the bay] The Opening Festival Bell: BOOOONG! The warm clocktower bell they restored in Episode 7 echoes clearly across the twilight harbor, signaling the lantern launch! @Chloe smiles eyes shining: "Listen — that's our clocktower chime signaling the lantern launch on the pier!"
  5. [48s-60s] [Exit Beat — Walking Smoothly Off the Promenade Onto the Timber Harbor Pier] Heading Onto the Pier: Continuous wide shot following @Leo, @Maya, @Chloe, and @Arthur walking smoothly from the glowing cobblestone promenade right out onto the long timber planks of @Set_LanternPier alongside smiling townspeople. Gentle dock footsteps & lapping bay water, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, distant bronze bell echo, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Trên Cầu cảng gỗ nhìn ánh Ngọn hải đăng Cape Wind xoay sáng (`@Set_LanternPier`)
- **Tài nguyên `@`:** `@Set_LanternPier`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Prop_MemoryLantern`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Reaching the calm waterfront edge of @Set_LanternPier] Looking Across the Twilight Bay: Serene wide 2D vista from @Set_LanternPier as all four pause by the water's edge; far across the deep-indigo bay, the golden beam of Cape Wind Lighthouse sweeps gently across the headland! Soft lapping water, no speech.
  2. [12s-24s] [Transition: Warm medium close-up of Clara gazing toward the distant lighthouse] Full Circle From Episode One: @Chloe smiles tenderly pointing across the dark water toward the sweeping golden beam: "Look across the bay — Cape Wind Lighthouse's restored lamp is shining bright tonight. Everything truly came full circle from that 1994 postcard."
  3. [24s-36s] [Transition: Clean direct cut to Leo holding @Prop_MemoryLantern warmly] Gratitude for Every Detour: @Leo looks gently at @Prop_MemoryLantern glowing in his clean 2D hands: "Funny how a fogged-out highway, a jammed train door, and a rainy bus delay led us right to this moment."
  4. [36s-48s] [Transition: Warm medium close-up of Arthur raising his spiced cider cup] Arthur's Toast: @Arthur smiles warmly behind his round glasses raising his paper cider cup slightly toward everyone: "Here's to staying curious, lending a hand, and never being afraid to take an unplanned detour!"
  5. [48s-60s] [Exit Beat — Kneeling Together at the Water Steps to Launch Their Painted Lanterns] Setting the Memory Lantern Afloat: All four friends smile kneeling gently along the low timber water steps of @Set_LanternPier, carefully lowering their glowing cedar lantern trays (@Prop_MemoryLantern) onto the glass-still midnight bay water. Soft water ripples, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, gentle water lap, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Biển đèn lồng rực sáng cả vịnh đêm và tấm ảnh kỷ niệm Mùa 1 (`@Set_GlowingHarborSky`)
- **Tài nguyên `@`:** `@Set_GlowingHarborSky`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Prop_MemoryLantern`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-14s] [Entry Beat — Watching @Prop_MemoryLantern drift smoothly out joining hundreds of lanterns] A Sea of Golden Lanterns: Breathtaking wide 2D multiplane vista of @Set_GlowingHarborSky as @Prop_MemoryLantern drifts gracefully onto the mirror bay joining hundreds of warm cream-and-amber paper lanterns reflecting like fallen stars on water! Soft magical breeze, no speech.
  2. [14s-26s] [Transition: Warm medium four-shot standing together along the pier railing] Speechless Under the Glow: Warm golden lantern reflections dance softly across the smiling faces of @Leo, @Maya, @Chloe, and @Arthur standing shoulder to shoulder. @Maya says softly: "It feels like the whole bay is glowing! Come closer, everyone — I want one last group photo before the night ends!"
  3. [26s-38s] [Transition: Smooth cut-in as Maya sets her camera timer on a timber bollard] Capturing the Season 1 Group Photo: @Maya places her vintage illustrated camera on a flat pier post, presses the self-timer, and hurries laughing right back beside @Leo, @Chloe, and @Arthur as all four lean in grinning warmly — soft warm shutter click!
  4. [38s-50s] [Transition: Clean direct cut to Leo smiling warmly looking out at the moonlit sea] Where Does the Next Map Lead?: @Leo looks peacefully across the lantern-lit harbor toward the starry horizon while @Maya leans smiling beside him: "So... after eight unforgettable stops along the coast, where do you think our next adventure takes us?"
  5. [50s-60s] [Exit Beat — Arthur Smiling Hinting at Season Two] Teasing Season Two: @Arthur chuckles mysteriously tapping a crisp train ticket corner peeking from his coat pocket: "Oh, I hear there's an old mountain tea town across the ocean that needs a couple of sharp storytellers..." Both @Leo and @Maya light up grinning!

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, camera click & gentle harbor surf, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Kết Mùa 1 trọn vẹn dưới bầu trời sao và `@Hannah` chuyển sang Ôn Tập Cuối Mùa
- **Tài nguyên `@`:** `@Set_GlowingHarborSky`, `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-15s] [Entry Beat — Peaceful wide view of all four friends watching the lanterns drift] Together Under the Stars: Warm serene shot of @Leo, @Maya, @Chloe, and @Arthur silhouetted gently along @Set_GlowingHarborSky railing smiling together as golden lanterns drift toward the sweeping Cape Wind Lighthouse beam: "Here's to every story behind us — and every new journey waiting ahead!"
  2. [15s-30s] [Transition: Majestic upward 2D multiplane crane pull-back] Grand Season 1 Finale Panorama: Slow emotional pull-back rising high above the glowing lantern harbor, East Clocktower softly lit on the ridge, the floating canal bookboat below, and Cape Wind Lighthouse gleaming far across the starry bay. Gentle swelling acoustic guitar chord, no speech.
  3. [30s-45s] [Transition: Calm hold on the starry night reflection fading softly into studio morning] Peaceful Closing Moment: Soft pastel stars twinkle gently above the mirrored harbor lanterns before dissolving warmly into golden morning light. Gentle ocean fade, no speech.
  4. [45s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling warmly and proudly at her oak desk in @StudioSet: "What a heartwarming Season One Finale! Now let's master six expressive English phrases from Episode Eight, practice speaking aloud, and take our final Season One quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, soft gentle acoustic guitar only in shot 2, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 08 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. COME FULL CIRCLE`** | `/kʌm fʊl ˈsɜːrkl/` | `Return meaningfully to where a journey began (Khép lại trọn vẹn một vòng tròn ý nghĩa)` — Hannah: `"Number one: come full circle. Everything truly came full circle from that 1994 postcard."`
2. **`2. PULL TOGETHER`** | `/pʊl təˈɡeðər/` | `Work closely as a united team to solve a challenge (Cùng đồng lòng chung tay vượt qua)` — Hannah: `"Number two: pull together. Let's pull together and reinforce the main lantern arch!"`
3. **`3. LIGHT UP`** | `/laɪt ʌp/` | `Become bright with glowing light or sudden joy (Bừng sáng rực rỡ lên)` — Hannah: `"Number three: light up. Watch the whole harbor promenade light up all at once!"`
4. **`4. LOOK BACK ON`** | `/lʊk bæk ɑːn/` | `Remember and reflect fondly on past experiences (Nhìn lại với sự trân trọng)` — Hannah: `"Number four: look back on. When you look back on this autumn, every detour mattered."`
5. **`5. MAKE LASTING MEMORIES`** | `/meɪk ˈlæstɪŋ ˈmeməriz/` | `Create meaningful moments you will remember forever (Tạo nên những kỷ niệm khó phai)` — Hannah: `"Number five: make lasting memories. We ended up making lasting memories with wonderful friends."`
6. **`6. HERE'S TO...`** | `/hɪrz tuː/` | `A warm toast to celebrate people or moments (Nâng ly chúc mừng vì điều gì đó)` — Hannah: `"Number six: here's to. Here's to staying curious and taking unplanned detours!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Chloe` *(từ Block 05 Shot 2)*: `"Everything truly came full circle from that 1994 postcard."` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Chloe` *(từ Block 02 Shot 5)*: `"Let's pull together and reinforce the main promenade lantern arch before sunset!"` → `Card_Shadow2` (`6s`).
3. `@Maya` *(từ Block 03 Shot 3)*: `"Watch the whole harbor promenade light up all at once!"` → `Card_Shadow3` (`6s`).
4. `@Maya` *(từ Block 04 Shot 3)*: `"We ended up making lasting memories with the kindest friends."` → `Card_Shadow4` (`6s`).
5. `@Arthur` *(từ Block 05 Shot 4)*: `"Here's to staying curious, lending a hand, and never being afraid to take an unplanned detour!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Final quiz of Season One! Let's see if you caught every heartfelt moment of Episode Eight!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: What did Leo and Maya paint onto their keepsake paper lantern?"` · A) Their favorite restaurant menu · **B) Miniature sketches of Cape Wind Lighthouse, the mountain train, glasshouse, and Mirror Lake** · C) A map of a big airport → `"Correct: B! Every stop from their Season One journey on one lantern!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: How did the four friends save the festival lantern arch from the evening breeze?"` · **A) They pulled together and Arthur secured it with a sturdy bridge-builder's knot** · B) They canceled the festival · C) They moved the lanterns indoors → `"It's A! Teamwork plus Arthur's rock-solid knot!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: What does 'come full circle' mean?"` · A) Draw a big round shape · B) Walk around a park twice · **C) Return meaningfully to where a journey began** → `"Yes, C — ending back by Cape Wind Lighthouse's glowing beam!"`
- `Block10_Outro` (`10s`): `"Congratulations on completing all eight episodes of Season One! Share your favorite episode in the comments, subscribe for Season Two, and keep practicing with OPIc Practice!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep08-the-harbor-lantern-festival --check-audio
python google-flow-stories/merge_10min.py ep08-the-harbor-lantern-festival
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Maya`, `@Chloe`, `@Arthur`, `@Set_GlowingHarborSky`, `@Prop_MemoryLantern`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): on the right two-thirds, @Leo, @Maya, @Chloe, and @Arthur smile warmly together holding glowing painted paper lantern @Prop_MemoryLantern along the waterfront pier of @Set_GlowingHarborSky with hundreds of warm amber lanterns shimmering on the starry bay and Cape Wind Lighthouse gleaming in the distance. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "SEASON 1 FINALE!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 08 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `91/100` ký tự):**
  `Learn English Through Story: The Harbor Lantern Festival (EP 8 Finale, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 8 Kết Mùa 1): The Harbor Lantern Festival, luyện nghe và nói`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with the OPIc Practice Season 1 Finale — Episode 8: The Harbor Lantern Festival! Leo, Maya, Clara, and Arthur reunite under hundreds of glowing paper lanterns along Old Port Harbor as Cape Wind Lighthouse shines across the bay, bringing their 8-episode journey full circle.

Lesson Chapters:
00:00 Intro & Act 1: Arriving at the Lantern Promenade
01:00 Act 2: Painting the Season 1 Memory Lantern
02:00 Act 3: Pulling Together Against the Harbor Breeze
03:00 Act 4: Festive Boardwalk & The Clocktower Chime
04:00 Act 5: Cape Wind Lighthouse Across the Twilight Bay
05:00 Act 6: Launching the Lanterns & Group Photo
06:00 Act 7: Starry Harbor Toast & Season 2 Teaser
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Final Season 1 Quiz & Celebration

6 Expressive English Phrases in Episode 8:
1. come full circle: return meaningfully to where a journey began
2. pull together: work closely as a united team to overcome a challenge
3. light up: become bright with glowing light or sudden joy
4. look back on: remember and reflect fondly on past experiences
5. make lasting memories: create moments you will treasure forever
6. Here's to...: a warm toast celebrating people or special moments

Watch the complete 8-episode Season 1 Playlist from Episode 1!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #EnglishListening #SpeakingPractice #SeasonFinale
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, lantern festival story english, animated english series finale, shadowing english, 10 minute english listening, everyday american english, b1 b2 english story, opic practice, the harbor lantern festival
```

- **Bình luận ghim:**
```text
Congratulations on finishing all 8 episodes of Season 1 on OPIc Practice! Which episode was your absolute favorite (EP 1 Lighthouse → EP 8 Lantern Festival)? Share your quiz score (1/3, 2/3, or 3/3) and tell us where Leo and Maya should travel in Season 2 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 08 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep08-the-harbor-lantern-festival/final-10min-youtube.mp4` và ảnh bìa `SEASON 1 FINALE!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn **`1 Playlist`** trỏ thẳng về **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** (kéo người xem mới xem lại trọn 8 tập từ Tập 1!) + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 8 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome to our Season One Grand Finale! From Cape Wind Lighthouse all the way to East Clocktower, Leo, Maya, Clara, and Arthur reunite tonight for the Harbor Lantern Festival!
Listen to that evening chime! Everything we've done since Episode One feels like it has come full circle.
Over here, you two! Come inside before the watercolor brushes dry!
I'm painting Cape Wind Lighthouse on one side and Mirror Lake on the other — our whole journey on one lantern!
When you look back on this autumn, every single detour brought good people together.
The evening sea breeze picked up! Let's pull together and reinforce the main promenade lantern arch before sunset!
A proper bridge-builder's knot won't budge in a coastal breeze! Pull together on three!
Whoa — watch the whole harbor promenade light up all at once!
Just in time — the festival is officially open!
Let's grab our painted lanterns and walk out to the pier before the water launch begins!
Fresh sourdough from Henry's bakery, lemon tarts from my glasshouse, and warm cider — half our adventures are right here on one street!
We came out here just looking for a quiet weekend, and we ended up making lasting memories with the kindest friends.
Listen — that's our clocktower chime signaling the lantern launch on the pier!
Look across the bay — Cape Wind Lighthouse's restored lamp is shining bright tonight. Everything truly came full circle from that 1994 postcard.
Funny how a fogged-out highway, a jammed train door, and a rainy bus delay led us right to this moment.
Here's to staying curious, lending a hand, and never being afraid to take an unplanned detour!
It feels like the whole bay is glowing! Come closer, everyone — I want one last group photo before the night ends!
So... after eight unforgettable stops along the coast, where do you think our next adventure takes us?
Oh, I hear there's an old mountain tea town across the ocean that needs a couple of sharp storytellers...
Here's to every story behind us — and every new journey waiting ahead!
What a heartwarming Season One Finale! Now let's master six expressive English phrases from Episode Eight, practice speaking aloud, and take our final Season One quiz!
Number one: come full circle. Everything truly came full circle from that 1994 postcard.
Number two: pull together. Let's pull together and reinforce the main lantern arch!
Number three: light up. Watch the whole harbor promenade light up all at once!
Number four: look back on. When you look back on this autumn, every detour mattered.
Number five: make lasting memories. We ended up making lasting memories with wonderful friends.
Number six: here's to. Here's to staying curious and taking unplanned detours!
Everything truly came full circle from that 1994 postcard.
Let's pull together and reinforce the main promenade lantern arch before sunset!
Watch the whole harbor promenade light up all at once!
We ended up making lasting memories with the kindest friends.
Here's to staying curious, lending a hand, and never being afraid to take an unplanned detour!
Final quiz of Season One! Let's see if you caught every heartfelt moment of Episode Eight!
Question one: What did Leo and Maya paint onto their keepsake paper lantern?
Correct: B! Every stop from their Season One journey on one lantern!
Question two: How did the four friends save the festival lantern arch from the evening breeze?
It's A! Teamwork plus Arthur's rock-solid knot!
Question three: What does come full circle mean?
Yes, C — ending back by Cape Wind Lighthouse's glowing beam!
Congratulations on completing all eight episodes of Season One! Share your favorite episode in the comments, subscribe for Season Two, and keep practicing with OPIc Practice!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn đến với Tập kết Mùa 1! Từ Ngọn hải đăng Cape Wind cho tới Tháp Đồng Hồ Đông, Leo, Maya, Clara và bác Arthur tối nay cùng hội ngộ tại Lễ hội Đèn lồng Bến cảng!
Lắng nghe tiếng chuông chiều kia xem! Mọi điều chúng ta đã làm từ Tập 1 cảm giác như vừa khép lại một vòng tròn trọn vẹn.
Lại đây nào hai bạn! Vào trong kẻo cọ màu nước khô mất!
Mình đang vẽ Ngọn hải đăng Cape Wind ở một mặt và Hồ Gương ở mặt kia, trọn cả hành trình của chúng ta trên cùng một chiếc đèn lồng!
Khi nhìn lại mùa thu này, từng đoạn đường vòng hóa ra đều đưa những con người tử tế đến gần nhau hơn.
Gió biển buổi tối nổi lên rồi! Cùng đồng lòng gia cố lại cổng đèn lồng chính ngoài phố đi bộ trước lúc mặt trời lặn nào!
Một nút thắt chuẩn thợ xây cầu sẽ chẳng hề lay chuyển trước gió biển đâu! Một hai ba cùng kéo nhé!
Chà, nhìn cả con phố đi bộ bến cảng đồng loạt bừng sáng lên kìa!
Vừa kịp lúc luôn, lễ hội chính thức khai mạc rồi!
Cùng vào lấy mấy chiếc đèn lồng tự vẽ rồi bước ra cầu cảng trước giờ thả đèn xuống nước nào!
Bánh mì nóng từ tiệm bác Henry, bánh tart chanh từ nhà kính của bác và nước táo ấm, nửa hành trình của chúng ta nằm trọn trên một con phố!
Chúng cháu ra đây ban đầu chỉ định tìm một cuối tuần yên tĩnh, ai ngờ lại tạo nên những kỷ niệm khó phai bên những người bạn tuyệt vời nhất.
Nghe kìa, đó chính là tiếng chuông tháp đồng hồ của chúng ta báo hiệu giờ thả đèn ngoài cầu cảng!
Nhìn sang bên kia vịnh xem, ngọn đèn vừa trùng tu của Hải đăng Cape Wind đêm nay đang tỏa sáng rực rỡ. Mọi thứ thực sự đã khép lại trọn vẹn từ tấm bưu thiếp năm 1994 ấy.
Thú vị thật, một con đường đèo sương mù, một cánh cửa tàu bị kẹt và một chuyến xe buýt trễ mưa lại dẫn chúng ta đến đúng khoảnh khắc này.
Nâng ly chúc cho sự tò mò, tinh thần sẵn sàng phụ giúp và đừng bao giờ ngại những lối rẽ bất ngờ!
Cảm giác như cả vịnh biển đang phát sáng vậy! Xích lại gần nhau hơn nhé mọi người, mình muốn chụp một tấm ảnh tập thể cuối cùng trước khi đêm kết thúc!
Vậy là sau tám điểm dừng khó quên dọc bờ biển, cậu nghĩ chuyến phiêu lưu tiếp theo sẽ đưa chúng ta tới đâu?
Ồ, bác nghe nói bên kia đại dương có một thị trấn trà cổ trên núi đang rất cần hai người kể chuyện sắc bén đấy...
Chúc mừng mọi câu chuyện phía sau chúng ta và từng hành trình mới đang chờ đón phía trước!
Một tập kết Mùa 1 thật ấm lòng phải không bạn? Giờ hãy nắm vững sáu cụm từ tiếng Anh giàu cảm xúc từ Tập 8, luyện đọc thành tiếng và làm bài đố vui cuối cùng của Mùa 1 nhé!
Số một: come full circle, khép lại vòng tròn trọn vẹn. Mọi thứ thực sự đã khép lại trọn vẹn từ tấm bưu thiếp năm 1994.
Số hai: pull together, cùng đồng lòng chung sức. Hãy cùng đồng lòng gia cố cổng đèn lồng chính nào!
Số ba: light up, bừng sáng rực rỡ. Nhìn cả con phố đi bộ bến cảng đồng loạt bừng sáng kìa!
Số bốn: look back on, nhìn lại đầy trân trọng. Khi bạn nhìn lại mùa thu này, mọi lối rẽ đều đáng giá.
Số năm: make lasting memories, tạo nên những kỷ niệm khó phai. Chúng tôi đã tạo nên những kỷ niệm khó phai bên những người bạn tuyệt vời.
Số sáu: here's to, nâng ly chúc mừng. Chúc cho sự tò mò và những chuyến đi bất ngờ!
Mọi thứ thực sự đã khép lại trọn vẹn từ tấm bưu thiếp năm 1994 ấy.
Cùng đồng lòng gia cố lại cổng đèn lồng chính ngoài phố đi bộ trước lúc mặt trời lặn nào!
Nhìn cả con phố đi bộ bến cảng đồng loạt bừng sáng lên kìa!
Chúng cháu lại tạo nên những kỷ niệm khó phai bên những người bạn tuyệt vời nhất.
Nâng ly chúc cho sự tò mò, tinh thần sẵn sàng phụ giúp và đừng bao giờ ngại những lối rẽ bất ngờ!
Bài đố vui cuối cùng của Mùa 1 đây! Hãy xem bạn có bắt trọn mọi khoảnh khắc xúc động của Tập 8 không nhé!
Câu hỏi một: Leo và Maya đã vẽ gì lên chiếc đèn lồng giấy kỷ niệm của mình?
Đáp án đúng là B! Toàn bộ những điểm dừng trong hành trình Mùa 1 trên cùng một chiếc đèn lồng!
Câu hỏi hai: Bốn người bạn đã cứu cổng đèn lồng lễ hội khỏi cơn gió biển bằng cách nào?
Đó là đáp án A! Mọi người cùng chung sức và bác Arthur buộc chắc bằng nút thắt cầu gỗ kiên cố!
Câu hỏi ba: Cụm từ come full circle có nghĩa là gì?
Đúng rồi, đáp án C: khép lại hành trình một cách trọn vẹn ngay dưới luồng sáng Ngọn hải đăng Cape Wind!
Chúc mừng bạn đã hoàn thành trọn vẹn cả tám tập của Mùa 1! Hãy bình luận tập bạn thích nhất bên dưới, đăng ký kênh đón xem Mùa 2 và tiếp tục luyện nói cùng OPIc Practice nhé!
```
