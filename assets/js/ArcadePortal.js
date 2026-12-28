import {
  ALL_FILTER_LABEL,
  CATALOG_URL,
  IFRAME_SLOW_HINT_MS,
  LOADING_MESSAGES,
  MAX_VISIBLE_TAGS,
  PAGES_BASE_URL,
  PLAY_HASH_PATTERN,
  PLAY_HASH_PREFIX,
  SKELETON_CARD_COUNT,
  SORT_MODES,
} from './constants.js';

/** Escapes plain text for safe insertion into HTML templates. */
function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value;
  return element.innerHTML;
}

/** Resolves the public GitHub Pages URL for a catalog entry. */
function resolveGameUrl(game) {
  return game.url || `${PAGES_BASE_URL}/play-${encodeURIComponent(game.slug)}/`;
}

/**
 * Controller class powering the Soul Games Arcade catalog,
 * loading states, search/filter/sort pipeline, deep-link routing, and live player modal.
 */
export class ArcadePortal {
  #games = [];
  #filteredGames = [];
  #query = '';
  #activeFilter = ALL_FILTER_LABEL;
  #sortMode = SORT_MODES.FEATURED;
  #currentIndex = -1;
  #slowLoadTimer = null;
  #eventsBound = false;
  #elements;

  constructor(elements) {
    this.#elements = elements;
  }

  /** Shows skeleton loaders, fetches the catalog JSON, binds listeners, and restores deep links. */
  async initialize() {
    this.#bindEvents();
    this.#renderCatalogSkeletons();

    try {
      const response = await fetch(CATALOG_URL);
      if (!response.ok) {
        throw new Error(`Catalog request failed with status ${response.status}`);
      }
      this.#games = await response.json();
      this.#elements.gamesGrid.setAttribute('aria-busy', 'false');
      this.#renderFilterPills();
      this.#renderCatalog();
      this.#syncFromHash();
    } catch (error) {
      this.#renderCatalogError();
      throw error;
    }
  }

  /** Opens a game in the live iframe theater modal with an animated loading state. */
  openGameBySlug(slug) {
    const index = this.#games.findIndex((game) => game.slug === slug);
    if (index === -1) return;

    const game = this.#games[index];
    const url = resolveGameUrl(game);

    this.#currentIndex = index;
    this.#elements.playerTitle.textContent = game.title;
    this.#elements.playerGenre.textContent = game.genre;
    this.#elements.playerDot.style.background = game.accent;
    this.#elements.playerLoader.style.setProperty('--loader-accent', game.accent);
    this.#elements.openTabLink.href = url;

    this.#elements.modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    this.#beginPlayerLoading(game.title, url);

    const targetHash = `${PLAY_HASH_PREFIX}${game.slug}`;
    if (location.hash !== targetHash) {
      history.replaceState(null, '', targetHash);
    }
  }

  /** Closes the player modal and releases the loaded iframe. */
  closeGame() {
    this.#clearSlowLoadTimer();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    this.#elements.iframe.classList.remove('is-loaded');
    this.#elements.iframe.src = 'about:blank';
    this.#elements.playerLoader.classList.add('hidden');
    this.#elements.playerLoader.classList.remove('is-fade-out');
    this.#elements.modal.classList.add('hidden');
    document.body.style.overflow = '';
    this.#currentIndex = -1;

    if (location.hash.startsWith(PLAY_HASH_PREFIX)) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  /** Clears search and filter selections and restores the full catalog. */
  resetFilters() {
    if (this.#games.length === 0) {
      void this.initialize();
      return;
    }
    this.#query = '';
    this.#activeFilter = ALL_FILTER_LABEL;
    this.#elements.searchInput.value = '';
    this.#elements.emptyTitle.textContent = 'No matching games found';
    this.#elements.emptyCopy.textContent = 'Try a different search word or reset the active tag filter.';
    this.#elements.emptyResetButton.textContent = 'Show all games';
    this.#renderFilterPills();
    this.#renderCatalog();
  }

  #renderCatalogSkeletons() {
    this.#elements.resultsCount.textContent = LOADING_MESSAGES.CATALOG;
    this.#elements.countBadge.textContent = 'Loading…';
    this.#elements.gamesGrid.setAttribute('aria-busy', 'true');
    this.#elements.emptyState.classList.add('hidden');
    this.#elements.clearFiltersButton.classList.add('hidden');

    const cardMarkup = `
      <article class="game-card skeleton-card" aria-hidden="true">
        <div class="skeleton-media skeleton-shimmer"></div>
        <div class="card-body">
          <div class="skeleton-line is-title skeleton-shimmer"></div>
          <div class="skeleton-line skeleton-shimmer"></div>
          <div class="skeleton-line is-short skeleton-shimmer"></div>
          <div class="skeleton-tags">
            <div class="skeleton-chip skeleton-shimmer"></div>
            <div class="skeleton-chip skeleton-shimmer"></div>
            <div class="skeleton-chip skeleton-shimmer"></div>
          </div>
          <div class="skeleton-button skeleton-shimmer"></div>
        </div>
      </article>
    `;
    this.#elements.gamesGrid.innerHTML = cardMarkup.repeat(SKELETON_CARD_COUNT);
  }

