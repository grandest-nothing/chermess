# Playing the computer

Engine: `src/lib/engine/search.ts` (0x88 move generator, alpha-beta with a time budget). Bots: `src/lib/engine/bot.ts`.

| Lvl | Name | ~Rating | Depth | Notes |
|---|---|---|---|---|
| 1 | Wobbly Pawn | 400 | 1 | lots of noise, 30% blunders |
| 2 | Sleepy Squire | 550 | 1 | grabs free pieces |
| 3 | Curious Bishop | 700 | 2 | |
| 4 | Lucky Knight | 850 | 2 | |
| 5 | Steady Rook | 1000 | 3 | |
| 6 | Clever Queen | 1150 | 3 | |
| 7 | Iron Tower | 1300 | 4 | |
| 8 | Shadow Knight | 1450 | 4 | no blunders |
| 9 | Grand Sorcerer | 1600 | 5 | no noise |
| 10 | Hermes' Mirror | 1750 | 6 | strongest |

## Picking the opponent
`botLevelFor(level, form, preference)` = `1 + floor((playerLevel - 1) / 4) + form + preference`, clamped 1..10.
- Player level comes from XP, so the bot gets stronger as you learn.
- `form` (-2..+3): two wins in a row +1, two losses in a row -1, draws reset the run.
- `preference` from Settings: Easier -2, Auto 0, Harder +2.

## Rewards
Win +10 XP, draw +4, loss 0. Resign counts as a loss. Pass-and-play gives no XP.

## Known limits
Runs on the JS main thread; deep levels can stutter on slow phones. Promotion auto-picks a queen.
