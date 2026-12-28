# Soul Games Arcade

Play all **16 original browser games** for free directly on GitHub Pages — zero login, zero ads, instant play in your browser.

- **Arcade Hub:** https://dheena017.github.io/games-arcade/
- **Browse by Genre:** https://dheena017.github.io/games-arcade/genres.html
- **Saved & Recently Played:** https://dheena017.github.io/games-arcade/favorites.html

> All 16 source code repositories remain **PRIVATE**. Compiled static builds for every game are hosted directly inside this single repository under `games/<slug>/` (no separate `play-*` repos needed), and each game has a dedicated page under `play/<slug>/`.

## Playable Games

| Game | Genre | Arcade Page | Standalone URL |
| :--- | :--- | :--- | :--- |
| Artisan Donut Line | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/artisan-donut-line/) | https://dheena017.github.io/games-arcade/games/artisan-donut-line/ |
| Boba Belt Tycoon | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/boba-belt-tycoon/) | https://dheena017.github.io/games-arcade/games/boba-belt-tycoon/ |
| Cat Café Treat Works | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/cat-cafe-treat-works/) | https://dheena017.github.io/games-arcade/games/cat-cafe-treat-works/ |
| Chocolate River Works | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/chocolate-river-works/) | https://dheena017.github.io/games-arcade/games/chocolate-river-works/ |
| Core Driller | Action | [Play Page](https://dheena017.github.io/games-arcade/play/core-driller/) | https://dheena017.github.io/games-arcade/games/core-driller/ |
| Foreclosed Arcade Hunter | Simulation | [Play Page](https://dheena017.github.io/games-arcade/play/foreclosed-arcade-hunter/) | https://dheena017.github.io/games-arcade/games/foreclosed-arcade-hunter/ |
| Gemstone & Jewelry Mill | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/gemstone-jewelry-mill/) | https://dheena017.github.io/games-arcade/games/gemstone-jewelry-mill/ |
| Goblin Vault Inc. | Tower Defense | [Play Page](https://dheena017.github.io/games-arcade/play/goblin-vault/) | https://dheena017.github.io/games-arcade/games/goblin-vault/ |
| Green Valley | Farming Sim | [Play Page](https://dheena017.github.io/games-arcade/play/green-valley/) | https://dheena017.github.io/games-arcade/games/green-valley/ |
| Lacquer Kingdoms | Strategy | [Play Page](https://dheena017.github.io/games-arcade/play/lacquer-kingdoms/) | https://dheena017.github.io/games-arcade/games/lacquer-kingdoms/ |
| Lost Luggage Auction | Simulation | [Play Page](https://dheena017.github.io/games-arcade/play/lost-luggage-auction/) | https://dheena017.github.io/games-arcade/games/lost-luggage-auction/ |
| Neon Pulse | Action | [Play Page](https://dheena017.github.io/games-arcade/play/neon-pulse/) | https://dheena017.github.io/games-arcade/games/neon-pulse/ |
| Rice Empire Tycoon | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/rice-empire-tycoon/) | https://dheena017.github.io/games-arcade/games/rice-empire-tycoon/ |
| Terrarium & Bonsai Line | Tycoon | [Play Page](https://dheena017.github.io/games-arcade/play/terrarium-bonsai-line/) | https://dheena017.github.io/games-arcade/games/terrarium-bonsai-line/ |
| Tower Stacker Defense | Tower Defense | [Play Page](https://dheena017.github.io/games-arcade/play/tower-stacker-defense/) | https://dheena017.github.io/games-arcade/games/tower-stacker-defense/ |
| Vinyl Record Press | Music | [Play Page](https://dheena017.github.io/games-arcade/play/vinyl-record-press/) | https://dheena017.github.io/games-arcade/games/vinyl-record-press/ |

## Run Locally

Because this site uses ES modules and `fetch('./data/games.json')`, serve it over HTTP (do not double-click `index.html`).

Using Node.js:

```powershell
cd C:\Users\dheen\Soul-DevPortal\games\games-arcade
npm run dev
```

Or using Python:

```powershell
cd C:\Users\dheen\Soul-DevPortal\games\games-arcade
python -m http.server 5208
```

Then open **`http://localhost:5208`** in your browser. *(Unique assigned port: **`5208`**; embedded iframes load the bundled builds under `games/<slug>/` automatically.)*

### Unique Local Port Map

| Project | Port | Strict |
| :--- | :--- | :--- |
| `Goblin-Vault` | `5191` | Yes |
| `green-valley` | `5192` | Yes |
| `neon-pulse` | `5193` | Yes |
| `artisan-donut-line` | `5194` | Yes |
| `cat-cafe-treat-works` | `5195` | Yes |
| `boba-belt-tycoon` | `5196` | Yes |
| `chocolate-river-works` | `5197` | Yes |
| `rice-empire-tycoon` | `5198` | Yes |
| `core-driller` | `5199` | Yes |
| `foreclosed-arcade-hunter` | `5200` | Yes |
| `lost-luggage-auction` | `5201` | Yes |
| `tower-stacker-defense` | `5202` | Yes |
| `gemstone-jewelry-mill` | `5204` | Yes |
| `terrarium-bonsai-line` | `5205` | Yes |
| `vinyl-record-press` | `5206` | Yes |
| `lacquer-kingdoms` | `5207` *(reserved via launch config)* | Yes |
| `games-arcade` | `5208` | Yes |

### Run an Individual Game Locally

```powershell
cd C:\Users\dheen\Soul-DevPortal\games\<game-folder>
npm run dev
```

## Updating Pages & Builds

- **Regenerate all 16 dedicated `play/<slug>/index.html` pages** (after editing `data/games.json`):
  ```powershell
  node scripts/generate-pages.mjs
  ```
- **Rebuild all 16 game bundles & refresh cover images:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts/sync-games.ps1
  ```

## Folder Structure

```text
games-arcade/
  index.html            # Home / Arcade hub
  genres.html           # Browse by Genre
  favorites.html        # Saved & Recently Played (localStorage)
  play/<slug>/          # 16 dedicated game pages
  games/<slug>/         # 16 compiled static game builds (tracked for GitHub Pages)
  data/games.json       # Single source of truth for game catalog
  assets/
    covers/             # Cover artwork for all 16 games
    css/styles.css      # Studio dark palette & responsive layout
    js/                 # Modular ES classes (ArcadePortal, GenresPage, FavoritesPage, GameDetailPage)
  scripts/
    generate-pages.mjs  # Generates play/<slug>/index.html
    sync-games.ps1      # Rebuilds all 16 game bundles
```
