"""Builds the episode JSONs of the drama series "Tòa nhà nhỏ ở Seoul" (episodes/tnn0*.json).

Story, characters and rules: series/toa-nha-nho-o-seoul.md. Edit the scripts here, then:

    python scripts/build_tnn_episodes.py                                   # rewrites episodes/tnn0*.json
    python scripts/staging.py check episodes/tnn01-la-thu-gui-ba-lan.json  # blocking check, no video
    python scripts/render_short.py episodes/tnn01-la-thu-gui-ba-lan.json --preview-sheet

Characters are placed by WORLD position (x, z) on the set floor (engine/stage_layout.json);
walk paths and walk timing are added by staging.py at render time.
"""
import json
from pathlib import Path

NARR = "female"  # series narrator: female voice, so Minh's own Vietnamese lines (NamMinh) stay distinct
def st(pose, emo, **kw):
    if "from_" in kw: kw["from"] = kw.pop("from_")
    d = {"pose": pose, "emotion": emo}; d.update(kw); return d
def vi(t, sp=NARR): return {"lang": "vi", "speaker": sp, "text": t}
def en(sp, t, tr): return {"lang": "en", "speaker": sp, "text": t, "translation": tr}
def ko(sp, t, tr): return {"lang": "ko", "speaker": sp, "text": t, "translation": tr}
def B(id, camera, actors, lines=(), **kw):
    b = {"id": id, "camera": camera, "cut": True, "lead_pad": 0.12, "tail_pad": 0.22}
    b.update(kw); b.update(actors)
    if lines: b["voice_lines"] = list(lines)
    return b
TBC_SFX = [{"name": "whoosh", "offset": 0.28, "volume": 0.7}, {"name": "zoom_hit", "offset": 0.32, "volume": 0.85}]
BACK = -0.5
def off(x, z=BACK): return {"hidden": True, "x": x, "z": z}
def next_card(num, title, line):
    return {"type": "cta", "brand": "Tòa nhà nhỏ ở Seoul", "title": f"Tập {num}: {title}",
            "button": "Theo dõi để xem tiếp", "logo": True}

def episode(num, slug, title, set_id, cast, beats, music="upbeat", **extra):
    return {**extra,
        "id": f"tnn0{num}-{slug}",
        "title": f"Tòa nhà nhỏ ở Seoul · Tập {num}: {title}",
        "series_title": "Tòa nhà nhỏ ở Seoul",
        "series_subtitle": "A LITTLE BUILDING IN SEOUL",
        "episode_title": f"Tập {num} · {title}",
        "topic_badge": f"Tòa nhà nhỏ ở Seoul · Tập {num}",
        "hud_mode": "story", "set": set_id, "name_tags": True, "music": music,
        "cast": cast, "beats": beats,
    }

def vi_l(sp, t, tr): return {"lang": "vi", "speaker": sp, "text": t, "translation": tr}
SLOT = {"left": (-0.72, -0.08), "right": (0.78, -0.14), "center": (0.03, -0.1),
        "far_left": (-1.3, -0.45), "far_right": (1.35, -0.5)}

def stager(slots):
    """Helpers that place characters by WORLD position (x, z), whatever their slot."""
    def W(cid, X, Z):
        hx, hz = SLOT[slots[cid]]
        return {"x": round(X - hx, 3), "z": round(Z - hz, 3)}
    def At(cid, pose, emo, at, **kw):
        if "from_" in kw:
            kw["from"] = W(cid, *kw.pop("from_"))
        return st(pose, emo, **W(cid, *at), **kw)
    def S(**states):
        return {cid: states.get(cid, {"hidden": True, **W(cid, 3.4, -0.5)}) for cid in slots}
    return At, S

PARK_VI = {"preset": "park", "figure": "park", "tag": "Ông Park · chủ nhà",
           "voice": {"vi": {"voice": "vi-VN-NamMinhNeural", "pitch": "-16Hz", "rate": "-8%"}}}
TBC = lambda at: [{"name": "whoosh", "offset": at + 0.28, "volume": 0.7}, {"name": "zoom_hit", "offset": at + 0.32, "volume": 0.85}]

