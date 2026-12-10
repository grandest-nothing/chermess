# Architecture

## Decisions
- Expo (React Native) for a truly native feel on iOS and Android, with the same code exported to the web for Vercel previews.
- Expo Router for file-based navigation.
- Lessons are data (TypeScript now, JSON from the backend later) so content never needs a code change.
- Rules and legality come from chess.js. The server re-validates every PvP move.

## Layout
- app/ screens and routes
- src/theme/ design tokens
- src/content/ Herm, lesson types, lesson data
- src/components/ shared UI (planned)
- src/lib/ rating, storage, api clients (planned)

## Web deploy
vercel.json runs expo export for web and serves dist with an SPA rewrite.

## Ratings
Glicko-2 per time control. New players start at 1500 rating, 350 deviation, 0.06 volatility.
