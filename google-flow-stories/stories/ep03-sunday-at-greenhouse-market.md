# EP03: The Glasshouse Secret (Bí mật khu vườn nhà kính sáng Chủ nhật) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 3)

> **Tệp kịch bản sản xuất độc lập — Tập 03 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi đi bộ nối liền không gian (**Chợ nông sản → Lối mòn leo đồi táo → Đẩy cửa bước vào Nhà kính cổ → Qua cửa vườn sang Bếp lò gạch → Gánh khay xuống lại Chợ thu → Bước bậc đá lên Sân vườn đèn dây**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1:** Nối tiếp lời mời của bác `@Arthur` cuối **Tập 02**, `@Maya` và `@Leo` tới phiên chợ mùa thu thăm khu nhà kính 80 tuổi trồng chanh của bác → Cuối tập bác `@Arthur` tặng `@Leo` chiếc **la bàn đồng cổ** và rủ lên **Hồ Gương rừng tùng** gặp lại Clara (nối thẳng sang **Tập 04**).

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP03` *(Mùa 1 · Tập 3 — nối tiếp `EP02`, dẫn thẳng sang `EP04`)*
- **Chủ đề tiếng Anh:** Mua sắm chợ nông sản, ẩm thực thủ công, đề nghị giúp đỡ và sức mạnh truyền miệng (`A2 – B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 5 đại cảnh + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 5 đại cảnh 2D nối liền không gian (`@Set1` → `@Set5`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Maya`, `@Leo`, `@Arthur` *(chủ vườn chanh nhà kính)*, `@Chloe` *(điều phối viên phiên chợ nông sản)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 6 tài nguyên mùa thu dưới đây:**

### Đại cảnh 1: `@Set_MistyOrchard` — Đồi vườn táo và hoa oải hương chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a rolling countryside apple orchard and muted lavender rows at soft golden dawn. Foreground: dark-inked soft purple lavender stalks and a woven wicker harvest basket framing the lower dirt footpath. Midground: cozy sage-green apple trees dotted with muted crimson apples along gentle terraced hills. Background: softer desaturated red-barn silhouette, layered pale dusty-blue hills, and warm pastel apricot-and-cream morning sky bands. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 2: `@Set_FarmersMarket` — Phiên chợ nông sản mùa thu dưới hàng phong đỏ chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a lively weekend farmers' market along a clean cobblestone town lane lined with autumn ochre and burnt-terracotta maple trees. Foreground: dark-inked wooden market crates displaying sourdough loaves, muted gold sunflowers, and amber honey jars beneath cream-and-sage striped awnings. Midground: cozy cobblestone walkway dusted with fallen autumn leaves winding between quaint stalls. Background: softer desaturated red-brick town clocktower against a calm pale-blue autumn sky with gentle drifting clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable signs.
```

### Đại cảnh 3: `@Set_VictorianGlasshouse` — Khu nhà kính thực vật cổ mái vòm chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: interior of a charming white-iron arched Victorian botanical glasshouse. Foreground: dark-inked terracotta brick path bordered by clay pots of lush sage rosemary and delicate white blossoms framing the lower corners. Midground: leafy potted Meyer lemon trees heavy with warm butter-yellow lemons, climbing green vines, and soft flat diagonal pastel sunlight shafts slanting down. Background through crisp arched white-framed glass panes: softer desaturated autumn ochre treetops under a serene light-blue sky. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_RusticKitchen` — Gian bếp gỗ mộc và lò gạch nướng bánh chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a warm rustic farmhouse bakery kitchen opening toward a sunlit herb garden. Foreground: dark-inked sturdy oak prep table holding a muted copper-orange preserving pot, sliced butter-yellow lemons, and neat amber glass marmalade jars. Midground: charming red-brick wood-fired oven with soft stylized apricot flames inside and golden mini-tarts cooling on an iron rack. Background: wide open inked casement window framed by gently swaying cream curtains revealing softer desaturated sunny garden greenery. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 5: `@Set_GardenCourtyard` — Sân vườn giàn nho và đèn dây chiều tà chiều sâu 3 tầng
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a cozy stone-paved garden courtyard beneath an inked timber pergola draped in sage grapevine leaves at warm dusk. Foreground: dark-inked farmhouse table corner set with cream ceramic teacups and golden lemon tarts framing the bottom edge. Midground: festooned warm butter-yellow string light bulbs glowing softly across the wooden pergola beams. Background: softer desaturated silhouette of the white Victorian glasshouse dome glowing warmly against muted lavender-and-apricot dusk sky bands. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_LemonJars` — Khay gỗ đựng lọ mứt chanh thảo mộc vẽ nét mực than pastel
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up of three warm golden-amber glass marmalade jars topped with cream gingham cloth lids tied with brown twine, sitting beside two ripe butter-yellow Meyer lemons with sage rosemary sprigs on a clean wooden serving tray, crisp dark-charcoal ink outlines, sharp focus — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no readable text, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Bình minh Đồi Táo + `@Hannah` nối mạch Tập 2 + Hồi 1: Phiên chợ mùa thu (`@Set_FarmersMarket`)
- **Tài nguyên `@`:** `@Set_MistyOrchard`, `@Hannah`, `@StudioSet`, `@Set_FarmersMarket`, `@Maya`, `@Leo`, `@Chloe`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Pastoral Dawn 2D Parallax Vista: Slow smooth multiplane glide across @Set_MistyOrchard looking downhill toward the autumn village clocktower as lavender sways gently in morning light. Morning birdsong, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP02): Medium shot of @Hannah smiling warmly at her desk: "Welcome back to Episode Three! After their snowy train adventure, Maya and Leo visit Arthur at the autumn farmers' market and discover his hidden Victorian glasshouse. Enjoy!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Walking Into the Autumn Market: Tracking pan down @Set_FarmersMarket as ochre maple leaves flutter past striped awnings; @Maya and @Leo enter the lane greeting coordinator @Chloe: "Maya! Thanks for photographing our harvest market newsletter today. Every stall has a story!"
  4. [36s-48s] [Transition: Direct cut continuing forward down the cobblestone lane] Exploring the Aromas: Medium two-shot walking past sourdough baskets and sunflowers while @Leo smiles breathing in the crisp air: "Fresh cinnamon bread, crisp autumn air, and golden maple trees — this market feels like a painting."
  5. [48s-60s] [Exit Beat — Gust of Wind & Running Straight Toward the Corner Stall] Sudden Autumn Breeze: Soft wind lines sweep autumn leaves down @Set_FarmersMarket, tilting the wooden awning pole of a quiet corner booth ahead! Seeing @Arthur struggling to steady the pole, @Leo and @Maya immediately break into a brisk jog straight toward the corner stall. Rustling leaves and footsteps, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Cơn gió thu và gian hàng mứt chanh vắng khách của bác Arthur
- **Tài nguyên `@`:** `@Set_FarmersMarket`, `@Arthur`, `@Maya`, `@Leo`, `@Prop_LemonJars`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous from their jog straight into Arthur's corner stall] Lending a Hand Quickly: @Leo jogs into frame catching the leaning awning pole with clean 2D hands while @Maya steadies a tray of @Prop_LemonJars beside @Arthur: "Careful, Arthur! Let us lend you a hand tying down this awning!"
  2. [12s-24s] [Transition: Clean direct cut to Arthur as Leo finishes tying the rope] Arthur's Quiet Booth: Kindly medium close-up of @Arthur smiling gratefully behind his round glasses: "Thank you both kindly. It's my very first Sunday selling at the market, and I clearly underestimated this autumn breeze!"
  3. [24s-37s] [Transition: Match-cut onto @Prop_LemonJars, then up to Leo tasting bread] Tasting the Golden Marmalade: Cutaway of @Prop_LemonJars gleaming warmly; @Arthur offers small tasting spoons on crusty bread. @Leo's dot eyes light up happily: "Hold on — sweet Meyer lemon with fresh rosemary? This flavor is mouth-watering!"
  4. [37s-49s] [Transition: Reverse shot showing busier stalls down the cobblestone lane] Why Shoppers Walk Past: @Arthur glances modestly toward his plain table without banners: "Everything is made from scratch, yet shoppers hurry past to the big colorful bakery banners. I haven't sold a single jar all morning."
  5. [49s-60s] [Exit Beat — Deciding to Walk Uphill Together] Maya's Photographer Idea: @Maya lifts her vintage 2D camera smiling brightly: "Wait... how did you grow ripe Meyer lemons here in late October? People would love to see where these come from!" @Arthur smiles warmly, flips a small "Back in 20 minutes" card on his stall, and gestures uphill toward the orchard path behind the market lane as all three start walking off the cobblestones together.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Lối mòn qua đồi vườn táo dẫn tới cửa nhà kính (`@Set_MistyOrchard`)
- **Tài nguyên `@`:** `@Set_MistyOrchard`, `@Arthur`, `@Maya`, `@Leo`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous uphill walk off the market lane onto @Set_MistyOrchard] Walking the Orchard Hill Path: Wide 2D multiplane tracking shot following @Arthur leading @Maya and @Leo uphill along the dirt footpath of @Set_MistyOrchard past foreground purple lavender stalks and apple trees. Crisp grass footsteps & breeze, no speech.
  2. [12s-24s] [Transition: Smooth cut-in matching walking rhythm] Explaining the Microclimate: Medium shot as @Arthur gestures across the terraced apple trees while @Maya and @Leo listen silently: "My orchard sits just up this hill. My grandfather built an old iron glasshouse behind those apple trees eighty years ago."
  3. [24s-36s] [Transition: Clean direct cut to Maya walking beside Arthur] Maya Pitches an Idea: @Maya pats her camera strap smiling enthusiastically: "If you let me photograph your greenhouse and how you make each batch, Chloe can feature your story on the market's front welcome board by noon!"
  4. [36s-48s] [Transition: Clean direct cut to Leo tapping his sketchpad] Leo Offers Design Help: @Leo nods warmly holding up his pocket sketchpad: "And I can sketch a clean Story Poster for your table so passersby stop and taste! What do you say, Arthur?"
  5. [48s-60s] [Exit Beat — Swinging Open the Arched Glasshouse Door] Revealing the Glass Dome: @Arthur parts a leafy apple branch unveiling the sunlit white-iron glasshouse just ahead, steps up to the arched glass door, and swings it wide open inviting them inside: "Welcome to my hidden corner of summer. Come right on in!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, soft door latch click, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Bước vào thế giới kỳ diệu của Nhà kính cổ Victoria (`@Set_VictorianGlasshouse`)
- **Tài nguyên `@`:** `@Set_VictorianGlasshouse`, `@Maya`, `@Leo`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-13s] [Entry Beat — Stepping straight through the open glasshouse doorway] Botanical Glasshouse Reveal: Smooth 2D multiplane push-in inside @Set_VictorianGlasshouse past foreground rosemary pots as @Maya and @Leo walk onto the terracotta brick aisle bathed in diagonal pastel-gold sunbeams beneath Meyer lemon trees. Gentle mist spray & footsteps, no speech.
  2. [13s-25s] [Transition: Smooth camera settle onto Maya and Leo gazing up] Wonder and Fragrance: Medium two-shot as @Maya lifts her vintage camera framing a shot while @Leo smiles softly beside her: "It feels like stepping into a secret botanical garden! You can almost smell the citrus and rosemary through the lens."
  3. [25s-38s] [Transition: Match-cut onto garden shears snipping a ripe yellow lemon] Capturing the Harvest Detail: Close-up of @Arthur's clean 2D hands snipping a ripe Meyer lemon into a wicker basket as @Maya snaps a photo; @Arthur speaks fondly: "No chemicals, no shortcuts — just rainwater, sunlight, and patience all year round."
  4. [38s-50s] [Transition: Direct cut to Leo sketching beside a clay pot] Leo Sketching the Label Story: @Leo sketches tidy lettering in his notebook while sunlit leaves sway behind the panes: "Locally grown under eighty-year-old glass... Shoppers don't just buy jam; they connect with the care behind it."
  5. [50s-60s] [Exit Beat — Opening the Garden Side Door Toward the Kitchen] Heading to the Farmhouse Kitchen: @Arthur hoists the wicker basket overflowing with lemons, steps over to the wooden side door connecting to the red-brick farmhouse next door, and pushes it open smiling warmly: "Come see the brick oven next door — a fresh batch of lemon tarts is just coming out!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, shears snip & camera click, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Gian bếp lò gạch ấm nồng hương chanh quế (`@Set_RusticKitchen`)
- **Tài nguyên `@`:** `@Set_RusticKitchen`, `@Arthur`, `@Maya`, `@Leo`, `@Prop_LemonJars`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping through the open garden doorway into @Set_RusticKitchen] Sunlit Farmhouse Kitchen Entrance: Wide interior pan of @Set_RusticKitchen as @Arthur walks in setting the yellow lemon basket onto the oak prep table beside billowing white casement curtains, rows of @Prop_LemonJars, and the glowing red brick oven. Soft simmer & warm ambience, no speech.
  2. [12s-25s] [Transition: Smooth cut-in to culinary craft details] Artisanal Craft in Motion: Golden marmalade simmers with tiny steam curls in the copper pot, match-cutting to golden lemon mini-tarts cooling on an iron rack while @Maya leans in taking crisp photos with gentle shutter clicks. No speech.
  3. [25s-38s] [Transition: Direct cut widening around the oak table] Reviewing the Photo Series: Medium three-shot as @Maya tilts her camera screen toward @Arthur and @Leo (who nod in quiet delight): "Look at how bright the glasshouse and these copper pans look — these pictures tell the whole story without needing a fancy slogan."
  4. [38s-50s] [Transition: Direct cut to Leo placing his wooden sign beside the jars] Packing Warm Samples for the Market: @Leo sets his crisp hand-drawn story board beside crates of @Prop_LemonJars and a cloth-covered tart basket: "If we offer bite-sized warm tart samples alongside Maya's glasshouse photos, word of mouth will do the rest!"
  5. [50s-60s] [Exit Beat — Carrying Crates Out the Garden Gate Downhill] Heading Back to Market: @Arthur beams energetically lifting a wooden crate as @Leo and @Maya carry the tart basket and story board walking out the garden door downhill toward the cobblestone lane: "Let's head back for the afternoon rush!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Bùng nổ truyền miệng tại phiên chợ buổi chiều (`@Set_FarmersMarket`)
- **Tài nguyên `@`:** `@Set_FarmersMarket`, `@Chloe`, `@Arthur`, `@Maya`, `@Leo`, `@Prop_LemonJars`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Returning straight into the market entrance handing prints to Chloe] Posting the Glasshouse Photo Story: At the cobblestone entrance of @Set_FarmersMarket, @Maya hands printed glasshouse photos to @Chloe, who pins them onto the central wooden welcome easel and gestures excitedly down the lane: "Everyone keeps asking where that gorgeous glasshouse is! Just look down at Arthur's corner booth now!"
  2. [12s-25s] [Transition: Smooth pan down the lane following Chloe's gesture] A Happy Line Under the Maple Trees: Wide lively 2D shot of @Arthur's decorated corner booth featuring fresh rosemary sprigs, @Leo's story poster, @Maya's photo board, and golden @Prop_LemonJars as friendly pastel townspeople line up happily beneath drifting autumn leaves. Cheerful market chatter, no speech.
  3. [25s-38s] [Transition: Cut-in behind Arthur's counter] Sharing the Story with Pride: Warm medium close-up of @Arthur beaming behind his round glasses handing a twine-tied jar to a delighted shopper: "Every lemon comes straight from my grandfather's nineteen-forty glasshouse up on Orchard Hill!"
  4. [38s-50s] [Transition: Match-cut onto the very last jar leaving the wooden tray] Sold Out in No Time: Close-up of the final jar of @Prop_LemonJars lifted cleanly off the empty wooden tray, cutting to @Leo and @Maya sharing an upbeat high-five beneath an ochre maple tree: "Every single jar sold out in less than two hours! Word of mouth travels fast in a small town."
  5. [50s-60s] [Exit Beat — Packing Up & Leading Everyone Uphill at Sunset] Arthur's Heartfelt Invitation: @Arthur folds the stall cloth smiling warmly while holding one reserved marmalade jar tied with a sage ribbon, gesturing toward the stone garden steps glowing in late sunset light: "I saved the best batch for my two creative partners. Come up to the garden courtyard at sunset — supper is on me!" All four walk cheerfully up the garden steps together.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Tiệc trà giàn nho + Món quà La bàn đồng dẫn sang Tập 04 và Chuyển Chặng
- **Tài nguyên `@`:** `@Set_GardenCourtyard`, `@Arthur`, `@Maya`, `@Leo`, `@Chloe`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-16s] [Entry Beat — Stepping onto @Set_GardenCourtyard under warm glowing string lights] Twilight Garden Toast: Wide serene 2D multiplane shot as @Arthur, @Maya, @Leo, and @Chloe take seats beneath the grapevine pergola of @Set_GardenCourtyard and clink cream teacups beside warm lemon tarts while the glasshouse dome glows softly behind. @Arthur says sincerely: "Today reminded me that good craft needs good storytellers to bring people together."
  2. [16s-34s] [Transition: Tabletop cut-in following Arthur's hand] Season 1 Bridge to Episode 4 (The Brass Compass Gift): @Arthur slides a small inked antique brass pocket compass across the oak table to @Leo smiling warmly: "Take my grandfather's old brass compass! Next weekend, unplug from screens and hike up to Redwood Mirror Lake — my niece Clara is volunteering as Park Ranger there!"
  3. [34s-46s] [Exit Beat — Accepting the Compass & Smooth Twilight Pull-Back] Accepting the Compass: @Leo closes his fingers warmly around the brass compass grinning at @Maya (who nods excitedly) as the camera pulls smoothly back over the glowing pergola bulbs and illuminated glasshouse dome under lavender dusk skies: "A weekend under the redwoods with zero emails? We'll pack our tent tonight!"
  4. [46s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling brightly at her desk in @StudioSet: "What a joyful Sunday episode! Now let's learn six natural English expressions from Episode Three, practice speaking aloud, and test your memory!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, evening crickets & teacup clink, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 03 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. LEND A HAND`** | `/lend ə hænd/` | `Help someone out politely with a task (Phụ giúp ai một tay)` — Hannah: `"Number one: lend a hand. Let us lend you a hand tying down this awning!"`
2. **`2. MOUTH-WATERING`** | `/ˈmaʊθ wɔːtərɪŋ/` | `Smelling or tasting delicious (Ngon nức mũi, ngon chảy nước miếng)` — Hannah: `"Number two: mouth-watering. This lemon-rosemary flavor is mouth-watering!"`
3. **`3. MADE FROM SCRATCH`** | `/meɪd frəm skrætʃ/` | `Prepared completely by hand from fresh basic ingredients (Làm thủ công từ nguyên liệu tươi)` — Hannah: `"Number three: made from scratch. Every jar of marmalade is made from scratch."`
4. **`4. LOCALLY GROWN`** | `/ˈloʊkəli ɡroʊn/` | `Planted and harvested right in the local area (Trồng ngay tại địa phương)` — Hannah: `"Number four: locally grown. Locally grown lemons under eighty-year-old glass."`
5. **`5. WORD OF MOUTH`** | `/ˌwɜːrd əv ˈmaʊθ/` | `People recommending something good to their friends (Sự truyền miệng tự nhiên)` — Hannah: `"Number five: word of mouth. Word of mouth travels fast in a small town!"`
6. **`6. SELL OUT`** | `/sel aʊt/` | `Sell every single item until nothing is left (Bán cháy sạch hàng)` — Hannah: `"Number six: sell out. Every single jar sold out in less than two hours!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Leo` *(từ Block 02 Shot 1)*: `"Careful, Arthur! Let us lend you a hand tying down this awning!"` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Leo` *(từ Block 02 Shot 3)*: `"This flavor is mouth-watering!"` → `Card_Shadow2` (`6s`).
3. `@Arthur` *(từ Block 02 Shot 4)*: `"Everything is made from scratch."` → `Card_Shadow3` (`6s`).
4. `@Arthur` *(từ Block 04 Shot 3)*: `"No chemicals, no shortcuts — just rainwater, sunlight, and patience all year round."` → `Card_Shadow4` (`6s`).
5. `@Leo` *(từ Block 06 Shot 4)*: `"Every single jar sold out in less than two hours!"` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Quiz time! Let's see how well you remember Arthur's hidden glasshouse in Episode Three!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: How was Arthur able to grow ripe Meyer lemons in late October?"` · A) He imported them · **B) Inside his grandfather's 80-year-old Victorian iron glasshouse uphill** · C) Under purple basement lamps → `"Correct: B! Inside that sunlit eighty-year-old glasshouse!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: What does 'made from scratch' mean?"` · **A) Prepared completely by hand from basic fresh ingredients** · B) Sold at a discount price · C) Packaged in a factory → `"It's A! Handmade from fresh basic ingredients!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: How did Maya and Leo help Arthur sell out every jar in two hours?"` · A) They bought all the jars themselves · **B) They shared glasshouse photos, a story sign, and warm tart samples** · C) They moved his booth to the train station → `"Yes, B — authentic storytelling and warm samples!"`
- `Block10_Outro` (`10s`): `"Share your quiz score below, write a sentence using made from scratch, and click Episode Four to follow Leo and Maya to Redwood Mirror Lake!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep03-sunday-at-greenhouse-market --check-audio
python google-flow-stories/merge_10min.py ep03-sunday-at-greenhouse-market
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Maya`, `@Arthur`, `@Set_VictorianGlasshouse`, `@Prop_LemonJars`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): inside sunlit @Set_VictorianGlasshouse lined with pastel butter-yellow lemon trees, 2D cartoon @Arthur holds up glowing amber @Prop_LemonJars while @Maya smiles holding her vintage illustrated camera. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "HIDDEN GLASSHOUSE!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 03 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `84/100` ký tự):**
  `Learn English Through Story: The Glasshouse Secret (EP 3, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 3): The Glasshouse Secret, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 3: The Glasshouse Secret! Following Arthur's invitation from Episode 2, Maya and Leo visit the autumn farmers' market and discover his grandfather's 80-year-old Victorian glasshouse full of Meyer lemons — turning a quiet corner stall into a local hit.

Lesson Chapters:
00:00 Intro & Act 1: Misty Dawn Orchard & Autumn Market
01:00 Act 2: Autumn Breeze & The Quiet Corner Stall
02:00 Act 3: Uphill Walk Through the Apple Orchard
03:00 Act 4: Inside the 80-Year-Old Victorian Glasshouse
04:00 Act 5: The Brick-Oven Farmhouse Kitchen
05:00 Act 6: Word of Mouth & Selling Out at the Market
06:00 Act 7: Twilight Tea & The Brass Compass Gift for Episode 4
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 4

6 Natural English Expressions in Episode 3:
1. lend a hand: help someone politely with a task
2. mouth-watering: smelling or tasting delicious
3. made from scratch: handmade from fresh basic ingredients
4. locally grown: harvested right in the local area
5. word of mouth: people recommending something to friends
6. sell out: sell every single item until nothing is left

Watch Episode 4 next (Echoes of Redwood Lake) in our Season 1 Playlist!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #DailyEnglish #EnglishListening #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, food and market english, animated english story, shadowing english, 10 minute english listening, everyday american english, a2 b1 english story, opic practice, the glasshouse secret
```

