# Runtime Assets

NoX Dice currently uses procedural Three.js geometry/materials and synthesized Web Audio.
These folders are reserved for future production assets:

- `audio/` - final mixed dice, UI, event, and ambient audio files.
- `models/` - optimized GLB or glTF props if procedural scene assets are replaced.
- `textures/` - small nearest-neighbor table, dice, decal, or UI textures.
- `ui/` - exported UI panels, icons, or frame textures if the CSS-only UI is replaced.

Use `.prompts/ASSET_PROMPTS.md` as the source of truth before generating or importing assets.
Keep assets browser-friendly and preserve dice readability from the fixed game camera.
