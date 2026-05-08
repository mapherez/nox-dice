# 08 — Codex Execution Prompts

Use these prompts with Codex. Do not ask Codex to implement the whole game at once.

## Initial repository prompt

```txt
You are implementing NoX Dice, a browser-first 3D modern dark fantasy pixel-art dice game.

Before writing code, read every Markdown spec in this repository, especially:
- README.md
- 00_PROJECT_CONTEXT.md
- 01_PRODUCT_BRIEF.md
- 02_GAME_RULES_AND_SCORING.md
- 03_TECHNICAL_ARCHITECTURE.md
- 04_VISUAL_AND_ASSET_DIRECTION.md
- 05_AI_OPPONENT_DESIGN.md
- 06_IMPLEMENTATION_PLAN.md
- 07_TESTING_AND_ACCEPTANCE.md
- AGENTS.md

Do not make gameplay assumptions beyond the specs.
Do not implement PvP.
Do not implement extra Farkle scoring variants.
Do not move scoring rules into UI/render code.

Start with Milestone 0 only.
After finishing Milestone 0:
- run build/tests
- fix errors
- summarize exactly what changed
- list any unresolved issues
- stop before Milestone 1
```

## Milestone 0 prompt

```txt
Implement Milestone 0 from 06_IMPLEMENTATION_PLAN.md.

Create the project foundation using:
- Vite
- React
- TypeScript strict mode
- Tailwind CSS v4
- Three.js through @react-three/fiber
- @react-three/drei
- @react-three/rapier
- Zustand
- Vitest
- Playwright
- pnpm

Create the proposed source structure.
Add a placeholder main menu and placeholder game screen.
Add minimal tests and a Playwright smoke test.

Do not implement the rules engine yet beyond placeholders.
Run:
- pnpm build
- pnpm test
- pnpm test:e2e

Fix all errors before stopping.
```

## Milestone 1 prompt

```txt
Implement Milestone 1 from 06_IMPLEMENTATION_PLAN.md.

Focus only on pure TypeScript game logic:
- core types
- rollDice
- scoring engine
- valid selection detection
- bust detection
- hot dice detection
- banking
- turn transitions
- win condition

Use 02_GAME_RULES_AND_SCORING.md as the source of truth.
Add exhaustive Vitest tests matching 07_TESTING_AND_ACCEPTANCE.md.

Do not implement 3D rendering in this milestone.
Do not implement CPU yet except placeholders if needed.
Do not add extra scoring rules.

Run tests and fix all failures.
```

## Milestone 2 prompt

```txt
Implement Milestone 2 from 06_IMPLEMENTATION_PLAN.md.

Create a playable DOM-based prototype using the existing rules engine.
The goal is to validate the full player turn loop before adding 3D.

Requirements:
- Start game from menu
- Select target score and difficulty
- Display player/CPU scores
- Display current roll as dice buttons/text
- Allow selecting dice
- Confirm valid scoring selection
- Bank turn score
- Roll remaining dice
- Handle bust
- Handle hot dice
- Show win/loss
- Add simple Easy CPU behavior only

Keep logic in core modules. UI must call actions/selectors, not duplicate rules.
Add Playwright tests for player turn, bust, hot dice, and low-target game win.
```

## Milestone 3 prompt

```txt
Implement Milestone 3 from 06_IMPLEMENTATION_PLAN.md.

Add the 3D dice table scene using React Three Fiber.

Requirements:
- Keep all game logic unchanged.
- Dice outcomes come from the game state, not physics orientation.
- Animate dice rolls to predetermined final faces.
- Show a cursed tavern/dark fantasy table scene.
- Make dice clickable/selectable in 3D.
- Selected dice must visually lift/glow.
- Locked/scored dice must be visually distinct.
- Preserve DOM/debug roll visibility if useful during development.

Do not implement major visual polish beyond the required scene and dice interactions.
Run build/tests/E2E and fix errors.
```

## Milestone 4 prompt

```txt
Implement Milestone 4 from 06_IMPLEMENTATION_PLAN.md.

Add all CPU difficulties:
- Easy
- Normal
- Hard

Follow 05_AI_OPPONENT_DESIGN.md exactly.
The CPU must be fair and must never cheat.

Implement:
- difficulty config
- valid scoring subset generation
- risk model
- CPU selection strategy
- CPU bank/roll decision engine
- deterministic unit tests proving CPU decisions are legal

Make CPU turns visible and understandable to the player.
Run tests and fix all failures.
```

## Milestone 5 prompt

```txt
Implement Milestone 5 from 06_IMPLEMENTATION_PLAN.md.

Focus on visual polish and game feel.
Follow 04_VISUAL_AND_ASSET_DIRECTION.md.

Requirements:
- Dark fantasy 3D pixel-art table scene
- Improved dice materials and readability
- Thematic UI panels/buttons/modals
- Dice selection glow
- Scoring dice pulse
- Bust effect
- Bank points transfer animation
- Hot dice effect
- Win/loss overlay
- Responsive desktop layout

If using ImageGen or generated assets, save reusable prompts under .prompts/.
Do not change gameplay rules unless a bug is found and documented.
```

## Milestone 6 prompt

```txt
Implement Milestone 6 from 06_IMPLEMENTATION_PLAN.md.

Add audio and UX settings:
- Music volume
- SFX volume
- Animation speed
- Reduced motion
- localStorage persistence

Add placeholder or generated sounds if no final assets exist.
Ensure the game is playable with sound disabled.
Run tests/build and fix errors.
```

## Milestone 7 prompt

```txt
Implement Milestone 7 from 06_IMPLEMENTATION_PLAN.md.

Perform final QA and release prep:
- Full test suite
- Playwright flows
- Production build
- README run/build/test instructions
- Known limitations section
- Credits/asset notes
- Performance pass
- Browser sanity check

Fix all blocking issues.
Do not add new features during release prep.
```

## Bug-fix prompt template

```txt
A bug was found:

[DESCRIBE BUG]

Expected behavior:
[DESCRIBE EXPECTED]

Actual behavior:
[DESCRIBE ACTUAL]

Please:
1. Reproduce the bug if possible.
2. Identify the root cause.
3. Fix the smallest responsible area.
4. Add or update tests to prevent regression.
5. Run build/tests.
6. Summarize the fix.

Do not refactor unrelated systems.
```

## Visual iteration prompt template

```txt
Update the visual direction for NoX Dice based on this feedback:

[DESCRIBE FEEDBACK]

Constraints:
- Keep the 3D modern dark fantasy pixel-art direction.
- Do not reduce dice readability.
- Do not change game rules.
- Prefer targeted changes over broad rewrites.
- Save/update any asset prompts under .prompts/.

After changes, run the app and inspect the result with Playwright if available.
```
