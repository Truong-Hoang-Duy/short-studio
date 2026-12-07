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

export function createHudController() {
  const topicLabelEl = document.getElementById('topic-label');
  const topicDotEl = document.getElementById('topic-dot');
  const progressFillEl = document.getElementById('progress-fill');
  const bandChips = Array.from(document.querySelectorAll('.band-chip'));
  const reactionEl = document.getElementById('reaction-banner');
  const cardSlotEl = document.getElementById('card-slot');
  const subtitleEl = document.getElementById('subtitle-box');
  const brandFooterEl = document.getElementById('brand-footer');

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
      const scale = 0.72 + 0.28 * (1 - Math.pow(1 - p, 3));
      reactionEl.style.opacity = String(p);
      reactionEl.style.transform = `translateX(-50%) scale(${scale.toFixed(3)})`;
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

    // Karaoke Subtitle for currently active spoken voice line
    const subText = activeLine?.subtitle || activeLine?.text || '';
    if (!subText) {
      subtitleEl.style.opacity = '0';
      subtitleEl.innerHTML = '';
    } else {
      subtitleEl.style.opacity = '1';
      subtitleEl.className = `subtitle-box ${activeLine.lang === 'en' ? 'en-line' : ''}`;
      const words = subText.trim().split(/\s+/);
      const lineDur = Math.max(0.15, (activeLine.end || 1) - (activeLine.start || 0));
      const lineProg = clamp01((timeSec - (activeLine.start || 0)) / lineDur);
      const activeIdx = Math.min(words.length - 1, Math.floor(lineProg * words.length));
      subtitleEl.innerHTML = words
        .map((w, idx) => {
          const cls = idx < activeIdx ? 'spoken' : idx === activeIdx ? 'active' : '';
          return `<span class="sub-word ${cls}">${escapeHtml(w)}</span>`;
        })
        .join(' ');
    }
  }

  return { update };
}