# ======================= Tập 1: Lá thư gửi bà Lan =======================
# Câu hỏi: Minh có tìm được LAN CAFÉ không?
# Hà Nội 5 giờ sáng (lá thư) -> intro -> bay -> hẻm Seoul, biển LAN CAFÉ -> ông Park ra từ cửa 37 ->
# cầu thang -> sân thượng "do you know Lan?" -> ông Park bỏ đi -> quán tối: "Hạnh..." -> outro
EP1 = {"minh": "left", "mom": "right", "park": "center"}
A1, S1 = stager(EP1)
LETTER = dict(hold="letter")
CASE = dict(hold="suitcase")
# blocking (world x, z)
HN_MI, HN_MO = (-0.55, -0.1), (0.55, -0.15)
ST_MI = (-0.45, -0.3)          # Minh in front of the café sign (sign at x -0.3)
ST_PK = (0.5, -0.6)            # Park after stepping out of door 37 (x 1.75, at the wall)
ST_DOOR = (1.75, -2.15)
RF_MI, RF_PK = (-0.95, -1.05), (0.0, -0.8)   # rooftop, by the door of room 2
RF_EXIT = (2.1, -0.2)          # just outside the frame of SHOT_ROOF, toward the stairs
SHOT_SIGN = {"pos": [-0.9, 1.35, 1.7], "drift": [0.05, 0.12, -0.25], "target": [-0.3, 2.45, -2.3], "fov": 44}
SHOT_ROOF = {"pos": [0.2, 1.75, 4.3], "drift": [0.0, 0.0, -0.25], "target": [-0.35, 1.25, -1.0], "fov": 44}
INTRO1 = {"series": "Tòa nhà nhỏ ở Seoul", "episode": "Tập 1 · Lá thư gửi bà Lan"}
OUTRO1 = {"next": "Tập 2: Bà Lan chỉ nói tiếng Việt"}
def mi1(pose, emo, at, **kw): return A1("minh", pose, emo, at, **kw)
def pk1(pose, emo, at, **kw): return A1("park", pose, emo, at, **kw)
def mo1(pose, emo, at=HN_MO, **kw): return A1("mom", pose, emo, at, **kw)

