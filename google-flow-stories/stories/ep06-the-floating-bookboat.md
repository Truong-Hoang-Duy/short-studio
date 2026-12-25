# EP06: The Floating Bookboat (Hiệu sách nổi trên kênh đào) — Hoạt hình 2D dài tập 10 phút (Mùa 1 · Tập 6)

> **Tệp kịch bản sản xuất độc lập — Tập 06 / Mùa 1 (Phương án B: Hoạt hình 2D phẳng Cel-Shading viền mực than + bảng màu Pastel ấm dịu).**
> - **Chuyển cảnh phim liền mạch (`Continuous Movie Flow`):** Toàn bộ 7 hồi đi bộ nối liền không gian ven kênh sáng sớm (**Đường bờ kênh hàng liễu → Bước qua cầu ván lên Boong thuyền sách → Xuống bậc gỗ vào Khoang đọc nắng sớm → Lên boong bước qua Cầu đá nhìn lên Tháp Đồng Hồ**), mỗi chuyển hồi có đủ **`[Exit Beat]` → `[Entry Beat]`** + `xfade 0,45s` trong `merge_10min.py`.
> - **Bảo vệ bản quyền:** `merge_10min.py` tự động đóng thẻ **Logo `OPIc Practice · opicpractice.com`** góc trên phải suốt toàn bộ video.
> - **Mạch dài tập Mùa 1:** Nối tiếp lời mời của `@Chloe` ở cuối **Tập 05**, `@Leo` và `@Maya` bước lên thuyền sách nổi trên Kênh Đông, tình cờ tìm thấy cuốn **sổ tay vẽ bánh răng đồng hồ cổ** bị thất lạc của thợ đồng hồ tháp cổ → Cuối tập cả hai băng qua cầu đá hướng lên xưởng đồng hồ tầng áp mái (nối thẳng sang **Tập 07: The Clockmaker's Rooftop**!).

---

## 1. Hồ sơ tập phim và quy trình sản xuất Google Flow Ultra

- **Mã tập:** `EP06` *(Mùa 1 · Tập 6 — nối tiếp `EP05`, dẫn thẳng sang `EP07`)*
- **Chủ đề tiếng Anh:** Hỏi tìm sách, trò chuyện về sở thích đọc sách, cẩn thận bảo quản đồ cổ và lần theo manh mối (`B1`).
- **Thời lượng hoàn chỉnh:** **`09:30 – 10:00`** (`10 Khối` · mở khóa Mid-roll Ads).
- **Quy trình tối ưu:** Tạo 4 đại cảnh nối liền + 1 đạo cụ + thẻ học bằng **`/image`** (`0 tín dụng`) → sinh cảnh phim bằng **`/video`** (`Omni 1.2 Flash`, `16:9`, `720p`, `12s`, `x1`) → cắt `Block 09` từ 5 cảnh gốc → quét `--check-audio` Whisper rồi ghép `xfade 0,45s` bằng `merge_10min.py`.

---

## 2. Bộ 4 đại cảnh 2D nối liền dọc kênh đào (`@Set1` → `@Set4`) và đạo cụ tạo bằng `/image` (`0 tín dụng`)

1. **Nhân vật 2D Phương án B dùng lại từ Tập 01:** `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Chloe` *(chủ thuyền sách nổi trên kênh đào)*, `@Arthur` *(khách quen mê đồng hồ cổ trên cầu đá)*.
2. **Gõ `/image` (`16:9` · `2K` · `x1` · `0 tín dụng`) tạo tuần tự 5 tài nguyên kênh đào buổi sáng dưới đây:**

### Đại cảnh 1: `@Set_CanalTowpath` — Bờ kênh đào buổi sáng rợp liễu xanh và thuyền sách neo bến
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: a sunlit brick canal towpath on a crisp clear morning after rain. Foreground: dark-inked weeping willow branches and potted marigolds framing the stone path edge. Midground: a charming sage-green and warm-cream wooden canal barge converted into a floating bookshop moored beside a sturdy timber gangplank, with outdoor shelves of pastel books along the railing. Background: softer desaturated arched stone canal bridge and a distant brick town clocktower rising above pastel gables under pale morning clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no readable text.
```

### Đại cảnh 2: `@Set_BookboatDeck` — Boong thuyền gỗ chất đầy hoa và cầu ván bước xuống khoang đọc
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: upper wooden deck of a charming floating canal bookboat in bright morning sunlight. Foreground: dark-inked wooden tiller railing lined with terracotta pots of blooming herbs and a wooden book crate. Midground: open painted wooden companionway hatch with three tidy steps leading down into the glowing timber cabin below. Background across the calm pastel-teal canal water: softer desaturated brick rowhouses, willow trees, and the arched stone bridge. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 3: `@Set_BookboatCabin` — Khoang đọc sách ốp gỗ ấm áp có cửa sổ tròn nhìn ra mặt nước
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: cozy timber-lined interior cabin of a floating canal bookshop. Foreground: dark-inked warm oak reading table with brass desk lamp and woven cushions beside round brass porthole windows reflecting gentle pastel water ripples. Midground: curved cedar bookshelves packed from floor to ceiling with muted ochre, sage, dusty-blue, and terracotta book spines, plus a wooden companionway staircase leading up to sunlit deck doors. Background through the round portholes: softer desaturated sunlit canal water and willow reflections. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đại cảnh 4: `@Set_StoneBridgePier` — Cầu đá cổ bắc qua kênh hướng thẳng về Tháp Đồng Hồ phía đông
```text
Clean 2D flat cel-shaded indie cartoon background illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (inspired by Psych2Go and modern storybook 2D animation), rich 3-plane scenic depth: top of a historic arched cobblestone canal bridge on a sunny morning. Foreground: dark-inked low weathered stone parapet with climbing ivy framing the bridge walkway. Midground: calm shimmering canal water below showing the moored floating bookboat beside weeping willows and winding cobblestone alleyways climbing eastward. Background: softer desaturated tall vintage brick town clocktower standing clearly on the eastern ridge beneath crisp pastel-blue sky and soft white clouds. Flat 2-step cel shading only, sharp crisp focus foreground to background — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO bokeh blur, no characters, no text.
```

### Đạo cụ: `@Prop_ClockNotebook` — Cuốn sổ da khóa đồng chứa bản vẽ bánh răng đồng hồ cổ
```text
Clean 2D flat cel-shaded indie cartoon prop close-up illustration in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette: close-up of a weathered chestnut-leather notebook with a small muted-brass clasp lying open on an oak cabin table, showing crisp hand-inked technical sketches of interlocking antique clocktower brass gears, pendulums, and delicate compass markings on warm cream parchment pages (no readable modern text), sunlit porthole light shaft across the wood, sharp crisp ink outlines — strictly flat 2D hand-drawn ink cartoon art, NO 3D rendering, NO glossy highlights, NO bokeh blur, no characters.
```

---

## 3. Bộ 10 khối lệnh sản xuất liền mạch (`Exit Beat → Entry Beat` — hết cắt hẫng)

---

### PHẦN 1: PHIM HOẠT HÌNH 2D 7 HỒI LIỀN MẠCH (`00:00 – 07:00`)

#### Khối 01 (`00:00 – 01:00` · 60s): Kênh đào nắng sớm + `@Hannah` nối mạch Tập 5 + Hồi 1: Tới bến thuyền sách nổi
- **Tài nguyên `@`:** `@Set_CanalTowpath`, `@Hannah`, `@StudioSet`, `@Leo`, `@Maya`, `@Chloe`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-10s] Morning Canal 2D Parallax Vista: Slow smooth multiplane glide along @Set_CanalTowpath past swaying foreground willow fronds toward the sage-and-cream wooden bookboat bobbing gently on calm canal ripples. Morning birdsong & soft water lap, no speech.
  2. [10s-23s] [Transition: 0.5s warm cross-dissolve into @StudioSet] Host Introduction (Connected to EP05): Medium shot of @Hannah smiling warmly at her desk: "Welcome back to Episode Six! After their cozy rainy night at the bakery, Leo and Maya visit Chloe's floating bookboat on East Canal — and stumble upon a missing town treasure!"
  3. [23s-36s] [Transition: 0.5s warm cross-dissolve] [Entry Beat] Walking Down the Sunlit Towpath: Medium two-shot as @Leo and @Maya walk along the brick towpath of @Set_CanalTowpath holding the folded sketch map; @Maya points excitedly at the flower-decked barge ahead: "There it is! A real wooden bookshop floating right on the water — that place is truly one of a kind!"
  4. [36s-48s] [Transition: Direct cut to Chloe waving from the boat railing] Welcome Aboard: @Chloe leans smiling over the potted marigold railing waving warmly toward them: "Good morning, midnight bakers! Watch your step on the wooden gangplank and come right aboard!"
  5. [48s-60s] [Exit Beat — Crossing the Gangplank & Descending the Cabin Steps] Stepping Aboard: Continuous tracking shot as @Leo and @Maya step carefully across the timber gangplank onto the deck, greet @Chloe cheerfully, and follow her down the three open wooden companionway steps straight into the sunlit cabin below. Creaking wood & gentle water lap, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 02 (`01:00 – 02:00` · 60s): Hồi 2 — Khoang sách ốp gỗ và phát hiện cuốn sổ khóa đồng (`@Set_BookboatCabin`)
- **Tài nguyên `@`:** `@Set_BookboatCabin`, `@Leo`, `@Maya`, `@Chloe`, `@Prop_ClockNotebook`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 2 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Stepping off the bottom cabin stair into @Set_BookboatCabin] Inside the Floating Bookshop: Smooth 2D interior pan as @Leo and @Maya descend the final companionway step into @Set_BookboatCabin; sunlit canal ripples shimmer gently through round brass portholes across floor-to-ceiling cedar shelves. Soft wood creaks, no speech.
  2. [12s-24s] [Transition: Medium two-shot admiring the curved shelves] Browsing Rare Finds: @Maya trails her fingers gently along pastel travel books smiling in delight: "This cabin smells like cedar wood and old paper! How did you ever collect so many travel books?"
  3. [24s-36s] [Transition: Direct cut to Chloe stacking a crate of donated volumes] Sorting Estate Donations: @Chloe smiles behind the oak reading desk holding a twine-tied bundle: "Local families donate boxes from old attics every autumn. You never know what hidden gems you'll come across."
  4. [36s-48s] [Transition: Direct cut to Leo browsing the lower maritime shelf] Finding the Brass-Clasped Notebook: @Leo pulls aside two tall marine atlases and lifts out a worn chestnut-leather volume with a brass clasp (@Prop_ClockNotebook), eyes widening curiously: "Hold on — this isn't a printed book. Look what I just came across wedged behind the maps!"
  5. [48s-60s] [Exit Beat — Carrying the Notebook Over to the Sunlit Porthole Table] Gathering Around the Table: @Leo walks two steps over to the sunlit oak reading table and gently unclips the brass clasp of @Prop_ClockNotebook as @Maya and @Chloe lean in attentively beside the porthole. Soft brass click, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 03 (`02:00 – 03:00` · 60s): Hồi 3 — Bản vẽ bánh răng đồng hồ cổ và cú chao sóng bất ngờ (`@Set_BookboatCabin`)
- **Tài nguyên `@`:** `@Set_BookboatCabin`, `@Leo`, `@Maya`, `@Chloe`, `@Prop_ClockNotebook`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 3 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Opening directly onto the hand-inked parchment pages] Inspecting the Clockwork Sketches: Crisp overhead insert of @Prop_ClockNotebook lying open on the oak table revealing intricate inked diagrams of interlocking brass gears and pendulums; @Maya whispers amazed: "These pages are delicate — we should handle this notebook with care! They look like blueprints for a giant bell clock."
  2. [12s-24s] [Transition: Direct cut up to Chloe recognizing the signature] Does That Name Ring a Bell?: @Chloe leans closer reading the inside cover, eyebrows lifting in sudden recognition: "Wait — Master Clockmaker Thomas on East Tower Rooftop? That name definitely rings a bell! The town square clock stopped chiming last week!"
  3. [24s-36s] [Transition: Direct cut to Leo connecting the puzzle] Piecing Together the Mystery: @Leo looks thoughtfully out the round porthole toward the distant brick clocktower: "So his restoration sketchbook accidentally ended up inside an estate donation box! Let's piece it together — without these gear ratios, he can't restart the chime before Saturday's Lantern Festival!"
  4. [36s-48s] [Transition: Sudden gentle canal wake rocks the cabin smoothly] A Passing Barge Wake: A deep gentle tugboat horn echoes outside and a ripple wake tilts the cabin floor slightly; one loose folded parchment gear diagram slips off @Prop_ClockNotebook and flutters right toward a narrow bench gap!
  5. [48s-60s] [Exit Beat — Catching the Diagram & Backing Up the Fragile Pages] Quick Rescue: @Leo drops swiftly onto one knee catching the loose parchment page cleanly before it slips away, holding it up relieved while @Maya raises her vintage camera: "Got it! Not a single tear — Maya, snap photos of every page as a backup just in case!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, distant boat horn & paper flutter, no loud music.
  ```

#### Khối 04 (`03:00 – 04:00` · 60s): Hồi 4 — Chụp lưu tư liệu và bước trở lên boong tàu nắng sớm (`@Set_BookboatCabin` → `@Set_BookboatDeck`)
- **Tài nguyên `@`:** `@Set_BookboatCabin`, `@Set_BookboatDeck`, `@Leo`, `@Maya`, `@Chloe`, `@Prop_ClockNotebook`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 4 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Continuous at the oak table photographing the gear diagrams] Preserving Every Sketch: Crisp cutaway as @Maya carefully photographs two sunlit pages of @Prop_ClockNotebook with soft shutter clicks while @Leo gently holds the corner flat. Camera clicks & quiet canal lap, no speech.
  2. [12s-24s] [Transition: Direct cut to Chloe wrapping the book cleanly] Wrapping for the Walk: @Chloe wraps @Prop_ClockNotebook neatly inside cream waxed paper tied with sage twine and hands it carefully to @Leo: "Safe and dry! East Tower Rooftop is just around the corner once you cross the old stone bridge."
  3. [24s-36s] [Transition: Direct cut to Leo tucking the parcel inside his pack] Grateful Farewell in the Cabin: @Leo secures the wrapped sketchbook gently inside his canvas daypack smiling warmly: "Thank you for letting us explore your boat, Chloe. We'll make sure Thomas gets this back right away!"
  4. [36s-48s] [Transition: Camera follows them climbing the three companionway steps up onto @Set_BookboatDeck] Back Up Into Morning Sunlight: Continuous tracking shot as @Chloe, @Leo, and @Maya emerge from the cabin hatch onto the bright flower-lined wooden deck of @Set_BookboatDeck squinting pleasantly in the fresh sunlight. Wood footsteps & birdsong, no speech.
  5. [48s-60s] [Exit Beat — Crossing the Gangplank Onto the Towpath Toward the Bridge] Pointing Out the Clocktower: Standing by the deck railing, @Chloe points right toward the arched stone bridge and tall brick clocktower rising on the eastern skyline: "Follow the stone steps right across that bridge — you can't miss the clocktower roof!" @Leo and @Maya wave warmly and step across the gangplank back onto the brick towpath.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 05 (`04:00 – 05:00` · 60s): Hồi 5 — Bước qua cầu đá cổ và gặp lại bác Arthur (`@Set_StoneBridgePier`)
