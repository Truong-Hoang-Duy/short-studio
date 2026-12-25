# EP02: The Mountain Express (Chuyến tàu xuyên dãy núi tuyết) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 2)

> **Tệp kịch bản sản xuất độc lập — Tập 02 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi nối liền không gian theo hành trình thực tế của chuyến tàu mùa đông (**Sân ga bước lên tàu → Ngồi khoang kính → Trạm dừng mở cửa xuống → Cầu vòm hẻm núi → Xuống ga đẩy cửa vào sảnh lò sưởi**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1:** Nối tiếp giấy mời của Clara cuối **Tập 01**, `@Leo` lên tàu **Mountain Express** gặp chú của Clara là kiến trúc sư `@Arthur` → Cuối tập bác `@Arthur` mời Leo và Maya sáng Chủ nhật ghé phiên chợ mùa thu và khu nhà kính cổ (nối thẳng sang **Tập 03**).

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP02` *(Mùa 1 · Tập 2 — nối tiếp `EP01`, dẫn thẳng sang `EP03`)*
- **Chủ đề tiếng Anh:** Đi tàu đường dài, miêu tả núi tuyết, xử lý tình huống mất sóng điện thoại và tận tâm giúp đỡ (`B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 5 đại cảnh + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 5 đại cảnh 2D nối liền tuyến tàu (`@Set1` → `@Set5`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Leo`, `@Arthur` *(chú của Clara — kiến trúc sư cầu gỗ)*, `@Chloe` *(nữ trưởng tàu)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 6 tài nguyên mùa đông dưới đây:**

### Đại cảnh 1: `@Set_GrandStation` — Nhà ga mái vòm mùa đông chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a classic arched railway station platform on a crisp winter morning. Foreground: dark-inked snow-dusted brick platform edge, vintage muted forest-green lamppost glowing warm honey-yellow, and soft stylized puffs of cream steam rising beside carriage steps. Midground: sleek muted silver-and-sage-green outlined passenger train waiting under an arched charcoal-inked iron-and-glass roof with a round vintage station clock. Background: softer desaturated pastel morning-blue sky with gentle pale falling snowflakes and distant snowy foothills. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable signs.
```

### Đại cảnh 2: `@Set_ObservationCar` — Toa tàu kính vòm toàn cảnh chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: interior of a cozy glass-domed scenic railway observation car. Foreground: dark-inked warm walnut dining table holding a muted brass table lamp and soft burgundy facing seats framing both edges. Midground: curving charcoal-inked overhead glass dome mullions and cozy wooden luggage racks. Background seen clearly through the expansive panoramic windows: softer desaturated snow-draped pine slopes, a calm pastel turquoise glacial river, and majestic snow-capped mountain peaks beneath pale winter sky. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 3: `@Set_MountainViaduct` — Cầu đá vòm bắc ngang hẻm núi tuyết chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: sweeping scenic view of a muted silver-and-sage-green passenger train curving across a tall multi-arch stone viaduct spanning a snowy alpine canyon. Foreground: dark-inked snow-topped evergreen spruce branches framing the lower cliff ridge. Midground: warm pale-gray stone viaduct arches spanning high above a pastel ice-blue frozen waterfall. Background: softer desaturated layered white-and-lavender alpine peaks under a crisp pale-blue winter sky with gentle cream clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no text.
```

### Đại cảnh 4: `@Set_PineDepot` — Trạm dừng rừng thông và quầy ca-cao nóng chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a charming log-timber alpine whistlestop station nestled in a snowy pine valley. Foreground: dark-inked snow-bordered wooden platform and a cozy wooden hot-cocoa kiosk strung with warm butter-yellow bulbs and delicate rising cream steam wisps. Midground: weathered warm-brown timber depot with thick inked snow pillows along the roof eaves beside gleaming silver rail tracks. Background: softer desaturated snowy sage-pine hillsides and distant pale mountain ridges under winter daylight. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 5: `@Set_SummitLodge` — Sảnh lò sưởi đá thị trấn đỉnh núi chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: interior of a cozy timber-beam mountain lodge lobby at sunset. Foreground: dark-inked warm leather armchair corner and oak coffee table beside a stone hearth glowing with stylized warm apricot-and-amber flames. Midground: tall rustic timber trusses and cozy woven rug in front of giant ink-outlined A-frame glass windows. Background through the A-frame windows: softer desaturated snow-capped mountain peaks tinted in warm dusty-rose and soft peach alpenglow. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_BlueprintTube` — Cặp da nâu và ống đựng bản vẽ nét mực than pastel
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up of a classic saddle-brown 2D illustrated leather briefcase resting beside a cylindrical caramel-leather and muted-brass architectural blueprint tube on a warm walnut train table next to a cozy yellow table lamp, clean crisp ink outlines, sharp focus — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

> **Quy tắc sinh cảnh `/video` (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`):** Mỗi cảnh thoại kết thúc câu trong `7–9 giây` đầu rồi giữ `2–3 giây` phản ứng im lặng (không lẩm bẩm thừa, không phụ đề/logo trong video). Khi ghép bằng `merge_10min.py`, mỗi ranh giới Hồi tự động chuyển mờ `xfade 0,45s` + `acrossfade 0,40s`.

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Mở màn Cầu Núi Tuyết + `@Hannah` nối mạch từ Tập 1 + Hồi 1: Lên tàu mùa đông
- **Tài nguyên `@`:** `@Set_MountainViaduct`, `@Hannah`, `@StudioSet`, `@Set_GrandStation`, `@Set_ObservationCar`, `@Leo`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video with crisp uniform dark-charcoal ink lineart and warm muted pastel colors (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Winter Train Opening 2D Parallax Vista: Slow smooth multiplane glide across foreground snowy spruce branches toward @Set_MountainViaduct as the silver-and-sage-green 2D train curves across the stone arches above the frozen waterfall. Soft winter wind and distant train whistle. No speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP01): Medium shot of @Hannah at her oak desk smiling warmly: "Welcome back to Episode Two! Following Clara's invitation from the lighthouse, Leo boards the Mountain Express across snow-capped peaks — and races to protect her uncle Arthur's priceless blueprints when cell service disappears!"
  3. [23s-35s] [Transition: 0.5s warm cross-dissolve with station steam hiss] [Entry Beat] Snowy Station Boarding: Crisp 2D multiplane pan along @Set_GrandStation as snowflakes drift past yellow lampposts; @Leo walks briskly carrying his daypack, climbs the metal boarding steps right into the open train door smiling eagerly: "Nothing beats a winter train ride through the Rockies."
  4. [35s-48s] [Transition: Match-cut stepping through the dome car doorway into @Set_ObservationCar] Sharing a Table in the Dome Car: @Leo (screen left) walks down the aisle and pauses politely beside a facing walnut booth where kindly @Arthur (screen right) sits: "Excuse me, sir. Is this seat across from you taken?" @Arthur smiles gesturing gracefully as @Leo sits down silently: "Not at all — please join me! The mountain views from this dome car are unforgettable."
  5. [48s-60s] [Exit Beat — Train Departing Into the Valley] Pulling Out Smoothly: Side window shot as the conductor blows a gentle departure whistle, the train doors hiss shut, and @Set_GrandStation glides smoothly backward into rising snow-blanketed pine slopes while @Leo looks up excitedly toward the glass dome ceiling. No speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent reaction beat, zero ad-libbing, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Toa kính vòm ngắm sông băng và câu chuyện bản vẽ tay (`@Set_ObservationCar`)
- **Tài nguyên `@`:** `@Set_ObservationCar`, `@Leo`, `@Arthur`, `@Prop_BlueprintTube`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous window glide from Block 01 Shot 5] Panoramic Dome Car Scenery: Wide 2D multiplane interior shot of @Set_ObservationCar — foreground inked table lamp stays steady while snowy pines glide rapidly past the arched glass ceiling and a pastel turquoise glacial river drifts beneath snow-capped peaks. Steady rhythmic rail clatter, no speech.
  2. [12s-24s] [Transition: Clean direct cut to Leo screen left] Admiring the Glacial Valley: Medium close-up of @Leo gazing upward through the glass dome with delighted dot eyes while @Arthur watches with a warm silent smile: "Look at those snow-capped peaks reflecting on the river! I've never seen scenery this dramatic up close."
  3. [24s-37s] [Transition: Match-cut down to walnut table, tilt up to Arthur screen right] The Hand-Drawn Bridge Blueprints: Cutaway of @Prop_BlueprintTube beside the brass lamp, tilting up to @Arthur tapping the leather tube proudly as @Leo listens in silence: "I've ridden this line for thirty years. Inside this tube are my original hand-drawn blueprints for restoring the timber bridge at Summit Town tomorrow morning."
  4. [37s-49s] [Transition: Shot/reverse-shot dialogue preserving 180-degree eyeline] Designer to Architect: @Leo leans forward surprised: "Hand-drawn originals? No digital backup copies?" Direct cut to @Arthur chuckling warmly behind his round glasses: "Call me old-fashioned, young man — these archival linen drawings are the only copy in existence."
  5. [49s-60s] [Exit Beat — Train Braking at Pine Valley Depot & Arthur Rising] Preparing to Step Off: A soft station chime sounds as the train brakes smoothly alongside snowy pine trees; @Arthur glances out the window, wraps his scarf, and stands up from the booth leaving @Prop_BlueprintTube on the table: "Ah, Pine Valley Depot! They're stopping ten minutes to clear snow off the upper switch. Let me stretch my legs and grab hot cocoa."

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, rhythmic rail clatter & braking hiss, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Trạm rừng thông tuyết và sự cố đóng cửa tàu sớm (`@Set_PineDepot`)
- **Tài nguyên `@`:** `@Set_PineDepot`, `@Set_ObservationCar`, `@Arthur`, `@Leo`, `@Prop_BlueprintTube`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous from Arthur standing up at the booth] Keeping an Eye on the Briefcase: Inside @Set_ObservationCar as the train comes to a complete stop beside @Set_PineDepot, @Arthur pauses in the aisle pointing down at @Prop_BlueprintTube: "Could you keep an eye on my briefcase for five minutes? Can I bring you a cup of hot cocoa too?" @Leo smiles nodding warmly as @Arthur walks out toward the open carriage door: "That's very kind, thank you! Take your time."
  2. [12s-24s] [Transition: Match-cut outside carriage door onto @Set_PineDepot platform] Stepping Out for Hot Cocoa: Wide 2D multiplane exterior shot of @Set_PineDepot as @Arthur steps down the metal train stairs onto snow-dusted wooden planks and walks briskly past fairy-lit timber eaves toward the steaming wooden hot-cocoa kiosk. Crunchy snow footsteps, crisp winter breeze, no speech.
  3. [24s-36s] [Transition: Clean cut-in at cocoa kiosk as snow picks up] Early Departure Whistle Blows: Medium exterior shot at @Set_PineDepot as @Arthur pays and receives two steaming paper cocoa cups far down near the rear carriage; suddenly a deep echoing train whistle blasts early and the conductor signals departure!
  4. [36s-48s] [Transition: Direct cut to interior dome window POV watching the platform] Boarding the Rear Carriage: Looking cleanly down the platform through @Set_ObservationCar glass as @Arthur jogs safely up the rear carriage steps holding both cups just before the silver doors hiss shut and the train rolls steadily back into motion!
  5. [48s-60s] [Exit Beat — Entering Steep Canyon Walls with Zero Signal] Zero Cell Signal: Inside @Set_ObservationCar as sheer snowy canyon rock walls rise past the glass, @Leo checks his simple 2D phone showing a red "No Signal" icon, looks down the empty connecting aisle toward the rear cars, and rests a protective hand beside @Prop_BlueprintTube: "Zero cell reception in this canyon... Wait, why isn't he walking back up through the cars?"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, train whistle & pneumatic door hiss, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Băng qua cầu vòm hẻm núi và cứu ống bản vẽ kịp lúc (`@Set_MountainViaduct`)
- **Tài nguyên `@`:** `@Set_MountainViaduct`, `@Set_ObservationCar`, `@Chloe`, `@Leo`, `@Prop_BlueprintTube`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Train emerging straight from the snowy canyon into the bridge] Crossing the High Canyon Viaduct: Sweeping 2D multiplane tracking shot as the silver-and-sage train curves gracefully out onto @Set_MountainViaduct high above the frozen pastel waterfall and snowy gorge. Rhythmic bridge rail clatter, no speech.
  2. [12s-25s] [Transition: Match-cut from train leaning into curve onto walnut table inside @Set_ObservationCar] Saving the Blueprints Just in Time: Table-level shot as the bridge curve tilts a 2D water glass straight toward @Prop_BlueprintTube! @Leo lunges swiftly lifting @Prop_BlueprintTube completely dry just as water splashes across the walnut table: "Whoa — close call! That water nearly ruined his original drawings!"
  3. [25s-38s] [Transition: Direct cut widening down the dome aisle as conductor approaches] Train Conductor Arrives: Poised conductor @Chloe in her muted navy jacket walks down the aisle checking tickets; @Leo stands up holding @Prop_BlueprintTube carefully against his chest: "Excuse me! The gentleman sitting here boarded the rear car at Pine Depot, and his priceless blueprints are still here."
  4. [38s-50s] [Transition: Clean direct cut to Chloe preserving eyeline] Why Arthur Is Stuck Behind: Warm reassuring medium close-up of @Chloe resting one hand on her handheld radio while snowy peaks scroll outside the glass: "Ah, the dining car kitchen door between car four and car five jammed from frost! Mechanics will unlock it once we reach Summit Station in thirty minutes."
  5. [50s-60s] [Exit Beat — Sending the Radio Message Down the Aisle] Radio Message Promise: @Leo exhales smiling with relief cradling @Prop_BlueprintTube: "Could you radio the rear car conductor and let Arthur know his blueprints are completely dry and safe with me?" @Chloe smiles nodding, raises her radio, and turns purposefully walking toward the front vestibule to call ahead: "Right away — he must be worried sick!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, glass slide & steady bridge rhythm, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Chiều hồng trên đèo tuyết và bước xuống Thị trấn Đỉnh Núi
- **Tài nguyên `@`:** `@Set_ObservationCar`, `@Set_GrandStation`, `@Set_SummitLodge`, `@Chloe`, `@Leo`, `@Prop_BlueprintTube`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-13s] [Entry Beat — Smooth time passage into dusty-rose sunset] Sunset Over the High Pass: Serene 2D multiplane window view from @Set_ObservationCar as dusty-rose and soft peach sunset hues paint the snowy peaks scrolling past foreground inked window mullions; gentle rail rhythm softens as the train nears town. No speech.
  2. [13s-26s] [Transition: Camera pans inward as Chloe returns down the exact same aisle] Word Back Over the Radio: @Chloe walks back up to Leo's booth smiling brightly while @Leo looks up eagerly: "Good news! My colleague found Mr. Arthur in Car Six — still holding two cups of lukewarm cocoa! He breathed a huge sigh of relief when he heard his drawings were safe."
  3. [26s-38s] [Transition: Direct cut to medium close-up of Leo gathering his pack] Appreciating Thoughtfulness: @Leo chuckles warmly hugging @Prop_BlueprintTube securely as golden village lights appear outside the window: "He was still holding onto my cup of cocoa all this time? Tell him I'll wait right inside the warm station lodge fireplace by the main exit."
  4. [38s-50s] [Transition: 0.4s warm cross-dissolve to exterior Summit Station approach] Arriving at the Mountain Town: Sweeping 2D multiplane vista of the train gliding smoothly to a halt beside a cheerful snowy alpine timber depot glowing with warm yellow cottage windows beneath rose-tinted snowy peaks. Soft train brakes slowing to a stop, no speech.
  5. [50s-60s] [Exit Beat — Stepping Off Train & Pushing Open the Lodge Door] Heading Inside the Lodge: Continuous tracking shot as the silver carriage doors slide open, @Leo steps carefully down onto the snowy platform holding @Prop_BlueprintTube tight under his arm, walks straight across the lantern-lit timber porch, and pushes open the heavy wooden front doors of Summit Lodge! Crunchy snow footsteps and wooden door latch click, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Hội ngộ bên lò sưởi đá và nhận ra mối liên kết với Clara (`@Set_SummitLodge`)
- **Tài nguyên `@`:** `@Set_SummitLodge`, `@Leo`, `@Arthur`, `@Prop_BlueprintTube`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous from Leo pushing open the lodge doors] Stepping Into Fireplace Warmth: Wide interior shot inside @Set_SummitLodge as the heavy wooden front doors swing open and @Leo walks inside shaking snow from his shoulders, setting @Prop_BlueprintTube safely beside the crackling gray stone hearth while rose-tinted peaks glow outside the A-frame glass. Warm fire crackle, no speech.
  2. [12s-25s] [Transition: Smooth pan as the same wooden lodge doors open again and Arthur hurries in] Reuniting by the Fire: @Arthur rushes in from the station exit smiling with huge relief as @Leo stands up extending @Prop_BlueprintTube in both clean 2D hands: "Leo! I cannot thank you enough. When that connecting door jammed, my heart nearly sank!"
  3. [25s-38s] [Transition: Match-cut onto Arthur's hands opening the brass cap] Checking the Unharmed Drawings: Crisp close-up of @Arthur popping the brass cap of @Prop_BlueprintTube, inspecting the dry linen scroll inside, then tilting up as he shakes @Leo's hand warmly: "Not a single crease or drop of water. You truly went out of your way to look after my life's work."
  4. [38s-50s] [Transition: Balanced two-shot beside the stone fireplace] Connecting Back to Clara from Episode 1: @Leo smiles warmly at screen left: "Actually, your niece Clara from Cape Wind Lighthouse invited me north to meet you!" Direct cut to @Arthur's eyebrows jumping in happy surprise: "Wait — you're the friend who found my brother's 1994 lighthouse postcard? Come be my honored guest at tomorrow's bridge unveiling!"
  5. [50s-60s] [Exit Beat — Stepping Over to Grab Fresh Cocoa] Accepting the Invite: @Leo grins wide gesturing toward the warm wooden cocoa counter across the lodge lobby: "I wouldn't miss it for the world, Arthur! Now let me buy us two fresh cups of hot cocoa." Both chuckle warmly as @Leo walks over toward the steaming counter.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, crackling fire & brass cap click, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Lời mời chợ thu và Nhà kính cổ (Cầu nối sang Tập 03) + Chuyển sang Học Từ Vựng
- **Tài nguyên `@`:** `@Set_SummitLodge`, `@Leo`, `@Arthur`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-16s] [Entry Beat — Returning with two fresh cocoa mugs] Fireside Toast & Season 1 Bridge to Episode 3: Medium two-shot inside @Set_SummitLodge as @Leo returns carrying two steaming mugs of fresh hot cocoa, hands one to @Arthur, and settles into the facing leather armchair beside the hearth. @Arthur smiles warmly: "Funny how a jammed train door turned Clara's friend into a trusted colleague! This Sunday, bring Maya to the Autumn Farmers' Market — I'll show you my grandfather's hidden glasshouse!"
  2. [16s-30s] [Transition: Clean direct cut to medium close-up of Leo] Leo's Reflection: @Leo lifts his warm cocoa mug gently as soft steam curls past his happy smile with twilight snowy peaks visible through the A-frame windows: "A hidden glasshouse? That's the magic of train travel — one adventure leads straight into the next."
  3. [30s-46s] [Exit Beat — Smooth Pull-Back Out Through the A-Frame Glass] Crisp Winter Twilight Pull-Back: Slow 2D multiplane pull-back away from the glowing yellow A-frame windows of Summit Lodge past snow-dusted foreground spruce silhouettes beneath a calm muted-indigo winter night sky dotted with crisp white stars. Soft twilight wind & distant chime, no speech.
  4. [46s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling warmly at her desk in @StudioSet: "What a cozy winter episode! Now let's master six everyday expressions from the Mountain Express, practice speaking aloud, and take our three-question quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, soft hearth crackle, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 02 (`6` Thẻ `2K` `/image` + `6` Clip `10s` `/video` Voiceover `@Hannah`)
- Tạo 6 thẻ `Card_Vocab1..6` nền `#0B1030`, khung kem viền mực than, tiêu đề `#FACC15`, IPA `#7DD3FC`, nghĩa Anh - Việt, góc dưới trái `"OPIc Practice"`, góc trên phải để trống; sau đó sinh 6 clip `10s` `/video` gắn riêng từng thẻ (không gắn ảnh nhân vật):
  1. **`1. SNOW-CAPPED PEAKS`** | `/ˈsnoʊ kæpt piːks/` | `Mountain tops covered with bright white snow (Những đỉnh núi phủ tuyết trắng)` — Hannah: `"Number one: snow-capped peaks. Look at those snow-capped peaks reflecting on the river!"`
  2. **`2. KEEP AN EYE ON`** | `/kiːp ən aɪ ɑːn/` | `Watch and protect something for a short while (Trông chừng giúp thứ gì)` — Hannah: `"Number two: keep an eye on. Could you keep an eye on my briefcase for five minutes?"`
  3. **`3. ZERO CELL RECEPTION`** | `/ˈzɪroʊ sel rɪˈsepʃn/` | `No mobile phone signal at all (Mất sạch sóng điện thoại)` — Hannah: `"Number three: zero cell reception. There is zero cell reception deep in the mountain canyon."`
  4. **`4. JUST IN THE NICK OF TIME`** | `/ɪn ðə nɪk əv taɪm/` | `At the very last possible second before trouble happens (Vừa kịp lúc suýt soát)` — Hannah: `"Number four: just in the nick of time. Leo lifted the blueprints just in the nick of time!"`
  5. **`5. GO OUT OF YOUR WAY`** | `/ɡoʊ aʊt əv jʊr weɪ/` | `Make a special extra effort to help someone (Tận tâm chịu khó giúp đỡ ai)` — Hannah: `"Number five: go out of your way. You truly went out of your way to protect my drawings."`
  6. **`6. WOULDN'T MISS IT FOR THE WORLD`** | `/ˈwʊdnt mɪs ɪt/` | `Nothing could stop me from attending! (Nhất định không đời nào bỏ lỡ!)` — Hannah: `"Number six: wouldn't miss it for the world. I wouldn't miss tomorrow's bridge unveiling for the world!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
- Tạo 5 ảnh `Card_Shadow1..5` (`YOUR TURN · SPEAK OUT LOUD (1/5..5/5)`, `0 cr`) và cắt trực tiếp 5 câu thoại rõ nhất từ `Block 01`, `03`, `06` để ghép xen kẽ qua `merge_10min.py`:
  1. `@Leo` *(từ Block 01 Shot 4)*: `"Excuse me, sir. Is this seat across from you taken?"` → `Card_Shadow1` (`6s` chuông + thanh tiến trình vàng).
  2. `@Arthur` *(từ Block 03 Shot 1)*: `"Could you keep an eye on my briefcase for five minutes?"` → `Card_Shadow2` (`6s`).
  3. `@Leo` *(từ Block 03 Shot 5)*: `"Zero cell reception in this canyon..."` → `Card_Shadow3` (`6s`).
  4. `@Arthur` *(từ Block 06 Shot 3)*: `"You truly went out of your way to look after my life's work."` → `Card_Shadow4` (`6s`).
  5. `@Leo` *(từ Block 06 Shot 5)*: `"I wouldn't miss it for the world, Arthur!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`, `@Hannah` trong `@StudioSet`): `"Quiz time! Let's check how well you followed Episode Two aboard the Mountain Express!"`
- `Block10_Quiz1` (`15s`, `Card_Quiz1_Ask` → `Card_Quiz1_Ans` tô `#10B981`): `"QUESTION 1: What was inside Arthur's leather-and-brass tube?"` · A) Ski poles · **B) The only hand-drawn original blueprints for restoring a historic bridge** · C) Vintage train posters → `"Correct: B! His irreplaceable hand-drawn bridge blueprints!"`
- `Block10_Quiz2` (`15s`, `Card_Quiz2_Ask` → `Card_Quiz2_Ans`): `"QUESTION 2: Why couldn't Arthur walk back from the rear carriage right away?"` · A) He missed the train completely · **B) The connecting dining-car door jammed from winter frost** · C) He fell asleep in Car Six → `"It's B! He jumped aboard the tail car, and a frosted door blocked the aisle!"`
- `Block10_Quiz3` (`14s`, `Card_Quiz3_Ask` → `Card_Quiz3_Ans`): `"QUESTION 3: How did Leo save the blueprints on the canyon viaduct?"` · **A) He lifted the tube dry just before a tipping water glass spilled across the table** · B) He locked them in a luggage locker · C) He mailed them from the depot → `"Yes, A — right in the nick of time!"`
- `Block10_Outro` (`10s`, `@Hannah` vẫy tay trong `@StudioSet`): `"Drop your quiz score in the comments, write a sentence using keep an eye on, and click Episode Three to visit Arthur's hidden glasshouse at the Autumn Market!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger --check-audio
python google-flow-stories/merge_10min.py ep02-the-mountain-train-stranger
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Arthur`, `@Set_MountainViaduct`, `@Prop_BlueprintTube`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): in the crisp pastel background, the silver-and-sage train curves across @Set_MountainViaduct over snowy alpine peaks; in the right foreground, 2D cartoon @Leo holds up @Prop_BlueprintTube with surprised expressive dot eyes beside a tilting 2D water glass. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "LEFT ON THE TRAIN!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 02 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `83/100` ký tự):**
  `Learn English Through Story: The Mountain Express (EP 2, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 2): The Mountain Express, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 2: The Mountain Express! Following Clara's invitation from Episode 1, Leo boards a scenic glass-domed winter train across snow-capped Rocky Mountain canyons and must protect Arthur's priceless hand-drawn bridge blueprints when cell service disappears.

Lesson Chapters:
00:00 Intro & Act 1: Boarding at the Snowy Grand Station
01:00 Act 2: Glacial Views & The Hand-Drawn Blueprints
02:00 Act 3: Pine Valley Snow Stop & Early Whistle
03:00 Act 4: High Canyon Viaduct & Saving the Drawings
04:00 Act 5: Sunset Over the Mountain Pass
05:00 Act 6: Fireside Reunion & Clara's Connection
06:00 Act 7: Snowy Twilight Finale & Invite to Episode 3
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 3

6 Practical English Expressions in Episode 2:
1. snow-capped peaks: mountain tops covered in bright snow
2. keep an eye on: watch and look after something briefly
3. zero cell reception: no mobile phone signal at all
4. just in the nick of time: at the very last second before trouble
5. go out of your way: make a special effort to help someone
6. I wouldn't miss it for the world!: nothing could stop me from coming

Watch Episode 3 next (The Glasshouse Secret) in our Season 1 Playlist!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #EnglishListening #TravelEnglish #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, travel english conversation, winter train story english, shadowing english, 10 minute english listening, everyday american english, b1 english story, opic practice, the mountain express
```

