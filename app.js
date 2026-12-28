const ALL_FILTER = 'All';

const state = {
  games: [],
  filtered: [],
  query: '',
  activeFilter: ALL_FILTER,
  sort: 'featured',
  currentIndex: -1,
};

const els = {
  countBadge: document.getElementById('game-count-badge'),
  resultsCount: document.getElementById('results-count'),
  grid: document.getElementById('games-grid'),
  filters: document.getElementById('tag-filters'),
  search: document.getElementById('search-input'),
  sort: document.getElementById('sort-select'),
  clearBtn: document.getElementById('clear-filters-btn'),
  emptyState: document.getElementById('empty-state'),
  emptyResetBtn: document.getElementById('empty-reset-btn'),
  randomBtn: document.getElementById('random-game-btn'),
  modal: document.getElementById('player-modal'),
  backdrop: document.getElementById('player-backdrop'),
  shell: document.getElementById('player-shell'),
  iframe: document.getElementById('player-iframe'),
  playerTitle: document.getElementById('player-title'),
  playerGenre: document.getElementById('player-genre'),
  playerDot: document.getElementById('player-dot'),
  prevBtn: document.getElementById('player-prev-btn'),
  nextBtn: document.getElementById('player-next-btn'),
  reloadBtn: document.getElementById('player-reload-btn'),
  fullscreenBtn: document.getElementById('player-fullscreen-btn'),
  openTab: document.getElementById('player-open-tab'),
  closeBtn: document.getElementById('player-close-btn'),
};

function getGameUrl(game) {
  return game.url || `https://dheena017.github.io/play-${encodeURIComponent(game.slug)}/`;
}

function getFilterOptions(games) {
  const genres = new Set();
  for (const game of games) {
    genres.add(game.genre);
  }
  return [ALL_FILTER, ...Array.from(genres).sort((a, b) => a.localeCompare(b))];
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderFilters() {
  const options = getFilterOptions(state.games);
  els.filters.innerHTML = options
    .map((option) => {
      const active = state.activeFilter === option;
      return `<button type="button" class="filter-pill ${active ? 'active' : ''}" role="tab" aria-selected="${active}" data-filter="${escapeHtml(option)}">${escapeHtml(option)}</button>`;
    })
    .join('');

  els.filters.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFilter = btn.dataset.filter || ALL_FILTER;
      renderFilters();
      applyFiltersAndRender();
    });
  });
}

