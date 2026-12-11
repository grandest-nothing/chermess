# Piece Assets and Animation

## Assets
- Source of truth: src/assets/pieces/pieceData.ts (six piece silhouettes, details, and palettes for both sides, 100 x 100 viewBox).
- Static SVG exports for design tools live in assets/pieces/svg as wP, wN, wB, wR, wQ, wK and the same for black. Each SVG has separate shadow and piece groups.
- In the app, pieces are drawn at runtime by src/components/pieces/PieceSvg.tsx, so colors always follow the palette.

## Palettes
- White: fill #E4DEFC, shade #BAB0E8, highlight #FFFFFF, details #968AD2
- Black: fill #545064, edge #9E9AB4, shade #3E3A4E, highlight #888498, details #282436

## Animation states (src/components/pieces/AnimatedPiece.tsx)

| State | Motion | Timing |
|---|---|---|
| idle | Slow breathing: scale Y 1.00 to 1.03, scale X 1.00 to 0.985 | 1.6 s loop |
| lift | Pops up 10 percent of its size, grows 12 percent, small wobble, shadow shrinks | spring, wobble 160 ms |
| landed | Squash and stretch on arrival: Y 0.82 and X 1.14 then spring back | 70 ms then spring |
| check | King trembles sideways with a slight tilt, repeating until the check ends | 120 ms per shake |
| captured | Trembles 4 times, then bursts: scales up 40 percent while fading out, and 12 shards fly outward | tremble 480 ms, burst 500 ms |

Shards use the piece colors plus teal flame, gold, magenta and lavender.

## Movement
Moving a piece between squares is handled by the board component: lift on press, glide to the target square with a short spring, then play landed. A capture plays captured on the taken piece while the capturing piece plays landed.

## Accessibility and feel
- Reduced motion: all loops stop, lift becomes a small static raise, and captured becomes a quick fade.
- Haptics: light tick on lift, medium on landed, heavy on captured and check.
- Sound: soft pop on lift, wooden tap on landed, shatter on captured, low pulse on check.

## Setup
Install the animation and SVG libraries with Expo so versions match the SDK:

```bash
npx expo install react-native-svg react-native-reanimated react-native-worklets
```

Then add the Reanimated babel plugin if the installer asks for it.

## Later
Lottie versions of Herm celebrations, and per-piece idle variants such as the knight tossing its head.
