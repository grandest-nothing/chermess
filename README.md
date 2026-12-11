# Chermess

Learn chess one tiny step at a time, then play real people and climb the ranks. Guided by Herm, a small knight-in-training with big promotion dreams.

## Stack

- Expo SDK 58 (React Native) with Expo Router and TypeScript: one codebase for iOS, Android and web
- react-native-reanimated and react-native-svg for animated pieces
- chess.js for rules
- Web build deployed to Vercel for testing
- Supabase for accounts and matches (planned)

## First run

Node 22.13 or newer (or 24.3+) is required.

```bash
npm install
npx expo install --fix
npx expo-doctor@latest
npm run web
```

Commit the updated package.json and package-lock.json after `npx expo install --fix`, so every machine and Vercel install the same versions.

## Scripts

- `npm run web` starts the web dev server
- `npm run build:web` exports the static site to dist
- `npm run export:svgs` writes the 12 piece SVGs to assets/pieces/svg
- `npm run typecheck` runs TypeScript

## Docs

- docs/ROADMAP.md: build order
- docs/ARCHITECTURE.md: structure and decisions
- docs/CURRICULUM.md: 1,000 nodes in 10 sections
- docs/XP_AND_LEVELS.md: XP, levels, Hermes badge
- docs/HERM.md: mascot character and evolution
- docs/VOICE.md: voice and tone guide
- docs/ART_STYLE.md and docs/ASSET_PROMPT.md: visual style and generation prompt
- docs/PIECE_ANIMATION.md: animated pieces
- docs/DEPLOY.md: Vercel deployment
