# 03 — Web architecture

## Game and interface

- Vite builds the React and TypeScript app from `src/app/main.tsx`. Tailwind and the styles under `src/styles` supply the interface.
- The reducer and turn machine in `src/game/core` resolve actions and scoring. The CPU in `src/game/ai` uses the same rules. The rules tutorial calls the same scoring functions.
- React owns the match state. Zustand stores settings and setup choices in local storage.
- React Three Fiber renders the shared GLB die over the tavern captures. GameCanvas animates results that the game logic has already chosen. The portrait layout projects both meshes and touch targets.
- Web Audio loads the music and effects from `public/tavern`. See the visual direction document for the camera and music cues.

## Delivery

The root Dockerfile builds the client and cross-compiles `server/main.go`. The server delivers static files from `/site` on port 8080. See the [development guide](DEVELOPMENT.md) for CI and Compose.

Keep `public/sw.js` and `public/wasm-cache.json` while clients may still have the former Unreal loader cached on the same origin. They retire the old cache. The PWA uses the Web App Manifest for standalone launch.

## Dependency rules

- Keep dependencies minimal.
- Do not add a dependency unless it solves a clear problem.
- Prefer official/stable packages.
- Commit the lockfile.
- Do not manually guess package versions in docs. Install current stable versions and let the lockfile pin them.

## Error handling

The game must never enter an unrecoverable state from invalid player interaction.

Examples:

- Clicking Bank before selecting dice should be disabled.
- Clicking Roll during dice animation should be disabled.
- Selecting a non-scoring die should be allowed visually, but confirmation must reject invalid selection with a clear message; alternatively, non-scoring dice can be visibly unselectable. Choose one approach and keep it consistent.

Recommended UX: allow selecting any active die, but validate on Confirm. Invalid selected dice glow red and the message explains why.
