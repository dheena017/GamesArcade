import { ArcadePortal } from './ArcadePortal.js';

const elements = {
  spotlight: document.getElementById('spotlight-banner'),
  recentSection: document.getElementById('recent-section'),
  recentGrid: document.getElementById('recent-grid'),
  statGames: document.getElementById('stat-games'),
  statGenres: document.getElementById('stat-genres'),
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
};

new ArcadePortal(elements).initialize().catch((error) => {
  console.error('Failed to initialize Soul Games Arcade:', error);
});
