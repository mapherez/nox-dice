# AGENTS.md — NoX Dice

## Project identity

You are working on **NoX Dice**, a browser-first PvE 3D dark fantasy pixel-art dice game.

The product owner wants a polished, playable game with clear specs and no low-quality assumptions.

## Source of truth

Before implementing or changing game behavior, read:

- `00_PROJECT_CONTEXT.md`
- `01_PRODUCT_BRIEF.md`
- `02_GAME_RULES_AND_SCORING.md`
- `03_TECHNICAL_ARCHITECTURE.md`
- `04_VISUAL_AND_ASSET_DIRECTION.md`
- `05_AI_OPPONENT_DESIGN.md`
- `06_IMPLEMENTATION_PLAN.md`
- `07_TESTING_AND_ACCEPTANCE.md`

## Non-negotiable constraints

- Browser-first.
- PvE only for initial version.
- No PvP until explicitly requested.
- Game name is `NoX Dice`.
- Visual style is `3D modern dark fantasy pixel art`.
- Rules are Farkle-like but exactly as specified.
- Do not add extra Farkle scoring variants.
- Hot dice are enabled.
- Partial scoring selection is allowed.
- CPU must be fair and must not cheat.
- Hard difficulty should be challenging through better decisions, not rigged rolls.

## Engineering rules

- Use TypeScript strict mode.
- Keep game logic pure and independent of React/Three.js.
- Do not duplicate scoring logic in UI components.
- Use tests for all scoring/turn rules.
- Keep rendering/animation separate from game state transitions.
- Dice outcomes are determined by logic RNG, not physics simulation.
- Physics/animation are visual only.
- Do not create giant files with mixed responsibilities.
- Prefer small modules with clear names.
- Keep dependencies minimal and justified.

## Visual rules

- Dice readability is critical.
- The visual direction must be dark fantasy, not casino/neon gambling.
- Pixel-art treatment should enhance style without harming clarity.
- Animations must feel polished but not slow.
- Add reduced motion support before final release.

## Testing rules

Before considering work done, run the relevant commands:

- `pnpm build`
- `pnpm test`
- `pnpm test:e2e` when browser flow changes

If tests fail, fix them before stopping unless the failure is documented as blocked by environment.

## Documentation rules

If implementation diverges from the specs, update the relevant Markdown file and explain why.

If a new assumption is required, stop and document the question instead of silently inventing behavior.

## Milestone discipline

Implement only the requested milestone.

Do not start future milestones without explicit instruction.

## Done means

A task is done only when:

- Code builds.
- Tests pass or failures are clearly documented.
- Behavior matches specs.
- UI state is understandable.
- No unrelated rewrites were introduced.
