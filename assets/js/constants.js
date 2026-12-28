/** Shared configuration constants for Soul Games Arcade. */
export const CATALOG_URL = './data/games.json';
export const ALL_FILTER_LABEL = 'All';
export const PLAY_HASH_PREFIX = '#play=';
export const PLAY_HASH_PATTERN = /^#play=([a-z0-9-]+)$/i;
export const MAX_VISIBLE_TAGS = 4;
export const SKELETON_CARD_COUNT = 8;
export const IFRAME_SLOW_HINT_MS = 6000;
export const PAGES_BASE_URL = 'https://dheena017.github.io';

export const LOADING_MESSAGES = Object.freeze({
  CATALOG: 'Loading game catalog…',
  CATALOG_ERROR: 'Unable to load game catalog. Please try again.',
  GAME_CONNECTING: 'Connecting to game server…',
  GAME_SLOW: 'Still loading — larger games may take a few extra seconds.',
});

export const SORT_MODES = Object.freeze({
  FEATURED: 'featured',
  TITLE_ASC: 'title-asc',
  TITLE_DESC: 'title-desc',
  GENRE: 'genre',
});
