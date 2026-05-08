# 04 — Visual and Asset Direction

## Visual target

**3D modern dark fantasy pixel art**

This means:

- 3D dice and table scene.
- Dark fantasy materials and lighting.
- Pixel-art inspired textures and post-processing.
- Modern readable UI.
- Not retro-flat 2D pixel art.
- Not realistic casino visuals.

## Scene concept

The core game takes place on a cursed tavern table.

Elements:

- Dark wooden table with scratches, ash, blood-red wax stains, and engraved runes.
- Obsidian or bone dice with glowing engraved pips/runes.
- Candlelight and dim ambient fog.
- Slight magical glow around scoring/selected dice.
- Background silhouettes: tavern walls, bottles, skulls, hanging charms, chains, blurred fantasy props.

## Camera

Use a fixed cinematic camera.

Recommended approach:

- 3D perspective camera, slightly top-down.
- Dice table centered.
- UI overlay around the table.
- Camera should not require user control.
- Optional idle camera drift only if it does not harm clarity.

Alternative fallback:

- Orthographic/isometric camera if readability is better.

## Pixel-art treatment

The style should read as premium dark fantasy pixel art while still being 3D.

Possible implementation techniques:

- Low-poly geometry.
- Pixelated textures with nearest-neighbor filtering.
- Limited color ramps.
- Pixelation post-process pass.
- Hard-edged shadows.
- Slight bloom on rune glows.
- Subtle dithering overlay.

Do not overdo post-processing if it harms dice readability.

## Color direction

Core palette:

- near-black charcoal
- deep brown wood
- desaturated purple shadows
- dark crimson accents
- muted gold highlights
- pale bone dice option
- cyan/blue cursed rune glow option

Avoid bright casino colors.

## UI direction

UI should be readable before decorative.

Style:

- dark glass panels
- carved metal/stone borders
- subtle pixel bevels
- glowing active states
- crisp typography
- clear score hierarchy

Recommended UI areas:

- Top left: player score.
- Top right: CPU score.
- Center/top or side: target score.
- Bottom center: action buttons.
- Bottom/side: current turn score and message.
- Modal overlays for rules/settings.

## Animations

Required animations:

- Dice roll/tumble animation.
- Dice landing impact.
- Scoring dice glow pulse.
- Selected dice lift/slide/set-aside.
- Bust effect: dark smoke, red flash, or shatter-like pulse.
- Bank effect: points fly from turn score to player total.
- Hot dice effect: all dice ignite/glow and reset to six dice.
- CPU thinking delay with subtle indicator.
- Win/loss overlay animation.

Animation should feel polished but not slow.

## Audio direction

Initial implementation can use placeholder sounds, but architecture must support:

- dice roll sound
- dice impact sound
- scoring chime
- selection click
- bank sound
- bust sound
- hot dice sound
- dark ambient music loop

Volume controls must exist in settings.

## Dice readability

This is critical.

Every die face must be readable at a glance.

Rules:

- Pips/runes must have high contrast.
- Selected state must not obscure face value.
- Dice cannot roll off-screen.
- Dice cannot overlap so heavily that outcomes are unreadable.
- UI should also display current roll values if visual readability fails.

## Asset strategy

Milestone 1 may use generated/procedural placeholder assets, but they must still follow the final visual direction.

Asset generation prompts must be saved under `.prompts/` so future assets remain consistent.

## Minimum visual bar for first playable

The game should not look like a blank Three.js demo.

Minimum acceptable first playable:

- Thematic table.
- Styled dice.
- Dark fantasy lighting.
- Pixelation or pixel-texture treatment.
- Polished UI overlay.
- Core animations.
