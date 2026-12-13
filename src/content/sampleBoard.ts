// Sample leaderboard names until online play exists. The player's own row is added from real progress.
// XP values are on the same x10 scale as the real game.
export type Player = { name: string; xp: number; you?: boolean };

export const weekly: Player[] = [
  { name: 'Rooklift', xp: 18400 },
  { name: 'Quietbishop', xp: 16250 },
  { name: 'Pawnsalot', xp: 14100 },
  { name: 'Mara K', xp: 11900 },
  { name: 'Tempo', xp: 10150 },
  { name: 'Gambit Gus', xp: 7600 },
  { name: 'Nova', xp: 4800 },
  { name: 'Castle Kid', xp: 3300 },
  { name: 'Zed', xp: 2100 },
];

export const allTime: Player[] = [
  { name: 'Quietbishop', xp: 184200 },
  { name: 'Rooklift', xp: 169050 },
  { name: 'Mara K', xp: 141200 },
  { name: 'Pawnsalot', xp: 113800 },
  { name: 'Tempo', xp: 97600 },
  { name: 'Gambit Gus', xp: 72100 },
  { name: 'Nova', xp: 55400 },
  { name: 'Castle Kid', xp: 31800 },
  { name: 'Zed', xp: 14500 },
];

// Monthly board that only counts XP won in player-versus-player games.
export const monthlyPvp: Player[] = [
  { name: 'Tempo', xp: 9400 },
  { name: 'Mara K', xp: 8200 },
  { name: 'Rooklift', xp: 6900 },
  { name: 'Gambit Gus', xp: 5100 },
  { name: 'Quietbishop', xp: 4300 },
  { name: 'Nova', xp: 2800 },
  { name: 'Pawnsalot', xp: 1700 },
  { name: 'Zed', xp: 900 },
];
