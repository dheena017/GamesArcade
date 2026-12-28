import {
  buildGameCardMarkup,
  fetchCatalog,
  renderSkeletonCards,
  showToast,
  updateNavFavoriteCount,
  wireCardInteractions,
  wireSurpriseButton,
} from './catalog.js';
import { arcadeStorage } from './storage.js';

/** Dedicated Favorites & Recently Played page controller. */
export class FavoritesPage {
  #games = [];
  #favGrid;
  #favEmpty;
  #recentGrid;
  #recentEmpty;
  #clearRecentBtn;

  constructor() {
    this.#favGrid = document.getElementById('favorites-grid');
    this.#favEmpty = document.getElementById('favorites-empty');
    this.#recentGrid = document.getElementById('recent-grid');
    this.#recentEmpty = document.getElementById('recent-empty');
    this.#clearRecentBtn = document.getElementById('clear-recent-btn');
  }

  async initialize() {
    updateNavFavoriteCount();
    renderSkeletonCards(this.#favGrid, 4);
    this.#clearRecentBtn.addEventListener('click', () => {
      arcadeStorage.clearRecent();
      this.#render();
      showToast('History cleared');
    });

    this.#games = await fetchCatalog();
    wireSurpriseButton(this.#games);
    this.#favGrid.setAttribute('aria-busy', 'false');
    this.#render();
  }

  #render() {
    const favorites = arcadeStorage
      .getFavorites()
      .map((slug) => this.#games.find((game) => game.slug === slug))
      .filter(Boolean);

    this.#favEmpty.classList.toggle('hidden', favorites.length > 0);
    this.#favGrid.innerHTML = favorites.map((game) => buildGameCardMarkup(game)).join('');
    wireCardInteractions(this.#favGrid, () => this.#render());

    const recent = arcadeStorage
      .getRecent()
      .map((slug) => this.#games.find((game) => game.slug === slug))
      .filter(Boolean);

    this.#recentEmpty.classList.toggle('hidden', recent.length > 0);
    this.#clearRecentBtn.classList.toggle('hidden', recent.length === 0);
    this.#recentGrid.innerHTML = recent.map((game) => buildGameCardMarkup(game)).join('');
    wireCardInteractions(this.#recentGrid, () => this.#render());
  }
}

new FavoritesPage().initialize().catch((error) => {
  console.error('Failed to load favorites page:', error);
});
