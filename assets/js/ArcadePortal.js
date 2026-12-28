import {
  ALL_FILTER_LABEL,
  LOADING_MESSAGES,
  SORT_MODES,
} from './constants.js';
import {
  buildGameCardMarkup,
  escapeHtml,
  fetchCatalog,
  renderSkeletonCards,
  resolveDetailPageUrl,
  updateNavFavoriteCount,
  wireCardInteractions,
  wireSurpriseButton,
} from './catalog.js';
import { arcadeStorage } from './storage.js';

/** Home page controller: spotlight banner, recently played shelf, and searchable catalog. */
export class ArcadePortal {
  #games = [];
  #query = '';
  #activeFilter = ALL_FILTER_LABEL;
  #sortMode = SORT_MODES.FEATURED;
  #elements;

  constructor(elements) {
    this.#elements = elements;
  }

  async initialize() {
    this.#bindEvents();
    updateNavFavoriteCount();
    renderSkeletonCards(this.#elements.gamesGrid);

    try {
      this.#games = await fetchCatalog();
      const params = new URLSearchParams(window.location.search);
      const genreParam = params.get('genre');
      if (genreParam) {
        this.#activeFilter = genreParam;
      }

      wireSurpriseButton(this.#games);
      this.#elements.gamesGrid.setAttribute('aria-busy', 'false');
      this.#renderSpotlight();
      this.#renderRecentlyPlayed();
      this.#renderFilterPills();
      this.#renderCatalog();
    } catch (error) {
      this.#renderError();
      throw error;
    }
  }

  resetFilters() {
    if (this.#games.length === 0) {
      void this.initialize();
      return;
    }
    this.#query = '';
    this.#activeFilter = ALL_FILTER_LABEL;
    this.#elements.searchInput.value = '';
    this.#elements.emptyTitle.textContent = 'No matching games found';
    this.#elements.emptyCopy.textContent = 'Try a different search word or reset the active genre filter.';
    this.#elements.emptyResetButton.textContent = 'Show all games';
    this.#renderFilterPills();
    this.#renderCatalog();
  }

  #renderSpotlight() {
    if (!this.#elements.spotlight || this.#games.length === 0) return;
    const featured = this.#games.find((game) => game.slug === 'green-valley') || this.#games[0];
    const detailUrl = resolveDetailPageUrl(featured.slug);

    this.#elements.spotlight.style.setProperty('--spotlight-accent', featured.accent);
    this.#elements.spotlight.innerHTML = `
      <div class="spotlight-bg" style="background-image: url('./${escapeHtml(featured.cover)}')"></div>
      <div class="spotlight-content">
        <span class="spotlight-eyebrow">★ Featured Game · ${escapeHtml(featured.genre)}</span>
        <h2 class="spotlight-title">${escapeHtml(featured.title)}</h2>
        <p class="spotlight-desc">${escapeHtml(featured.description)}</p>
        <div class="spotlight-actions">
          <a class="btn btn-primary" href="${detailUrl}">▶ Play Now</a>
          <a class="btn btn-secondary" href="./genres.html">Explore Genres</a>
        </div>
      </div>
      <a class="spotlight-preview" href="${detailUrl}" aria-label="Play ${escapeHtml(featured.title)}">
        <img src="./${escapeHtml(featured.cover)}" alt="${escapeHtml(featured.title)} preview" />
      </a>
    `;
    this.#elements.spotlight.classList.remove('hidden');
  }

  #renderRecentlyPlayed() {
    if (!this.#elements.recentSection || !this.#elements.recentGrid) return;
    const recentSlugs = arcadeStorage.getRecent();
    const recentGames = recentSlugs
      .map((slug) => this.#games.find((game) => game.slug === slug))
      .filter(Boolean)
      .slice(0, 4);

    if (recentGames.length === 0) {
      this.#elements.recentSection.classList.add('hidden');
      return;
    }

    this.#elements.recentSection.classList.remove('hidden');
    this.#elements.recentGrid.innerHTML = recentGames
      .map((game) => buildGameCardMarkup(game))
      .join('');
    wireCardInteractions(this.#elements.recentGrid, () => this.#renderCatalog());
  }

  #getFilterOptions() {
    const genres = new Set(this.#games.map((game) => game.genre));
    return [ALL_FILTER_LABEL, ...Array.from(genres).sort((a, b) => a.localeCompare(b))];
  }

  #filterAndSortGames() {
    const normalizedQuery = this.#query.trim().toLowerCase();
    const matches = this.#games.filter((game) => {
      const matchesFilter =
        this.#activeFilter === ALL_FILTER_LABEL ||
        game.genre.toLowerCase() === this.#activeFilter.toLowerCase() ||
        game.tags.includes(this.#activeFilter.toLowerCase());
      if (!matchesFilter) return false;
      if (!normalizedQuery) return true;
      const haystack = `${game.title} ${game.genre} ${game.description} ${game.tags.join(' ')}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    if (this.#sortMode === SORT_MODES.TITLE_ASC) {
      matches.sort((a, b) => a.title.localeCompare(b.title));
    } else if (this.#sortMode === SORT_MODES.TITLE_DESC) {
      matches.sort((a, b) => b.title.localeCompare(a.title));
    } else if (this.#sortMode === SORT_MODES.GENRE) {
      matches.sort((a, b) => a.genre.localeCompare(b.genre) || a.title.localeCompare(b.title));
    }

    return matches;
  }

  #renderFilterPills() {
    const options = this.#getFilterOptions();
    this.#elements.tagFilters.innerHTML = options
      .map((option) => {
        const isActive = this.#activeFilter.toLowerCase() === option.toLowerCase();
        return `<button type="button" class="filter-pill ${isActive ? 'active' : ''}" role="tab" aria-selected="${isActive}" data-filter="${escapeHtml(option)}">${escapeHtml(option)}</button>`;
      })
      .join('');

    this.#elements.tagFilters.querySelectorAll('.filter-pill').forEach((button) => {
      button.addEventListener('click', () => {
        this.#activeFilter = button.dataset.filter || ALL_FILTER_LABEL;
        this.#renderFilterPills();
        this.#renderCatalog();
      });
    });
  }

  #renderCatalog() {
    const list = this.#filterAndSortGames();
    const totalCount = this.#games.length;
    const genreCount = new Set(this.#games.map((game) => game.genre)).size;
    const hasFilters = Boolean(this.#query.trim()) || this.#activeFilter !== ALL_FILTER_LABEL;

    if (this.#elements.statGames) this.#elements.statGames.textContent = String(totalCount);
    if (this.#elements.statGenres) this.#elements.statGenres.textContent = String(genreCount);
    this.#elements.resultsCount.textContent = `Showing ${list.length} of ${totalCount} games`;
    this.#elements.clearFiltersButton.classList.toggle('hidden', !hasFilters);

    if (list.length === 0) {
      this.#elements.gamesGrid.innerHTML = '';
      this.#elements.emptyState.classList.remove('hidden');
      return;
    }

    this.#elements.emptyState.classList.add('hidden');
    this.#elements.gamesGrid.innerHTML = list.map((game) => buildGameCardMarkup(game)).join('');
    wireCardInteractions(this.#elements.gamesGrid, () => this.#renderRecentlyPlayed());
  }

  #renderError() {
    this.#elements.gamesGrid.setAttribute('aria-busy', 'false');
    this.#elements.gamesGrid.innerHTML = '';
    this.#elements.resultsCount.textContent = LOADING_MESSAGES.CATALOG_ERROR;
    this.#elements.emptyTitle.textContent = 'Could not load games';
    this.#elements.emptyCopy.textContent = LOADING_MESSAGES.CATALOG_ERROR;
    this.#elements.emptyResetButton.textContent = 'Retry loading';
    this.#elements.emptyState.classList.remove('hidden');
  }

  #bindEvents() {
    this.#elements.searchInput.addEventListener('input', (event) => {
      this.#query = event.target.value;
      this.#renderCatalog();
    });

    this.#elements.sortSelect.addEventListener('change', (event) => {
      this.#sortMode = event.target.value;
      this.#renderCatalog();
    });

    this.#elements.clearFiltersButton.addEventListener('click', () => this.resetFilters());
    this.#elements.emptyResetButton.addEventListener('click', () => this.resetFilters());
  }
}
