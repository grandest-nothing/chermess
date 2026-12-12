// Placeholder numbers until accounts and real progress exist.
export const demo = {
  level: 1,
  xp: 34,
  xpToNext: 100,
  streak: 7,
  goalDone: 2,
  goalTotal: 3,
  // Completed node indexes, 0-based. Each unit is 10 nodes: 9 lessons then its test.
  completed: [0, 1, 2],
  solvedWeekdays: [true, true, false, true, true, true, false],
};

export type Player = { name: string; xp: number; you?: boolean };

export const weekly: Player[] = [
  { name: 'Rooklift', xp: 1840 },
  { name: 'Quietbishop', xp: 1625 },
  { name: 'Pawnsalot', xp: 1410 },
  { name: 'Mara K', xp: 1190 },
  { name: 'Tempo', xp: 1015 },
  { name: 'Gambit Gus', xp: 760 },
  { name: 'You', xp: 520, you: true },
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
  { name: 'You', xp: 520, you: true },
];