function applyFiltersAndRender() {
  const q = state.query.trim().toLowerCase();
  const list = state.games.filter((game) => {
    const matchesFilter =
      state.activeFilter === ALL_FILTER ||
      game.genre === state.activeFilter ||
      game.tags.includes(state.activeFilter.toLowerCase());
    if (!matchesFilter) return false;
    if (!q) return true;
    const haystack = `${game.title} ${game.genre} ${game.description} ${game.tags.join(' ')}`.toLowerCase();
    return haystack.includes(q);
  });

  if (state.sort === 'title-asc') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sort === 'title-desc') {
    list.sort((a, b) => b.title.localeCompare(a.title));
  } else if (state.sort === 'genre') {
    list.sort((a, b) => a.genre.localeCompare(b.genre) || a.title.localeCompare(b.title));
  }

  state.filtered = list;

  const total = state.games.length;
  els.countBadge.textContent = `${total} Free Games`;
  els.resultsCount.textContent = `Showing ${list.length} of ${total} games`;
  const hasFilters = Boolean(q) || state.activeFilter !== ALL_FILTER;
  els.clearBtn.classList.toggle('hidden', !hasFilters);

  if (list.length === 0) {
    els.grid.innerHTML = '';
    els.emptyState.classList.remove('hidden');
    return;
  }

  els.emptyState.classList.add('hidden');
  els.grid.innerHTML = list
    .map((game) => {
      const url = getGameUrl(game);
      const tagsHtml = game.tags
        .slice(0, 4)
        .map((tag) => `<span class="tag-chip">#${escapeHtml(tag)}</span>`)
        .join('');
      return `
        <article class="game-card" style="--card-accent: ${escapeHtml(game.accent)}">
          <div class="card-media" tabindex="0" role="button" aria-label="Play ${escapeHtml(game.title)}" data-slug="${escapeHtml(game.slug)}">
            <img src="./${escapeHtml(game.cover)}" alt="${escapeHtml(game.title)} cover art" loading="lazy" />
            <span class="card-genre-badge">${escapeHtml(game.genre)}</span>
            <div class="card-play-overlay">
              <span class="play-circle">▶ Play Now</span>
            </div>
          </div>
          <div class="card-body">
            <h2 class="card-title">${escapeHtml(game.title)}</h2>
            <p class="card-description">${escapeHtml(game.description)}</p>
            <div class="card-tags">${tagsHtml}</div>
            <div class="card-actions">
              <button type="button" class="btn btn-play" data-slug="${escapeHtml(game.slug)}">▶ Play</button>
              <a class="btn btn-tab" href="${url}" target="_blank" rel="noopener noreferrer" title="Open in new tab" aria-label="Open ${escapeHtml(game.title)} in new tab">↗</a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  els.grid.querySelectorAll('[data-slug]').forEach((node) => {
    node.addEventListener('click', () => openGameBySlug(node.dataset.slug));
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openGameBySlug(node.dataset.slug);
      }
    });
  });
}

function resetFilters() {
  state.query = '';
  state.activeFilter = ALL_FILTER;
  els.search.value = '';
  renderFilters();
  applyFiltersAndRender();
}

function openGameBySlug(slug) {
  const idx = state.games.findIndex((g) => g.slug === slug);
  if (idx === -1) return;
  const game = state.games[idx];
  const url = getGameUrl(game);

  state.currentIndex = idx;
  els.playerTitle.textContent = game.title;
  els.playerGenre.textContent = game.genre;
  els.playerDot.style.background = game.accent;
  els.openTab.href = url;
  els.iframe.src = url;
  els.modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  if (location.hash !== `#play=${game.slug}`) {
    history.replaceState(null, '', `#play=${game.slug}`);
  }
}

function closeGame() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  els.iframe.src = 'about:blank';
  els.modal.classList.add('hidden');
  document.body.style.overflow = '';
  state.currentIndex = -1;
  if (location.hash.startsWith('#play=')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function stepGame(offset) {
  if (state.games.length === 0 || state.currentIndex === -1) return;
  const nextIdx = (state.currentIndex + offset + state.games.length) % state.games.length;
  openGameBySlug(state.games[nextIdx].slug);
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await els.shell.requestFullscreen();
    }
  } catch {
    // Ignore browser fullscreen refusal
  }
}

function checkHashDeepLink() {
  const match = location.hash.match(/^#play=([a-z0-9-]+)$/i);
  if (match) {
    openGameBySlug(match[1].toLowerCase());
  }
}

function wireEvents() {
  els.search.addEventListener('input', (event) => {
    state.query = event.target.value;
    applyFiltersAndRender();
  });

  els.sort.addEventListener('change', (event) => {
    state.sort = event.target.value;
    applyFiltersAndRender();
  });

  els.clearBtn.addEventListener('click', resetFilters);
  els.emptyResetBtn.addEventListener('click', resetFilters);

  els.randomBtn.addEventListener('click', () => {
    if (state.games.length === 0) return;
    const pool = state.filtered.length > 0 ? state.filtered : state.games;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openGameBySlug(pick.slug);
  });

  els.backdrop.addEventListener('click', closeGame);
  els.closeBtn.addEventListener('click', closeGame);
  els.prevBtn.addEventListener('click', () => stepGame(-1));
  els.nextBtn.addEventListener('click', () => stepGame(1));
  els.reloadBtn.addEventListener('click', () => {
    if (state.currentIndex !== -1) {
      els.iframe.src = getGameUrl(state.games[state.currentIndex]);
    }
  });
  els.fullscreenBtn.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.modal.classList.contains('hidden')) {
      closeGame();
    }
  });

  window.addEventListener('hashchange', checkHashDeepLink);
}

async function init() {
  const res = await fetch('./games.json');
  state.games = await res.json();
  wireEvents();
  renderFilters();
  applyFiltersAndRender();
  checkHashDeepLink();
}

init().catch((err) => {
  console.error('Failed to load game catalog:', err);
  els.resultsCount.textContent = 'Unable to load game catalog.';
});
