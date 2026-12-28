import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const arcadeRoot = path.resolve(__dirname, '..');
const catalogPath = path.join(arcadeRoot, 'data', 'games.json');
const playRoot = path.join(arcadeRoot, 'play');

const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPage(game) {
  const title = escapeHtml(game.title);
  const desc = escapeHtml(game.description);
  const genre = escapeHtml(game.genre);
  const slug = escapeHtml(game.slug);
  const gameUrl = `../../games/${slug}/`;
  const cover = escapeHtml(game.cover);
  const accent = escapeHtml(game.accent || '#38bdf8');
  const accentText = escapeHtml(game.accentText || '#0b0f19');
  const tagsHtml = game.tags
    .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
    .join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} — Play Free | Soul Games Arcade</title>
    <meta name="description" content="${desc}" />
    <meta property="og:title" content="${title} — Soul Games Arcade" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="../../${cover}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Outfit:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="../../assets/css/styles.css" />
  </head>
  <body data-base="../../" data-game-slug="${slug}" style="--card-accent: ${accent}; --card-accent-text: ${accentText}">
    <div class="ambient-glow ambient-glow-left" aria-hidden="true"></div>
    <div class="ambient-glow ambient-glow-right" aria-hidden="true"></div>

    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="../../" aria-label="Soul Games Arcade Home">
          <span class="brand-mark" aria-hidden="true">◆</span>
          <span class="brand-text">Soul Games <span class="brand-accent">Arcade</span></span>
        </a>
        <nav class="site-nav" aria-label="Primary navigation">
          <a class="nav-link" href="../../">Arcade</a>
          <a class="nav-link" href="../../genres.html">Genres</a>
          <a class="nav-link" href="../../favorites.html">Saved <span class="nav-badge hidden" id="nav-fav-count">0</span></a>
        </nav>
        <div class="header-actions">
          <button type="button" class="btn btn-secondary" id="random-game-btn">
            <span aria-hidden="true">🎲</span> Surprise Me
          </button>
        </div>
      </div>
    </header>

    <main class="container detail-main">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="../../">Arcade</a>
        <span aria-hidden="true">/</span>
        <a href="../../genres.html#${genre.toLowerCase().replace(/\s+/g, '-')}">${genre}</a>
        <span aria-hidden="true">/</span>
        <span>${title}</span>
      </nav>

      <section class="detail-player-card" id="detail-player-shell">
        <div class="player-toolbar">
          <div class="player-info">
            <span class="player-dot" style="background: ${accent}" aria-hidden="true"></span>
            <h1 class="player-title">${title}</h1>
            <span class="player-genre">${genre}</span>
          </div>
          <div class="player-actions">
            <button type="button" class="tool-btn" id="detail-fav-btn" aria-pressed="false">♡ Save</button>
            <button type="button" class="tool-btn" id="detail-share-btn">⤴ Share</button>
            <button type="button" class="tool-btn" id="detail-reload-btn">↻ Reload</button>
            <button type="button" class="tool-btn" id="detail-fullscreen-btn">⛶ Fullscreen</button>
            <a class="tool-btn" href="${gameUrl}" target="_blank" rel="noopener noreferrer">↗ Full Tab</a>
          </div>
        </div>
        <div class="detail-frame-wrap">
          <div class="player-loader" id="detail-loader" role="status" aria-live="polite" style="--loader-accent: ${accent}">
            <div class="loader-spinner" aria-hidden="true"></div>
            <p class="loader-title">Loading ${title}…</p>
            <p class="loader-status" id="detail-loader-status">Loading game files…</p>
          </div>
          <iframe
            id="detail-iframe"
            title="Play ${title}"
            allow="autoplay; fullscreen; gamepad; clipboard-write"
          ></iframe>
        </div>
      </section>

      <section class="detail-pager" aria-label="Previous and next game">
        <a class="btn btn-secondary" id="detail-prev-link" href="../../">‹ Previous Game</a>
        <a class="btn btn-secondary" id="detail-next-link" href="../../">Next Game ›</a>
      </section>

      <section class="detail-info-grid">
        <div class="info-card info-card-wide">
          <h2 class="info-card-title">About ${title}</h2>
          <p class="info-card-copy">${desc}</p>
          <div class="card-tags">${tagsHtml}</div>
        </div>
        <aside class="info-card">
          <h2 class="info-card-title">Game Details</h2>
          <dl class="detail-meta-list">
            <div><dt>Genre</dt><dd>${genre}</dd></div>
            <div><dt>Price</dt><dd>100% Free</dd></div>
            <div><dt>Platform</dt><dd>Browser (Desktop &amp; Mobile)</dd></div>
            <div><dt>Saves</dt><dd>Local Browser Storage</dd></div>
            <div><dt>Standalone URL</dt><dd><a class="footer-link" href="${gameUrl}" target="_blank" rel="noopener noreferrer">Open ↗</a></dd></div>
          </dl>
        </aside>
      </section>

      <section class="shelf-section">
        <div class="section-header">
          <div>
            <h2 class="section-title">More Games Like This</h2>
            <p class="section-subtitle">Discover more free games from the Soul Games Arcade collection.</p>
          </div>
          <a class="btn btn-secondary" href="../../">All 16 Games ›</a>
        </div>
        <div class="games-grid" id="related-grid"></div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <p>Built by <strong>dheena017</strong> · Hosted free on GitHub Pages</p>
        <p class="footer-note"><a class="footer-link" href="../../">← Back to Soul Games Arcade</a></p>
      </div>
    </footer>

    <script type="module" src="../../assets/js/GameDetailPage.js"></script>
  </body>
</html>
`;
}

fs.mkdirSync(playRoot, { recursive: true });
for (const game of catalog) {
  const dir = path.join(playRoot, game.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildPage(game), 'utf8');
}
console.log(`Generated ${catalog.length} dedicated game pages under play/<slug>/index.html`);
