# 04 — Visual and Asset Direction

## Current Web edition

The Web edition now follows the Unreal desktop art direction. This supersedes the earlier pixel-art treatment. The menu and table use tone-mapped WebP captures. Anchored layers animate candles and skull eyes. A single shared 156-triangle die from SourceArt/Web uses the Ivory, Relief_N and Enamel atlases. Only the green channel of Enamel drives pip emission. React Three Fiber renders on demand. Low, High and Max control the canvas pixel ratio independently of the HUD.

Menu music is Ash and Oak. Classic progresses through Candlewick, Wager, Black Rook and Last Call at 0%, 30%, 55% and 80% of the leading banked score. Endless stays on Candlewick. Music starts on interaction. Samples include Kenney Casino Audio and Impact Sounds and VSCO Community Edition (CC0). Font licences accompany the fonts in public/tavern.

### Landscape phones

TableLandscape.webp is a separate 2048 × 1024 render from Lvl_NoxDice. The mobile camera at (-86.4, 0, 69.6) uses a 68° horizontal field of view and −34.6° pitch. Books and candles moved out of the roll area for this capture only. Candle anchors use a 956 × 478 reference and the eye offsets use percentages of that same plate. Verify both at 956 × 440 with the score above 80% after changing the framing.

On small touch screens the in-match pause button groups Rules, Settings, History and Leave Match. The accessible die buttons cover the meshes and the Keep action includes the selected score. The lower row clears the home indicator. Tap Table to Roll is off by default and can be enabled in Settings for either phone orientation. This shortcut accepts short taps on empty table space during a legal roll.

### Portrait phone matches

Touch phones up to 540 × 1000 CSS pixels in portrait use TablePortrait.webp, a dedicated 1024 × 2048 Unreal capture. The camera sits at (-71, 0, 66) with pitch −47° and FOV 39°. Keep the image at 1:2. Flames and eye highlights follow the plate. The dice and their touch targets share the perspective projection in portraitLayout.ts. Keep the 4.55 × 3.92 field aligned with the canvas and leave the bottom gesture area clear. Rotation changes the presentation while the match continues.