ep1 = [
 # --- Hà Nội, 5 giờ sáng: nhiệm vụ ---
 B("task", "two_shot", S1(minh=mi1("idle", "confused", HN_MI, **CASE), mom=mo1("give", "sad", hold="letter")),
   [vi_l("mom", "Bà dặn: đưa lá thư này tận tay bà Lan.", "Grandma said: give this letter to Lan, in person.")],
   set="vn_home", location=["Hà Nội", "5:00 sáng"], fx=["fade_in"], music="romance", lead_pad=0.45, tail_pad=0.3),
 B("letter", "left_close", S1(minh=mi1("give", "sad", HN_MI, **LETTER), mom=mo1("idle", "sad")),
   [vi_l("minh", "Ba mươi năm rồi mẹ...", "It's been thirty years, Mom...")],
   set="vn_home", insert="letter", lead_pad=0.7, tail_pad=0.45),
 B("hug", "two_shot", S1(minh=mi1("hug", "sad", (-0.22, -0.12), **LETTER), mom=mo1("hug", "sad", (0.24, -0.14))),
   [vi_l("mom", "Bà chờ cả đời rồi. Con đi đi.", "She waited her whole life. Go.")],
   set="vn_home", mood="sad", lead_pad=0.5, tail_pad=0.5, fx=["fade_out"]),
 B("intro", "two_shot", S1(), set="vn_home", fx=["brand_intro"], brand=INTRO1,
   min_duration=2.1, lead_pad=0, tail_pad=0, music="upbeat",
   sfx=[{"name": "brand_sting", "offset": 0.05, "volume": 0.75}]),
 B("flight", "sky_wide", S1(), set="sky_flight", location="Hà Nội → Seoul", min_duration=1.7,
   lead_pad=0, tail_pad=0, fx=["fade_out"], sfx=[{"name": "plane", "offset": 0.0, "volume": 0.8}]),
 # --- Seoul, 11 giờ đêm: tìm ra quán ---
 B("alley", "establish", S1(minh=mi1("drag", "tired", ST_MI, from_=(-3.3, 0.2), **CASE)),
   set="seoul_street", location=["Seoul", "11 giờ đêm"], fx=["fade_in"], music="none", lead_pad=0,
   sfx=[{"name": "crickets", "offset": 0.3, "volume": 0.35}]),
 B("still_here", SHOT_SIGN, S1(minh=mi1("give", "happy", ST_MI, hold="photo")),
   [en("minh", "It's still here.", "Quán vẫn còn đây.")],
   set="seoul_street", insert="photo", insert_caption="Seoul, 1996", music="romance", lead_pad=1.0, tail_pad=0.5,
   sfx=[{"name": "sparkle", "offset": 0.1, "volume": 0.3}]),
 B("door37", "follow_wide", S1(minh=mi1("idle", "confused", ST_MI, **CASE), park=pk1("idle", "happy", ST_PK, from_=ST_DOOR)),
   set="seoul_street", music="upbeat", lead_pad=0, tail_pad=0.1,
   sfx=[{"name": "door", "offset": 0.0, "volume": 0.55}]),
 B("xin_chao", "center_close", S1(minh=mi1("idle", "confused", ST_MI, **CASE), park=pk1("wave", "happy", ST_PK)),
   [{"lang": "vi", "speaker": "park_vi", "text": "Xin chào!", "translation": "Hello!"}],
   set="seoul_street", lead_pad=0.2, tail_pad=0.25),
 B("you_speak", "left_close", S1(minh=mi1("shocked", "shocked", ST_MI, **CASE), park=pk1("idle", "happy", ST_PK)),
   [en("minh", "You speak Vietnamese?", "Bác nói được tiếng Việt ạ?")], set="seoul_street"),
 B("only_that", "center_close", S1(minh=mi1("idle", "confused", ST_MI, **CASE), park=pk1("shrug", "cool", ST_PK)),
   [ko("park", "그 말만 알아.", "Tôi chỉ biết mỗi câu đó.")], set="seoul_street",
   sfx=[{"name": "boing", "offset": 0.9, "volume": 0.45}]),
 # --- Cầu thang: ông Park 70 tuổi leo nhanh hơn ---
 B("climb", "follow_wide", S1(minh=st("drag", "sweat", x=0.35, on_stairs=True, move_dur=2.7, from_={"x": -1.0}, **CASE),
                             park=st("idle", "happy", x=1.75, on_stairs=True, move_dur=2.6, from_={"x": -1.55})),
   set="stairwell", lead_pad=0, sfx=[{"name": "steps", "offset": 0.0, "volume": 0.7}]),
 B("slow", "center_close", S1(minh=st("tired", "sweat", x=0.35, on_stairs=True, **CASE),
                             park=st("point_up", "cool", x=1.75, on_stairs=True)),
   [ko("park", "젊은 사람이 왜 이렇게 느려?", "Thanh niên gì mà chậm thế?")], set="stairwell"),
 B("seventy", "left_close", S1(minh=st("tired", "sweat", x=0.35, on_stairs=True, **CASE),
                              park=st("idle", "happy", x=1.75, on_stairs=True)),
   [en("minh", "How... are you... seventy?", "Sao bác... bảy mươi tuổi... mà khỏe vậy?")], set="stairwell",
   sfx=[{"name": "boing", "offset": 0.2, "volume": 0.4}]),
 # --- Sân thượng, trước cửa phòng 2 ---
 B("ask", "left_close", S1(minh=mi1("give", "confident", RF_MI, hold="photo"), park=pk1("idle", "happy", RF_PK)),
   [en("minh", "Excuse me... do you know Lan?", "Cho cháu hỏi... bác có biết bà Lan không ạ?")],
   set="rooftop_night", location=["Sân thượng", "phòng số 2"], lead_pad=0.45),
 B("freeze", "center_close", S1(minh=mi1("give", "confused", RF_MI, hold="photo"), park=pk1("shocked", "sad", RF_PK)),
   set="rooftop_night", music="none", mood="sad", min_duration=1.6, lead_pad=0, tail_pad=0,
   sfx=[{"name": "drama_piano", "offset": 0.05, "volume": 0.55}]),
 B("tomorrow", "center_close", S1(minh=mi1("idle", "confused", RF_MI, **LETTER), park=pk1("idle", "sad", RF_PK)),
   [ko("park", "...내일 얘기하자.", "...Mai nói chuyện.")], set="rooftop_night", mood="sad", lead_pad=0.35),
 B("leaves", SHOT_ROOF, S1(minh=mi1("give", "sad", RF_MI, **LETTER), park=pk1("idle", "sad", RF_EXIT, move_delay=0.2)),
   [vi_l("minh", "Bà ơi... ông ấy biết bà Lan.", "Grandma... he knows Lan.")],
   set="rooftop_night", music="romance", mood="sad", lead_pad=1.4, tail_pad=0.4, fx=["fade_out"]),
 # --- Tình tiết treo: cùng lúc đó, trong quán ---
 B("cafe_dark", "establish", S1(park=pk1("hand_on_heart", "sad", (0.15, -0.95))),
   set="cafe_night", location=["LAN CAFÉ", "cùng lúc đó"], music="none", fx=["fade_in", "night"],
   min_duration=1.9, lead_pad=0, tail_pad=0, sfx=[{"name": "pop", "offset": 0.7, "volume": 0.35}]),
 B("same_photo", "photo_push", S1(park=pk1("hand_on_heart", "sad", (0.15, -0.95))),
   [{"lang": "vi", "speaker": "park_vi", "text": "Hạnh...", "translation": "(Hạnh: bà nội của Minh)"}],
   set="cafe_night", mood="sad", freeze_at=2.7, min_duration=4.8, lead_pad=0.9, tail_pad=0,
   fx=["to_be_continued", "night"], night_at="50% 50%", night_radius=40,
   sfx=[{"name": "drama_piano", "offset": 0.1, "volume": 0.65}] + TBC(2.7)),
 B("outro", "two_shot", S1(), set="cafe_night", fx=["brand_outro"], brand=OUTRO1, music="romance",
   min_duration=4.0, lead_pad=0, tail_pad=0, sfx=[{"name": "brand_sting", "offset": 0.05, "volume": 0.6}]),
]
cast1 = {"minh": {"slot": "left", "look": "learner"}, "mom": {"slot": "right", "look": "mom", "tag": "Mẹ Minh"},
         "park": {"slot": "center", "look": "park", "tag": "Ông Park · chủ nhà"}, "park_vi": PARK_VI}

