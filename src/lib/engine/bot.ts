import { Position, scoreMoves, toUci, MATE } from './search';

// Ten computer opponents. Weaker ones search shallower, add noise to their scores and sometimes play a random move.
export type BotProfile = {
  level: number;
  name: string;
  rating: number;
  depth: number;
  noise: number; // centipawns of random noise added to each move's score
  blunder: number; // chance of a random legal move
  budget: number; // ms
  line: string; // what Herm says about this opponent
};

export const BOTS: BotProfile[] = [
  { level: 1, name: 'Wobbly Pawn', rating: 400, depth: 1, noise: 260, blunder: 0.3, budget: 200, line: "It's still learning which way is forward." },
  { level: 2, name: 'Sleepy Squire', rating: 550, depth: 1, noise: 160, blunder: 0.2, budget: 250, line: 'Yawns a lot, but grabs free pieces.' },
  { level: 3, name: 'Curious Bishop', rating: 700, depth: 2, noise: 110, blunder: 0.14, budget: 300, line: 'Sees one move ahead. Sometimes.' },
  { level: 4, name: 'Lucky Knight', rating: 850, depth: 2, noise: 70, blunder: 0.09, budget: 350, line: 'Loves forks. Watch your corners.' },
  { level: 5, name: 'Steady Rook', rating: 1000, depth: 3, noise: 45, blunder: 0.05, budget: 450, line: "Doesn't hang much. You'll have to earn it." },
  { level: 6, name: 'Clever Queen', rating: 1150, depth: 3, noise: 25, blunder: 0.025, budget: 550, line: 'Spots tactics fast. Keep your pieces guarded.' },
  { level: 7, name: 'Iron Tower', rating: 1300, depth: 4, noise: 15, blunder: 0.01, budget: 700, line: 'Solid as a wall. Patience wins here.' },
  { level: 8, name: 'Shadow Knight', rating: 1450, depth: 4, noise: 6, blunder: 0, budget: 900, line: "Rarely slips. Don't give it any gifts." },
  { level: 9, name: 'Grand Sorcerer', rating: 1600, depth: 5, noise: 0, blunder: 0, budget: 1100, line: 'Calculates deep. Bring your best plan.' },
  { level: 10, name: "Hermes' Mirror", rating: 1750, depth: 6, noise: 0, blunder: 0, budget: 1500, line: "My final form. I'm a little scared of it." },
];

export const botFor = (level: number) => BOTS[Math.min(10, Math.max(1, Math.round(level))) - 1];

// Picks a move for the bot. Returns UCI such as "e2e4" or "e7e8q", or null when there are no legal moves.
export function chooseMove(fen: string, level: number, rand: () => number = Math.random): string | null {
  const bot = botFor(level);
  const legal = Position.fromFen(fen).legal();
  if (!legal.length) return null;
  if (legal.length === 1) return toUci(legal[0]);
  if (rand() < bot.blunder) return toUci(legal[Math.floor(rand() * legal.length)]);
  const scored = scoreMoves(fen, bot.depth, bot.budget, true, bot.noise > 0);
  // Never miss a forced mate it found, at any level above 2.
  if (level > 2 && scored[0].score > MATE - 100) return scored[0].uci;
  let best = scored[0];
  let bestNoisy = -Infinity;
  for (const s of scored) {
    const noisy = s.score + (rand() * 2 - 1) * bot.noise;
    if (noisy > bestNoisy) {
      bestNoisy = noisy;
      best = s;
    }
  }
  return best.uci;
}

// Runs the search after the UI has had a frame to show "thinking", and enforces a short minimum delay so it feels alive.
export function chooseMoveAsync(fen: string, level: number, minDelay = 450): Promise<string | null> {
  return new Promise((resolve) => {
    const start = Date.now();
    setTimeout(() => {
      const uci = chooseMove(fen, level);
      const wait = Math.max(0, minDelay - (Date.now() - start));
      setTimeout(() => resolve(uci), wait);
    }, 30);
  });
}

// Strength follows the player's level, nudged by recent results and the player's own preference.
// Player level 1 meets bot 1. Every 4 levels add one bot level. Two wins in a row add one, two losses take one away.
export function botLevelFor(playerLevel: number | null, form: number, preference: number): number {
  const base = playerLevel === null ? 10 : 1 + Math.floor((playerLevel - 1) / 4);
  return Math.min(10, Math.max(1, base + form + preference));
}