- **Bình luận ghim:**
```text
Welcome to Episode 2 of Season 1 on OPIc Practice! Would you love to ride a glass-domed winter train through snow-capped mountains? Share your quiz score (1/3, 2/3, or 3/3) and write a sentence with "keep an eye on" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 02 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep02-the-mountain-train-stranger/final-10min-youtube.mp4` và ảnh bìa `LEFT ON THE TRAIN!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 03 (`The Glasshouse Secret`)** + `1 nút Subscribe`. *(Đồng thời quay lại Tập 01 gắn End screen trỏ sang Tập 02!)*
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages` (cột trái YouTube Studio):** Chọn Tập 2 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Two! Following Clara's invitation from the lighthouse, Leo boards the Mountain Express across snow-capped peaks — and races to protect her uncle Arthur's priceless blueprints when cell service disappears!
Nothing beats a winter train ride through the Rockies.
Excuse me, sir. Is this seat across from you taken?
Not at all — please join me! The mountain views from this dome car are unforgettable.
Look at those snow-capped peaks reflecting on the river! I've never seen scenery this dramatic up close.
I've ridden this line for thirty years. Inside this tube are my original hand-drawn blueprints for restoring the timber bridge at Summit Town tomorrow morning.
Hand-drawn originals? No digital backup copies?
Call me old-fashioned, young man — these archival linen drawings are the only copy in existence.
Ah, Pine Valley Depot! They're stopping ten minutes to clear snow off the upper switch. Let me stretch my legs and grab hot cocoa.
Could you keep an eye on my briefcase for five minutes? Can I bring you a cup of hot cocoa too?
That's very kind, thank you! Take your time.
Zero cell reception in this canyon... Wait, why isn't he walking back up through the cars?
Whoa — close call! That water nearly ruined his original drawings!
Excuse me! The gentleman sitting here boarded the rear car at Pine Depot, and his priceless blueprints are still here.
Ah, the dining car kitchen door between car four and car five jammed from frost! Mechanics will unlock it once we reach Summit Station in thirty minutes.
Could you radio the rear car conductor and let Arthur know his blueprints are completely dry and safe with me?
Right away — he must be worried sick!
Good news! My colleague found Mr. Arthur in Car Six — still holding two cups of lukewarm cocoa! He breathed a huge sigh of relief when he heard his drawings were safe.
He was still holding onto my cup of cocoa all this time? Tell him I'll wait right inside the warm station lodge fireplace by the main exit.
Leo! I cannot thank you enough. When that connecting door jammed, my heart nearly sank!
Not a single crease or drop of water. You truly went out of your way to look after my life's work.
Actually, your niece Clara from Cape Wind Lighthouse invited me north to meet you!
Wait — you're the friend who found my brother's 1994 lighthouse postcard? Come be my honored guest at tomorrow's bridge unveiling!
I wouldn't miss it for the world, Arthur! Now let me buy us two fresh cups of hot cocoa.
Funny how a jammed train door turned Clara's friend into a trusted colleague! This Sunday, bring Maya to the Autumn Farmers' Market — I'll show you my grandfather's hidden glasshouse!
A hidden glasshouse? That's the magic of train travel — one adventure leads straight into the next.
What a cozy winter episode! Now let's master six everyday expressions from the Mountain Express, practice speaking aloud, and take our three-question quiz!
Number one: snow-capped peaks. Look at those snow-capped peaks reflecting on the river!
Number two: keep an eye on. Could you keep an eye on my briefcase for five minutes?
Number three: zero cell reception. There is zero cell reception deep in the mountain canyon.
Number four: just in the nick of time. Leo lifted the blueprints just in the nick of time!
Number five: go out of your way. You truly went out of your way to protect my drawings.
Number six: wouldn't miss it for the world. I wouldn't miss tomorrow's bridge unveiling for the world!
Excuse me, sir. Is this seat across from you taken?
Could you keep an eye on my briefcase for five minutes?
Zero cell reception in this canyon...
You truly went out of your way to look after my life's work.
I wouldn't miss it for the world, Arthur!
Quiz time! Let's check how well you followed Episode Two aboard the Mountain Express!
Question one: What was inside Arthur's leather-and-brass tube?
Correct: B! His irreplaceable hand-drawn bridge blueprints!
Question two: Why couldn't Arthur walk back from the rear carriage right away?
It's B! He jumped aboard the tail car, and a frosted door blocked the aisle!
Question three: How did Leo save the blueprints on the canyon viaduct?
Yes, A — right in the nick of time!
Drop your quiz score in the comments, write a sentence using keep an eye on, and click Episode Three to visit Arthur's hidden glasshouse at the Autumn Market!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 2! Tiếp nối lời mời của Clara từ ngọn hải đăng, Leo bước lên chuyến tàu Mountain Express xuyên qua những đỉnh núi phủ tuyết và bảo vệ tập bản vẽ vô giá của chú Arthur khi mất sạch sóng điện thoại!
Không gì tuyệt bằng một chuyến tàu mùa đông xuyên qua dãy núi Rocky.
Xin lỗi bác ạ. Chỗ ngồi đối diện bác đã có ai ngồi chưa ạ?
Chưa có ai đâu, mời cậu cứ ngồi tự nhiên! Cảnh núi non nhìn từ toa kính vòm này thực sự không thể nào quên.
Nhìn những đỉnh núi phủ tuyết trắng phản chiếu xuống dòng sông kìa! Cháu chưa từng thấy khung cảnh nào hùng vĩ ở cự ly gần đến thế.
Tôi đã đi tuyến tàu này suốt ba mươi năm rồi. Bên trong chiếc ống này là bản gốc vẽ tay của tôi để phục dựng cây cầu gỗ cổ tại Thị trấn Đỉnh Núi vào sáng ngày mai.
Bản gốc vẽ tay sao ạ? Không có bản sao lưu kỹ thuật số nào ư?
Cứ gọi tôi là người hoài cổ nhé chàng trai trẻ, những bản vẽ trên vải lanh lưu trữ này là bản duy nhất tồn tại.
À, Trạm Thung Lũng Thông đây rồi! Tàu dừng mười phút để dọn tuyết ở ghi chuyển ray phía trên. Để tôi xuống duỗi chân và mua chút ca-cao nóng.
Cậu trông chừng giúp tôi chiếc cặp trong năm phút được không? Để tôi mua luôn cho cậu một ly ca-cao nóng nhé?
Bác tử tế quá, cháu cảm ơn bác! Bác cứ thong thả ạ.
Trong hẻm núi này mất sạch sóng điện thoại rồi... Khoan đã, sao bác ấy vẫn chưa đi bộ dọc các toa tàu để quay lại nhỉ?
Chà, suýt nữa thì nguy! Ly nước đó chút nữa là làm hỏng toàn bộ bản vẽ gốc của bác ấy rồi!
Xin lỗi chị! Bác khách ngồi ở bàn này đã lên toa cuối ở Trạm Thông, mà ống bản vẽ vô giá của bác ấy vẫn còn nằm ở đây.
À, cửa bếp toa ăn nối giữa toa số bốn và toa số năm vừa bị kẹt cứng do băng giá! Thợ máy sẽ mở khóa ngay khi tàu tới Ga Đỉnh Núi sau ba mươi phút nữa.
Chị có thể gọi bộ đàm cho trưởng toa cuối báo với bác Arthur rằng bản vẽ của bác ấy vẫn khô ráo và an toàn chỗ tôi không?
Tôi báo ngay đây, hẳn là bác ấy đang lo sốt vó!
Tin vui đây! Đồng nghiệp của tôi đã tìm thấy bác Arthur ở Toa số Sáu, trên tay vẫn đang cầm hai ly ca-cao ấm! Bác ấy đã thở phào nhẹ nhõm khi nghe tin bản vẽ vẫn an toàn.
Suốt nãy giờ bác ấy vẫn giữ ly ca-cao cho tôi sao? Nhờ chị nhắn với bác ấy tôi sẽ đợi ngay bên lò sưởi ấm áp trong sảnh ga cạnh lối ra chính nhé.
Leo ơi! Tôi không biết phải cảm ơn cậu sao cho đủ. Lúc cánh cửa nối toa bị kẹt, tim tôi suýt chút nữa như ngừng đập!
Không một nếp nhăn hay một giọt nước nào. Cậu thực sự đã hết lòng tận tâm bảo vệ tâm huyết cả đời của tôi.
Thật ra cháu gái Clara của bác ở Ngọn hải đăng Cape Wind đã mời cháu lên phía bắc gặp bác đấy ạ!
Khoan đã, cậu chính là người bạn đã tìm thấy tấm bưu thiếp năm 1994 của anh trai tôi sao? Sáng mai hãy làm khách mời danh dự tại lễ ra mắt cây cầu nhé!
Nhất định cháu không đời nào bỏ lỡ đâu bác Arthur! Giờ hãy để cháu mời hai bác cháu mình hai ly ca-cao nóng mới nhé.
Thú vị thật, một cánh cửa tàu bị kẹt lại biến bạn của Clara thành đồng nghiệp đáng tin cậy! Chủ nhật này dẫn Maya tới Phiên chợ Nông sản Mùa thu nhé, tôi sẽ cho hai cháu xem khu nhà kính bí mật của ông nội tôi!
Một khu nhà kính bí mật ư? Đó chính là điều kỳ diệu của những chuyến tàu, một cuộc phiêu lưu dẫn thẳng sang hành trình kế tiếp.
Một tập phim mùa đông thật ấm áp phải không nào! Giờ hãy nắm vững sáu cụm từ giao tiếp từ chuyến tàu xuyên núi, luyện nói thành tiếng và làm bài đố vui ba câu hỏi nhé!
Số một: snow-capped peaks, những đỉnh núi phủ tuyết trắng. Nhìn những đỉnh núi phủ tuyết phản chiếu xuống dòng sông kìa!
Số hai: keep an eye on, trông chừng giúp thứ gì. Cậu trông chừng giúp tôi chiếc cặp trong năm phút được không?
Số ba: zero cell reception, mất sạch sóng điện thoại. Sâu trong hẻm núi không có một vạch sóng điện thoại nào.
Số bốn: just in the nick of time, vừa kịp lúc suýt soát. Leo đã nhấc ống bản vẽ lên vừa kịp lúc!
Số năm: go out of your way, tận tâm chịu khó giúp đỡ ai. Cậu thực sự đã hết lòng bảo vệ những bản vẽ của tôi.
Số sáu: wouldn't miss it for the world, không đời nào bỏ lỡ. Tôi nhất định không đời nào bỏ lỡ lễ ra mắt cây cầu ngày mai!
Xin lỗi bác ạ. Chỗ ngồi đối diện bác đã có ai ngồi chưa ạ?
Cậu trông chừng giúp tôi chiếc cặp trong năm phút được không?
Trong hẻm núi này mất sạch sóng điện thoại rồi...
Cậu thực sự đã hết lòng tận tâm bảo vệ tâm huyết cả đời của tôi.
Nhất định cháu không đời nào bỏ lỡ đâu bác Arthur!
Đến giờ đố vui rồi! Hãy kiểm tra xem bạn theo dõi Tập 2 trên chuyến tàu Mountain Express kỹ đến đâu nhé!
Câu hỏi một: Bên trong chiếc ống bọc da và đồng của bác Arthur chứa thứ gì?
Đáp án đúng là B! Bản vẽ gốc vẽ tay duy nhất không thể thay thế để phục dựng cây cầu lịch sử!
Câu hỏi hai: Vì sao bác Arthur không thể đi bộ ngay từ toa cuối quay trở lên?
Đó là đáp án B! Bác kịp nhảy lên toa cuối nhưng cánh cửa toa ăn bị đóng băng chắn ngang lối đi!
Câu hỏi ba: Leo đã cứu ống bản vẽ trên cầu vòm hẻm núi bằng cách nào?
Đúng rồi, đáp án A: nhấc kịp ống bản vẽ lên khô ráo ngay trước khi ly nước đổ tràn qua mặt bàn!
Hãy để lại điểm đố vui dưới phần bình luận, tập viết một câu với cụm keep an eye on và bấm sang Tập 3 để ghé thăm khu nhà kính bí mật của bác Arthur ở Phiên chợ Mùa thu nhé!
```
