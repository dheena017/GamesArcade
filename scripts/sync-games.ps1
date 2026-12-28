param(
  [string]$GamesRoot = (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))
)

$ErrorActionPreference = "Stop"
$arcadeRoot = Split-Path -Parent $PSScriptRoot
$outGames = Join-Path $arcadeRoot "games"
$outCovers = Join-Path $arcadeRoot "assets\covers"
New-Item -ItemType Directory -Force -Path $outGames, $outCovers | Out-Null

$games = @(
  @{ dir = 'artisan-donut-line';       slug = 'artisan-donut-line';       cover = 'docs\title-screen.png' }
  @{ dir = 'boba-belt-tycoon';         slug = 'boba-belt-tycoon';         cover = 'docs\title-screen.png' }
  @{ dir = 'cat-cafe-treat-works';     slug = 'cat-cafe-treat-works';     cover = 'docs\title-screen.png' }
  @{ dir = 'chocolate-river-works';    slug = 'chocolate-river-works';    cover = 'docs\title-screen.png' }
  @{ dir = 'core-driller';             slug = 'core-driller';             cover = 'docs\title-screen.png' }
  @{ dir = 'foreclosed-arcade-hunter'; slug = 'foreclosed-arcade-hunter'; cover = 'docs\title-screen.png' }
  @{ dir = 'gemstone-jewelry-mill';    slug = 'gemstone-jewelry-mill';    cover = 'docs\shed.jpg' }
  @{ dir = 'Goblin-Vault';             slug = 'goblin-vault';             cover = 'docs\banner.jpg' }
  @{ dir = 'green-valley';             slug = 'green-valley';             cover = 'docs\title-screen.png' }
  @{ dir = 'lacquer-kingdoms';         slug = 'lacquer-kingdoms';         cover = '' }
  @{ dir = 'lost-luggage-auction';     slug = 'lost-luggage-auction';     cover = 'docs\banner.jpg' }
  @{ dir = 'neon-pulse';               slug = 'neon-pulse';               cover = 'docs\banner.jpg' }
  @{ dir = 'rice-empire-tycoon';       slug = 'rice-empire-tycoon';       cover = 'docs\title-screen.png' }
  @{ dir = 'terrarium-bonsai-line';    slug = 'terrarium-bonsai-line';    cover = 'docs\title-screen.png' }
  @{ dir = 'tower-stacker-defense';    slug = 'tower-stacker-defense';    cover = 'docs\banner.jpg' }
  @{ dir = 'vinyl-record-press';       slug = 'vinyl-record-press';       cover = 'docs\title-screen.png' }
)

foreach ($g in $games) {
  $src = Join-Path $GamesRoot $g.dir
  $dst = Join-Path $outGames $g.slug
  Write-Host "Building $($g.slug)..."
  Push-Location $src
  try {
    & npx --no-install vite build --base=./ --outDir $dst --emptyOutDir
    if ($LASTEXITCODE -ne 0) { throw "Build failed for $($g.slug)" }
  } finally {
    Pop-Location
  }
  if (Test-Path (Join-Path $dst ".git")) {
    Remove-Item -Recurse -Force (Join-Path $dst ".git")
  }
  if ($g.cover) {
    $coverSrc = Join-Path $src $g.cover
    if (Test-Path $coverSrc) {
      $ext = [System.IO.Path]::GetExtension($coverSrc)
      Copy-Item -Path $coverSrc -Destination (Join-Path $outCovers "$($g.slug)$ext") -Force
    }
  }
}
Write-Host "All 16 games synced into $outGames"
