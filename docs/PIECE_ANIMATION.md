# Piece Assets and Animation

## Assets
- Source of truth: src/assets/pieces/pieceData.ts (six piece silhouettes, details, and palettes for both sides, 100 x 100 viewBox).
- Run npm run export:svgs to write static SVGs to assets/pieces/svg for design tools. Each SVG has separate shadow and piece groups.
- In the app, pieces are drawn at runtime by src/components/pieces/PieceSvg.tsx, so colors always follow the palette.

## Palettes
- White: fill #E4DEFC, shade #BAB0E8, highlight #FFFFFF, details #968AD2
- Black: fill #545064, edge #9E9AB4, shade #3E3A4E, highlight #888498, details #282436

## Motion principle
Pieces feel placed by a hand, not floating. No springs, no overshoot, no wobble. Every move uses short, decelerating timings.

## Animation states (src/components/pieces/AnimatedPiece.tsx)

| State | Motion | Timing |
|---|---|---|
| idle | Barely-there breathing: scale Y 1.00 to 1.02 | 1.8 s loop |
| lift | Quick clean raise: up 8 percent of its size, grows 6 percent, shadow shrinks | 90 ms, ease-out |
| move | Slide between squares with a decelerating glide, then stop dead on the square | 190 ms, ease-out cubic |
| landed | Firm tap: presses down 2.5 percent, squashes to 0.95 and widens to 1.03, then returns | 50 ms down, 90 ms back |
| check | King trembles sideways with a slight tilt, repeating until the check ends | 120 ms per shake |
| captured | Trembles 4 times, then bursts: scales up 40 percent while fading out, and 12 shards fly outward | tremble 480 ms, burst 500 ms |

Shards use the piece colors plus teal flame, gold, magenta and lavender.

## Movement
Moving a piece between squares is handled by src/components/board/PieceSprite.tsx. A capture plays captured on the taken piece while the capturing piece plays landed.

## Accessibility and feel
- Reduced motion: all loops stop, lift becomes a small static raise, and captured becomes a quick fade.
- Haptics: light tick on lift, medium on landed, heavy on captured and check.
- Sound: soft pop on lift, wooden tap on landed, shatter on captured, low pulse on check.

## Setup
Install the animation and SVG libraries with Expo so versions match the SDK:

```bash
npx expo install react-native-svg react-native-reanimated react-native-worklets
```

## Later
Lottie versions of Herm celebrations, and per-piece idle variants such as the knight tossing its head.