# ======================= Tập 2: Bà Lan chỉ nói tiếng Việt =======================
# Câu hỏi: Bà Lan là ai, đang ở đâu?
# Quán sáng hôm sau (Tập trước) -> "Who is she?" -> intro -> vợ ông Park, viện dưỡng lão ->
# bà Lan không nhận ra chồng, chỉ nói tiếng Việt -> Minh nói chuyện với bà -> bà cười -> Ji-ho: bán quán
EP2 = {"minh": "left", "park": "center", "sooah": "right", "lan": "far_left", "jiho": "right"}
A2, S2 = stager(EP2)
# café (no round table): a triangle, ~1 m apart
CF_PK, CF_SA, CF_MI = (-0.95, -0.7), (-0.05, -0.85), (0.8, -0.5)   # an open arc: nobody stands behind or in front of anyone
# care home: bà Lan in the wheelchair (WHEELCHAIR_AT 0.42,-1.25, facing -0.35 = toward the room)
LAN_AT, LAN_FACE = (0.42, -1.25), -0.35
CH_PK, CH_SA, CH_MI = (-0.4, -0.6), (1.25, -0.35), (1.9, -0.6)   # Park at her left, where she looks; the others wait behind
CH_PK2 = (-0.9, -0.3)           # Park steps aside for Minh
CH_MI2 = (-0.2, -0.75)          # Minh at her left hand, within reach
CH_JH = (2.05, -0.95)
SHOT_CARE = {"pos": [0.25, 1.75, 4.4], "drift": [-0.05, -0.02, -0.3], "target": [0.15, 1.05, -0.8], "fov": 46}
INTRO2 = {"series": "Tòa nhà nhỏ ở Seoul", "episode": "Tập 2 · Bà Lan chỉ nói tiếng Việt"}
OUTRO2 = {"next": "Tập 3: Người mua chỉ nói tiếng Anh"}
RECAP2 = "Minh mang lá thư của bà nội tới LAN CAFÉ. Ông Park có một tấm ảnh y hệt."
def pk(pose, emo, at, **kw): return A2("park", pose, emo, at, **kw)
def mi(pose, emo, at, **kw): return A2("minh", pose, emo, at, **kw)
def sa(pose, emo, at, **kw): return A2("sooah", pose, emo, at, **kw)
def lan(pose, emo, **kw): return A2("lan", pose, emo, LAN_AT, face=LAN_FACE, **kw)
NT = ["no_table"]

