export type Puzzle = {
  id: string;
  title: string;
  theme: string;
  fen: string;
  goal: string;
  solutions: string[];
  difficulty: 1 | 2 | 3;
};

export const puzzles: Puzzle[] = [
  {
    id: 'back-rank',
    title: 'The back door',
    theme: 'Back-rank mate',
    fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',
    goal: 'White to move. Checkmate in 1.',
    solutions: ['a1a8'],
    difficulty: 1,
  },
  {
    id: 'queen-corner',
    title: 'Corner finish',
    theme: 'Queen and king mate',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    goal: 'White to move. Checkmate in 1.',
    solutions: ['f7g7', 'f7h7'],
    difficulty: 1,
  },
  {
    id: 'rook-edge',
    title: 'Edge of the world',
    theme: 'Rook and king mate',
    fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1',
    goal: 'White to move. Checkmate in 1.',
    solutions: ['h1h8'],
    difficulty: 1,
  },
  {
    id: 'smothered',
    title: 'No room to breathe',
    theme: 'Smothered mate',
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    goal: 'White to move. Checkmate in 1.',
    solutions: ['g5f7'],
    difficulty: 2,
  },
  {
    id: 'free-queen',
    title: 'A gift',
    theme: 'Free piece',
    fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1',
    goal: 'White to move. Win the queen.',
    solutions: ['d1d5'],
    difficulty: 1,
  },
  {
    id: 'knight-fork',
    title: 'Two for one',
    theme: 'Fork',
    fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
    goal: 'White to move. Fork the king and the rook.',
    solutions: ['d5c7'],
    difficulty: 2,
  },
];

export function puzzleById(id: string): Puzzle | undefined {
  return puzzles.find((p) => p.id === id);
}

export function dailyPuzzle(date: Date = new Date()): Puzzle {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return puzzles[day % puzzles.length];
}
