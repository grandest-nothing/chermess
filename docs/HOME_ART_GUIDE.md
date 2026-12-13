# Home page background art guide

One big, quiet Herm illustration sits behind the Home cards, in the empty space between the two squares and the two buttons. It follows `docs/HERM_STYLE.md` exactly.

## Format
- Portrait, 3:4. Generate at 1500 x 2000 px.
- Transparent PNG or WebP with the soft ground shadow kept. A flat #2A2358 background is the fallback.
- Herm and his checkerboard floor sit in the lower 60 percent of the image. The top 40 percent stays nearly empty, because the cards cover it.
- Shown at about 85 percent of the screen width, anchored above the buttons, at 50 to 60 percent opacity, floating slowly up and down by a few pixels.
- Files: `assets/images/home/home-idle.webp` plus the variants below.

## Composition rules
- Calm and low contrast. The background must never compete with the cards and buttons on top of it.
- One Herm, one prop at most, one patch of checkerboard floor in perspective.
- Keep the face and crest in the middle third. Cards will overlap the plume, which is fine.
- No text, no UI-like shapes, no second hue.

## Prompt template

> [Reusable prompt block from HERM_STYLE.md]. Scene: [scene brief]. Composition: portrait 3:4, Herm about 45 percent of the image height in the lower part, perspective checkerboard floor under him, top of the image almost empty, calm and low contrast, no text.

## Variants

| File | When it shows | Scene brief | Mood |
|---|---|---|---|
| home-idle | Default | Herm sits on a small block on the checkerboard, chin on one hand, holding a knight piece in the other, legs swinging. | Happy |
| home-streak | Streak of 7 or more days | Herm stands with arms wide and a small fallen rook beside him, sparkles around his plume. | Excited |
| home-proud | After finishing the daily goal | Herm holds a small trophy and a flag, chest out. | Proud |
| home-night | After 9 pm | Herm yawns beside a small crescent-moon lamp, plume drooping, a pawn used as a pillow. | Sleepy |
| home-missed | Missed a day | Herm sits on the board edge, hugging his knees, a single sweat drop, looking up hopefully. | Worried |
| home-levelup | On a level-up | Herm leaps with a glowing helmet edge and a burst of four-point sparkles, a ring of floating small pieces. | Excited |

Start with `home-idle`, `home-streak` and `home-night`. The rest can follow.

## Delivery checklist
- Passes the checks in `HERM_STYLE.md`.
- Looks calm at 50 percent opacity behind real cards.
- No important detail in the top 40 percent.
- Then replace the vector `HermBackdrop` in `src/components/art/HermBackdrop.tsx` with the image, keeping the slow float.
