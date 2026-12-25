# EP05: The Rainy Night Bakery (Tiệm bánh đêm mưa ở phố cổ) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 5)

> **Tệp kịch bản sản xuất độc lập — Tập 05 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi nối liền không gian trong một góc phố mưa ấm áp (**Trạm xe buýt mưa → Chạy qua đường đẩy cửa Tiệm bánh đêm → Bước qua vòm cửa vào Bếp lò gạch nướng bánh → Quay ra Quầy bánh đón khách tránh mưa → Bước ra hiên mưa tạnh đón xe buýt**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1:** Nối tiếp lời giới thiệu của Clara ở cuối **Tập 04**, cơn mưa lớn làm trễ chuyến xe buýt về phố cổ đưa `@Leo` và `@Maya` bước vào tiệm bánh đêm ấm áp → Cuối tập gặp `@Chloe` (chủ hiệu sách nổi trên kênh đào) mời cả hai sáng mai ghé thuyền sách (nối thẳng sang **Tập 06: The Floating Bookboat**!).

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP05` *(Mùa 1 · Tập 5 — nối tiếp `EP04`, dẫn thẳng sang `EP06`)*
- **Chủ đề tiếng Anh:** Xử lý sự cố thời tiết và trễ chuyến xe, gọi đồ ăn ấm, cùng chung tay giúp đỡ và làm quen bạn mới (`A2 – B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 4 đại cảnh nối liền + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 4 đại cảnh 2D nối liền không gian (`@Set1` → `@Set4`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Arthur` *(vai bác thợ bánh Henry, bạn cũ của bác Arthur và Clara)*, `@Chloe` *(chủ hiệu sách nổi trên kênh đào ghé tránh mưa)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 5 tài nguyên đêm mưa ấm áp dưới đây:**

### Đại cảnh 1: `@Set_RainyBusStop` — Trạm xe buýt phố cổ đêm mưa đối diện tiệm bánh sáng đèn
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a quiet cobblestone street in Old Port Town during a gentle evening rainstorm. Foreground: dark-inked wooden bus stop shelter edge with diagonal raindrop streaks and rippling puddles reflecting warm golden light. Midground across the wet cobblestones: a cozy red-brick corner bakery glowing butter-yellow through large arched rain-streaked windows beneath a striped awning. Background: softer desaturated twilight slate-blue harbor rooftops and misty streetlights. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable text.
```

### Đại cảnh 2: `@Set_BakeryFront` — Quầy tiệm bánh đêm ấm áp nhìn ra cửa sổ mưa
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: cozy interior of an old-fashioned artisan corner bakery on a rainy night. Foreground: dark-inked oak pastry counter holding glass display domes filled with cinnamon rolls, golden sourdough loaves, and ceramic teacups beside a small hanging brass entrance bell. Midground: warm cream plaster walls, tidy wooden window booth with soft amber hanging lamps, and an open brick archway leading into the glowing back oven room. Background through the large rain-streaked front window: softer desaturated blue rainy cobblestones and misty streetlights. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 3: `@Set_WarmOvenRoom` — Phòng lò gạch nướng bánh cổ ấm nồng ánh nến
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: interior of the back brick-oven baking room connected to the shop through an open archway. Foreground: dark-inked flour-dusted oak dough workbench holding wooden rolling pins, proofing baskets, and linen cloths. Midground: classic arched red-brick hearth oven glowing with cozy stylized apricot embers, long wooden bread peel, and warm golden candles on wall shelves. Background through the open doorway: glimpse of the cozy front bakery counter. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_ClearingRainLane` — Con phố cảng vừa tạnh mưa long lanh ánh đèn đêm
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: cobblestone harbor lane right outside the warm brick bakery just as evening rain clears. Foreground: dark-inked glowing bakery doorway awning and glistening wet stones reflecting warm butter-yellow lamppost light. Midground: quiet stone canal bridge and vintage coastal bus headlights approaching gently down the street. Background: softer desaturated calm indigo clearing sky with breaking clouds and a pale crescent moon above harbor gables. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_SourdoughBag` — Túi bánh mì nóng kèm tấm bản đồ vẽ tay kênh đào
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up on a warm oak bakery counter showing a rustic kraft paper bag holding a golden crusty sourdough loaf with delicate curling cream steam, two glazed cinnamon rolls on a ceramic plate, and a neatly folded cream hand-drawn canal map sketching a cute little floating bookboat beside a stone bridge, sharp crisp dark-charcoal outlines — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Phố cổ đêm mưa + `@Hannah` nối mạch Tập 4 + Hồi 1: Trễ xe buýt và chạy sang tiệm bánh
- **Tài nguyên `@`:** `@Set_RainyBusStop`, `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Rainy Old Port Opening Vista: Smooth 2D multiplane pan across @Set_RainyBusStop as soft rain ripples in amber-lit puddles and the cozy brick bakery glows warmly across the wet cobblestones. Gentle rain sound, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP04): Medium shot of @Hannah smiling warmly at her desk: "Welcome back to Episode Five! Heading home from Redwood Lake, a coastal rainstorm delays Leo and Maya's bus — leading them straight into Clara's favorite midnight bakery!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Waiting Under the Bus Shelter: Inside the wooden shelter of @Set_RainyBusStop as rain falls steadily; @Maya glances at the bus schedule board shivering lightly while @Leo checks his watch: "The coastal bus is delayed by ninety minutes because of flooding on the bridge. We'll have to wait out the storm."
  4. [36s-48s] [Transition: Direct cut following Leo's gaze across the wet lane] Spotting the Warm Bakery: @Leo smiles pointing right across the glistening street toward the glowing amber bakery window: "Hey, look across the street — Harbor Lane Bakery! Just like Clara told us, the oven light is still on!"
  5. [48s-60s] [Exit Beat — Opening Umbrella & Crossing Straight to the Bakery Door] Dashing Across the Street: @Maya grins popping open a compact sage umbrella: "This folding umbrella really came in handy! Let's run over!" Both jog cheerfully under the umbrella across the wet cobblestones right up to the glowing bakery door and reach for the brass handle.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, steady rain & footsteps, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Đẩy cửa bước vào Tiệm bánh đêm và sự cố cúp điện (`@Set_BakeryFront`)
- **Tài nguyên `@`:** `@Set_BakeryFront`, `@Leo`, `@Maya`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Pushing open the bakery door straight from the rainy street] Warm Shop Bell Welcome: Camera inside @Set_BakeryFront as the wooden door swings open with a cheerful brass bell chime; @Leo and @Maya step inside folding their wet umbrella while warm golden pastry light greets them. Shop bell chime & fading rain, no speech.
  2. [12s-24s] [Transition: Smooth pan over to the oak counter] Greeting Baker Henry: Kindly @Arthur (wearing a clean cream baker's apron over his dusty-blue shirt) steps from behind the glass pastry dome smiling warmly: "Good evening, travelers! Come in out of the rain — what can I get you two tonight?"
  3. [24s-36s] [Transition: Direct cut to Maya and Leo drying their hands by the display] Ordering Warm Comfort: @Maya smiles warmly smelling the cinnamon air: "Two cups of hot ginger tea and two cinnamon rolls, please! Clara from Redwood Lake told us you bake past midnight."
  4. [36s-48s] [Transition: Direct cut back to Baker Henry pouring steaming tea] Why the Midnight Oven Runs: @Arthur chuckles proudly behind his round glasses: "Ah, my friend Clara! Every night I bake fifty sourdough loaves for the dawn harbor fishermen — rain or shine."
  5. [48s-60s] [Exit Beat — Lights Flicker Out & Leading Them Through the Back Archway] Sudden Storm Power Cut: Distant thunder rumbles gently and the hanging storefront bulbs flicker off, leaving warm orange hearth light spilling through the open brick archway! @Arthur grabs a brass candlestick unbothered: "The storm knocked out the street power, yet my brick hearth never needs electricity! Come on back where it's warm." He walks through the brick archway as @Leo and @Maya follow right behind.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, shop bell & soft thunder, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Cùng nhào bột trong phòng lò gạch ánh nến (`@Set_WarmOvenRoom`)
- **Tài nguyên `@`:** `@Set_WarmOvenRoom`, `@Arthur`, `@Leo`, `@Maya`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Walking straight through the open archway into @Set_WarmOvenRoom] Candlelit Brick-Oven Warmth: @Arthur sets the brass candlestick onto the flour-dusted oak workbench of @Set_WarmOvenRoom while warm apricot embers glow brightly inside the arched brick oven behind him; @Leo and @Maya look around delighted. Crackling oven fire, no speech.
  2. [12s-24s] [Transition: Medium shot at the flour workbench] Falling Behind on the Dawn Batch: @Arthur glances at the tall wooden racks of unshaped dough with a slight sigh: "Without the electric mixer, shaping thirty more loaves by hand before dawn will take me twice as long."
  3. [24s-36s] [Transition: Clean direct cut to Leo rolling up his olive jacket sleeves] Offering to Pitch In: @Leo washes his hands at the little corner sink and grins warmly while @Maya ties her hair tighter: "We've got ninety minutes before our bus arrives. Show us how to fold the dough — we'd love to pitch in!"
  4. [36s-48s] [Transition: Lively two-shot kneading side by side] Learning the Craft Together: Warm joyful sequence as @Arthur guides @Leo and @Maya dusting flour and folding round loaves cleanly onto wooden proofing paddles: "Fold gently from the edges — you two are natural bakers! Look how smooth that crust will be."
  5. [48s-60s] [Exit Beat — Pulling Golden Loaves Out & Carrying Tray Back Through the Archway] Fresh Out of the Oven: A vintage brass kitchen timer rings! @Arthur slides the long wooden bread peel into the glowing hearth, pulls out fragrant crusty golden sourdough loaves steaming lightly, and heads back through the archway toward the storefront: "Fresh out of the oven! Let's set these on the front rack."

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, oven crackle & brass timer ding, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Điện sáng trở lại và đón đoàn khách lỡ xe vào trú mưa (`@Set_BakeryFront`)
- **Tài nguyên `@`:** `@Set_BakeryFront`, `@Arthur`, `@Leo`, `@Maya`, `@Chloe`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Carrying steaming sourdough loaves back through the archway into @Set_BakeryFront] Lights Return to the Bakery: As @Arthur, @Leo, and @Maya place the steaming loaves onto the oak counter of @Set_BakeryFront, the warm amber hanging lamps flicker cheerfully back on! Soft lamp hum & relieved smiles, no speech.
  2. [12s-24s] [Transition: Brass entrance bell chimes as the front door opens] Stranded Commuters Arrive: The front door swings open and poised @Chloe steps in shaking a navy umbrella alongside two other travelers drawn by the warm glow: "Excuse me! We saw your lights come back on from the bus stop — is anything still warm?"
  3. [24s-36s] [Transition: Clean direct cut to Baker Henry beaming behind the counter] Serving Warm Bread: @Arthur slices a steaming golden sourdough loaf warmly while @Leo pours cups of ginger tea: "You timed it perfectly! Every loaf on this rack is fresh out of the oven."
  4. [36s-48s] [Transition: Medium close-up of Chloe tasting warm bread smiling] Instant Warmth & Gratitude: @Chloe takes a happy bite by the counter and sighs in comfort: "I was having such a stressful rainy evening, and this warm sourdough turned my whole night around!"
  5. [48s-60s] [Exit Beat — Carrying Teacups Over to the Cozy Window Booth] Joining the Window Table: @Maya carries a plate of cinnamon rolls over to the rain-streaked window booth gesturing warmly to @Chloe: "Come sit by the window with us while we wait for the rain to clear!" All three walk over and settle around the cozy wooden table.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, shop bell & cheerful murmur, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Trò chuyện bên cửa sổ mưa và biết về Hiệu sách nổi (`@Set_BakeryFront`)
- **Tài nguyên `@`:** `@Set_BakeryFront`, `@Chloe`, `@Leo`, `@Maya`, `@Arthur`, `@Prop_SourdoughBag`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous at the warm rain-streaked window booth] Cozy Rainy Conversation: Medium three-shot as @Leo, @Maya, and @Chloe sip steaming tea beside the raindrop-beaded glass; @Chloe asks curiously: "Wait — you two helped shape that whole midnight batch? Do you live here in Old Port Town?"
  2. [12s-24s] [Transition: Direct cut to Leo smiling modestly] Making the Best of a Delay: @Leo chuckles lightly brushing a tiny fleck of flour off his olive sleeve: "We're just passing through on our way home from Redwood Lake! When a storm delays your bus, you just make the best of it."
  3. [24s-36s] [Transition: Direct cut back to Chloe smiling brightly] Introducing the Floating Bookboat: @Chloe's eyes brighten warmly as she pulls a folded cream canal map from her navy jacket: "If you love hidden stories, I run a floating bookshop on a wooden barge moored along East Canal just two blocks from here!"
  4. [36s-48s] [Transition: Match-cut onto @Prop_SourdoughBag & canal sketch map on the table] Baker Henry's Gift on the House: @Arthur walks over placing a warm paper bag of golden sourdough (@Prop_SourdoughBag) on their table smiling fondly: "For my two best midnight helpers, these warm loaves and your tea tonight are completely on the house!"
  5. [48s-60s] [Exit Beat — Rain Tap Softens & Coastal Bus Headlights Appear Outside] Rain Clearing & Bus Approaching: Through the front window, rain slows to a light mist and warm yellow headlights of the coastal bus glide smoothly up to the shelter across the street! @Maya glances out smiling: "Look — the rain stopped, and our bus just pulled in!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, soft rain easing & distant bus hum, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Lời hẹn sáng mai tại Hiệu sách nổi và bước ra phố tạnh mưa (`@Set_BakeryFront` → `@Set_ClearingRainLane`)
- **Tài nguyên `@`:** `@Set_BakeryFront`, `@Set_ClearingRainLane`, `@Leo`, `@Maya`, `@Arthur`, `@Chloe`, `@Prop_SourdoughBag`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Standing up from the window booth holding the warm bread bag] Packing Warm Bread & Canal Map: @Leo holds the steaming kraft bag (@Prop_SourdoughBag) gratefully while @Maya tucks @Chloe's folded canal map safely into her bag: "Thank you so much, Henry! We'll never forget baking by candlelight."
  2. [12s-24s] [Transition: Direct cut to Chloe handing them an invitation bookmark by the doorway] Season 1 Bridge to Episode 6: @Chloe smiles warmly as all four walk together toward the front bakery door: "Stay in town one extra morning! Walk down to East Canal Bridge at nine o'clock and step aboard my floating bookboat!"
  3. [24s-36s] [Transition: Direct cut to Maya grinning eagerly] Accepting the Bookboat Invite: @Maya clasps her vintage camera smiling brightly at @Leo: "A floating bookshop on a quiet canal? We wouldn't miss that for anything!"
  4. [36s-48s] [Transition: Match-cut pushing open the front door with brass bell chime] Stepping Out Into Fresh Night Air: Camera outside on @Set_ClearingRainLane as the bakery door swings open and @Leo and @Maya step under the striped awning onto wet cobblestones shimmering under amber streetlights; @Arthur and @Chloe wave warmly from the glowing doorway.
  5. [48s-60s] [Exit Beat — Walking Across the Wet Cobblestones Toward the Glowing Bus] Heading Into the Clear Night: Wide 2D multiplane tracking shot as @Leo and @Maya stroll peacefully across the gleaming puddles carrying their warm sourdough bag toward the waiting bus beneath a clearing sky and pale crescent moon. Soft evening breeze & puddle footsteps, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, brass door bell & crisp night air, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Đêm phố cổ trong trẻo, nhá hàng Tập 06 và `@Hannah` chuyển sang Học Từ Vựng
- **Tài nguyên `@`:** `@Set_ClearingRainLane`, `@Leo`, `@Maya`, `@Prop_SourdoughBag`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-15s] [Entry Beat — Pausing at the little canal bridge edge on their way to the inn] Warm Bread Under the Crescent Moon: Medium two-shot on @Set_ClearingRainLane as @Leo breaks off a steaming warm piece of sourdough from @Prop_SourdoughBag sharing it with @Maya while canal lights shimmer calmly behind them: "Honestly, getting stuck in the rain tonight turned into the best part of our week."
  2. [15s-30s] [Transition: Clean direct cut to Maya glancing down the misty canal] Looking Ahead to Tomorrow Morning: @Maya smiles warmly holding up the folded sketch of the floating bookboat: "And tomorrow morning, we step aboard that floating bookboat right down this canal!"
  3. [30s-45s] [Exit Beat — Graceful 2D Pull-Back Over Glowing Old Port Rooftops] Clearing Harbor Night Vista: Slow multiplane pull-back rising over the glowing amber windows of Harbor Lane Bakery, wet cobblestone lanes, and the peaceful canal bridge beneath breaking night clouds and the crescent moon. Soft harbor breeze, no speech.
  4. [45s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling warmly at her oak desk in @StudioSet: "Didn't that rainy night bakery feel so cozy? Now let's master six super useful everyday English expressions from Episode Five, practice shadowing aloud, and take our quick quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 05 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. WAIT OUT THE STORM`** | `/weɪt aʊt ðə stɔːrm/` | `Stay somewhere safe until bad weather passes (Trú chờ cho cơn mưa bão tạnh hẳn)` — Hannah: `"Number one: wait out the storm. We'll have to wait out the storm at the bakery."`
2. **`2. COME IN HANDY`** | `/kʌm ɪn ˈhændi/` | `Turn out to be very useful at the right moment (Hóa ra lại rất hữu ích đúng lúc)` — Hannah: `"Number two: come in handy. This folding umbrella really came in handy!"`
3. **`3. PITCH IN`** | `/pɪtʃ ɪn/` | `Join in and help a group finish a job (Cùng xắn tay vào phụ giúp một tay)` — Hannah: `"Number three: pitch in. Show us how to fold the dough — we'd love to pitch in!"`
4. **`4. FRESH OUT OF THE OVEN`** | `/freʃ aʊt əv ði ˈʌvn/` | `Just baked and still piping hot (Vừa mới ra lò còn nóng hổi)` — Hannah: `"Number four: fresh out of the oven. Every loaf on this rack is fresh out of the oven."`
5. **`5. ON THE HOUSE`** | `/ɑːn ðə haʊs/` | `Given free of charge by a restaurant or shop (Quán mời miễn phí không tính tiền)` — Hannah: `"Number five: on the house. These warm loaves and your tea tonight are on the house!"`
6. **`6. MAKE THE BEST OF IT`** | `/meɪk ðə best əv ɪt/` | `Stay positive and enjoy a difficult situation (Tận dụng tối đa hoàn cảnh hiện tại một cách lạc quan)` — Hannah: `"Number six: make the best of it. When a storm delays your bus, you just make the best of it."`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Maya` *(từ Block 01 Shot 5)*: `"This folding umbrella really came in handy!"` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Leo` *(từ Block 03 Shot 3)*: `"Show us how to fold the dough — we'd love to pitch in!"` → `Card_Shadow2` (`6s`).
3. `@Arthur` *(từ Block 04 Shot 3)*: `"Every loaf on this rack is fresh out of the oven."` → `Card_Shadow3` (`6s`).
4. `@Leo` *(từ Block 05 Shot 2)*: `"When a storm delays your bus, you just make the best of it."` → `Card_Shadow4` (`6s`).
5. `@Arthur` *(từ Block 05 Shot 4)*: `"These warm loaves and your tea tonight are completely on the house!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Quiz time! Let's check how well you remember every warm detail of Episode Five!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: Why did Leo and Maya stop at Harbor Lane Bakery at night?"` · A) They forgot their hotel address · **B) A coastal rainstorm delayed their bus by ninety minutes** · C) They were looking for a coffee machine → `"Correct: B! A rainstorm delayed their bus, so they waited out the storm inside!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: How did Leo and Maya help Baker Henry when the power went out?"` · **A) They pitched in to shape sourdough loaves by hand in the candlelit oven room** · B) They repaired the street power lines · C) They drove the delivery truck → `"It's A! They rolled up their sleeves and shaped the dawn batch by hand!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: What does 'on the house' mean?"` · A) Placed on the roof · B) Delivered to your home · **C) Given free of charge by the shop owner** → `"Yes, C — Baker Henry gifted them warm sourdough and tea free of charge!"`
- `Block10_Outro` (`10s`): `"Drop your quiz score below, write a sentence using come in handy, and click Episode Six to step aboard the Floating Bookboat!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep05-the-rainy-night-bakery --check-audio
python google-flow-stories/merge_10min.py ep05-the-rainy-night-bakery
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Maya`, `@Arthur`, `@Set_BakeryFront`, `@Prop_SourdoughBag`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): on the right two-thirds, warm amber-lit @Set_BakeryFront with rain streaking the glass behind as smiling @Arthur hands steaming golden sourdough (@Prop_SourdoughBag) across the oak counter to delighted @Leo and @Maya. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "MIDNIGHT BAKERY!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 05 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `85/100` ký tự):**
  `Learn English Through Story: The Rainy Night Bakery (EP 5, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 5): The Rainy Night Bakery, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 5: The Rainy Night Bakery! When a coastal rainstorm delays their bus home from Redwood Lake, Leo and Maya duck into a cozy midnight bakery, pitch in during a power outage, and meet a friendly bookboat captain.

Lesson Chapters:
00:00 Intro & Act 1: Caught in the Rain at Old Port Bus Stop
01:00 Act 2: Stepping Inside Harbor Lane Bakery & Power Cut
02:00 Act 3: Baking Sourdough by Candlelight Together
03:00 Act 4: Lights Return & Stranded Travelers Arrive
04:00 Act 5: Rainy Window Chat & The Floating Bookboat
05:00 Act 6: Warm Bread On the House & Rain Clearing
06:00 Act 7: Quiet Harbor Night & Invite to Episode 6
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 6

6 Everyday English Expressions in Episode 5:
1. wait out the storm: stay somewhere safe until bad weather passes
2. come in handy: turn out to be useful at the right time
3. pitch in: join in and help complete a task together
4. fresh out of the oven: just baked and still piping hot
5. on the house: free of charge, gifted by the shop or café
6. make the best of it: stay cheerful and turn a setback into a good time

Watch Episode 6 next (The Floating Bookboat) in our Season 1 Playlist!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #DailyEnglish #EnglishListening #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, cozy rainy night story english, bakery conversation english, shadowing english, 10 minute english listening, everyday american english, a2 b1 english story, opic practice, the rainy night bakery
```

