let ALL_REVIEWS = [];
let activeGenre = 'All';

const grid = document.getElementById('grid');
const filterBar = document.getElementById('filterBar');
const overlay = document.getElementById('overlay');
const overlayInner = document.getElementById('overlayInner');

function stampClass(score) {
  if (score >= 8) return 'good';
  if (score >= 6) return 'mid';
  return '';
}

function initials(artist) {
  return artist
    .split(' ')
    .filter(w => w[0] && w[0] === w[0].toUpperCase())
    .map(w => w[0])
    .join('')
    .slice(0, 2);
}

function renderStamp(score, size = '') {
  return `<div class="stamp ${stampClass(score)} ${size}">
    <span class="num">${score.toFixed(1)}</span>
    <span class="of10">/ 10</span>
  </div>`;
}

function renderGrid() {
  const list = activeGenre === 'All'
    ? ALL_REVIEWS
    : ALL_REVIEWS.filter(r => r.genre.includes(activeGenre));

  grid.innerHTML = list.map(r => `
    <article class="card" data-slug="${r.slug}">
      <div class="card-art" style="background-image:url(${r.cover_img});background-size:cover;background-position:center" data-initials="${initials(r.artist)}">
        ${renderStamp(r.overall)}
      </div>
      <div class="card-body">
        <div class="card-artist">${r.artist}</div>
        <h2 class="card-title">${r.album}</h2>
        <p class="card-verdict">${r.verdict}</p>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => openDetail(card.dataset.slug));
  });
}

function renderFilters() {
  const genres = ['All', ...new Set(ALL_REVIEWS.flatMap(r => r.genre))];
  filterBar.innerHTML = `<span class="label">Filter</span>` + genres.map(g =>
    `<button class="pill ${g === activeGenre ? 'active' : ''}" data-genre="${g}">${g}</button>`
  ).join('');

  filterBar.querySelectorAll('.pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeGenre = btn.dataset.genre;
      renderFilters();
      renderGrid();
    });
  });
}

function meterHTML(score) {
  let bars = '';
  for (let i = 1; i <= 10; i++) {
    bars += `<i class="${i <= score ? 'on' : ''}"></i>`;
  }
  return bars;
}

function openDetail(slug) {
  const r = ALL_REVIEWS.find(x => x.slug === slug);
  if (!r) return;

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

  overlayInner.innerHTML = `
    <button class="close-btn" id="closeBtn">&larr; Back to reviews</button>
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

  document.getElementById('closeBtn').addEventListener('click', closeDetail);
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  history.pushState({ slug }, '', `#${slug}`);
}

function closeDetail() {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  history.pushState({}, '', window.location.pathname);
}

window.addEventListener('popstate', () => {
  const slug = window.location.hash.replace('#', '');
  if (slug) openDetail(slug); else closeDetail();
});

fetch('reviews.json')
  .then(res => res.json())
  .then(data => {
    ALL_REVIEWS = data.sort((a, b) => b.overall - a.overall);
    renderFilters();
    renderGrid();
    const slug = window.location.hash.replace('#', '');
    if (slug) openDetail(slug);
  })
  .catch(err => {
    grid.innerHTML = `<p style="color:#c1382b">Couldn't load reviews.json — make sure it's in the same folder as index.html and you're viewing this via a local server (not file://).</p>`;
    console.error(err);
  });