ep2 = [
 # --- LAN CAFÉ, sáng hôm sau ---
 B("bell", "follow_wide", S2(park=pk("idle", "sad", CF_PK), sooah=sa("idle", "confused", CF_SA),
                            minh=mi("idle", "confident", CF_MI, from_=(2.5, 0.15), **LETTER)),
   set="cafe", props=NT, recap=RECAP2, music="none",
   min_duration=3.4, lead_pad=0, sfx=[{"name": "shop_bell", "offset": 0.05, "volume": 0.7}]),
 B("who", "left_close", S2(park=pk("idle", "sad", CF_PK), sooah=sa("idle", "confused", CF_SA),
                          minh=mi("give", "confident", CF_MI, **LETTER)),
   [en("minh", "This is for Lan. Who is she?", "Thư này gửi bà Lan. Bà ấy là ai ạ?")],
   set="cafe", props=NT, location=["LAN CAFÉ", "sáng hôm sau"], lead_pad=0.35),
 # the intro card covers the scene: everyone keeps their place (no pop-in afterwards)
 B("intro", "two_shot", S2(park=pk("idle", "sad", CF_PK), sooah=sa("idle", "confused", CF_SA),
                          minh=mi("idle", "confident", CF_MI, **LETTER)), set="cafe", props=NT, fx=["brand_intro"], brand=INTRO2,
   min_duration=2.1, lead_pad=0, tail_pad=0, music="romance",
   sfx=[{"name": "brand_sting", "offset": 0.05, "volume": 0.75}]),
 B("wife_ko", "center_close", S2(park=pk("hand_on_heart", "sad", CF_PK), sooah=sa("idle", "sad", CF_SA),
                                minh=mi("idle", "confused", CF_MI, **LETTER)),
   [ko("park", "란은 내 아내야.", "Lan là vợ tôi.")], set="cafe", props=NT, lead_pad=0.3),
 B("wife_en", "right_close", S2(park=pk("idle", "sad", CF_PK), sooah=sa("confident_talk", "sad", CF_SA),
                               minh=mi("idle", "confused", CF_MI, **LETTER)),
   [en("sooah", "Lan is... his wife.", "Bà Lan là... vợ ông ấy.")], set="cafe", props=NT),
 B("meet", "left_close", S2(park=pk("idle", "sad", CF_PK), sooah=sa("idle", "sad", CF_SA),
                           minh=mi("shocked", "shocked", CF_MI, **LETTER)),
   [en("minh", "His wife? Can I meet her?", "Vợ ông ấy? Cháu gặp bà được không?")], set="cafe", props=NT),
 B("care_en", "right_close", S2(park=pk("idle", "sad", CF_PK), sooah=sa("awkward_sweat", "sad", CF_SA),
                               minh=mi("idle", "confused", CF_MI, **LETTER)),
   [en("sooah", "She live in care home. She forget many thing.", "Bà ở viện dưỡng lão. Bà quên nhiều thứ lắm.")],
   set="cafe", props=NT),
 B("recast", "left_close", S2(park=pk("idle", "sad", CF_PK), sooah=sa("idle", "sad", CF_SA),
                             minh=mi("idle", "sad", CF_MI, **LETTER)),
   [en("minh", "She has memory problems?", "Bà bị suy giảm trí nhớ ạ?")],
   set="cafe", props=NT, tail_pad=0.5, fx=["fade_out"]),
 # --- Viện dưỡng lão, 3 giờ chiều ---
 B("visit", SHOT_CARE, S2(lan=lan("sit", "sad"),
                          park=pk("idle", "happy", CH_PK, from_=(2.0, 0.35)),
                          sooah=sa("idle", "sad", CH_SA, from_=(2.3, 0.6), move_delay=0.7),
                          minh=mi("idle", "sad", CH_MI, from_=(2.5, 0.45), move_delay=1.2)),
   set="care_home", location=["Viện dưỡng lão", "3 giờ chiều"], music="romance", fx=["fade_in"], lead_pad=0),
 B("yeobo", "center_close", S2(lan=lan("sit", "sad"), park=pk("hand_on_heart", "happy", CH_PK),
                              sooah=sa("idle", "sad", CH_SA), minh=mi("idle", "sad", CH_MI)),
   [ko("park", "여보, 나 왔어.", "Mình ơi, anh tới rồi.")], set="care_home", lead_pad=0.2),
 B("who_are_you", "center_close", S2(lan=lan("sit", "confused"), park=pk("idle", "sad", CH_PK),
                                    sooah=sa("idle", "sad", CH_SA), minh=mi("idle", "sad", CH_MI)),
   [vi_l("lan", "Ông là ai? Tôi phải về mở quán.", "Who are you? I have to go open the café.")],
   set="care_home", lead_pad=0.3, tail_pad=0.4),
 B("only_vi", "right_close", S2(lan=lan("sit", "confused"), park=pk("idle", "sad", CH_PK, turn=0.6),
                               sooah=sa("idle", "sad", CH_SA), minh=mi("idle", "sad", CH_MI)),
   [en("sooah", "Now she only speak Vietnamese. Mr. Park cannot understand.",
       "Giờ bà chỉ nói tiếng Việt. Ông Park không hiểu được.")], set="care_home"),
 B("step_in", SHOT_CARE, S2(lan=lan("sit", "confused"), park=pk("idle", "sad", CH_PK2),
                            sooah=sa("idle", "sad", CH_SA), minh=mi("idle", "sad", CH_MI2, move_delay=0.5)),
   set="care_home", lead_pad=0, tail_pad=0.1),
 B("chau", "left_close", S2(lan=lan("sit", "confused"), park=pk("idle", "sad", CH_PK2),
                           sooah=sa("idle", "sad", CH_SA), minh=mi("confident_talk", "sad", CH_MI2)),
   [vi_l("minh", "Bà Lan ơi, cháu là cháu nội bà Hạnh.", "Mrs. Lan, I'm Hạnh's grandson.")],
   set="care_home", lead_pad=0.2),
 B("hanh_back", "center_close", S2(lan=lan("sit_reach", "happy"), park=pk("idle", "sad", CH_PK2),
                               sooah=sa("idle", "sad", CH_SA), minh=mi("give", "sad", CH_MI2)),
   [vi_l("lan", "Hạnh? Hạnh về rồi hả?", "Hạnh? Hạnh is back?")],
   set="care_home", mood="romance", lead_pad=0.6, tail_pad=0.5,
   sfx=[{"name": "drama_piano", "offset": 0.1, "volume": 0.6}]),
 B("she_smiled", "center_close", S2(lan=lan("sit_reach", "happy"), park=pk("hand_on_heart", "sad", CH_PK2),
                                   sooah=sa("idle", "sad", CH_SA), minh=mi("give", "sad", CH_MI2)),
   [ko("park", "...웃었어.", "...Bà ấy cười rồi.")], set="care_home", lead_pad=0.4, tail_pad=0.4),
 # --- Tình tiết treo: Ji-ho ---
 B("jiho_in", SHOT_CARE, S2(lan=lan("sit_reach", "happy"), park=pk("idle", "sad", CH_PK2),
                            sooah=sa("idle", "confused", CH_SA), minh=mi("give", "sad", CH_MI2),
                            jiho=A2("jiho", "cool_stand", "cool", CH_JH, from_=(2.9, 0.1))),
   set="care_home", music="none", lead_pad=0, tail_pad=0.1,
   sfx=[{"name": "door", "offset": 0.0, "volume": 0.55}]),
 B("buy", "center_close", S2(lan=lan("sit", "confused"), park=pk("shocked", "shocked", CH_PK2),
                            sooah=sa("shocked", "shocked", CH_SA), minh=mi("idle", "shocked", CH_MI2),
                            jiho=A2("jiho", "confident_talk", "cool", CH_JH, turn=-0.5)),
   [en("jiho", "Grandpa. Someone wants to buy the café.", "Ông ơi. Có người muốn mua quán.")],
   set="care_home", mood="sad", freeze_at=3.1, min_duration=5.2, lead_pad=0.3, tail_pad=0,
   fx=["to_be_continued"], sfx=TBC(3.1)),
 B("outro", "two_shot", S2(), set="care_home", fx=["brand_outro"], brand=OUTRO2, music="romance",
   min_duration=4.0, lead_pad=0, tail_pad=0, sfx=[{"name": "brand_sting", "offset": 0.05, "volume": 0.6}]),
]
cast2 = {"minh": {"slot": "left", "look": "learner"},
         "park": {"slot": "center", "look": "park", "tag": "Ông Park · chủ nhà"},
         "sooah": {"slot": "right", "look": "sooah", "tag": "Soo-ah · phòng 1"},
         "lan": {"slot": "far_left", "look": "lan", "tag": "Bà Lan · vợ ông Park"},
         "jiho": {"slot": "right", "look": "jiho", "tag": "Ji-ho · cháu nội ông Park"}}

root = Path(__file__).resolve().parents[1] / "episodes"
for old in root.glob("tnn0*.json"):
    old.unlink()
for num, slug, title, set_id, cast, beats in (
        (1, "la-thu-gui-ba-lan", "Lá thư gửi bà Lan", "vn_home", cast1, ep1),
        (2, "ba-lan-chi-noi-tieng-viet", "Bà Lan chỉ nói tiếng Việt", "cafe", cast2, ep2)):
    ep = episode(num, slug, title, set_id, cast, beats, "none", staging="facing")
    (root / f"{ep['id']}.json").write_text(json.dumps(ep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(ep["id"], len(beats))
