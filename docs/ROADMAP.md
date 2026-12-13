# Roadmap

Status (Dec 2026): Phases 0-3 playable on the web preview. Section 1 content done (100 nodes). Play vs computer done (10 bots, adaptive). Accounts: client ready, backend pending (docs/ACCOUNTS.md).

Each phase ends with something you can open and test on the Vercel preview.

## Phase 0: Foundation
- Expo + Expo Router + TypeScript scaffold (this commit)
- Warm RPG theme tokens
- Vercel web deploy (export to dist)
- CI: typecheck on every push

## Phase 1: Board and rules
- Themed board component (touch and drag, legal-move highlights)
- chess.js integration, move validation, FEN loading
- Piece art set (placeholder first, final art later)

## Phase 2: Learning path
- Path screen: sections, units, round lesson nodes, chest rewards
- Lesson player: progress bar, Herm bubble, hint, undo
- Exercise types: bestCapture, moveToSquare, multipleChoice, spotBlunder
- Unit tests that gate the next unit, review lessons for missed concepts
- First 3 sections of content as data files

## Phase 3: Progression and Herm
- XP, levels, streaks, currency, energy
- Herm evolution by level, level-up scenes
- Local persistence

## Phase 4: Accounts and backend
- Auth, profiles, cloud progress sync

## Phase 5: Player vs player
- Matchmaking, live games, clocks, resign and draw
- Glicko-2 ratings per time control, placement from lesson tests
- Anti-abuse: rating deviation floors, rematch limits

## Phase 6: Native polish
- Haptics, sound, animation pass, offline lessons
- Push notifications in Herm voice
- Accessibility and localization (English, Portuguese)

## Phase 7: Store release
- Android: signed build, Play Console, closed test, production
- iOS: signing, App Store Connect, TestFlight, review
- Privacy policy, support page, store listing assets

## Phase 8: Later
- Herm customization, cosmetics, seasonal events, friends and clubs
