const clamp01 = (v) => Math.max(0, Math.min(1, v));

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
          <div class="compare-row ${r.tone === 'bad' ? 'row-bad' : 'row-good'}">
            <span class="card-icon ${r.tone === 'bad' ? 'bad' : 'good'}">${r.tone === 'bad' ? '✕' : '✓'}</span>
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
          <div class="cta-brand">${escapeHtml(card.brand || 'OPIc Practice')}</div>
          <div class="cta-title">${escapeHtml(card.title || '')}</div>
          <div class="cta-pill">${escapeHtml(card.button || 'Thử luyện nói ngay')}</div>
        </div>
      `;
    }
  }

  function update({ episode, beat, timeSec, totalDuration, beatLocalTime, activeLine }) {
    topicLabelEl.textContent = episode.topic_badge || 'OPIc Mẹo Nhanh';
    if (episode.footer_text) {
      brandFooterEl.textContent = episode.footer_text;
    }

    const moodColor =
      beat.mood === 'error'
        ? '#f43f5e'
        : beat.mood === 'upgrade'
          ? '#10b981'
          : beat.mood === 'celebrate'
            ? '#facc15'
            : '#38bdf8';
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

    // Captions for the currently spoken voice line (word-by-word pop)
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
        if (breakAfterPunct || (next && curLen + next.w.length > 30)) {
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
          return `<span class="sub-word ${state}${x.en ? ' en-term' : ''}">${escapeHtml(x.w)}</span>`;
        })
        .join(' ');
    }
  }

  return { update };
}
