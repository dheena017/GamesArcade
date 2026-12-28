import {
  CATALOG_PATH,
  GAMES_DIR,
  MAX_VISIBLE_TAGS,
  PAGES_BASE_URL,
  SKELETON_CARD_COUNT,
  TOAST_DURATION_MS,
} from './constants.js';
import { arcadeStorage } from './storage.js';

/** Returns the relative site base path configured on <body> (e.g. "./" or "../../"). */
export function getSiteBase() {
  return document.body.dataset.base || './';
}

/** Escapes plain text for safe insertion into HTML templates. */
export function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value;
  return element.innerHTML;
}

/** Resolves the public standalone GitHub Pages URL for a game. */
export function resolveGameUrl(game) {
  return game.url || `${PAGES_BASE_URL}/${GAMES_DIR}/${encodeURIComponent(game.slug)}/`;
}

/** Resolves the bundled game build URL relative to the current page depth. */
export function resolveGameFrameUrl(game, base = getSiteBase()) {
  return `${base}${GAMES_DIR}/${encodeURIComponent(game.slug)}/`;
}

/** Resolves the dedicated detail/play page URL inside Soul Games Arcade. */
export function resolveDetailPageUrl(slug, base = getSiteBase()) {
  return `${base}play/${encodeURIComponent(slug)}/`;
}

/** Loads the full games catalog JSON relative to the current page depth. */
export async function fetchCatalog(base = getSiteBase()) {
  const response = await fetch(`${base}${CATALOG_PATH}`);
  if (!response.ok) {
    throw new Error(`Catalog request failed with status ${response.status}`);
  }
  return response.json();
}

/** Renders animated skeleton cards into any games-grid container. */
export function renderSkeletonCards(container, count = SKELETON_CARD_COUNT) {
  container.setAttribute('aria-busy', 'true');
  const template = `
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
  container.innerHTML = template.repeat(count);
}

/** Builds standardized card HTML linking directly to the game's dedicated page. */
export function buildGameCardMarkup(game, base = getSiteBase()) {
  const detailUrl = resolveDetailPageUrl(game.slug, base);
  const liveUrl = resolveGameFrameUrl(game, base);
  const isFav = arcadeStorage.isFavorite(game.slug);
  const tagsMarkup = game.tags
    .slice(0, MAX_VISIBLE_TAGS)
    .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
    .join('');

  return `
    <article class="game-card" style="--card-accent: ${escapeHtml(game.accent)}; --card-accent-text: ${escapeHtml(game.accentText || '#0b0f19')}">
      <div class="card-media is-loading">
        <a class="card-media-link" href="${detailUrl}" aria-label="Open ${escapeHtml(game.title)}">
          <img src="${base}${escapeHtml(game.cover)}" alt="${escapeHtml(game.title)} cover art" loading="lazy" decoding="async" />
          <div class="card-play-overlay">
            <span class="play-circle">▶ Play Game</span>
          </div>
        </a>
        <span class="card-genre-badge">${escapeHtml(game.genre)}</span>
        <button
          type="button"
          class="card-fav-btn ${isFav ? 'is-active' : ''}"
          data-fav-slug="${escapeHtml(game.slug)}"
          aria-pressed="${isFav}"
          aria-label="${isFav ? 'Remove from' : 'Add to'} favorites"
          title="${isFav ? 'Saved to favorites' : 'Save to favorites'}"
        >${isFav ? '♥' : '♡'}</button>
      </div>
      <div class="card-body">
        <h3 class="card-title"><a href="${detailUrl}">${escapeHtml(game.title)}</a></h3>
        <p class="card-description">${escapeHtml(game.description)}</p>
        <div class="card-tags">${tagsMarkup}</div>
        <div class="card-actions">
          <a class="btn btn-play" href="${detailUrl}">▶ Open &amp; Play</a>
          <a class="btn btn-tab" href="${liveUrl}" target="_blank" rel="noopener noreferrer" title="Launch directly in new tab" aria-label="Launch ${escapeHtml(game.title)} in new tab">↗</a>
        </div>
      </div>
    </article>
  `;
}

/** Wires smooth fade-in image loading and favorite heart toggles inside a container. */
export function wireCardInteractions(container, onFavoriteChange) {
  container.querySelectorAll('.card-media img').forEach((img) => {
    const media = img.closest('.card-media');
    const markLoaded = () => {
      img.classList.add('is-loaded');
      media?.classList.remove('is-loading');
    };
    const markError = () => {
      media?.classList.remove('is-loading');
      media?.classList.add('is-error');
    };
    if (img.complete) {
      if (img.naturalWidth > 0) markLoaded();
      else markError();
    } else {
      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener('error', markError, { once: true });
    }
  });

  container.querySelectorAll('[data-fav-slug]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const slug = button.dataset.favSlug;
      const added = arcadeStorage.toggleFavorite(slug);
      button.classList.toggle('is-active', added);
      button.setAttribute('aria-pressed', String(added));
      button.textContent = added ? '♥' : '♡';
      button.title = added ? 'Saved to favorites' : 'Save to favorites';
      showToast(added ? 'Saved to Favorites' : 'Removed from Favorites');
      updateNavFavoriteCount();
      if (onFavoriteChange) onFavoriteChange(slug, added);
    });
  });
}

/** Updates the live saved-games count pill inside the shared site header. */
export function updateNavFavoriteCount() {
  const badge = document.getElementById('nav-fav-count');
  if (!badge) return;
  const count = arcadeStorage.getFavorites().length;
  badge.textContent = String(count);
  badge.classList.toggle('hidden', count === 0);
}

let toastTimer = null;
/** Displays a brief studio toast notification near the bottom center. */
export function showToast(message) {
  let toast = document.getElementById('arcade-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'arcade-toast';
    toast.className = 'arcade-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
    toastTimer = null;
  }, TOAST_DURATION_MS);
}

/** Wires the Surprise Me button in the header to jump to a random game page. */
export function wireSurpriseButton(games, base = getSiteBase()) {
  const button = document.getElementById('random-game-btn');
  if (!button || !Array.isArray(games) || games.length === 0) return;
  button.addEventListener('click', () => {
    const pick = games[Math.floor(Math.random() * games.length)];
    window.location.href = resolveDetailPageUrl(pick.slug, base);
  });
}
