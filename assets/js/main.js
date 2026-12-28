import { ArcadePortal } from './ArcadePortal.js';

function collectPortalElements() {
  return {
    countBadge: document.getElementById('game-count-badge'),
    resultsCount: document.getElementById('results-count'),
    gamesGrid: document.getElementById('games-grid'),
    tagFilters: document.getElementById('tag-filters'),
    searchInput: document.getElementById('search-input'),
    sortSelect: document.getElementById('sort-select'),
    clearFiltersButton: document.getElementById('clear-filters-btn'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyCopy: document.getElementById('empty-copy'),
    emptyResetButton: document.getElementById('empty-reset-btn'),
    randomGameButton: document.getElementById('random-game-btn'),
    modal: document.getElementById('player-modal'),
    backdrop: document.getElementById('player-backdrop'),
    playerShell: document.getElementById('player-shell'),
    iframe: document.getElementById('player-iframe'),
    playerLoader: document.getElementById('player-loader'),
    playerLoaderTitle: document.getElementById('player-loader-title'),
    playerLoaderStatus: document.getElementById('player-loader-status'),
    playerTitle: document.getElementById('player-title'),
    playerGenre: document.getElementById('player-genre'),
    playerDot: document.getElementById('player-dot'),
    prevButton: document.getElementById('player-prev-btn'),
    nextButton: document.getElementById('player-next-btn'),
    reloadButton: document.getElementById('player-reload-btn'),
    fullscreenButton: document.getElementById('player-fullscreen-btn'),
    openTabLink: document.getElementById('player-open-tab'),
    closeButton: document.getElementById('player-close-btn'),
  };
}

const elements = collectPortalElements();
const portal = new ArcadePortal(elements);

portal.initialize().catch((error) => {
  console.error('Failed to initialize Soul Games Arcade:', error);
  elements.resultsCount.textContent = 'Unable to load game catalog.';
});
