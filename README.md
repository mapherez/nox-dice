# NoX Dice

NoX Dice is a browser-first PvE dice game with a 3D modern dark fantasy pixel-art presentation. The player competes against a fair CPU opponent in a Farkle-like risk/reward ruleset using the exact scoring rules in `docs/02_GAME_RULES_AND_SCORING.md`.

## Current Prototype

- PvE only: human player vs CPU.
- Difficulty presets: Easy, Normal, Hard.
- Target score presets: 2000, 3000, 5000, plus custom values.
- Hot dice enabled.
- Partial scoring selection enabled.
- 3D dice table with deterministic logic rolls and visual-only animation.
- Rules, settings, audio controls, animation speed, and reduced motion support.

## Requirements

- Node.js compatible with the checked-in Vite/React toolchain.
- `pnpm` 10.x. The lockfile records the package manager version used for this prototype.

## Install

```bash
pnpm install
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

## Asset And Audio Credits

- Current table, dice, rune, candle, and UI visuals are procedural placeholder assets implemented in code.
- Current sound effects and ambient music are synthesized with the browser Web Audio API.
- No third-party art, model, texture, or audio assets are bundled in the prototype.
- Reusable generated-asset prompt direction is stored in `.prompts/ASSET_PROMPTS.md` for future production assets.

## Known Limitations

- The production bundle currently includes the Three.js/R3F game runtime in a large JavaScript chunk. This is acceptable for the prototype, but release hardening should split the 3D game route/runtime into smaller chunks.
- Visual assets are procedural placeholders rather than final hand-authored or generated production assets.
- Audio is synthesized placeholder feedback, not final mixed game audio.
- Browser support has been validated through Chromium Playwright flows; broader browser/device QA remains a release task.
- There is no save game, account system, multiplayer, campaign mode, leaderboard, monetization, or mobile app packaging.

## Spec Documents

Implementation source-of-truth documents live in `docs/`:

1. `docs/00_PROJECT_CONTEXT.md`
2. `docs/01_PRODUCT_BRIEF.md`
3. `docs/02_GAME_RULES_AND_SCORING.md`
4. `docs/03_TECHNICAL_ARCHITECTURE.md`
5. `docs/04_VISUAL_AND_ASSET_DIRECTION.md`
6. `docs/05_AI_OPPONENT_DESIGN.md`
7. `docs/06_IMPLEMENTATION_PLAN.md`
8. `docs/07_TESTING_AND_ACCEPTANCE.md`