- **Tài nguyên `@`:** `@Set_StoneBridgePier`, `@Leo`, `@Maya`, `@Arthur`, `@Prop_ClockNotebook`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 5 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Climbing the cobblestone steps straight onto @Set_StoneBridgePier] Cresting the Arched Stone Bridge: Wide 2D multiplane shot as @Leo and @Maya climb up onto the crest of @Set_StoneBridgePier overlooking the shimmering canal and the little sage bookboat moored below. Crisp stone footsteps & morning breeze, no speech.
  2. [12s-24s] [Transition: Smooth pan catching a familiar figure sketching by the stone parapet] Unexpected Familiar Face: Leaning thoughtfully by the ivy-draped stone parapet sketching the clocktower is kindly @Arthur (from Episodes 2 and 3)! @Maya waves delightedly: "Arthur! What a small world — are you sketching the old clocktower for the festival?"
  3. [24s-36s] [Transition: Direct cut to Arthur turning with a huge warm grin] Why the Town Clock Is Silent: @Arthur lowers his pencil smiling behind his round glasses: "Leo and Maya! Yes — my old schoolmate Thomas runs the rooftop workshop up there, though the great brass chime stopped dead last Tuesday."
  4. [36s-48s] [Transition: Direct cut as Leo unwraps a corner of @Prop_ClockNotebook] Showing the Missing Sketchbook: @Leo holds up the waxed-paper parcel revealing the embossed brass-clasped notebook corner: "Wait till you see what we just came across on Chloe's floating bookboat — Thomas's missing gear notebook!"
  5. [48s-60s] [Exit Beat — Arthur Leading Them Off the Bridge Toward the Tower Alley] Heading Straight Up Together: @Arthur's eyebrows jump in pure delight as he tucks away his sketchbook and gestures straight down the eastern cobblestone steps off the bridge: "My goodness — he's been tearing his workshop apart looking for that! Come on, the spiral staircase is just around the corner!" All three walk briskly off the bridge together.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 06 (`05:00 – 06:00` · 60s): Hồi 6 — Dừng chân dưới chân Tháp Đồng Hồ và nhìn mặt đồng hồ đứng im (`@Set_StoneBridgePier`)
