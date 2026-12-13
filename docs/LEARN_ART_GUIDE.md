# Learn page background art guide

Twenty illustrations, two per unit, floating beside the lesson path. They follow `docs/HERM_STYLE.md` exactly. If a brief here ever conflicts with that file, that file wins.

## Format
- One scene per image. Herm plus one or two big props. Square-ish, about 4:3.
- Generate at 1600 x 1200 px. The app shows them about 250 px wide, so details must read when small.
- Background: a flat deep indigo (#2A2358) that matches the app, or a transparent cutout with the soft ground shadow kept. A transparent PNG or WebP is best.
- Export as WebP at 2x, under 120 KB each.
- File names: `assets/images/learn/unit-01-a.webp`, `unit-01-b.webp`, up to `unit-10-b.webp`.
- Sides alternate. Unit 1 scene A sits on the left, scene B on the right, then Unit 2 flips. Keep Herm facing into the page, towards the path.
- Leave breathing room on the side next to the path. Nothing important in the inner 15 percent.

## Composition rules
- Herm takes about 40 to 55 percent of the image height. Props can be bigger than him.
- One clear idea per image, readable in one second.
- Strong, readable silhouette. A big, simple pose beats a busy one.
- A checkerboard floor patch, a block, or a soft shadow grounds him. Do not float him unless the scene calls for it.
- Small decoration only: a few four-point sparkles, a crescent moon, a cloud. No scenery that fights the lesson cards.
- Mix the moods across the set. No two neighbours with the same face.

## Prompt template

> [Reusable prompt block from HERM_STYLE.md]. Scene: [scene brief]. Mood: [mood]. Composition: single illustration, 4:3, Herm about half the height, generous empty space on the [left or right] side, soft oval shadow, no text.

## The twenty scenes

| # | Unit | Scene brief | Mood |
|---|---|---|---|
| 1A | 1 Meet the board | Herm waves with one arm beside a small checkerboard floor that rises like a stage. A cloud and two sparkles above. | Excited |
| 1B | 1 Meet the board | Herm plants a small banner on top of three stacked wide steps, a crescent moon behind. | Proud |
| 2A | 2 Rooks and bishops | Herm leans between a big rook tower and a tall bishop, winking at the viewer. | Wink |
| 2B | 2 Rooks and bishops | Herm climbs a ladder leaning on a rook-shaped castle tower with a flag on top, moon behind. | Determined |
| 3A | 3 Queen and king | Herm stands tiny, looking up at a tall queen and a tall king beside him. | Surprised |
| 3B | 3 Queen and king | Herm pops up with both arms raised out of an oversized crown lying on the ground, sparkles around. | Excited |
| 4A | 4 Knights and pawns | Herm stands next to a big knight piece and a small pawn, one hand resting on the knight. | Happy |
| 4B | 4 Knights and pawns | Herm rides a big knight piece mid-jump, speed lines behind, a short trail of dust puffs. | Shouting with joy |
| 5A | 5 Capturing and value | A balance scale with a pawn on one side and a knight on the other. Herm stands beside it with a hand on his chin. | Smug |
| 5B | 5 Capturing and value | Herm sits on top of a tall stack of coins with a tiny pawn and knight on his sides. | Smug |
| 6A | 6 Check and mate | A big king piece with three little alert marks above it. Herm hides half behind the base, peeking out. | Worried |
| 6B | 6 Check and mate | A giant king towers behind. Herm crouches behind a round shield. | Worried |
| 7A | 7 Special moves | A king and a rook with curved swap arrows over and under them, as in castling. Herm points at the arrows. | Happy |
| 7B | 7 Special moves | A staircase of rising blocks, a pawn on the first step, Herm leaping up it toward a crown. | Excited |
| 8A | 8 First checkmates | A toppled king lies on its side. Herm stands beside it with a small flag in hand, chest out. | Proud |
| 8B | 8 First checkmates | Herm holds a trophy cup high with both arms, confetti falling, soft floor shadow. | Excited |
| 9A | 9 Tactics starter | Herm holds a big magnifying glass over a fork-shaped mark on a tiny board. | Surprised |
| 9B | 9 Tactics starter | A glowing lightbulb above Herm, a fork symbol, and a king and a rook in the back. | Wink |
| 10A | 10 Your first match | Herm stands next to a two-sided chess clock with a small flag above it, ready to start. | Determined |
| 10B | 10 Your first match | Herm hangs bunting between two posts above a big knight piece, standing on the checkerboard. | Happy |

## Delivery checklist
- 20 files named as above, all passing the checks in `HERM_STYLE.md`.
- Set viewed together: same outline weight, same shading depth, same eye style.
- Replace the vector scenes in `src/components/art/UnitArt.tsx` with an image component once the files exist. Keep the slow float and scroll parallax already there.
