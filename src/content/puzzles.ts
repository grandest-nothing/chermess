import { dailyPuzzles } from './dailyPuzzles';

export type Puzzle = {
  id: string;
  title: string;
  theme: string;
  // Position the player starts from, with the player to move.
  fen: string;
  goal: string;
  // Accepted first moves (used when there is no full line).
  solutions: string[];
  difficulty: 1 | 2 | 3;
  // Full solution in UCI: player, opponent reply, player, ... (always ends on a player move).
  line?: string[];
  // Lichess puzzle rating, for the daily puzzles.
  rating?: number;
};

// The six starter puzzles. Every one is a single move.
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
  return puzzles.find((p) => p.id === id) ?? dailyPuzzles.find((p) => p.id === id);
}

// Day 1 of the daily puzzle schedule. Each cycle runs through every daily puzzle once (about six months),
// then the same puzzles come back in a new shuffled order. Everyone gets the same puzzle on the same day.
const LAUNCH_DAY = Math.floor(Date.UTC(2026, 11, 14) / 86400000);

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const orders = new Map<string, number[]>();

// Order of puzzles in a cycle: the first cycle is the curated easy-to-hard order, later cycles are shuffled.
// A new cycle never opens with the puzzle that closed the one before.
function orderFor(cycle: number, n: number): number[] {
  const key = `${cycle}:${n}`;
  const cached = orders.get(key);
  if (cached) return cached;
  const order = Array.from({ length: n }, (_, i) => i);
  if (cycle > 0) {
    const rnd = mulberry32(cycle * 7919 + 20261214);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const prevLast = orderFor(cycle - 1, n)[n - 1];
    if (n > 1 && order[0] === prevLast) [order[0], order[1]] = [order[1], order[0]];
  }
  orders.set(key, order);
  return order;
}

export function dailyPuzzle(date: Date = new Date()): Puzzle {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const n = dailyPuzzles.length;
  if (n === 0) return puzzles[day % puzzles.length];
  const since = Math.max(0, day - LAUNCH_DAY);
  return dailyPuzzles[orderFor(Math.floor(since / n), n)[since % n]];
}
