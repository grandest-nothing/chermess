# Sound

## Move sounds
Three wooden-board sounds, generated in code so no audio files are needed (src/lib/wood.ts):

| Sound | When | Character |
|---|---|---|
| place | A piece lands on its square | Short, dry wooden knock |
| capture | A piece is taken | Heavier knock with a second, softer tap |
| lift | A piece is selected | Light, high tick |

The place and capture sounds are played 170 ms after the move starts, so they line up with the piece arriving on the square.

## How it plays
- Web: sounds are built once as WAV blobs and played with the browser audio element. Browsers only allow audio after a tap, which the first move always is.
- iOS and Android: sounds are written to the cache folder and played with expo-audio. This needs expo-audio and expo-file-system installed. Without them the game runs silently.
- Each sound has a small pool of players so fast moves never cut each other off.
- src/lib/sound.ts exposes playSound and setSoundEnabled. The play screen has a Sound on / off toggle.

## Setup for phones
```bash
npx expo install expo-audio expo-file-system
```
Commit package.json and package-lock.json afterwards.

## Later
Check, checkmate, promotion and level-up sounds, a haptics pairing, a settings screen for volume, and optional recorded wood samples to replace the generated ones.
