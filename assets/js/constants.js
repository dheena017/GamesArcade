/** Shared configuration constants for Soul Games Arcade. */
export const CATALOG_PATH = 'data/games.json';
export const GAMES_DIR = 'games';
export const ALL_FILTER_LABEL = 'All';
export const MAX_VISIBLE_TAGS = 4;
export const SKELETON_CARD_COUNT = 8;
export const IFRAME_SLOW_HINT_MS = 6000;
export const TOAST_DURATION_MS = 2200;
export const MAX_RECENT_GAMES = 8;
export const RELATED_GAMES_COUNT = 4;
export const PAGES_BASE_URL = 'https://dheena017.github.io/games-arcade';

export const STORAGE_KEYS = Object.freeze({
  FAVORITES: 'soul_arcade_favorites_v1',
  RECENT: 'soul_arcade_recent_v1',
});

export const LOADING_MESSAGES = Object.freeze({
  CATALOG: 'Loading game catalog…',
  CATALOG_ERROR: 'Unable to load game catalog. Please try again.',
  GAME_CONNECTING: 'Loading game files…',
  GAME_SLOW: 'Still loading — larger games may take a few extra seconds.',
});

export const SORT_MODES = Object.freeze({
  FEATURED: 'featured',
  TITLE_ASC: 'title-asc',
  TITLE_DESC: 'title-desc',
  GENRE: 'genre',
});