- **Bình luận ghim:**
```text
Welcome to Episode 3 of Season 1 on OPIc Practice! Which 2D setting did you love most — the autumn market, the Victorian glasshouse, or the twilight garden courtyard? Share your quiz score (1/3, 2/3, or 3/3) and write a sentence with "made from scratch" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 03 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep03-sunday-at-greenhouse-market/final-10min-youtube.mp4` và ảnh bìa `HIDDEN GLASSHOUSE!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 04 (`Echoes of Redwood Lake`)** + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 3 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Three! After their snowy train adventure, Maya and Leo visit Arthur at the autumn farmers' market and discover his hidden Victorian glasshouse. Enjoy!
Maya! Thanks for photographing our harvest market newsletter today. Every stall has a story!
Fresh cinnamon bread, crisp autumn air, and golden maple trees — this market feels like a painting.
Careful, Arthur! Let us lend you a hand tying down this awning!
Thank you both kindly. It's my very first Sunday selling at the market, and I clearly underestimated this autumn breeze!
Hold on — sweet Meyer lemon with fresh rosemary? This flavor is mouth-watering!
Everything is made from scratch, yet shoppers hurry past to the big colorful bakery banners. I haven't sold a single jar all morning.
Wait... how did you grow ripe Meyer lemons here in late October? People would love to see where these come from!
My orchard sits just up this hill. My grandfather built an old iron glasshouse behind those apple trees eighty years ago.
If you let me photograph your greenhouse and how you make each batch, Chloe can feature your story on the market's front welcome board by noon!
And I can sketch a clean Story Poster for your table so passersby stop and taste! What do you say, Arthur?
Welcome to my hidden corner of summer. Come right on in!
It feels like stepping into a secret botanical garden! You can almost smell the citrus and rosemary through the lens.
No chemicals, no shortcuts — just rainwater, sunlight, and patience all year round.
Locally grown under eighty-year-old glass... Shoppers don't just buy jam; they connect with the care behind it.
Come see the brick oven next door — a fresh batch of lemon tarts is just coming out!
Look at how bright the glasshouse and these copper pans look — these pictures tell the whole story without needing a fancy slogan.
If we offer bite-sized warm tart samples alongside Maya's glasshouse photos, word of mouth will do the rest!
Let's head back for the afternoon rush!
Everyone keeps asking where that gorgeous glasshouse is! Just look down at Arthur's corner booth now!
Every lemon comes straight from my grandfather's nineteen-forty glasshouse up on Orchard Hill!
Every single jar sold out in less than two hours! Word of mouth travels fast in a small town.
I saved the best batch for my two creative partners. Come up to the garden courtyard at sunset — supper is on me!
Today reminded me that good craft needs good storytellers to bring people together.
Take my grandfather's old brass compass! Next weekend, unplug from screens and hike up to Redwood Mirror Lake — my niece Clara is volunteering as Park Ranger there!
A weekend under the redwoods with zero emails? We'll pack our tent tonight!
What a joyful Sunday episode! Now let's learn six natural English expressions from Episode Three, practice speaking aloud, and test your memory!
Number one: lend a hand. Let us lend you a hand tying down this awning!
Number two: mouth-watering. This lemon-rosemary flavor is mouth-watering!
Number three: made from scratch. Every jar of marmalade is made from scratch.
Number four: locally grown. Locally grown lemons under eighty-year-old glass.
Number five: word of mouth. Word of mouth travels fast in a small town!
Number six: sell out. Every single jar sold out in less than two hours!
Careful, Arthur! Let us lend you a hand tying down this awning!
This flavor is mouth-watering!
Everything is made from scratch.
No chemicals, no shortcuts — just rainwater, sunlight, and patience all year round.
Every single jar sold out in less than two hours!
Quiz time! Let's see how well you remember Arthur's hidden glasshouse in Episode Three!
Question one: How was Arthur able to grow ripe Meyer lemons in late October?
Correct: B! Inside that sunlit eighty-year-old glasshouse!
Question two: What does made from scratch mean?
It's A! Handmade from fresh basic ingredients!
Question three: How did Maya and Leo help Arthur sell out every jar in two hours?
Yes, B — authentic storytelling and warm samples!
Share your quiz score below, write a sentence using made from scratch, and click Episode Four to follow Leo and Maya to Redwood Mirror Lake!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 3! Sau chuyến phiêu lưu trên tàu tuyết, Maya và Leo ghé thăm bác Arthur tại phiên chợ nông sản mùa thu và khám phá khu nhà kính cổ kiểu Victoria ẩn mình của bác. Cùng thưởng thức nhé!
Maya ơi! Cảm ơn bạn đã chụp ảnh cho bản tin phiên chợ mùa thu hoạch hôm nay nhé. Mỗi gian hàng ở đây đều có một câu chuyện riêng!
Bánh mì nướng quế thơm lừng, không khí thu trong lành và những hàng cây phong lá vàng, phiên chợ này đẹp cứ như một bức tranh vậy.
Cẩn thận ạ bác Arthur! Để chúng cháu phụ bác một tay buộc chặt tấm bạt che này lại nhé!
Cảm ơn hai cháu nhiều lắm. Đây là Chủ nhật đầu tiên tôi mang hàng ra chợ bán, rõ ràng là tôi đã đánh giá thấp cơn gió mùa thu này rồi!
Khoan đã, chanh vàng Meyer ngọt dịu hòa với hương thảo tươi ư? Hương vị này ngon nức mũi thật đấy!
Mọi thứ đều được làm thủ công từ nguyên liệu tươi, vậy mà khách đi chợ cứ lướt vội qua để tới những quầy bánh treo băng-rôn sặc sỡ. Cả buổi sáng tôi vẫn chưa bán được lọ nào.
Khoan đã... làm sao bác trồng được chanh vàng Meyer chín mọng vào tận cuối tháng Mười thế này ạ? Mọi người chắc chắn sẽ thích mê nếu được thấy nơi trồng ra chúng!
Vườn cây của tôi nằm ngay trên ngọn đồi này thôi. Tám mươi năm trước, ông nội tôi đã dựng một khu nhà kính khung sắt cổ phía sau rặng táo kia.
Nếu bác cho phép cháu chụp ảnh khu nhà kính và quy trình nấu từng mẻ mứt, Chloe có thể đăng câu chuyện của bác lên bảng chào mừng ngay cổng chợ trước giờ trưa đấy!
Và cháu có thể vẽ phác một tấm bảng giới thiệu gọn đẹp đặt trên bàn để khách đi ngang dừng lại nếm thử! Bác thấy sao ạ, bác Arthur?
Chào mừng hai cháu đến với góc mùa hè bí mật của tôi. Mời vào trong!
Cảm giác cứ như bước vào một khu vườn thực vật bí mật vậy! Gần như có thể cảm nhận được hương chanh và hương thảo qua cả ống kính máy ảnh.
Không hóa chất, không làm tắt, chỉ có nước mưa, ánh nắng mặt trời và sự kiên nhẫn suốt bốn mùa quanh năm.
Trồng ngay tại địa phương dưới mái kính tám mươi năm tuổi... Người mua không chỉ mua một lọ mứt, họ kết nối với tâm huyết gửi gắm đằng sau đó.
Qua xem chiếc lò gạch bên cạnh đi, một mẻ bánh tart chanh nóng hổi vừa mới ra lò đấy!
Nhìn khu nhà kính và những chiếc chảo đồng này tươi sáng thế nào xem, những bức ảnh tự kể trọn câu chuyện mà chẳng cần khẩu hiệu hoa mỹ nào.
Nếu chúng ta mời khách nếm thử miếng bánh tart ấm vừa miệng bên cạnh bộ ảnh nhà kính của Maya, tiếng lành đồn xa sẽ lo phần còn lại!
Cùng quay lại chợ đón đợt khách đông buổi chiều thôi nào!
Ai đi ngang cũng hỏi khu nhà kính tuyệt đẹp đó nằm ở đâu! Nhìn xuống gian hàng góc chợ của bác Arthur bây giờ kìa!
Từng quả chanh đều được hái trực tiếp từ khu nhà kính xây năm 1940 của ông nội tôi trên Đồi Táo đấy!
Tất cả mọi lọ mứt đã bán cháy sạch hàng chỉ trong chưa đầy hai tiếng đồng hồ! Ở thị trấn nhỏ, sự truyền miệng lan đi nhanh thật đấy.
Tôi đã cất riêng mẻ ngon nhất dành tặng hai người cộng sự sáng tạo của mình. Hoàng hôn nay lên sân vườn nhé, bữa tối tôi khao!
Ngày hôm nay nhắc tôi nhớ rằng nghề thủ công tâm huyết rất cần những người kể chuyện hay để kết nối mọi người lại với nhau.
Hãy cầm lấy chiếc la bàn đồng cũ của ông nội tôi này! Cuối tuần tới, hãy tạm rời xa màn hình và leo lên Hồ Gương Rừng Tùng, cháu gái Clara của tôi đang làm tình nguyện viên kiểm lâm ở đó đấy!
Một cuối tuần dưới tán rừng tùng không một email công việc ư? Tối nay chúng cháu sẽ gói lều ngay!
Một tập phim ngày Chủ nhật thật rộn ràng phải không bạn? Giờ hãy học sáu cụm từ tiếng Anh tự nhiên từ Tập 3, luyện nói thành tiếng và kiểm tra trí nhớ nhé!
Số một: lend a hand, phụ giúp ai một tay. Để chúng cháu phụ bác một tay buộc tấm bạt che này nhé!
Số hai: mouth-watering, ngon nức mũi, ngon chảy nước miếng. Hương vị chanh hương thảo này ngon tuyệt vời!
Số ba: made from scratch, làm thủ công từ nguyên liệu tươi từ đầu. Từng lọ mứt đều được làm thủ công từ đầu.
Số bốn: locally grown, trồng ngay tại địa phương. Những quả chanh trồng tại địa phương dưới mái kính tám mươi năm tuổi.
Số năm: word of mouth, sự truyền miệng tự nhiên. Tiếng lành đồn xa lan đi rất nhanh trong thị trấn nhỏ!
Số sáu: sell out, bán cháy sạch hàng. Toàn bộ số lọ mứt đã bán sạch chỉ trong chưa đầy hai tiếng!
Cẩn thận ạ bác Arthur! Để chúng cháu phụ bác một tay buộc chặt tấm bạt che này lại nhé!
Hương vị này ngon nức mũi thật đấy!
Mọi thứ đều được làm thủ công từ nguyên liệu tươi.
Không hóa chất, không làm tắt, chỉ có nước mưa, ánh nắng mặt trời và sự kiên nhẫn suốt bốn mùa quanh năm.
Toàn bộ mọi lọ mứt đã bán cháy sạch hàng trong chưa đầy hai tiếng đồng hồ!
Đến giờ đố vui rồi! Hãy xem bạn nhớ khu nhà kính bí mật của bác Arthur ở Tập 3 rõ đến đâu nhé!
Câu hỏi một: Nhờ đâu bác Arthur trồng được chanh vàng Meyer chín mọng vào cuối tháng Mười?
Đáp án đúng là B! Bên trong khu nhà kính cổ tám mươi năm tuổi ngập nắng trên đồi!
Câu hỏi hai: Cụm từ made from scratch có nghĩa là gì?
Đó là đáp án A! Được làm thủ công hoàn toàn từ những nguyên liệu tươi cơ bản!
Câu hỏi ba: Maya và Leo đã giúp bác Arthur bán sạch hàng trong hai tiếng bằng cách nào?
Đúng rồi, đáp án B: chia sẻ câu chuyện qua ảnh chụp nhà kính, bảng giới thiệu và bánh tart ấm mời khách nếm thử!
Hãy chia sẻ điểm đố vui của bạn bên dưới, đặt một câu với cụm made from scratch và bấm sang Tập 4 để theo chân Leo và Maya tới Hồ Gương Rừng Tùng nhé!
```
