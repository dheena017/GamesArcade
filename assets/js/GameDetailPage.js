import {
  IFRAME_SLOW_HINT_MS,
  LOADING_MESSAGES,
  RELATED_GAMES_COUNT,
} from './constants.js';
import {
  buildGameCardMarkup,
  fetchCatalog,
  getSiteBase,
  resolveDetailPageUrl,
  resolveGameFrameUrl,
  showToast,
  updateNavFavoriteCount,
  wireCardInteractions,
  wireSurpriseButton,
} from './catalog.js';
import { arcadeStorage } from './storage.js';

/** Dedicated individual game page controller with embedded player, favorites, share & related games. */
export class GameDetailPage {
  #slug;
  #base;
  #games = [];
  #game = null;
  #slowTimer = null;
  #elements;

  constructor(slug) {
    this.#slug = slug;
    this.#base = getSiteBase();
    this.#elements = {
      iframe: document.getElementById('detail-iframe'),
      loader: document.getElementById('detail-loader'),
      loaderStatus: document.getElementById('detail-loader-status'),
      shell: document.getElementById('detail-player-shell'),
      reloadBtn: document.getElementById('detail-reload-btn'),
      fullscreenBtn: document.getElementById('detail-fullscreen-btn'),
      favBtn: document.getElementById('detail-fav-btn'),
      shareBtn: document.getElementById('detail-share-btn'),
      prevLink: document.getElementById('detail-prev-link'),
      nextLink: document.getElementById('detail-next-link'),
      relatedGrid: document.getElementById('related-grid'),
    };
  }

  async initialize() {
    updateNavFavoriteCount();
    this.#games = await fetchCatalog(this.#base);
    wireSurpriseButton(this.#games, this.#base);

    const index = this.#games.findIndex((item) => item.slug === this.#slug);
    if (index === -1) return;
    this.#game = this.#games[index];

    arcadeStorage.recordPlayed(this.#game.slug);
    this.#syncFavoriteButton();
    this.#wirePrevNext(index);
    this.#renderRelatedGames();
    this.#bindActions();
    this.#loadGameFrame();
  }

  #loadGameFrame() {
    if (!this.#game) return;
    this.#clearSlowTimer();
    const url = resolveGameFrameUrl(this.#game, this.#base);
    this.#elements.iframe.classList.remove('is-loaded');
    this.#elements.loader.classList.remove('hidden', 'is-fade-out');
    this.#elements.loaderStatus.textContent = LOADING_MESSAGES.GAME_CONNECTING;

    this.#elements.iframe.src = url;
    this.#slowTimer = window.setTimeout(() => {
      if (!this.#elements.loader.classList.contains('is-fade-out')) {
        this.#elements.loaderStatus.textContent = LOADING_MESSAGES.GAME_SLOW;
      }
    }, IFRAME_SLOW_HINT_MS);
  }

  #finishLoading() {
    this.#clearSlowTimer();
    this.#elements.iframe.classList.add('is-loaded');
    this.#elements.loader.classList.add('is-fade-out');
  }

  #clearSlowTimer() {
    if (this.#slowTimer !== null) {
      window.clearTimeout(this.#slowTimer);
      this.#slowTimer = null;
    }
  }

  #syncFavoriteButton() {
    if (!this.#game || !this.#elements.favBtn) return;
    const isFav = arcadeStorage.isFavorite(this.#game.slug);
    this.#elements.favBtn.classList.toggle('is-active', isFav);
    this.#elements.favBtn.setAttribute('aria-pressed', String(isFav));
    this.#elements.favBtn.textContent = isFav ? '♥ Saved' : '♡ Save';
  }

  #wirePrevNext(index) {
    const prev = this.#games[(index - 1 + this.#games.length) % this.#games.length];
    const next = this.#games[(index + 1) % this.#games.length];

    if (this.#elements.prevLink) {
      this.#elements.prevLink.href = resolveDetailPageUrl(prev.slug, this.#base);
      this.#elements.prevLink.textContent = `‹ ${prev.title}`;
    }
    if (this.#elements.nextLink) {
      this.#elements.nextLink.href = resolveDetailPageUrl(next.slug, this.#base);
      this.#elements.nextLink.textContent = `${next.title} ›`;
    }
  }

  #renderRelatedGames() {
    if (!this.#elements.relatedGrid || !this.#game) return;
    const others = this.#games.filter((item) => item.slug !== this.#game.slug);
    const sameGenre = others.filter((item) => item.genre === this.#game.genre);
    const fallback = others.filter((item) => item.genre !== this.#game.genre);
    const picks = [...sameGenre, ...fallback].slice(0, RELATED_GAMES_COUNT);

    this.#elements.relatedGrid.innerHTML = picks
      .map((game) => buildGameCardMarkup(game, this.#base))
      .join('');
    wireCardInteractions(this.#elements.relatedGrid);
  }

  #bindActions() {
    this.#elements.iframe.addEventListener('load', () => this.#finishLoading());
    this.#elements.reloadBtn?.addEventListener('click', () => this.#loadGameFrame());

    this.#elements.fullscreenBtn?.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else {
          await this.#elements.shell.requestFullscreen();
        }
      } catch {
        // Browser declined fullscreen request
      }
    });

    this.#elements.favBtn?.addEventListener('click', () => {
      if (!this.#game) return;
      const added = arcadeStorage.toggleFavorite(this.#game.slug);
      this.#syncFavoriteButton();
      updateNavFavoriteCount();
      showToast(added ? 'Saved to Favorites' : 'Removed from Favorites');
    });

    this.#elements.shareBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Game link copied!');
      } catch {
        showToast('Copy the URL from your address bar');
      }
    });
  }
}

const slug = document.body.dataset.gameSlug;
if (slug) {
  new GameDetailPage(slug).initialize().catch((error) => {
    console.error('Failed to initialize game page:', error);
  });
}
