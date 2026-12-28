/** Shared configuration constants for Soul Games Arcade. */
export const CATALOG_URL = './data/games.json';
export const ALL_FILTER_LABEL = 'All';
export const PLAY_HASH_PREFIX = '#play=';
export const PLAY_HASH_PATTERN = /^#play=([a-z0-9-]+)$/i;
export const MAX_VISIBLE_TAGS = 4;
export const PAGES_BASE_URL = 'https://dheena017.github.io';

export const SORT_MODES = Object.freeze({
  FEATURED: 'featured',
  TITLE_ASC: 'title-asc',
  TITLE_DESC: 'title-desc',
  GENRE: 'genre',
});
