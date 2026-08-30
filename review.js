function stampClass(score) {
  if (score >= 8) return 'good';
  if (score >= 6) return 'mid';
  return '';
}

function renderStamp(score) {
  return `<div class="stamp ${stampClass(score)}">
    <span class="num">${score.toFixed(1)}</span>
    <span class="of10">/ 10</span>
  </div>`;
}

function meterHTML(score) {
  let bars = '';
  for (let i = 1; i <= 10; i++) {
    bars += `<i class="${i <= score ? 'on' : ''}"></i>`;
  }
  return bars;
}

const content = document.getElementById('reviewContent');
const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');

if (!slug) {
  content.innerHTML = `<p style="color:#c1382b">No album specified. <a href="index.html">Back to reviews</a></p>`;
} else {
  fetch('reviews.json?v=' + Date.now())
    .then(res => res.json())
    .then(data => {
      const r = data.find(x => x.slug === slug);
      if (!r) {
        content.innerHTML = `<p style="color:#c1382b">Couldn't find that review. <a href="index.html">Back to reviews</a></p>`;
        return;
      }

      document.title = `${r.album} — ${r.artist} | Spins`;

      const scoreRows = Object.entries(r.scores).map(([label, val]) => `
        <div class="score-row">
          <span class="score-label">${label}</span>
          <div class="meter">${meterHTML(val)}</div>
          <span class="score-num">${val}/10</span>
        </div>
      `).join('');

      const trackRows = r.tracks.map(t => `
        <div class="track">
          <span class="track-n mono">${String(t.n).padStart(2, '0')}</span>
          <div>
            <div class="track-title">${t.title}</div>
            <div class="track-note">${t.note}</div>
          </div>
        </div>
      `).join('');

      content.innerHTML = `
        <a class="close-btn" href="index.html">&larr; Back to reviews</a>
        <div class="detail-hero">
          <div class="detail-art" style="background-image:url(${r.cover_img});background-size:cover;background-position:center"></div>
          <div class="detail-meta">
            <div class="detail-artist">${r.artist}</div>
            <h1 class="detail-title">${r.album}</h1>
            <span class="detail-year">${r.year} &middot; ${r.genre.join(', ')}</span>
          </div>
          <div class="detail-stamp-wrap">${renderStamp(r.overall)}</div>
        </div>

        <div class="section-label">Scorecard</div>
        <div class="scorecard">${scoreRows}</div>

        <p class="detail-body">${r.body}</p>

        <div class="section-label">Track Notes</div>
        <div class="tracklist">${trackRows}</div>

        <div class="verdict-block"><p>&ldquo;${r.verdict}&rdquo;</p></div>
      `;
    })
    .catch(err => {
      content.innerHTML = `<p style="color:#c1382b">Couldn't load reviews.json.</p>`;
      console.error(err);
    });
}
