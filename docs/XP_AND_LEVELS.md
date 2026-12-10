# XP and Levels

## Levels
- Levels 1 to 75.
- Going from level n to n+1 costs 100 x 1.02^(n-1) XP, rounded. The first test (100 XP) gives the first level.
- Reaching level 75 takes about 16,650 XP in total.
- At level 75 the player earns the Hermes badge. The badge replaces the level number. There are no more levels, but XP keeps counting forever.

## XP sources
| Source | XP |
|---|---|
| Lesson | 6 |
| Unit test | 100 |
| PvP win | 40 to 120, base 80 plus a tenth of the rating gap in your favor |
| PvP draw | 10 |
| PvP loss | -20 to -80, base -50, softer against stronger opponents |

## Rules
- PvP XP losses apply only from level 10 up.
- Losses never drop XP below the start of the current level. Herm never devolves.
- Hermes badge holders can lose XP but never below the badge threshold.
- The full path (900 lessons, 100 tests) gives about 15,400 XP, so about 1,250 XP must come from PvP. The Hermes badge needs real games.

Implementation: src/config/xp.ts