- **Tài nguyên `@`:** `@Set_StoneBridgePier`, `@Leo`, `@Maya`, `@Arthur`
- **5 phân cảnh `12s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon video for Act 6 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 5-shot timeline:

  1. [00s-12s] [Entry Beat — Walking down the eastern bridge lane looking up at the silent clockface] The Silent Clocktower Skyline: Upward 2D multiplane pan rising past warm brick gables toward the tall vintage town clocktower whose brass hands stand completely still against bright morning clouds. Quiet town bells & breeze, no speech.
  2. [12s-24s] [Transition: Medium three-shot walking briskly along the stone alley] Why Every Resident Cares: @Arthur walks happily beside them pointing upward at the weathered bronze bell loft: "For sixty years, that rooftop chime has signaled the start of the Harbor Lantern Festival. Without it, Saturday night won't feel complete."
  3. [24s-36s] [Transition: Clean direct cut to Maya glancing back down toward the canal bookboat] Connecting Every Clue: @Maya smiles warmly lifting her camera for a quick skyline frame: "First a lighthouse postcard, then bridge blueprints, now a clockmaker's notebook — every town hides a story waiting to be found."
  4. [36s-48s] [Transition: Direct cut to Leo resting his hand on his daypack] Ready for the Rooftop Climb: @Leo grins nodding toward the narrow arched stone entrance of East Clocktower straight ahead: "And lucky for Thomas, we backed up every single gear sketch on camera too!"
  5. [48s-60s] [Exit Beat — Reaching the Arched Wooden Tower Door & Opening It] Entering the Spiral Staircase: Continuous shot as @Arthur reaches the tall arched wooden door at the base of the clocktower, swings it open revealing a sunlit stone spiral staircase curving upward, and beckons @Leo and @Maya inside. Heavy timber door creak, no speech.

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

#### Khối 07 (`06:00 – 07:00` · 60s): Hồi 7 — Bước lên bậc xoắn Tháp Đồng Hồ (Cầu nối Tập 07) và `@Hannah` chuyển chặng
- **Tài nguyên `@`:** `@Set_StoneBridgePier`, `@Set_CanalTowpath`, `@Leo`, `@Maya`, `@Arthur`, `@Hannah`, `@StudioSet`
- **4 phân cảnh `15s` nối nhịp:**
  ```text
  Create a 60-second 16:9 clean 2D flat cel-shaded indie cartoon finale video for Act 7 (matching @ references, 4.5-head proportions, 2D multiplane parallax depth — strictly NO 3D rendering, NO glossy highlights, NO bokeh blur, NO logos). Follow this continuous 4-shot timeline:

  1. [00s-15s] [Entry Beat — Stepping onto the sunlit stone spiral stairs] Season 1 Bridge to Episode 7: Medium shot at the base of the winding tower stairs as @Arthur smiles cheerfully climbing ahead: "One hundred and twenty stone steps up to the rooftop gears — catch your breath, because Thomas is going to jump for joy!"
  2. [15s-30s] [Transition: Direct cut to Leo and Maya laughing starting up the spiral stairs] Accepting the Climb: @Leo grins tapping his backpack strap as both climb right behind @Arthur: "After hiking up Cape Wind cliffs and Redwood Ridge, a hundred stone steps is nothing!"
  3. [30s-45s] [Exit Beat — Graceful 2D Aerial Pull-Back Over Canal Bookboat & Clocktower] Scenic Town Panorama: Slow sweeping multiplane pull-back rising from the clocktower doorway over @Set_StoneBridgePier, the sage floating bookboat below, and sunlit willow trees swaying along East Canal. Soft birdsong, no speech.
  4. [45s-60s] [Transition: 0.5s warm cross-dissolve back into @StudioSet] Host Transition to Mastery Section: Medium shot of @Hannah smiling brightly at her desk in @StudioSet: "Wasn't that floating bookboat magical? Now let's master six natural English idioms from Episode Six, practice speaking aloud, and take our three-question quiz!"

  Audio & visual rules: Strictly flat 2D dark-charcoal ink lineart and warm muted pastel colors, sharp focus everywhere. Single-speaker lip-sync finishing cleanly with 2s silent beat, no loud music.
  ```

---

### PHẦN 2: ÔN TẬP TỪ VỰNG, LUYỆN NÓI SHADOWING VÀ ĐỐ VUI (`07:00 – 10:00`)

#### Khối 08 (`07:00 – 08:00` · 60s): 6 Cụm Từ Đắt Giá Từ Tập 06 (`6` Thẻ `2K` + `6` Clip `10s` Voiceover `@Hannah`)
1. **`1. ONE OF A KIND`** | `/ˌwʌn əv ə ˈkaɪnd/` | `Completely unique; unlike anything else (Độc nhất vô nhị, có một không hai)` — Hannah: `"Number one: one of a kind. That floating wooden bookboat is truly one of a kind!"`
2. **`2. COME ACROSS`** | `/kʌm əˈkrɔːs/` | `Find or discover something unexpectedly by chance (Tình cờ bắt gặp, tìm thấy)` — Hannah: `"Number two: come across. Look what I just came across wedged behind the maps!"`
3. **`3. HANDLE WITH CARE`** | `/ˈhændl wɪð ker/` | `Hold or treat something fragile very gently (Nâng niu, cầm nắm thật cẩn thận)` — Hannah: `"Number three: handle with care. These old pages are delicate — handle them with care!"`
4. **`4. RING A BELL`** | `/rɪŋ ə bel/` | `Sound familiar, even if you cannot remember every detail at first (Nghe rất quen tai)` — Hannah: `"Number four: ring a bell. Master Clockmaker Thomas? That name definitely rings a bell!"`
5. **`5. PIECE IT TOGETHER`** | `/piːs ɪt təˈɡeðər/` | `Understand a full story by connecting small clues (Chắp nối các manh mối lại với nhau)` — Hannah: `"Number five: piece it together. Let's piece it together — without these sketches, the clock can't chime!"`
6. **`6. JUST AROUND THE CORNER`** | `/dʒʌst əˈraʊnd ðə ˈkɔːrnər/` | `Very close by in distance or happening very soon (Ngay góc phố kế bên, rất gần đây)` — Hannah: `"Number six: just around the corner. East Tower Rooftop is just around the corner!"`

#### Khối 09 (`08:00 – 09:00` · 60s): Luyện Nói Shadowing 5 Câu Gốc (`0 tín dụng` cắt trực tiếp từ phim + 5 Thẻ `Card_Shadow1..5`)
1. `@Maya` *(từ Block 01 Shot 3)*: `"That place is truly one of a kind!"` → `Card_Shadow1` (`6s` chuông + thanh vàng).
2. `@Leo` *(từ Block 02 Shot 4)*: `"Look what I just came across wedged behind the maps!"` → `Card_Shadow2` (`6s`).
3. `@Maya` *(từ Block 03 Shot 1)*: `"These pages are delicate — we should handle this notebook with care!"` → `Card_Shadow3` (`6s`).
4. `@Chloe` *(từ Block 03 Shot 2)*: `"That name definitely rings a bell!"` → `Card_Shadow4` (`6s`).
5. `@Chloe` *(từ Block 04 Shot 2)*: `"East Tower Rooftop is just around the corner once you cross the old stone bridge."` → `Card_Shadow5` (`6s`).

#### Khối 10 (`09:00 – 10:00` · 60s): 3 Câu Đố Vui Nghe Hiểu (`6` Thẻ `Card_Quiz` Ask/Ans + `5` Clip `/video` `@Hannah`)
- `Block10_Intro` (`6s`): `"Quiz time! Let's check how closely you followed Episode Six aboard the Floating Bookboat!"`
- `Block10_Quiz1` (`15s`): `"QUESTION 1: What unexpected treasure did Leo come across inside the floating bookboat?"` · A) A lost gold pocket watch · **B) A brass-clasped notebook full of hand-drawn clocktower gear diagrams** · C) A map to an island → `"Correct: B! Master Clockmaker Thomas's missing gear restoration notebook!"`
- `Block10_Quiz2` (`15s`): `"QUESTION 2: Why did Maya photograph the delicate pages before leaving the boat?"` · **A) To keep a safe backup copy in case anything happened on the walk** · B) To sell the sketches online · C) Because Chloe wouldn't let them borrow the book → `"It's A! A smart backup in case the fragile pages got damaged!"`
- `Block10_Quiz3` (`14s`): `"QUESTION 3: What does 'ring a bell' mean in everyday English?"` · A) Push a doorbell twice · **B) Sound familiar from memory** · C) Arrive late to class → `"Yes, B — when a name or detail sounds familiar to you!"`
- `Block10_Outro` (`10s`): `"Comment your quiz score below, write a sentence using come across, and click Episode Seven to climb up to the Clockmaker's Rooftop!"`

---

## 4. Kiểm định Whisper, ghép `xfade` kèm Logo OPIc Practice và gói SEO YouTube

### A. Kiểm định giọng đọc và ghép mượt trong 2 dòng lệnh
```powershell
cd d:\Project\opic-practice\short-studio
python google-flow-stories/merge_10min.py ep06-the-floating-bookboat --check-audio
python google-flow-stories/merge_10min.py ep06-the-floating-bookboat
```

### B. Lệnh tạo Ảnh bìa Thumbnail 2D Phương án B `16:9` (`/image` · `0 tín dụng`)
Gắn `@Leo`, `@Maya`, `@Chloe`, `@Set_BookboatCabin`, `@Prop_ClockNotebook`:
```text
Clean 2D flat cel-shaded indie cartoon YouTube thumbnail in 16:9 widescreen combining crisp uniform dark-charcoal ink lineart with a warm muted pastel color palette (matching @ references, 4.5-head proportions — strictly NO 3D rendering, NO Pixar/Disney CGI, NO glossy highlights, NO background bokeh blur): on the right two-thirds, inside sunlit @Set_BookboatCabin with round brass portholes and cedar bookshelves, 2D cartoon @Leo and @Maya look amazed holding open antique gear sketchbook @Prop_ClockNotebook beside smiling @Chloe. On the clean solid deep-navy left panel (#0B1030), render ultra-crisp bold sans-serif title typography: "HIDDEN BOOKBOAT!" in warm bright yellow (#FACC15), a crisp cream-bordered badge reading "EP 06 · 10-MIN ENGLISH", and a subtle clean sky-blue footer tag at bottom-left reading "OPIc Practice". High contrast, crisp hand-drawn 2D storybook art.
```

### C. Tiêu đề SEO, Mô tả, Tags và Bình luận ghim

- **Tiêu đề chính (SEO Quốc tế RPM cao — `85/100` ký tự):**
  `Learn English Through Story: The Floating Bookboat (EP 6, Listening and Speaking)`
- **Tiêu đề Tiếng Việt (nạp thêm ở cột `Languages → Vietnamese → Title & description`):**
  `Học tiếng Anh qua câu chuyện (Tập 6): The Floating Bookboat, luyện nghe và nói 10 phút`

- **Mô tả YouTube:**
```text
Learn English through story in 10 minutes with OPIc Practice Season 1, Episode 6: The Floating Bookboat! Accepting Chloe's invitation from Episode 5, Leo and Maya step aboard a charming wooden floating bookshop on East Canal and discover a missing clocktower gear notebook needed before Saturday's festival.

Lesson Chapters:
00:00 Intro & Act 1: Morning Towpath & Stepping Aboard
01:00 Act 2: Inside the Cedar Bookboat Cabin
02:00 Act 3: The Clockwork Sketchbook & Passing Barge Wake
03:00 Act 4: Backing Up Fragile Pages & Leaving the Deck
04:00 Act 5: Meeting Arthur on the Arched Stone Bridge
05:00 Act 6: Beneath the Silent Town Clocktower
06:00 Act 7: Climbing the Spiral Stairs & Preview of Episode 7
07:00 6 Key English Expressions & Vocabulary Masterclass
08:00 Speaking Shadowing Practice (5 Memorable Lines)
09:00 Listening Quiz & Preview of Episode 7

6 Natural English Idioms in Episode 6:
1. one of a kind: completely unique, unlike anything else
2. come across: find or discover something unexpectedly
3. handle with care: treat something fragile very gently
4. ring a bell: sound familiar from memory
5. piece it together: connect clues to understand the whole story
6. just around the corner: very close nearby or happening soon

Watch Episode 7 next (The Clockmaker's Rooftop) in our Season 1 Playlist!
Practice English speaking daily with OPIc Practice: https://opicpractice.com/

Note: OPIc Practice is an independent English learning platform and is not affiliated with, sponsored, or endorsed by ACTFL or Language Testing International (LTI).

#LearnEnglishThroughStory #OPIcPractice #LearnEnglish #EnglishIdioms #EnglishListening #SpeakingPractice
```

- **Từ khóa `Tags`:**
```text
learn english through story, english listening practice, english speaking practice, floating bookshop story english, english idioms in context, shadowing english, 10 minute english listening, everyday american english, b1 english story, opic practice, the floating bookboat
```

- **Bình luận ghim:**
```text
Welcome to Episode 6 of Season 1 on OPIc Practice! Would you love to spend a sunny morning reading inside a floating bookboat? Share your quiz score (1/3, 2/3, or 3/3) and write a sentence with "come across" below 👇
```

---

## 5. Hướng dẫn 9 bước đăng Tập 06 lên YouTube Studio

1. **Tải video và Thumbnail:** Mở `https://studio.youtube.com` → **`Create` → `Upload videos`** → tải `output/flow-stories/ep06-the-floating-bookboat/final-10min-youtube.mp4` và ảnh bìa `HIDDEN BOOKBOAT!`.
2. **Tiêu đề và Mô tả có Chapters:** Copy từ **Mục 4C** *(thay mốc giờ thực tế theo `youtube-chapters.txt`)*.
3. **2 Playlist và Audience:** Tích chọn cả **`Learn English Through Story (10-Minute Listening and Speaking)`** và **`Leo and Maya's Journey (Season 1 Full Animated English Series)`** → `Audience`: **`No, it's not made for kids`**.
4. **Mở `Show more`:** **`Altered content: No`** · dán **`Tags`** · **`Video language: English (United States)`** · **`Category: Education`**.
5. **Nạp phụ đề Tiếng Anh (`Video elements`):** `Add subtitles` → **`Auto-sync`** → dán nguyên hộp **`6A`** → **`Done`**.
6. **End screen (`20 giây cuối`):** Gắn `1 video` trỏ sang **Tập 07 (`The Clockmaker's Rooftop`)** + `1 nút Subscribe`.
7. **Checks và Visibility:** Chờ kiểm tra bản quyền xanh → đăng **`Public`**.
8. **Nạp Tiếng Việt trong mục `Languages`:** Chọn Tập 6 → **`Add language` → `Vietnamese`** → nạp `Subtitles` đối chiếu hộp **`6B`** và dán Tiêu đề Tiếng Việt ở cột `Title & description` → **`Publish`**.
9. **Ghim bình luận:** Dán **Bình luận ghim** ở Mục 4C → bấm `⋮` chọn **`Pin`**.

---

## 6. Bộ lời phụ đề YouTube `Subtitles / CC` (`00:00 – 10:00`) — Sẵn sàng Copy và Paste

### 6A. Lời CC Tiếng Anh gốc (`English Auto-Sync Transcript`)
```text
Welcome back to Episode Six! After their cozy rainy night at the bakery, Leo and Maya visit Chloe's floating bookboat on East Canal — and stumble upon a missing town treasure!
There it is! A real wooden bookshop floating right on the water — that place is truly one of a kind!
Good morning, midnight bakers! Watch your step on the wooden gangplank and come right aboard!
This cabin smells like cedar wood and old paper! How did you ever collect so many travel books?
Local families donate boxes from old attics every autumn. You never know what hidden gems you'll come across.
Hold on — this isn't a printed book. Look what I just came across wedged behind the maps!
These pages are delicate — we should handle this notebook with care! They look like blueprints for a giant bell clock.
Wait — Master Clockmaker Thomas on East Tower Rooftop? That name definitely rings a bell! The town square clock stopped chiming last week!
So his restoration sketchbook accidentally ended up inside an estate donation box! Let's piece it together — without these gear ratios, he can't restart the chime before Saturday's Lantern Festival!
Got it! Not a single tear — Maya, snap photos of every page as a backup just in case!
Safe and dry! East Tower Rooftop is just around the corner once you cross the old stone bridge.
Thank you for letting us explore your boat, Chloe. We'll make sure Thomas gets this back right away!
Follow the stone steps right across that bridge — you can't miss the clocktower roof!
Arthur! What a small world — are you sketching the old clocktower for the festival?
Leo and Maya! Yes — my old schoolmate Thomas runs the rooftop workshop up there, though the great brass chime stopped dead last Tuesday.
Wait till you see what we just came across on Chloe's floating bookboat — Thomas's missing gear notebook!
My goodness — he's been tearing his workshop apart looking for that! Come on, the spiral staircase is just around the corner!
For sixty years, that rooftop chime has signaled the start of the Harbor Lantern Festival. Without it, Saturday night won't feel complete.
First a lighthouse postcard, then bridge blueprints, now a clockmaker's notebook — every town hides a story waiting to be found.
And lucky for Thomas, we backed up every single gear sketch on camera too!
One hundred and twenty stone steps up to the rooftop gears — catch your breath, because Thomas is going to jump for joy!
After hiking up Cape Wind cliffs and Redwood Ridge, a hundred stone steps is nothing!
Wasn't that floating bookboat magical? Now let's master six natural English idioms from Episode Six, practice speaking aloud, and take our three-question quiz!
Number one: one of a kind. That floating wooden bookboat is truly one of a kind!
Number two: come across. Look what I just came across wedged behind the maps!
Number three: handle with care. These old pages are delicate — handle them with care!
Number four: ring a bell. Master Clockmaker Thomas? That name definitely rings a bell!
Number five: piece it together. Let's piece it together — without these sketches, the clock can't chime!
Number six: just around the corner. East Tower Rooftop is just around the corner!
That place is truly one of a kind!
Look what I just came across wedged behind the maps!
These pages are delicate — we should handle this notebook with care!
That name definitely rings a bell!
East Tower Rooftop is just around the corner once you cross the old stone bridge.
Quiz time! Let's check how closely you followed Episode Six aboard the Floating Bookboat!
Question one: What unexpected treasure did Leo come across inside the floating bookboat?
Correct: B! Master Clockmaker Thomas's missing gear restoration notebook!
Question two: Why did Maya photograph the delicate pages before leaving the boat?
It's A! A smart backup in case the fragile pages got damaged!
Question three: What does ring a bell mean in everyday English?
Yes, B — when a name or detail sounds familiar to you!
Comment your quiz score below, write a sentence using come across, and click Episode Seven to climb up to the Clockmaker's Rooftop!
```

### 6B. Lời CC Tiếng Việt chuẩn (`Vietnamese CC Translation` — Khớp 1-1 từng dòng với `6A`)
```text
Chào mừng bạn quay lại Tập 6! Sau đêm mưa ấm cúng ở tiệm bánh, Leo và Maya ghé thăm hiệu sách nổi của Chloe trên Kênh Đông và tình cờ phát hiện một báu vật thất lạc của thị trấn!
Nó kia rồi! Một hiệu sách gỗ thực sự nổi ngay trên mặt nước, nơi này đúng là độc nhất vô nhị!
Chào buổi sáng hai thợ bánh nửa đêm! Cẩn thận bước chân trên tấm cầu ván gỗ và mời lên thuyền nhé!
Khoang thuyền này thơm mùi gỗ tuyết tùng và giấy cũ quá! Làm sao chị sưu tầm được nhiều sách du lịch đến vậy?
Các gia đình trong vùng mỗi mùa thu đều tặng lại những thùng sách từ gác mái cũ. Không bao giờ đoán trước được bạn sẽ tình cờ bắt gặp kho báu ẩn giấu nào đâu.
Khoan đã, đây không phải sách in. Nhìn xem tôi vừa tình cờ tìm thấy thứ gì kẹt sau chồng bản đồ này!
Những trang giấy này mỏng manh lắm, chúng ta nên cầm cuốn sổ thật cẩn thận! Trông giống bản vẽ kỹ thuật của một chiếc đồng hồ chuông khổng lồ.
Khoan đã, Nghệ nhân đồng hồ Thomas ở Tầng áp mái Tháp Đông ư? Cái tên đó nghe quen lắm! Chiếc đồng hồ quảng trường thị trấn vừa ngừng đổ chuông tuần trước!
Vậy là cuốn sổ phác thảo phục dựng của bác ấy vô tình rơi vào thùng sách tặng! Hãy chắp nối lại nhé, không có thông số bánh răng này, bác ấy không thể khởi động chuông kịp trước Lễ hội Đèn lồng thứ Bảy!
Bắt kịp rồi! Không rách một vết nào, Maya ơi, chụp ảnh lưu lại từng trang phòng hờ nhé!
An toàn và khô ráo rồi! Tầng áp mái Tháp Đông nằm ngay góc phố kế bên ngay khi hai bạn băng qua cây cầu đá cũ.
Cảm ơn chị đã cho chúng tôi khám phá chiếc thuyền tuyệt vời này, Chloe. Chúng tôi sẽ gửi tận tay bác Thomas ngay lập tức!
Cứ đi theo bậc đá băng thẳng qua cây cầu kia, chắc chắn không thể bỏ lỡ mái tháp đồng hồ đâu!
Bác Arthur! Thế giới nhỏ bé thật đấy, bác đang ký họa tháp đồng hồ cổ cho lễ hội ạ?
Leo và Maya! Đúng rồi, bạn học cũ Thomas của tôi trông coi xưởng tầng áp mái trên kia, nhưng bộ chuông đồng lớn bỗng đứng im từ thứ Ba tuần trước.
Đợi bác xem chúng cháu vừa tình cờ tìm thấy gì trên thuyền sách nổi của Chloe này, cuốn sổ bánh răng bị thất lạc của bác Thomas!
Trời ơi, ông ấy lục tung cả xưởng lên tìm cuốn đó suốt tuần qua! Đi thôi nào, cầu thang xoắn nằm ngay góc phố kế bên!
Suốt sáu mươi năm qua, tiếng chuông tầng áp mái đó luôn báo hiệu giờ khai mạc Lễ hội Đèn lồng Bến cảng. Thiếu nó, tối thứ Bảy sẽ chẳng còn trọn vẹn.
Đầu tiên là tấm bưu thiếp hải đăng, rồi bản vẽ cầu gỗ, giờ lại đến sổ tay thợ đồng hồ, thị trấn nào cũng cất giữ một câu chuyện đang chờ được tìm thấy.
Và may cho bác Thomas là chúng cháu còn chụp ảnh dự phòng đầy đủ từng bản vẽ bánh răng rồi!
Một trăm hai mươi bậc đá dẫn lên dàn bánh răng tầng áp mái, lấy hơi đi nhé, vì bác Thomas chắc chắn sẽ nhảy cẫng lên vì vui!
Sau khi đã leo vách đá Cape Wind và Rừng Tùng, một trăm bậc đá này chẳng nhằm nhò gì đâu ạ!
Hiệu sách nổi vừa rồi thật kỳ diệu phải không bạn? Giờ hãy nắm vững sáu thành ngữ tiếng Anh tự nhiên từ Tập 6, luyện nói thành tiếng và làm bài đố vui ba câu hỏi nhé!
Số một: one of a kind, độc nhất vô nhị. Hiệu sách nổi bằng gỗ đó đúng là có một không hai!
Số hai: come across, tình cờ tìm thấy. Nhìn xem tôi vừa tình cờ thấy gì kẹt sau chồng bản đồ này!
Số ba: handle with care, nâng niu cẩn thận. Những trang giấy cũ này mỏng lắm, hãy cầm thật cẩn thận!
Số bốn: ring a bell, nghe quen tai. Nghệ nhân đồng hồ Thomas ư? Cái tên đó nghe rất quen!
Số năm: piece it together, chắp nối manh mối. Cùng chắp nối lại nhé, không có những bản vẽ này đồng hồ không thể đổ chuông!
Số sáu: just around the corner, ngay góc kế bên. Tầng áp mái Tháp Đông nằm ngay góc phố kế bên!
Nơi này đúng là độc nhất vô nhị!
Nhìn xem tôi vừa tình cờ tìm thấy thứ gì kẹt sau chồng bản đồ này!
Những trang giấy này mỏng manh lắm, chúng ta nên cầm cuốn sổ thật cẩn thận!
Cái tên đó nghe rất quen tai!
Tầng áp mái Tháp Đông nằm ngay góc phố kế bên ngay khi hai bạn băng qua cây cầu đá cũ.
Đến giờ đố vui rồi! Hãy kiểm tra xem bạn theo dõi Tập 6 trên Hiệu sách nổi kỹ đến đâu nhé!
Câu hỏi một: Leo tình cờ tìm thấy báu vật bất ngờ nào bên trong hiệu sách nổi?
Đáp án đúng là B! Cuốn sổ tay khóa đồng chứa bản vẽ phục dựng bánh răng tháp đồng hồ của bác Thomas!
Câu hỏi hai: Vì sao Maya chụp ảnh lại các trang giấy mỏng trước khi rời thuyền?
Đó là đáp án A! Để giữ một bản sao dự phòng an toàn phòng trường hợp giấy cũ bị hư hại trên đường đi!
Câu hỏi ba: Cụm từ ring a bell có nghĩa là gì trong tiếng Anh hàng ngày?
Đúng rồi, đáp án B: khi một cái tên hoặc chi tiết nghe rất quen thuộc trong ký ức!
Hãy bình luận điểm đố vui của bạn bên dưới, đặt một câu với cụm come across và bấm sang Tập 7 để leo lên Xưởng đồng hồ trên tầng áp mái nhé!
```