  #renderCatalogError() {
    this.#elements.gamesGrid.setAttribute('aria-busy', 'false');
    this.#elements.gamesGrid.innerHTML = '';
    this.#elements.resultsCount.textContent = LOADING_MESSAGES.CATALOG_ERROR;
    this.#elements.countBadge.textContent = 'Offline';
    this.#elements.emptyTitle.textContent = 'Could not load games';
    this.#elements.emptyCopy.textContent = LOADING_MESSAGES.CATALOG_ERROR;
    this.#elements.emptyResetButton.textContent = 'Retry loading';
    this.#elements.emptyState.classList.remove('hidden');
  }

  #beginPlayerLoading(title, url) {
    this.#clearSlowLoadTimer();
    this.#elements.iframe.classList.remove('is-loaded');
    this.#elements.playerLoaderTitle.textContent = `Loading ${title}…`;
    this.#elements.playerLoaderStatus.textContent = LOADING_MESSAGES.GAME_CONNECTING;
    this.#elements.playerLoader.classList.remove('hidden', 'is-fade-out');

    this.#elements.iframe.src = url;
    this.#slowLoadTimer = window.setTimeout(() => {
      if (!this.#elements.playerLoader.classList.contains('is-fade-out')) {
        this.#elements.playerLoaderStatus.textContent = LOADING_MESSAGES.GAME_SLOW;
      }
    }, IFRAME_SLOW_HINT_MS);
  }

  #finishPlayerLoading() {
    if (this.#currentIndex === -1) return;
    this.#clearSlowLoadTimer();
    this.#elements.iframe.classList.add('is-loaded');
    this.#elements.playerLoader.classList.add('is-fade-out');
  }

  #clearSlowLoadTimer() {
    if (this.#slowLoadTimer !== null) {
      window.clearTimeout(this.#slowLoadTimer);
      this.#slowLoadTimer = null;
    }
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
        game.genre === this.#activeFilter ||
        game.tags.includes(this.#activeFilter.toLowerCase());
      if (!matchesFilter) return false;
      if (!normalizedQuery) return true;
      const searchText = `${game.title} ${game.genre} ${game.description} ${game.tags.join(' ')}`.toLowerCase();
      return searchText.includes(normalizedQuery);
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
        const isActive = this.#activeFilter === option;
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
    this.#filteredGames = this.#filterAndSortGames();
    const totalCount = this.#games.length;
    const visibleCount = this.#filteredGames.length;
    const hasFilters = Boolean(this.#query.trim()) || this.#activeFilter !== ALL_FILTER_LABEL;

    this.#elements.countBadge.textContent = `${totalCount} Free Games`;
    this.#elements.resultsCount.textContent = `Showing ${visibleCount} of ${totalCount} games`;
    this.#elements.clearFiltersButton.classList.toggle('hidden', !hasFilters);

    if (visibleCount === 0) {
      this.#elements.gamesGrid.innerHTML = '';
      this.#elements.emptyState.classList.remove('hidden');
      return;
    }

    this.#elements.emptyState.classList.add('hidden');
    this.#elements.gamesGrid.innerHTML = this.#filteredGames
      .map((game) => this.#buildGameCardMarkup(game))
      .join('');

    this.#wireCardImages();
    this.#elements.gamesGrid.querySelectorAll('[data-slug]').forEach((node) => {
      node.addEventListener('click', () => this.openGameBySlug(node.dataset.slug));
      node.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.openGameBySlug(node.dataset.slug);
        }
      });
    });
  }

  #wireCardImages() {
    this.#elements.gamesGrid.querySelectorAll('.card-media img').forEach((img) => {
      const container = img.closest('.card-media');
      const markLoaded = () => {
        img.classList.add('is-loaded');
        container?.classList.remove('is-loading');
      };
      const markError = () => {
        container?.classList.remove('is-loading');
        container?.classList.add('is-error');
      };

      if (img.complete) {
        if (img.naturalWidth > 0) markLoaded();
        else markError();
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markError, { once: true });
      }
    });
  }

  #buildGameCardMarkup(game) {
    const gameUrl = resolveGameUrl(game);
    const tagsMarkup = game.tags
      .slice(0, MAX_VISIBLE_TAGS)
      .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
      .join('');

    return `
      <article class="game-card" style="--card-accent: ${escapeHtml(game.accent)}; --card-accent-text: ${escapeHtml(game.accentText || '#0b0f19')}">
        <div class="card-media is-loading" tabindex="0" role="button" aria-label="Play ${escapeHtml(game.title)}" data-slug="${escapeHtml(game.slug)}">
          <img src="./${escapeHtml(game.cover)}" alt="${escapeHtml(game.title)} cover art" loading="lazy" decoding="async" />
          <span class="card-genre-badge">${escapeHtml(game.genre)}</span>
          <div class="card-play-overlay">
            <span class="play-circle">▶ Play Now</span>
          </div>
        </div>
        <div class="card-body">
          <h2 class="card-title">${escapeHtml(game.title)}</h2>
          <p class="card-description">${escapeHtml(game.description)}</p>
          <div class="card-tags">${tagsMarkup}</div>
          <div class="card-actions">
            <button type="button" class="btn btn-play" data-slug="${escapeHtml(game.slug)}">▶ Play</button>
            <a class="btn btn-tab" href="${gameUrl}" target="_blank" rel="noopener noreferrer" title="Open in new tab" aria-label="Open ${escapeHtml(game.title)} in new tab">↗</a>
          </div>
        </div>
      </article>
    `;
  }

  #stepGame(offset) {
    if (this.#games.length === 0 || this.#currentIndex === -1) return;
    const nextIndex = (this.#currentIndex + offset + this.#games.length) % this.#games.length;
    this.openGameBySlug(this.#games[nextIndex].slug);
  }

  #launchRandomGame() {
    if (this.#games.length === 0) return;
    const pool = this.#filteredGames.length > 0 ? this.#filteredGames : this.#games;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    this.openGameBySlug(selected.slug);
  }

  async #toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await this.#elements.playerShell.requestFullscreen();
      }
    } catch {
      // Browser declined fullscreen request
    }
  }

  #syncFromHash() {
    const match = location.hash.match(PLAY_HASH_PATTERN);
    if (match) {
      this.openGameBySlug(match[1].toLowerCase());
    }
  }

  #bindEvents() {
    if (this.#eventsBound) return;
    this.#eventsBound = true;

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
    this.#elements.randomGameButton.addEventListener('click', () => this.#launchRandomGame());

    this.#elements.iframe.addEventListener('load', () => this.#finishPlayerLoading());
    this.#elements.backdrop.addEventListener('click', () => this.closeGame());
    this.#elements.closeButton.addEventListener('click', () => this.closeGame());
    this.#elements.prevButton.addEventListener('click', () => this.#stepGame(-1));
    this.#elements.nextButton.addEventListener('click', () => this.#stepGame(1));
    this.#elements.reloadButton.addEventListener('click', () => {
      if (this.#currentIndex !== -1) {
        const game = this.#games[this.#currentIndex];
        this.#beginPlayerLoading(game.title, resolveGameUrl(game));
      }
    });
    this.#elements.fullscreenButton.addEventListener('click', () => this.#toggleFullscreen());

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !this.#elements.modal.classList.contains('hidden')) {
        this.closeGame();
      }
    });

    window.addEventListener('hashchange', () => this.#syncFromHash());
  }
}
