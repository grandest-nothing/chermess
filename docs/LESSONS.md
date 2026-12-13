# Lesson content

Section 1 lives in `src/content/section1/unit01.ts` ... `unit10.ts`: 10 units x 10 nodes (9 lessons + 1 unit test), 521 exercises.

## Model (`src/content/types.ts`, helpers in `src/content/build.ts`)
- `info(title, text, fen?, marks?)`: Herm explains, optional board.
- `tap(prompt, squares, hint, fen)`: tap a correct square.
- `reach(prompt, fen, from, hint)`: tap every square a piece can reach.
- `choice(prompt, options, answer, hint)`: multiple choice, optional `verify` against the rules.
- `mv(prompt, fen, goal, hint, then?)`: make a move; `then` adds the opponent's reply and a follow-up move.
- `play(prompt, fen, goal, bot)`: play a position or full game against a bot until the goal (mate, result).
- `F('Ke1 Qd1 ke8', turn, castling, ep)` builds a FEN from a piece list (lowercase = black).

## Rules in the player (`app/lesson/[node].tsx`)
- Lessons: unlimited tries, mistakes lower accuracy. XP only the first time.
- Unit tests: 3 hearts. Passing the test opens every lesson of that unit (test-out). XP values in `src/config/xp.ts`.
- Replays give no XP.

## Checker
`npm run check:lessons` validates every exercise with the rules engine (legal FENs, kings not in check, answers correct, goals reachable). `npm run check:lessons:deep` also lets the engine play the `play` exercises.
