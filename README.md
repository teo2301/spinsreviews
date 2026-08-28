# Spins — Album Review Blog

A static album-review site. No build tools, no framework — just `index.html`, `style.css`, `script.js`, and `reviews.json`.

## Adding a new review

Open `reviews.json` and copy one of the existing entries. Every review needs:

```json
{
  "slug": "artist-album-name",       // used in the URL, lowercase, hyphens
  "artist": "Artist Name",
  "album": "Album Title",
  "year": 2024,
  "genre": ["Genre One", "Genre Two"],
  "cover_color": "#3f5a52",          // placeholder color block (swap for real art later, see below)
  "overall": 8.5,                    // your headline score out of 10
  "verdict": "One punchy sentence — this becomes the pull-quote.",
  "scores": {
    "Production": 8,
    "Songwriting": 9,
    "Replay Value": 7,
    "Sequencing": 8
  },
  "body": "Your full review, a paragraph or two.",
  "tracks": [
    { "n": 1, "title": "Track Name", "note": "A line on why it matters." }
  ]
}
```

Save the file, refresh the page — that's it. No rebuild step.

### Using real album art instead of color blocks

Replace `cover_color` with an `cover_img` field pointing at an image (e.g. `"covers/album.jpg"`), then in `script.js` swap the `style="background:${r.cover_color}"` lines for `style="background-image:url(${r.cover_img})"` in both `.card-art` and `.detail-art`. Keep cover images under ~200KB for fast loading, and make sure you have the rights to use them (album art is copyrighted — fine for personal review use in most cases, but check if you're publishing commercially).

## Running it locally

Because the page fetches `reviews.json`, opening `index.html` directly (`file://`) will fail in most browsers. Run a tiny local server from this folder instead:

```
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repo.
2. Repo Settings → Pages → set source to your main branch, root folder.
3. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Customizing

- Colors and fonts live at the top of `style.css` under `:root` — change `--stamp-red`, `--mustard`, etc. to retheme the whole site.
- The genre filter bar builds itself automatically from whatever genres appear in `reviews.json`.
- Scorecard categories (Production, Songwriting, etc.) are just object keys — rename or add your own per review; the layout adapts.
