import { MAX_RECENT_GAMES, STORAGE_KEYS } from './constants.js';

/** Manages player favorites and recently played games in localStorage. */
export class ArcadeStorage {
  #readList(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
    } catch {
      return [];
    }
  }

  #writeList(key, items) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  getFavorites() {
    return this.#readList(STORAGE_KEYS.FAVORITES);
  }

  isFavorite(slug) {
    return this.getFavorites().includes(slug);
  }

  toggleFavorite(slug) {
    const favorites = this.getFavorites();
    const index = favorites.indexOf(slug);
    let added = false;
    if (index === -1) {
      favorites.unshift(slug);
      added = true;
    } else {
      favorites.splice(index, 1);
    }
    this.#writeList(STORAGE_KEYS.FAVORITES, favorites);
    return added;
  }

  getRecent() {
    return this.#readList(STORAGE_KEYS.RECENT);
  }

  recordPlayed(slug) {
    const recent = this.getRecent().filter((item) => item !== slug);
    recent.unshift(slug);
    this.#writeList(STORAGE_KEYS.RECENT, recent.slice(0, MAX_RECENT_GAMES));
  }

  clearRecent() {
    this.#writeList(STORAGE_KEYS.RECENT, []);
  }
}

export const arcadeStorage = new ArcadeStorage();
