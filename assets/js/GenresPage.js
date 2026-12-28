import {
  buildGameCardMarkup,
  escapeHtml,
  fetchCatalog,
  renderSkeletonCards,
  updateNavFavoriteCount,
  wireCardInteractions,
  wireSurpriseButton,
} from './catalog.js';

const GENRE_DESCRIPTIONS = Object.freeze({
  Tycoon: 'Build conveyor lines, optimize machines, and grow cozy factories into empires.',
  'Tower Defense': 'Stack defenses, install synergistic traps, and outsmart relentless waves.',
  Action: 'Fast-paced arcade dodging, drilling, reflexes, and real-time upgrades.',
  Simulation: 'Inspect mysterious lots, outbid rivals, and restore prized collectibles.',
  'Farming Sim': 'Restore a living countryside with crops, animals, crafting, and exploration.',
  Strategy: 'Command armies, ships, and painted wooden kingdoms in real time.',
  Music: 'Press vinyl records, run studio gear, and synthesize live audio.',
});

/** Dedicated Genres hub page controller grouping games into clean visual shelves. */
export class GenresPage {
  #container;
  #summary;

  constructor(container, summary) {
    this.#container = container;
    this.#summary = summary;
  }

  async initialize() {
    updateNavFavoriteCount();
    renderSkeletonCards(this.#container, 4);

    const games = await fetchCatalog();
    wireSurpriseButton(games);

    const grouped = new Map();
    for (const game of games) {
      if (!grouped.has(game.genre)) grouped.set(game.genre, []);
      grouped.get(game.genre).push(game);
    }

    const sortedGenres = Array.from(grouped.entries()).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    this.#summary.textContent = `${sortedGenres.length} Genres · ${games.length} Free Playable Games`;
    this.#container.className = 'genre-shelves';
    this.#container.setAttribute('aria-busy', 'false');

    this.#container.innerHTML = sortedGenres
      .map(([genre, list]) => {
        const accent = list[0]?.accent || '#38bdf8';
        const description = GENRE_DESCRIPTIONS[genre] || 'Handcrafted browser games ready to play instantly.';
        const cards = list.map((game) => buildGameCardMarkup(game)).join('');
        return `
          <section class="genre-shelf" id="${escapeHtml(genre.toLowerCase().replace(/\s+/g, '-'))}" style="--shelf-accent: ${escapeHtml(accent)}">
            <div class="section-header">
              <div>
                <h2 class="section-title">${escapeHtml(genre)} <span class="shelf-count">${list.length}</span></h2>
                <p class="section-subtitle">${escapeHtml(description)}</p>
              </div>
              <a class="btn btn-secondary" href="./index.html?genre=${encodeURIComponent(genre)}">Filter on Home ›</a>
            </div>
            <div class="games-grid">${cards}</div>
          </section>
        `;
      })
      .join('');

    wireCardInteractions(this.#container);
  }
}

const container = document.getElementById('genres-container');
const summary = document.getElementById('genres-summary');
new GenresPage(container, summary).initialize().catch((error) => {
  console.error('Failed to load genres page:', error);
  summary.textContent = 'Unable to load genres.';
});
