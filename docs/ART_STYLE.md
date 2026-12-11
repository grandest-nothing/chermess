# Art Style

The Chermess look is flat-vector, rounded, and friendly. It applies to every screen, icon, character and piece. The master generation prompt lives in docs/ASSET_PROMPT.md.

## Rules
- Flat solid colors with at most one soft shade tone per shape
- No glossy or realistic rendering, no heavy textures
- Round, simple geometric shapes with few details
- Faces are minimal: big round eyes, no mouth with teeth
- Small marks for emotion: sparkles, question and exclamation marks
- Chunky buttons with a visible bottom edge for depth
- Subtle diamond-pattern backgrounds in deep violet
- Everything that moves in the app has animated states. See docs/PIECE_ANIMATION.md.

## Palette
Deep purple #160D30, surface purple #36216A, violet #7C4DFF, lavender #B79CFF, teal flame #3EE0D0, magenta #E04CC8, gold #FFBE3C, cream #F4EEE1, ink #120A22. Tokens live in src/theme/colors.ts.

## Board and pieces
- Flat two-tone board: light squares #4C328E, dark squares #281854, no borders between squares
- Pieces are chunky, rounded, flat shapes with a soft ground shadow and one small highlight
- Light set: pale lavender fill #E4DEFC, one lower shade tone #BAB0E8
- Dark set: dark grey fill #545064 with a lighter grey-lavender outline #9E9AB4
- Piece family: pawn with round head and collar, rook with crenellated crown and oval opening, bishop as a rounded drop with a diagonal notch, knight as a horse head in profile with ear, mane highlight, eye and nostril, queen with a spiked crown and ball tips, king with a wide flat crown, a band, and a cross on top
- Piece source of truth: src/assets/pieces/pieceData.ts. Run npm run export:svgs to regenerate the SVG files.

## Herm
Herm is an original character. Big egg-shaped dark indigo helmet head with a side panel line and a small knight-ear crest, cream face opening with one big round eye, a wavy violet-to-magenta flame plume, slim dark purple body, tiny hands, chunky violet feet, a scalloped flame collar and a small flame tail. See docs/HERM.md.

## Screens
Home path: unit banner, winding path with chunky round nodes, chest at the end, bottom navigation. Lesson: progress bar, concept tag, mascot bubble, board, hint and check buttons. Rewards: level-up scene with Herm evolving.
