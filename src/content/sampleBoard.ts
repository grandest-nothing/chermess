// Sample leaderboard names until online play exists. The player's own row is added from real progress.
export type Player = { name: string; xp: number; you?: boolean };

export const weekly: Player[] = [
  { name: 'Rooklift', xp: 1840 },
  { name: 'Quietbishop', xp: 1625 },
  { name: 'Pawnsalot', xp: 1410 },
  { name: 'Mara K', xp: 1190 },
  { name: 'Tempo', xp: 1015 },
  { name: 'Gambit Gus', xp: 760 },
  { name: 'Nova', xp: 480 },
  { name: 'Castle Kid', xp: 330 },
  { name: 'Zed', xp: 210 },
];

export const allTime: Player[] = [
  { name: 'Quietbishop', xp: 18420 },
  { name: 'Rooklift', xp: 16905 },
  { name: 'Mara K', xp: 14120 },
  { name: 'Pawnsalot', xp: 11380 },
  { name: 'Tempo', xp: 9760 },
  { name: 'Gambit Gus', xp: 7210 },
  { name: 'Nova', xp: 5540 },
  { name: 'Castle Kid', xp: 3180 },
  { name: 'Zed', xp: 1450 },
];
