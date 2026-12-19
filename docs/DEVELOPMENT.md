# NoX Dice development and deployment

## Requirements

- Node.js 22.x, as used in CI. On Node 26, use `NODE_OPTIONS=--no-experimental-webstorage pnpm test` to let jsdom provide local storage.
- `pnpm` 10.x. The lockfile records the package manager version used for this app.

## Install

```bash
pnpm install --frozen-lockfile
```

## Run

```bash
pnpm dev
```

Then open the local URL printed by Vite.

## Build

```bash
pnpm build
```

The build runs TypeScript first and then creates the production bundle in `dist/`.

## Test

```bash
pnpm test
pnpm exec playwright install chromium
pnpm build
pnpm test:e2e
```

`pnpm test` runs Vitest unit and integration tests for the game rules, turn flow, CPU behavior, settings, and app wiring.

`pnpm test:e2e` runs Playwright browser flows for the menu, settings persistence, player turns, busts, hot dice, win flow, 3D dice selection, canvas rendering, and roll animation.

## Architecture Notes

- Game rules live in pure TypeScript under `src/game/core`.
- CPU decision logic lives under `src/game/ai`.
- React DOM UI lives under `src/game/ui`.
- Three.js/R3F rendering lives under `src/game/render`.
- Settings and setup preferences persist through Zustand/localStorage stores under `src/game/store`.
- Dice outcomes come from logic RNG, not physics or rendered orientation.

## Game assets

The Web edition combines baked tavern views, 3D dice, animated effects and recorded audio assets. Keep the font licenses in `public/tavern` alongside the fonts. The runtime image contains the production site and a static Go server.

## Known Limitations

- The production bundle currently includes the Three.js/R3F game runtime in a large JavaScript chunk.
- Browser support has been validated through Chromium Playwright flows; broader browser/device QA remains a release task.
- The PWA supports Home Screen installation. Matches are single-player and are not saved between sessions.

## Spec Documents

Implementation source-of-truth documents live in `docs/`:

1. [00_PROJECT_CONTEXT.md](00_PROJECT_CONTEXT.md)
2. [01_PRODUCT_BRIEF.md](01_PRODUCT_BRIEF.md)
3. [02_GAME_RULES_AND_SCORING.md](02_GAME_RULES_AND_SCORING.md)
4. [03_TECHNICAL_ARCHITECTURE.md](03_TECHNICAL_ARCHITECTURE.md)
5. [04_VISUAL_AND_ASSET_DIRECTION.md](04_VISUAL_AND_ASSET_DIRECTION.md)
6. [05_AI_OPPONENT_DESIGN.md](05_AI_OPPONENT_DESIGN.md)
7. [07_TESTING_AND_ACCEPTANCE.md](07_TESTING_AND_ACCEPTANCE.md)

## Raspberry Pi 5 and GitHub Container Registry

The Pi serves static files. Each browser runs the game locally. Use a 64-bit OS and Docker Compose v2 or newer. The root `compose.yaml` is self-contained.

### Publish

Push to `master` or run **Test and publish NoX Dice** on `master` in GitHub Actions. Pull requests targeting `master` only run checks. The workflow runs unit tests, builds the production image and runs Playwright against it via Compose. After verification it publishes `ghcr.io/mapherez/nox-dice:latest` and `ghcr.io/mapherez/nox-dice:sha-<full commit SHA>` for Linux ARM64 and AMD64. The build uses the repository's automatic GitHub token. The publish job needs permission to write packages.

### Install on the Pi

Wait for the first successful publication. If the package is private, run `docker login ghcr.io -u mapherez` as the user that runs Compose. At the password prompt enter a [classic personal access token with read:packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) from an account with package access. Keep credentials out of Compose and Git. Public packages allow anonymous pulls.

For a new installation with a public repository:

```sh
mkdir -p ~/nox-dice
cd ~/nox-dice
curl -fsSL https://raw.githubusercontent.com/mapherez/nox-dice/master/compose.yaml -o compose.yaml
docker compose up -d --wait
docker compose ps
curl -fsS http://127.0.0.1:8897/version.txt
```

For a private repository, download the root file from a signed-in GitHub session or copy it over SSH instead of using the public URL. If replacing the old Pi installation, back up its Compose file first. Replace it in the same project directory, keeping the project name and existing `.env` so Compose replaces the old service on the same port.

The default origin is `http://127.0.0.1:8897`. Keep your current Cloudflare route. If the tunnel runs elsewhere, preserve the bind address it can reach. Optional settings in a local `.env`:

```dotenv
NOX_BIND=127.0.0.1
NOX_PORT=8897
NOX_DICE_TAG=latest
```

### Update and roll back

Run `docker compose up -d --wait` in the same directory after a successful publication. Compose pulls the selected tag every time and chooses the host architecture. A running service does not auto-update on push. Check the commit at `/version.txt`. To roll back, set `NOX_DICE_TAG=sha-<full previous commit SHA>` in `.env` and run the same command. Restore `latest` to follow future builds.

Use the HTTPS game URL on iPhone. Choose **Settings → Install App** for Home Screen instructions. If the game was previously served by the Unreal loader, allow the old worker to retire and reload once.
