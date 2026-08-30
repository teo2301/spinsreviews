let ALL_REVIEWS = [];
let activeGenre = 'All';

const grid = document.getElementById('grid');
const filterBar = document.getElementById('filterBar');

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
    <a class="card" href="review.html?slug=${encodeURIComponent(r.slug)}">
      <div class="card-art" style="background-image:url(${r.cover_img});background-size:cover;background-position:center" data-initials="${initials(r.artist)}">
        ${renderStamp(r.overall)}
      </div>
      <div class="card-body">
        <div class="card-artist">${r.artist}</div>
        <h2 class="card-title">${r.album}</h2>
        <p class="card-verdict">${r.verdict}</p>
      </div>
    </a>
  `).join('');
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

fetch('reviews.json?v=' + Date.now())
  .then(res => res.json())
  .then(data => {
    ALL_REVIEWS = data.sort((a, b) => b.overall - a.overall);
    renderFilters();
    renderGrid();
  })
  .catch(err => {
    grid.innerHTML = `<p style="color:#c1382b">Couldn't load reviews.json — make sure it's in the same folder as index.html and you're viewing this via a local server (not file://).</p>`;
    console.error(err);
  });
