import { drawLetter, drawOldPhoto } from './oldPhoto.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (k) => 1 - Math.pow(1 - clamp01(k), 3);
const backOut = (k, c1 = 1.9) => {
  const x = clamp01(k) - 1;
  return 1 + (c1 + 1) * x * x * x + c1 * x * x;
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderHighlightedQuote(text, highlights = [], cls = 'hl-good') {
  let out = escapeHtml(text);
  for (const phrase of highlights) {
    if (!phrase) continue;
    const safe = escapeHtml(phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(${safe})`, 'gi'), `<span class="${cls}">$1</span>`);
  }
  return out;
}

// Compare-card rows: bad = mistake, good = correct, info = neutral meaning
const ROW_TONES = { bad: { icon: '✕' }, good: { icon: '✓' }, info: { icon: '★' } };

const BRACE_RE = /\{([^{}|]+)(?:\|([^{}]+))?\}/g;

// Words of a voice line, flagging the English ones inside a Vietnamese line
// ({OPIc Practice}, {funny}...) so captions can colour them.
function captionWords(line) {
  if (line.subtitle) {
    return line.subtitle.replace(BRACE_RE, '$1').trim().split(/\s+/).map((w) => ({ w, en: false }));
  }
  const raw = line.text || '';
  const out = [];
  if (line.lang === 'vi') {
    let enSet = null;
    if (!/[{}]/.test(raw) && Array.isArray(line.segments)) {
      enSet = new Set(
        line.segments
          .filter((sg) => sg.lang === 'en')
          .flatMap((sg) => sg.text.split(/\s+/))
          .map((w) => w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase())
      );
    }
    let pos = 0;
    const pushPlain = (str, en) => {
      for (const w of str.trim().split(/\s+/).filter(Boolean)) {
        const key = w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
        out.push({ w, en: en || Boolean(enSet && enSet.has(key)) || /^(OPIc|IL|IM|IH|AL|Vietlish)$/.test(w.replace(/[^\w]/g, '')) });
      }
    };
    for (const m of raw.matchAll(BRACE_RE)) {
      pushPlain(raw.slice(pos, m.index), false);
      const tail = raw.slice(m.index + m[0].length).match(/^[,.:;!?]+/);
      pushPlain(m[1] + (tail ? tail[0] : ''), true);
      pos = m.index + m[0].length + (tail ? tail[0].length : 0);
    }
    pushPlain(raw.slice(pos), false);
    return out;
  }
  return raw.replace(BRACE_RE, '$1').trim().split(/\s+/).map((w) => ({ w, en: false }));
}

// The opening mark: logo and site in a corner for the first seconds only, so the story itself stays clean.
// `"mark"` on the first beat moves it when the corner is taken.
const MARK_SPOTS = {
  topLeft: { left: '28px', top: '302px' },
  topRight: { right: '28px', top: '302px' },
  low: { left: '44px', bottom: '780px' }, // above the captions
  foot: { left: '44px', bottom: '330px' }, // under the captions
};
const MARK_SECONDS = 2.6;

export function createHudController() {
  const topicLabelEl = document.getElementById('topic-label');
  const topicDotEl = document.getElementById('topic-dot');
  const progressFillEl = document.getElementById('progress-fill');
  const bandChips = Array.from(document.querySelectorAll('.band-chip'));
  const reactionEl = document.getElementById('reaction-banner');
  const cardSlotEl = document.getElementById('card-slot');
  const subtitleEl = document.getElementById('subtitle-box');
  const brandFooterEl = document.getElementById('brand-footer');
  const fxFlash = document.getElementById('fx-flash');
  const fxLines = document.getElementById('fx-lines');
  const fxAlarm = document.getElementById('fx-alarm');
  const fxDreamy = document.getElementById('fx-dreamy');
  const fxTbc = document.getElementById('fx-tbc');
  const nameTagEl = document.getElementById('name-tag');
  const transEl = document.getElementById('subtitle-trans');
  const subtitleSlotEl = subtitleEl.parentElement;
  const canvasEl = document.getElementById('webgl-canvas');
  const bandMeterEl = document.getElementById('band-meter');
  const titleCardEl = document.getElementById('title-card');
  const titleSeriesEl = document.getElementById('tc-series');
  const titleEpEl = document.getElementById('tc-ep');
  const titleSubEl = document.getElementById('tc-sub');

  const fxBlack = document.getElementById('fx-black');
  const fxNight = document.getElementById('fx-night');
  const brandScreen = document.getElementById('brand-screen');
  const bsParts = Array.from(brandScreen.querySelectorAll('[data-k]'));
  const bsSeries = document.getElementById('bs-series');
  const bsEp = document.getElementById('bs-ep');
  const bsNextK = document.getElementById('bs-next-k');
  const bsNext = document.getElementById('bs-next');
  const bsCta = document.getElementById('bs-cta');
  const bsTag = document.getElementById('bs-tag');
  const bsSite = document.getElementById('bs-site');
  const opMark = document.getElementById('op-mark');
  const locChip = document.getElementById('loc-chip');
  const locMain = document.getElementById('loc-main');
  const locSub = document.getElementById('loc-sub');
  const bigText = document.getElementById('big-text');
  const bigTextSpan = document.getElementById('big-text-span');
  const phoneUi = document.getElementById('phone-ui');
  const phFrom = document.getElementById('ph-from');
  const phTo = document.getElementById('ph-to');
  const phSrc = document.getElementById('ph-src');
  const phOut = document.getElementById('ph-out');
  const photoInsert = document.getElementById('photo-insert');
  const photoCap = document.getElementById('photo-cap');
  const photoCanvas = document.getElementById('photo-canvas');
  drawOldPhoto(photoCanvas.getContext('2d'), photoCanvas.width, photoCanvas.height);
  const recapChip = document.getElementById('recap-chip');
  const recapTxt = document.getElementById('recap-txt');
  const letterInsert = document.getElementById('letter-insert');
  const letterCanvas = document.getElementById('letter-canvas');
  drawLetter(letterCanvas.getContext('2d'), letterCanvas.width, letterCanvas.height);

  const duetTopicEl = document.getElementById('duet-topic');
  const duetChipBlueEl = document.getElementById('duet-chip-blue');
  const duetChipYellowEl = document.getElementById('duet-chip-yellow');
  const duetStageEl = document.getElementById('duet-stage');

  const storyHookEl = document.getElementById('story-hook');
  const storyHookPillEl = document.getElementById('story-hook-pill');
  const tipScreenEl = document.getElementById('tip-screen');
  const scaleScreenEl = document.getElementById('scale-screen');
  const scaleKgEl = document.getElementById('scale-kg');
  const scaleLimitEl = document.getElementById('scale-limit');
  const scalePillEl = document.getElementById('scale-pill');
  const routeScreenEl = document.getElementById('route-screen');
  const routeTitleEl = document.getElementById('route-title');
  const routeDistEl = document.getElementById('route-dist');
  const routeStepsEl = document.getElementById('route-steps');
  let routeSig = '';
  const listingEl = document.getElementById('listing-screen');
  const lsPill = document.getElementById('ls-pill');
  const lsTitle = document.getElementById('ls-title');
  const lsSub = document.getElementById('ls-sub');
  const lsTags = document.getElementById('ls-tags');
  const lsPrice = document.getElementById('ls-price');
  let listingSig = '';
  const endQEl = document.getElementById('end-question');
  const eqTitle = document.getElementById('eq-title');
  const eqA = document.getElementById('eq-a');
  const eqB = document.getElementById('eq-b');
  const eqOr = document.getElementById('eq-or');
  const ROUTE_ICONS = {
    straight: '<path d="M19 33V7M9 16l10-10 10 10"/>',
    left: '<path d="M27 33V17H9M16 9l-8 8 8 8"/>',
    right: '<path d="M11 33V17h18M22 9l8 8-8 8"/>',
    bridge: '<path d="M3 27h32M7 27c4-10 20-10 24 0M12 27v-5M19 27v-6M26 27v-5"/>',
    pin: '<path d="M19 34s-10-10-10-18a10 10 0 0 1 20 0c0 8-10 18-10 18z"/><circle cx="19" cy="16" r="3.5"/>',
  };
  const tipTitleEl = document.getElementById('tip-title');
  const tipSubEl = document.getElementById('tip-sub');
  const tipAntLabelEl = document.getElementById('tip-ant-label');
  const tipBtns = Array.from(document.querySelectorAll('#tip-grid .tip-btn'));

  let lastCardSig = '';
  let lastBannerSig = '';

  function renderCard(card) {
    if (!card) {
      cardSlotEl.innerHTML = '';
      return;
    }

    if (card.type === 'quote_bad' || card.type === 'quote_good') {
      const isBad = card.type === 'quote_bad';
      const tone = isBad ? 'bad' : 'good';
      const icon = isBad ? '✕' : '✓';
      const quoteHtml = renderHighlightedQuote(
        card.quote,
        card.highlights || [],
        isBad ? 'hl-bad' : 'hl-good'
      );
      cardSlotEl.innerHTML = `
        <div class="learning-card ${tone}">
          <div class="card-header">
            <span class="card-icon ${tone}">${icon}</span>
            <span class="card-kicker ${tone}">${escapeHtml(card.kicker)}</span>
          </div>
          <div class="card-quote">“${quoteHtml}”</div>
          ${card.note ? `<div class="card-note">${escapeHtml(card.note)}</div>` : ''}
        </div>
      `;
      return;
    }

    if (card.type === 'compare') {
      const rowsHtml = (card.rows || [])
        .map(
          (r) => `
          <div class="compare-row row-${ROW_TONES[r.tone] ? r.tone : 'good'}">
            <span class="card-icon ${ROW_TONES[r.tone] ? r.tone : 'good'}">${(ROW_TONES[r.tone] || ROW_TONES.good).icon}</span>
            <span>${renderHighlightedQuote(r.text, r.highlights || [], r.tone === 'bad' ? 'hl-bad' : 'hl-good')}</span>
          </div>`
        )
        .join('');
      cardSlotEl.innerHTML = `
        <div class="learning-card compare">
          <div class="card-header">
            <span class="card-icon info">★</span>
            <span class="card-kicker">${escapeHtml(card.kicker || 'Nhớ nhanh trong 3 giây')}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
      return;
    }

    if (card.type === 'cta') {
      cardSlotEl.innerHTML = `
        <div class="learning-card cta">
          ${card.logo ? '<img class="cta-logo" src="assets/logo-op.png" alt="" />' : ''}
          <div class="cta-brand">${escapeHtml(card.brand || 'OPIc Practice')}</div>
          <div class="cta-title">${escapeHtml(card.title || '')}</div>
          <div class="cta-pill">${escapeHtml(card.button || 'Thử luyện nói ngay')}</div>
        </div>
      `;
    }
  }

  function update({ episode, beat, timeSec, totalDuration, beatLocalTime, activeLine }) {
    topicLabelEl.textContent = episode.topic_badge || 'OPIc Mẹo Nhanh';
    // Story episodes (mini-drama series): no band meter, progress bar or topic pill; the
    // OPIc Practice logo replaces the text footer
    const story = episode.hud_mode === 'story';
    const duetMode = episode.hud_mode === 'duet';
    bandMeterEl.style.display = story || duetMode ? 'none' : '';
    document.body.classList.toggle('story-mode', story);
    document.body.classList.toggle('duet-mode', duetMode);
    if (episode.footer_text) {
      brandFooterEl.textContent = episode.footer_text;
    }

    // Minimalist 2-color Duet HUD (Style A: 3D Stickman + clean Blue/Yellow cards)
    if (duetMode) {
      duetTopicEl.textContent = episode.topic_badge || 'Luyện nói tiếng Anh';
      const d = beat.duet || null;
      const role = d?.role || 'blue';
      duetChipBlueEl.classList.toggle('active', role === 'blue' || role === 'hook');
      duetChipYellowEl.classList.toggle('active', role === 'yellow' || role === 'hook');

      if (!d) {
        duetStageEl.innerHTML = '';
        duetStageEl.style.opacity = '0';
      } else {
        const popK = backOut(beatLocalTime / 0.26, 1.45);
        const fadeIn = clamp01(beatLocalTime / 0.14);
        duetStageEl.style.opacity = fadeIn.toFixed(3);
        duetStageEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.24)) * 28).toFixed(1)}px) scale(${(0.94 + 0.06 * popK).toFixed(3)})`;

        const enText = d.text || activeLine?.text || '';
        const viText = d.translation || activeLine?.translation || '';
        const words = enText.trim().split(/\s+/).filter(Boolean);
        let prog = -1;
        let remainSec = null;
        let barPct = 0;

        if (role === 'yellow') {
          const s0 = d.speak_start ?? 0.4;
          const s1 = d.speak_end ?? Math.max(s0 + 1.0, (beat.duration || 4.6) - 0.35);
          const totalSpeak = Math.max(0.2, s1 - s0);
          // Give beginners a brief full-sentence glance before karaoke sweep starts
          prog = beatLocalTime < s0 ? -1 : clamp01((beatLocalTime - s0) / totalSpeak);
          remainSec = Math.max(0, s1 - Math.max(beatLocalTime, s0));
          barPct = clamp01(1 - Math.max(0, beatLocalTime - s0) / totalSpeak) * 100;
        } else if (activeLine) {
          const lDur = Math.max(0.15, (activeLine.end || 1) - (activeLine.start || 0));
          prog = clamp01((timeSec - (activeLine.start || 0)) / lDur);
        }

        let activeIdx = -1;
        if (prog >= 0 && words.length) {
          const weights = words.map((w) => 1 + w.length * 0.16);
          const sum = weights.reduce((a, b) => a + b, 0);
          let acc = 0;
          activeIdx = words.length - 1;
          for (let i = 0; i < words.length; i++) {
            acc += weights[i] / sum;
            if (prog <= acc) {
              activeIdx = i;
              break;
            }
          }
        }

        const wordsHtml = role === 'hook'
          ? `I read <span class="duet-hook-blue">BLUE.</span><br />You read <span class="duet-hook-yellow">YELLOW!</span>`
          : (() => {
              const spans = words.map((w, idx) => {
                const st = activeIdx < 0 ? 'spoken' : idx < activeIdx ? 'spoken' : idx === activeIdx ? 'active' : 'upcoming';
                return `<span class="duet-word ${st}">${escapeHtml(w)}</span>`;
              });
              // No orphan: the last two words always wrap together
              if (spans.length < 3) return spans.join(' ');
              return `${spans.slice(0, -2).join(' ')} <span style="white-space:nowrap">${spans.slice(-2).join(' ')}</span>`;
            })();

        const label = d.label || (role === 'yellow' ? 'Lượt của bạn' : role === 'outro' ? 'Hoàn thành' : 'Barista');
        const timerHtml = remainSec !== null ? `<span class="duet-timer-badge">${remainSec.toFixed(1)}s</span>` : '';
        const barHtml = role === 'yellow'
          ? `<div class="duet-bar-track"><div class="duet-bar-fill" style="width:${barPct.toFixed(1)}%"></div></div>`
          : '';
        const siteHtml = d.site ? `<div class="duet-site">${escapeHtml(d.site)}</div>` : '';

        duetStageEl.innerHTML = `
          <div class="duet-card ${escapeHtml(role)}">
            <div class="duet-head">
              <span class="duet-role-pill">${escapeHtml(label)}</span>
              ${timerHtml}
            </div>
            <div class="duet-en">${wordsHtml}</div>
            ${viText ? `<div class="duet-vi">${escapeHtml(viText)}</div>` : ''}
            ${barHtml}
            ${siteHtml}
          </div>
        `;
      }
    }

    const moodColor =
      {
        error: '#f43f5e',
        upgrade: '#10b981',
        celebrate: '#facc15',
        romance: '#f472b6',
        sad: '#64748b',
      }[beat.mood] || '#38bdf8';
    topicDotEl.style.background = moodColor;
    topicDotEl.style.boxShadow = `0 0 14px ${moodColor}`;

    const pct = totalDuration > 0 ? clamp01(timeSec / totalDuration) * 100 : 0;
    progressFillEl.style.width = `${pct.toFixed(2)}%`;

    // OPIc Band Meter highlight
    const activeBand = beat.band || '';
    for (const chip of bandChips) {
      const code = chip.dataset.band;
      chip.className = 'band-chip';
      if (code === activeBand) {
        chip.classList.add(`active-${code}`);
      }
    }

    // Reaction Banner pop-in
    const bannerSig = beat.banner ? `${beat.banner.tone}|${beat.banner.text}` : '';
    if (bannerSig !== lastBannerSig) {
      lastBannerSig = bannerSig;
      if (beat.banner) {
        reactionEl.className = `reaction-banner ${beat.banner.tone || 'info'}`;
        reactionEl.textContent = beat.banner.text;
      } else {
        reactionEl.textContent = '';
      }
    }
    if (beat.banner) {
      const p = clamp01(beatLocalTime / 0.24);
      const c1 = 2.2;
      const scale = 1 + (c1 + 1) * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
      reactionEl.style.opacity = String(p);
      const wobble = Math.sin(timeSec * 6) * 1.2;
      reactionEl.style.transform = `translateX(-50%) rotate(${(-2 + wobble).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    } else {
      reactionEl.style.opacity = '0';
    }

    // Learning Card pop-in
    const cardSig = beat.card ? JSON.stringify(beat.card) : '';
    if (cardSig !== lastCardSig) {
      lastCardSig = cardSig;
      renderCard(beat.card);
    }
    if (beat.card) {
      const delay = beat.card.delay || 0.08;
      const p = clamp01((beatLocalTime - delay) / 0.28);
      const e = 1 - Math.pow(1 - p, 3);
      cardSlotEl.style.opacity = String(e);
      cardSlotEl.style.transform = `translateY(${((1 - e) * 34).toFixed(1)}px) scale(${(0.95 + 0.05 * e).toFixed(3)})`;
    } else {
      cardSlotEl.style.opacity = '0';
    }

    // Comic FX: white impact flash on punchline cuts, focus lines, red alarm vignette
    const fx = beat.fx || [];
    fxFlash.style.opacity = fx.includes('flash') ? String(Math.max(0, 0.85 - beatLocalTime / 0.16)) : '0';
    if (fx.includes('focus_lines')) {
      fxLines.style.opacity = String(Math.min(1, beatLocalTime / 0.1) * 0.9);
      // Jitter the lines on 12 fps like hand-drawn animation
      fxLines.style.setProperty('--lines-rot', `${(Math.floor(timeSec * 12) % 4) * 1.7}deg`);
    } else {
      fxLines.style.opacity = '0';
    }
    fxAlarm.style.opacity = beat.mood === 'error' ? String(0.55 + 0.35 * Math.sin(timeSec * 9)) : '0';
    // Opening title card: series name + episode title, fades out after ~2.8s
    if (fx.includes('title_card')) {
      titleSeriesEl.textContent = episode.series_title || '';
      titleEpEl.textContent = episode.episode_title || '';
      titleSubEl.textContent = episode.series_subtitle || '';
      const tIn = clamp01(beatLocalTime / 0.35);
      const tOut = 1 - clamp01((beatLocalTime - 2.6) / 0.4);
      const k = Math.min(tIn, tOut);
      const pop = 1 + 2.2 * Math.pow(tIn - 1, 3) + 1.2 * Math.pow(tIn - 1, 2);
      titleCardEl.style.opacity = String(k);
      titleCardEl.style.transform = `scale(${pop.toFixed(3)})`;
    } else {
      titleCardEl.style.opacity = '0';
    }
    // Soft pink K-drama glow
    fxDreamy.style.opacity = fx.includes('dreamy') ? String(Math.min(1, beatLocalTime / 0.4)) : '0';
    // Freeze frame: sepia once the action stops, then the "To be continued" arrow slides in
    const frozen = typeof beat.freeze_at === 'number' && beatLocalTime >= beat.freeze_at;
    const sepia = frozen ? Math.min(1, (beatLocalTime - beat.freeze_at) / 0.12) : 0;
    canvasEl.style.filter = sepia > 0 ? `sepia(${(0.85 * sepia).toFixed(3)}) contrast(1.08) saturate(0.85)` : '';
    if (fx.includes('to_be_continued') && frozen) {
      const k = Math.min(1, (beatLocalTime - beat.freeze_at) / 0.3);
      const e = 1 - Math.pow(1 - k, 3);
      fxTbc.style.opacity = '1';
      fxTbc.style.transform = `translateX(${((1 - e) * -620).toFixed(1)}px)`;
    } else {
      fxTbc.style.opacity = '0';
    }

    // Night grade: dark room, warm pool around `night_at` (screen %, default the middle)
    if (fx.includes('night')) {
      const at = beat.night_at || '52% 62%';
      const r = beat.night_radius || 30;
      fxNight.style.background = `radial-gradient(circle at ${at}, rgba(255,170,80,0.10) 0%, rgba(6,8,22,0.25) ${r * 0.55}%, rgba(6,8,22,0.86) ${r * 1.5}%)`;
      fxNight.style.opacity = '1';
    } else {
      fxNight.style.opacity = '0';
    }

    // Fades through black: fade_in at the start of the beat, fade_out at its end
    const dur = beat.duration || 3;
    let black = 0;
    if (fx.includes('fade_in')) black = Math.max(black, 1 - clamp01(beatLocalTime / 0.45));
    if (fx.includes('fade_out')) black = Math.max(black, clamp01((beatLocalTime - (dur - 0.45)) / 0.45));
    fxBlack.style.opacity = black.toFixed(3);

    // OPIc Practice intro (brand_intro) and outro (brand_outro) screens
    const intro = fx.includes('brand_intro');
    const outro = fx.includes('brand_outro');
    brandScreen.classList.toggle('on', intro || outro);
    if (intro || outro) {
      const b = beat.brand || {};
      bsSeries.textContent = b.series ?? episode.series_title ?? '';
      bsEp.textContent = b.episode ?? episode.episode_title ?? '';
      bsNext.textContent = b.next || '';
      bsCta.textContent = b.button || 'Theo dõi để xem tiếp';
      bsTag.textContent = b.tagline || 'Luyện nói tiếng Anh mỗi ngày cùng OPIc Practice';
      bsSite.textContent = b.site || '';
      bsSite.style.display = b.site ? '' : 'none';
      const showIntro = [bsSeries, bsEp];
      const showOutro = [bsNextK, bsNext, bsCta, bsTag];
      for (const el of showIntro) el.style.display = intro ? '' : 'none';
      for (const el of showOutro) el.style.display = outro ? '' : 'none';
      if (!b.next) {
        bsNextK.style.display = 'none';
        bsNext.style.display = 'none';
      }
      const fadeOut = intro ? 1 - clamp01((beatLocalTime - (dur - 0.25)) / 0.25) : 1;
      brandScreen.style.opacity = String(Math.min(clamp01(beatLocalTime / 0.18), fadeOut));
      const at = { logo: 0.05, name: 0.35, a: 0.6, b: 0.85, c: 1.2 };
      for (const el of bsParts) {
        const k = (beatLocalTime - at[el.dataset.k]) / 0.35;
        el.style.opacity = clamp01(k * 1.6).toFixed(3);
        const sc = el.dataset.k === 'logo' ? backOut(k, 2.6) : 0.9 + 0.1 * backOut(k);
        const lift = (1 - easeOut(k)) * 30;
        el.style.transform = `translateY(${lift.toFixed(1)}px) scale(${Math.max(0, sc).toFixed(3)})`;
      }
      // The follow button pulses on the outro
      if (outro && beatLocalTime > 1.3) {
        const pulse = 1 + 0.045 * Math.sin((beatLocalTime - 1.3) * 7);
        bsCta.style.transform = `scale(${pulse.toFixed(3)})`;
      }
    } else {
      brandScreen.style.opacity = '0';
    }

    // Opening mark (`"opening_mark": false` on the episode switches it off)
    const markOn = episode.opening_mark !== false && !intro && !outro && timeSec < MARK_SECONDS;
    if (markOn) {
      const spot = MARK_SPOTS[episode.beats?.[0]?.mark] || MARK_SPOTS[duetMode ? 'foot' : 'topLeft'];
      Object.assign(opMark.style, { left: 'auto', right: 'auto', top: 'auto', bottom: 'auto' }, spot);
    }
    opMark.style.opacity = markOn ? (0.9 * Math.min(clamp01(timeSec / 0.2 + 0.4), clamp01((MARK_SECONDS - timeSec) / 0.4))).toFixed(3) : '0';

    // Location and time chip
    if (beat.location) {
      const [main, sub] = Array.isArray(beat.location) ? beat.location : [beat.location, ''];
      locMain.textContent = main;
      locSub.textContent = sub || '';
      locSub.style.display = sub ? '' : 'none';
      const k = easeOut((beatLocalTime - 0.2) / 0.35);
      const out = clamp01((beatLocalTime - Math.min(dur - 0.3, 3.2)) / 0.3);
      locChip.style.opacity = String(Math.min(k, 1 - out));
      locChip.style.transform = `translateX(${((1 - k) * -80).toFixed(1)}px) rotate(-2deg)`;
    } else {
      locChip.style.opacity = '0';
    }

    // Big centred text, typed out
    if (beat.big_text) {
      const txt = beat.big_text;
      const n = Math.ceil(clamp01((beatLocalTime - 0.15) / Math.max(0.4, txt.length * 0.045)) * txt.length);
      bigTextSpan.textContent = txt.slice(0, n);
      const out = beat.big_text_hold ? 0 : clamp01((beatLocalTime - (dur - 0.3)) / 0.3);
      bigText.style.opacity = String(Math.min(clamp01(beatLocalTime / 0.12), 1 - out));
    } else {
      bigText.style.opacity = '0';
    }

    // Phone screen: translation app (source text typed, then the result)
    if (beat.phone) {
      const ph = beat.phone;
      phFrom.textContent = ph.from || '한국어';
      phTo.textContent = ph.to || 'English';
      const typeK = clamp01((beatLocalTime - 0.3) / (ph.type_dur || 1.0));
      phSrc.textContent = (ph.src || '').slice(0, Math.ceil(typeK * (ph.src || '').length));
      const outAt = ph.out_at ?? 1.5;
      phOut.textContent = ph.out || '';
      phOut.style.opacity = clamp01((beatLocalTime - outAt) / 0.2).toFixed(3);
      const k = backOut(beatLocalTime / 0.35, 1.4);
      phoneUi.style.opacity = clamp01(beatLocalTime / 0.15).toFixed(3);
      phoneUi.style.transform = `translateY(${((1 - k) * 260).toFixed(1)}px) rotate(${(2 - 2 * clamp01(beatLocalTime / 0.5)).toFixed(2)}deg)`;
    } else {
      phoneUi.style.opacity = '0';
    }

    // "Previously" chip (first beat of an episode)
    if (beat.recap) {
      recapTxt.textContent = beat.recap;
      const k = easeOut((beatLocalTime - 0.15) / 0.35);
      const out = clamp01((beatLocalTime - (dur - 0.35)) / 0.3);
      recapChip.style.opacity = String(Math.min(k, 1 - out));
      recapChip.style.transform = `translateY(${((1 - k) * -40).toFixed(1)}px)`;
    } else {
      recapChip.style.opacity = '0';
    }

    // Insert: grandma's letter (envelope with the café address)
    if (beat.insert === 'letter') {
      const k = backOut(beatLocalTime / 0.4, 1.4);
      letterInsert.style.opacity = clamp01(beatLocalTime / 0.15).toFixed(3);
      letterInsert.style.transform = `rotate(${(2.5 - 1.5 * clamp01(beatLocalTime / dur)).toFixed(2)}deg) scale(${(k * (1 + 0.03 * clamp01(beatLocalTime / dur))).toFixed(3)})`;
    } else {
      letterInsert.style.opacity = '0';
    }

    // Insert: grandma's old photo
    if (beat.insert === 'photo') {
      photoCap.textContent = beat.insert_caption || '';
      const k = backOut(beatLocalTime / 0.4, 1.5);
      photoInsert.style.opacity = clamp01(beatLocalTime / 0.15).toFixed(3);
      const drift = 1 + 0.03 * clamp01(beatLocalTime / dur);
      photoInsert.style.transform = `rotate(${(-3 + 1.2 * clamp01(beatLocalTime / dur)).toFixed(2)}deg) scale(${(k * drift).toFixed(3)})`;
    } else {
      photoInsert.style.opacity = '0';
    }

    // Comic top hook sticker for standalone entertainment Shorts
    if (beat.hook_banner) {
      storyHookPillEl.textContent = beat.hook_banner;
      const k = backOut(beatLocalTime / 0.24, 1.6);
      const out = clamp01((beatLocalTime - (dur - 0.22)) / 0.22);
      storyHookEl.style.opacity = String(Math.min(clamp01(beatLocalTime / 0.1), 1 - out));
      storyHookEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.22)) * -28).toFixed(1)}px) scale(${(0.9 + 0.1 * k).toFixed(3)}) rotate(-1.5deg)`;
    } else {
      storyHookEl.style.opacity = '0';
    }

    // Comic iPad POS Tip Screen gag prop
    if (beat.tip_screen) {
      const ts = beat.tip_screen;
      tipTitleEl.textContent = ts.title || 'Add a tip?';
      tipSubEl.textContent = ts.sub || 'Iced Coffee · $4.00';
      const pressedIdx = typeof ts.pressed === 'number' && beatLocalTime >= (ts.press_at ?? 0.5) ? ts.pressed : -1;
      tipBtns.forEach((btn, idx) => btn.classList.toggle('pressed', idx === pressedIdx));
      // `"amounts": ["$1.00", "$1.25", "$1.50"]`: what each button adds (default: a $4 cup)
      const amounts = ts.amounts || ['$0.80', '$1.00', '$1.20'];
      tipBtns.forEach((btn, idx) => {
        btn.querySelector('small').textContent = amounts[idx] ?? '';
      });
      tipAntLabelEl.classList.toggle('show', Boolean(ts.highlight_ant));
      if (ts.keep) {
        // Stay rock-steady on screen across consecutive beats (no re-bounce jump)
        const gentle = Math.sin(timeSec * 2.4) * 0.6;
        tipScreenEl.style.opacity = '1';
        tipScreenEl.style.transform = `translateY(0px) rotate(${gentle.toFixed(2)}deg) scale(1)`;
      } else {
        const spinK = backOut(beatLocalTime / 0.34, 1.35);
        const tilt = ts.spin ? (1 - easeOut(beatLocalTime / 0.36)) * -14 + Math.sin(timeSec * 2.4) * 0.6 : Math.sin(timeSec * 2.4) * 0.6;
        tipScreenEl.style.opacity = clamp01(beatLocalTime / 0.14).toFixed(3);
        tipScreenEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.3)) * -36).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${(0.88 + 0.12 * spinK).toFixed(3)})`;
      }
    } else {
      tipScreenEl.style.opacity = '0';
    }

    // Baggage scale read-out: `"scale_screen": { "kg": 25, "limit": 23, "from": 0, "count": 0.9,
    //   "steps": [[t, kg], ...], "keep": true }`. Counts up from `from`, then steps down at each
    // time (seconds into the beat). Red with "OVERWEIGHT" above the limit, green "OK" at or below.
    if (beat.scale_screen) {
      const sc = beat.scale_screen;
      const limit = sc.limit ?? 23;
      let kg = sc.kg ?? 0;
      let counting = false;
      if (typeof sc.from === 'number') {
        const raw = clamp01((beatLocalTime - 0.15) / (sc.count || 0.9));
        kg = sc.from + (kg - sc.from) * easeOut(raw);
        counting = raw < 1;
      }
      for (const [t0, v] of sc.steps || []) {
        if (beatLocalTime >= t0) kg = v;
      }
      const over = kg > limit + 0.001;
      scaleKgEl.textContent = kg.toFixed(1);
      scaleLimitEl.textContent = `Limit ${limit.toFixed(1)} kg`;
      // While the number is still climbing the scale shows a neutral "weighing" state
      scalePillEl.textContent = counting ? 'WEIGHING…' : over ? `OVERWEIGHT +${(kg - limit).toFixed(1)}` : 'OK';
      scaleScreenEl.classList.toggle('over', over && !counting);
      scaleScreenEl.classList.toggle('counting', counting);
      if (sc.keep) {
        scaleScreenEl.style.opacity = '1';
        scaleScreenEl.style.transform = 'none';
      } else {
        const k = backOut(beatLocalTime / 0.34, 1.35);
        scaleScreenEl.style.opacity = clamp01(beatLocalTime / 0.14).toFixed(3);
        scaleScreenEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.3)) * -36).toFixed(1)}px) scale(${(0.88 + 0.12 * k).toFixed(3)})`;
      }
    } else {
      scaleScreenEl.style.opacity = '0';
    }

    // Phone-map directions: `"route_screen": { "title": "TO EXIT 3", "dist": "850 m",
    //   "steps": [{ "icon": "straight|left|right|bridge|pin", "text": "...", "at": 0.6 }, ...],
    //   "arrived_at": t, "arrived_dist": "0 m", "keep": true }`. A step without `at` shows at once;
    // the others pop in at `at` seconds into the beat. From `arrived_at` every step is crossed out.
    if (beat.route_screen) {
      const rs = beat.route_screen;
      const steps = rs.steps || [];
      const sig = JSON.stringify(steps.map((st) => [st.icon, st.text]));
      if (sig !== routeSig) {
        routeSig = sig;
        routeStepsEl.innerHTML = steps
          .map((st) => `<div class="route-step"><span class="route-icon"><svg viewBox="0 0 38 38" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${ROUTE_ICONS[st.icon] || ROUTE_ICONS.straight}</svg></span><span>${st.text}</span></div>`)
          .join('');
      }
      const arrived = typeof rs.arrived_at === 'number' && beatLocalTime >= rs.arrived_at;
      routeTitleEl.textContent = rs.title || 'TO EXIT 3';
      routeDistEl.textContent = arrived ? (rs.arrived_dist || '0 m') : (rs.dist || '');
      routeScreenEl.classList.toggle('arrived', arrived);
      Array.from(routeStepsEl.children).forEach((el, i) => {
        // `"done_at": 0.6` ticks the step off (0 = already done when the shot opens)
        const done = steps[i].done_at;
        el.classList.toggle('done', typeof done === 'number' && beatLocalTime >= done);
        const at = steps[i].at;
        if (typeof at !== 'number') {
          el.style.opacity = '1';
          el.style.transform = 'none';
          return;
        }
        const k = clamp01((beatLocalTime - at) / 0.28);
        el.style.opacity = clamp01((beatLocalTime - at) / 0.12).toFixed(3);
        el.style.transform = `translateX(${((1 - easeOut(k)) * -40).toFixed(1)}px) scale(${(0.9 + 0.1 * backOut(k, 1.6)).toFixed(3)})`;
      });
      if (rs.keep) {
        routeScreenEl.style.opacity = '1';
        routeScreenEl.style.transform = arrived
          ? `rotate(${(Math.sin(clamp01((beatLocalTime - rs.arrived_at) / 0.5) * Math.PI * 3) * 2 * (1 - clamp01((beatLocalTime - rs.arrived_at) / 0.5))).toFixed(2)}deg)`
          : 'none';
      } else {
        const k = backOut(beatLocalTime / 0.34, 1.35);
        routeScreenEl.style.opacity = clamp01(beatLocalTime / 0.14).toFixed(3);
        routeScreenEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.3)) * -36).toFixed(1)}px) scale(${(0.88 + 0.12 * k).toFixed(3)})`;
      }
    } else {
      routeScreenEl.style.opacity = '0';
    }

    // Rental listing on a phone: `"listing_screen": { "title": "Studio apartment", "sub": "...",
    //   "pill": "FOR RENT", "price": "...", "tags": [{ "text": "Cozy", "at": 0.5 }, ...], "out_at": t }`.
    // Tags pop in at `at` seconds into the beat (in step with the line that reads them out).
    if (beat.listing_screen) {
      const ls = beat.listing_screen;
      const tags = ls.tags || [];
      const sig = JSON.stringify(tags.map((t) => t.text));
      if (sig !== listingSig) {
        listingSig = sig;
        lsTags.innerHTML = tags.map((t) => `<span class="ls-tag">${escapeHtml(t.text)}</span>`).join('');
      }
      listingEl.style.top = `${ls.top ?? 196}px`; // lower it when a hook sticker or location chip is up
      lsPill.textContent = ls.pill || 'FOR RENT';
      lsTitle.textContent = ls.title || '';
      lsSub.textContent = ls.sub || '';
      lsPrice.textContent = ls.price || '';
      Array.from(lsTags.children).forEach((el, i) => {
        const at = tags[i].at ?? 0;
        const k = clamp01((beatLocalTime - at) / 0.26);
        el.style.opacity = clamp01((beatLocalTime - at) / 0.1).toFixed(3);
        el.style.transform = `scale(${(0.6 + 0.4 * backOut(k, 2.2)).toFixed(3)})`;
      });
      const k = backOut(beatLocalTime / 0.34, 1.35);
      const out = typeof ls.out_at === 'number' ? clamp01((beatLocalTime - ls.out_at) / 0.3) : 0;
      listingEl.style.opacity = Math.min(clamp01(beatLocalTime / 0.14), 1 - out).toFixed(3);
      listingEl.style.transform = `translateY(${((1 - easeOut(beatLocalTime / 0.3)) * -36 - out * 60).toFixed(1)}px) scale(${(0.88 + 0.12 * k).toFixed(3)})`;
    } else {
      listingEl.style.opacity = '0';
    }

    // Closing pick-a-side question: `"end_question": { "title": "...", "a": "...", "b": "...",
    //   "or": "hay", "at": 0.6 }` (the card from `at`, the two sides just after)
    if (beat.end_question) {
      const eq = beat.end_question;
      eqTitle.textContent = eq.title || '';
      eqA.textContent = eq.a || '';
      eqB.textContent = eq.b || '';
      eqOr.textContent = eq.or || 'hay';
      const lt = beatLocalTime - (eq.at || 0);
      const k = backOut(lt / 0.34, 1.35);
      endQEl.style.opacity = clamp01(lt / 0.14).toFixed(3);
      endQEl.style.transform = `translateY(${((1 - easeOut(lt / 0.3)) * -36).toFixed(1)}px) scale(${(0.88 + 0.12 * clamp01(k)).toFixed(3)})`;
      [eqA, eqB].forEach((el, i) => {
        const t = lt - 0.45 - i * 0.25;
        el.style.opacity = clamp01(t / 0.12).toFixed(3);
        el.style.transform = `scale(${(0.7 + 0.3 * backOut(clamp01(t / 0.28), 2)).toFixed(3)})`;
      });
    } else {
      endQEl.style.opacity = '0';
    }

    // Captions for the currently spoken voice line (word-by-word pop)
    // Speaker name tag + Vietnamese translation under an English line
    // Once the line is over and "To be continued" slides in, the captions clear so they never
    // sit on top of the banner.
    if (activeLine && fx.includes('to_be_continued') && frozen && timeSec > (activeLine.end ?? Infinity)) {
      activeLine = null;
    }
    const cast = episode.cast || {};
    // No name tag while a learning card is up (it would sit on the card's bottom edge)
    const tag = activeLine && !beat.card ? activeLine.tag ?? cast[activeLine.speaker]?.tag : null;
    if (tag) {
      nameTagEl.textContent = tag;
      nameTagEl.style.background = activeLine.tag_color || cast[activeLine.speaker]?.tag_color || '#2563eb';
      nameTagEl.style.opacity = '1';
    } else {
      nameTagEl.style.opacity = '0';
    }
    const hasTrans = Boolean(activeLine && activeLine.translation);
    if (hasTrans) {
      // Keep the last two words together so the line never ends on a lone word
      const esc = (w) => w.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const words = activeLine.translation.trim().split(/\s+/).map(esc);
      transEl.innerHTML = words.length > 3
        ? `${words.slice(0, -2).join(' ')} <span style="white-space:nowrap">${words.slice(-2).join(' ')}</span>`
        : words.join(' ');
      transEl.style.opacity = '1';
    } else {
      transEl.style.opacity = '0';
    }
    // Make room for the translation line, staying above the platform UI zone. Story episodes
    // target YouTube Shorts, whose title, channel and subscribe button cover the bottom ~460px.
    const storyMode = episode.hud_mode === 'story';
    if (storyMode) {
      subtitleSlotEl.style.bottom = hasTrans ? '602px' : '500px';
      nameTagEl.style.bottom = hasTrans ? '752px' : '650px';
    } else {
      subtitleSlotEl.style.bottom = hasTrans ? '392px' : '';
      nameTagEl.style.bottom = hasTrans ? '538px' : '';
    }
    brandFooterEl.style.opacity = hasTrans ? '0' : '';

    if (!activeLine) {
      subtitleEl.style.opacity = '0';
      subtitleEl.innerHTML = '';
    } else {
      subtitleEl.style.opacity = '1';
      subtitleEl.className = `subtitle-box ${activeLine.lang === 'en' ? 'en-line' : ''}`;
      const words = captionWords(activeLine);
      const lineDur = Math.max(0.15, (activeLine.end || 1) - (activeLine.start || 0));
      const lineProg = clamp01((timeSec - (activeLine.start || 0)) / lineDur);
      // Weight by word length so long words hold the highlight longer
      const weights = words.map((x) => 1 + x.w.length * 0.18);
      const total = weights.reduce((a, b) => a + b, 0);
      let acc = 0;
      let activeIdx = words.length - 1;
      for (let i = 0; i < words.length; i++) {
        acc += weights[i] / total;
        if (lineProg <= acc) {
          activeIdx = i;
          break;
        }
      }
      // Shorts-style chunks: show only the phrase being spoken (max ~2 short lines)
      const chunks = [];
      let cur = [];
      let curLen = 0;
      words.forEach((x, idx) => {
        cur.push(idx);
        curLen += x.w.length + 1;
        const breakAfterPunct = /[,.:;!?]$/.test(x.w) && curLen >= 14;
        const next = words[idx + 1];
        // a last word or two just over the limit stays with its phrase ("... a price tag.")
        const rest = words.slice(idx + 1).reduce((n, y) => n + y.w.length + 1, 0);
        if (breakAfterPunct || (next && curLen + next.w.length > 30 && curLen + rest > 37)) {
          chunks.push(cur);
          cur = [];
          curLen = 0;
        }
      });
      if (cur.length) chunks.push(cur);
      const chunk = chunks.find((c) => c.includes(activeIdx)) || chunks[chunks.length - 1];
      subtitleEl.innerHTML = chunk
        .map((idx) => [words[idx], idx])
        .map(([x, idx]) => {
          const state = idx < activeIdx ? 'spoken' : idx === activeIdx ? 'active' : 'upcoming';
          return `<span class="sub-word ${state}${x.en ? ' en-term' : ''}">${escapeHtml(x.w)}</span>${activeLine.break_after === idx + 1 ? '<br>' : ''}`; // `"break_after": n`: new line after word n
        })
        .join(' ');
    }
  }

  return { update };
}
