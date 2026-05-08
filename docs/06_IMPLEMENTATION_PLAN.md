# 06 — Implementation Plan

## Implementation approach

Codex must implement the project in milestones.

Do not implement the full game in one uncontrolled pass.

Each milestone must:

1. Build successfully.
2. Run tests successfully.
3. Update docs if decisions change.
4. Avoid starting the next milestone without instruction.

## Milestone 0 — Project setup

Goal: create the base project with tooling and architecture skeleton.

Tasks:

- Create Vite + React + TypeScript project.
- Add Tailwind CSS v4.
- Add Three.js/R3F/Drei.
- Add react-three-rapier.
- Add Zustand.
- Add Vitest.
- Add Playwright.
- Create proposed source folder structure.
- Add strict TypeScript config.
- Add lint/format setup if appropriate.
- Add placeholder main menu.
- Add placeholder game screen.
- Add `AGENTS.md` to repo root.

Done when:

- `pnpm install` works.
- `pnpm dev` starts the app.
- `pnpm build` succeeds.
- `pnpm test` succeeds.
- `pnpm test:e2e` has at least one smoke test.

## Milestone 1 — Pure game rules engine

Goal: implement rules without UI complexity.

Tasks:

- Implement core types.
- Implement dice RNG wrapper.
- Implement `rollDice`.
- Implement scoring engine.
- Implement valid selection detection.
- Implement bust detection.
- Implement hot dice detection.
- Implement turn state transitions.
- Implement win condition.
- Add exhaustive unit tests for scoring and turn logic.

Done when:

- All examples in `02_GAME_RULES_AND_SCORING.md` pass tests.
- Invalid selections are rejected.
- Hot dice behavior is tested.
- Banking win condition is tested.

## Milestone 2 — Playable 2D/DOM logic prototype

Goal: make the rules playable before polishing 3D.

Tasks:

- Build simple UI using DOM components.
- Display roll results as simple dice buttons/text.
- Allow selecting dice.
- Allow confirming selection.
- Allow banking.
- Allow rolling again.
- Display busts.
- Display hot dice.
- Display win/loss.
- Add basic CPU using Easy difficulty.

Done when:

- A full game can be played without 3D.
- State transitions are stable.
- Playwright can complete a simple game flow using deterministic RNG/test mode.

## Milestone 3 — 3D dice table scene

Goal: introduce the 3D presentation without changing game rules.

Tasks:

- Create R3F canvas.
- Create cursed tavern dice table scene.
- Create dice meshes.
- Animate dice rolls to predetermined outcomes.
- Allow clicking dice in the 3D scene.
- Reflect selected/locked dice visually.
- Keep DOM fallback/debug roll display during development.

Done when:

- Dice roll animation is visible.
- Dice final faces match game state.
- Dice selection works through 3D objects.
- Game remains playable.
- No scoring logic moves into render components.

## Milestone 4 — CPU difficulties

Goal: implement Easy, Normal, Hard CPU fairly.

Tasks:

- Implement difficulty configs.
- Implement valid scoring subset generation.
- Implement CPU selection strategy.
- Implement CPU bank/roll decision engine.
- Add risk model.
- Add unit tests for CPU legality.
- Add deterministic test cases for each difficulty.

Done when:

- CPU never selects invalid dice.
- CPU never cheats.
- Easy is clearly easier than Normal.
- Hard makes stronger decisions without rigged rolls.

## Milestone 5 — Visual polish pass

Goal: raise the visual quality to the requested style.

Tasks:

- Add dark fantasy pixel-art materials/textures.
- Add lighting rig.
- Add selected/scoring/bust/hot dice effects.
- Add polished score panels and action buttons.
- Add menu/rules/settings modals.
- Add animated point transfer.
- Add win/loss screen.
- Add responsive layout basics.

Done when:

- Game no longer looks like a dev prototype.
- Style matches `3D modern dark fantasy pixel art`.
- UI is clear and readable.
- Animations improve feel without slowing play too much.

## Milestone 6 — Audio and UX

Goal: add feedback and improve usability.

Tasks:

- Add dice roll sound.
- Add dice impact sound.
- Add scoring selection sound.
- Add bank/bust/hot dice sounds.
- Add ambient music loop.
- Add settings persistence.
- Add reduced motion support.
- Add animation speed setting.

Done when:

- Audio can be controlled.
- Reduced motion works.
- Game remains playable with sound off.

## Milestone 7 — Final QA and release prep

Goal: stabilize the prototype.

Tasks:

- Run full unit test suite.
- Run Playwright flows.
- Fix visual bugs.
- Check browser performance.
- Add README with run/build/test commands.
- Add credits for generated/placeholder assets.
- Create production build.

Done when:

- Build passes.
- Tests pass.
- Game is playable start-to-finish.
- Known limitations are documented.