- **Bình luận ghim:**
```text
Welcome to Episode 5 of Season 1 on OPIc Practice! What is your favorite warm snack on a rainy night? Drop your quiz score (1/3, 2/3, or 3/3) and write a sentence with "come in handy" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 05 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep05-the-rainy-night-bakery/final-10min-youtube.mp4` và ảnh bìa `MIDNIGHT BAKERY!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 06 (`The Floating Bookboat`)** + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 5 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Five! Heading home from Redwood Lake, a coastal rainstorm delays Leo and Maya's bus — leading them straight into Clara's favorite midnight bakery!
The coastal bus is delayed by ninety minutes because of flooding on the bridge. We'll have to wait out the storm.
Hey, look across the street — Harbor Lane Bakery! Just like Clara told us, the oven light is still on!
This folding umbrella really came in handy! Let's run over!
Good evening, travelers! Come in out of the rain — what can I get you two tonight?
Two cups of hot ginger tea and two cinnamon rolls, please! Clara from Redwood Lake told us you bake past midnight.
Ah, my friend Clara! Every night I bake fifty sourdough loaves for the dawn harbor fishermen — rain or shine.
The storm knocked out the street power, yet my brick hearth never needs electricity! Come on back where it's warm.
Without the electric mixer, shaping thirty more loaves by hand before dawn will take me twice as long.
We've got ninety minutes before our bus arrives. Show us how to fold the dough — we'd love to pitch in!
Fold gently from the edges — you two are natural bakers! Look how smooth that crust will be.
Fresh out of the oven! Let's set these on the front rack.
Excuse me! We saw your lights come back on from the bus stop — is anything still warm?
You timed it perfectly! Every loaf on this rack is fresh out of the oven.
I was having such a stressful rainy evening, and this warm sourdough turned my whole night around!
Come sit by the window with us while we wait for the rain to clear!
Wait — you two helped shape that whole midnight batch? Do you live here in Old Port Town?
We're just passing through on our way home from Redwood Lake! When a storm delays your bus, you just make the best of it.
If you love hidden stories, I run a floating bookshop on a wooden barge moored along East Canal just two blocks from here!
For my two best midnight helpers, these warm loaves and your tea tonight are completely on the house!
Look — the rain stopped, and our bus just pulled in!
Thank you so much, Henry! We'll never forget baking by candlelight.
Stay in town one extra morning! Walk down to East Canal Bridge at nine o'clock and step aboard my floating bookboat!
A floating bookshop on a quiet canal? We wouldn't miss that for anything!
Honestly, getting stuck in the rain tonight turned into the best part of our week.
And tomorrow morning, we step aboard that floating bookboat right down this canal!
Didn't that rainy night bakery feel so cozy? Now let's master six super useful everyday English expressions from Episode Five, practice shadowing aloud, and take our quick quiz!
Number one: wait out the storm. We'll have to wait out the storm at the bakery.
Number two: come in handy. This folding umbrella really came in handy!
Number three: pitch in. Show us how to fold the dough — we'd love to pitch in!
Number four: fresh out of the oven. Every loaf on this rack is fresh out of the oven.
Number five: on the house. These warm loaves and your tea tonight are on the house!
Number six: make the best of it. When a storm delays your bus, you just make the best of it.
This folding umbrella really came in handy!
Show us how to fold the dough — we'd love to pitch in!
Every loaf on this rack is fresh out of the oven.
When a storm delays your bus, you just make the best of it.
These warm loaves and your tea tonight are completely on the house!
Quiz time! Let's check how well you remember every warm detail of Episode Five!
Question one: Why did Leo and Maya stop at Harbor Lane Bakery at night?
Correct: B! A rainstorm delayed their bus, so they waited out the storm inside!
Question two: How did Leo and Maya help Baker Henry when the power went out?
It's A! They rolled up their sleeves and shaped the dawn batch by hand!
Question three: What does on the house mean?
Yes, C — Baker Henry gifted them warm sourdough and tea free of charge!
Drop your quiz score below, write a sentence using come in handy, and click Episode Six to step aboard the Floating Bookboat!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 5! Trên đường rời Hồ Gương về nhà, cơn mưa ven biển làm trễ chuyến xe buýt của Leo và Maya, dẫn hai bạn bước thẳng vào tiệm bánh nửa đêm yêu thích của Clara!
Chuyến xe buýt ven biển bị trễ chín mươi phút vì đường cầu bị ngập nước. Chúng ta đành phải trú chờ cơn bão tạnh thôi.
Này, nhìn sang bên kia đường kìa, Tiệm bánh Ngõ Cảng! Đúng như Clara nói, đèn lò nướng vẫn đang sáng!
Chiếc ô gấp này hóa ra lại quá hữu ích đúng lúc! Chạy sang bên đó thôi!
Chào buổi tối hai vị khách! Mời vào tránh mưa nhé, tối nay hai cháu muốn dùng gì nào?
Cho cháu hai tách trà gừng nóng và hai chiếc bánh cuộn quế ạ! Clara ở Hồ Gương kể bác nướng bánh tới quá nửa đêm.
À, cô bạn Clara của tôi! Đêm nào tôi cũng nướng năm mươi ổ bánh mì men tự nhiên cho ngư dân bến cảng sáng sớm, dù nắng hay mưa.
Cơn bão làm mất điện cả khu phố rồi, nhưng chiếc lò gạch cổ của tôi thì chẳng bao giờ cần điện cả! Vào phòng trong cho ấm nào.
Không có máy trộn điện, nặn tay ba mươi ổ bánh nữa trước bình minh chắc phải mất gấp đôi thời gian.
Chúng cháu còn tận chín mươi phút nữa xe buýt mới tới. Bác chỉ chúng cháu cách gấp bột đi, chúng cháu rất muốn phụ bác một tay!
Gấp nhẹ từ mép bột vào nhé, hai cháu đúng là thợ bánh bẩm sinh đấy! Xem lớp vỏ bột mịn chưa kìa.
Vừa mới ra lò nóng hổi luôn! Cùng mang lên kệ phía trước nào.
Xin lỗi bác ạ! Chúng tôi nhìn từ trạm xe buýt thấy đèn tiệm sáng lại rồi, ở đây còn món gì ấm nóng không ạ?
Cô đến đúng lúc lắm! Từng ổ bánh trên kệ này đều vừa mới ra lò nóng hổi đấy.
Buổi tối mưa gió của tôi vốn đang rất căng thẳng, vậy mà ổ bánh mì ấm này làm cả đêm nay tươi sáng hẳn lên!
Mời chị qua bàn cạnh cửa sổ ngồi cùng chúng tôi trong lúc chờ mưa tạnh nhé!
Khoan đã, hai bạn vừa phụ nặn cả mẻ bánh nửa đêm này sao? Hai bạn sống ở Phố Cảng Cổ à?
Chúng tôi chỉ ghé ngang trên đường từ Hồ Gương về thôi! Khi cơn bão làm trễ xe buýt, mình cứ vui vẻ tận dụng tối đa khoảng thời gian này.
Nếu hai bạn thích những câu chuyện ẩn giấu, tôi có một hiệu sách nổi trên chiếc thuyền gỗ neo dọc Kênh Đông chỉ cách đây hai dãy nhà thôi!
Tặng riêng hai phụ bếp nửa đêm tuyệt vời nhất của tôi, mấy ổ bánh nóng và trà tối nay hoàn toàn do quán mời miễn phí nhé!
Nhìn kìa, trời đã tạnh mưa, và chuyến xe buýt của chúng ta vừa tấp vào bến rồi!
Cảm ơn bác Henry rất nhiều ạ! Chúng cháu sẽ không bao giờ quên buổi nướng bánh dưới ánh nến hôm nay.
Ở lại thị trấn thêm một buổi sáng đi! Chín giờ sáng mai hãy đi bộ xuống Cầu Kênh Đông rồi bước lên thuyền sách nổi của tôi nhé!
Một hiệu sách nổi trên con kênh yên bình ư? Nhất định chúng tôi không thể bỏ lỡ rồi!
Thật lòng mà nói, bị kẹt mưa tối nay hóa ra lại trở thành kỷ niệm tuyệt nhất trong tuần của chúng ta.
Và sáng ngày mai, chúng ta sẽ bước lên chiếc thuyền sách nổi ngay dọc con kênh này!
Tiệm bánh đêm mưa vừa rồi thật ấm cúng phải không bạn? Giờ hãy nắm vững sáu cụm từ giao tiếp cực hữu ích từ Tập 5, luyện nói Shadowing và làm bài đố vui nhanh nhé!
Số một: wait out the storm, trú chờ cơn bão đi qua. Chúng ta đành trú chờ mưa tạnh ở tiệm bánh.
Số hai: come in handy, trở nên hữu ích đúng lúc. Chiếc ô gấp này thực sự hữu ích đúng lúc!
Số ba: pitch in, cùng xắn tay vào phụ giúp. Chỉ chúng cháu cách gấp bột đi, chúng cháu rất muốn phụ một tay!
Số bốn: fresh out of the oven, vừa mới ra lò nóng hổi. Mọi ổ bánh trên kệ này đều vừa mới ra lò.
Số năm: on the house, quán mời miễn phí. Mấy ổ bánh ấm và trà tối nay là quán mời miễn phí nhé!
Số sáu: make the best of it, lạc quan tận dụng hoàn cảnh hiện tại. Khi bão làm trễ xe buýt, bạn cứ tận dụng thật tốt khoảng thời gian đó.
Chiếc ô gấp này hóa ra lại rất hữu ích đúng lúc!
Bác chỉ chúng cháu cách gấp bột đi, chúng cháu rất muốn phụ bác một tay!
Từng ổ bánh trên kệ này đều vừa mới ra lò nóng hổi.
Khi cơn bão làm trễ xe buýt, bạn cứ vui vẻ tận dụng khoảng thời gian đó.
Mấy ổ bánh ấm và trà tối nay hoàn toàn do quán mời miễn phí nhé!
Đến giờ đố vui rồi! Hãy kiểm tra xem bạn nhớ kỹ từng chi tiết ấm áp của Tập 5 đến đâu nhé!
Câu hỏi một: Vì sao Leo và Maya ghé vào Tiệm bánh Ngõ Cảng vào ban đêm?
Đáp án đúng là B! Một cơn mưa bão ven biển làm trễ chuyến xe buýt chín mươi phút nên hai bạn vào trú mưa!
Câu hỏi hai: Leo và Maya đã giúp bác thợ bánh Henry thế nào khi khu phố mất điện?
Đó là đáp án A! Hai bạn xắn tay vào nặn mẻ bánh sáng sớm bằng tay trong phòng lò gạch ánh nến!
Câu hỏi ba: Cụm từ on the house có nghĩa là gì?
Đúng rồi, đáp án C: được chủ quán tặng miễn phí không tính tiền!
Hãy để lại điểm đố vui bên dưới, đặt một câu với cụm come in handy và bấm sang Tập 6 để cùng bước lên Hiệu sách nổi trên kênh đào nhé!
```
