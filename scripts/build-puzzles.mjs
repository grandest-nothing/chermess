// Builds src/content/dailyPuzzles.ts: 180 puzzles from the Lichess open puzzle database (CC0),
// ordered from easy to hard, one per day for about six months.
//
// Steps:
//   1. Download https://database.lichess.org/lichess_db_puzzle.csv.zst
//   2. Unpack it:  zstd -d lichess_db_puzzle.csv.zst
//   3. Run:        node scripts/build-puzzles.mjs path/to/lichess_db_puzzle.csv
//   4. Commit src/content/dailyPuzzles.ts
//
// Same input gives the same 180 puzzles every time (seeded), so you can re-run it safely.

import fs from 'node:fs';
import readline from 'node:readline';
import { Chess } from 'chess.js';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/build-puzzles.mjs path/to/lichess_db_puzzle.csv');
  process.exit(1);
}

const DAYS = 180;
const POOL_PER_BUCKET = 300;
const THEME_CAP = 20;
const OUT = 'src/content/dailyPuzzles.ts';

// Themes we want, in priority order, with the name shown in the app.
const PRIMARY = [
  ['mateIn2', 'Mate in 2'],
  ['mateIn3', 'Mate in 3'],
  ['mateIn4', 'Mate in 4'],
  ['fork', 'Fork'],
  ['pin', 'Pin'],
  ['skewer', 'Skewer'],
  ['discoveredAttack', 'Discovered attack'],
  ['backRankMate', 'Back-rank mate'],
  ['smotheredMate', 'Smothered mate'],
  ['doubleCheck', 'Double check'],
  ['deflection', 'Deflection'],
  ['attraction', 'Attraction'],
  ['sacrifice', 'Sacrifice'],
  ['xRayAttack', 'X-ray attack'],
  ['interference', 'Interference'],
  ['clearance', 'Clearance'],
  ['trappedPiece', 'Trapped piece'],
  ['hangingPiece', 'Hanging piece'],
  ['quietMove', 'Quiet move'],
  ['zugzwang', 'Zugzwang'],
];

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261214);

// Rating we aim for on each day: 1000-1300 in month 1, 1300-1700 in months 2-3, 1700-2000 in months 4-5, 2000-2200 in month 6.
function target(i) {
  if (i < 30) return 1000 + (300 * i) / 29;
  if (i < 90) return 1300 + (400 * (i - 30)) / 59;
  if (i < 150) return 1700 + (300 * (i - 90)) / 59;
  return 2000 + (200 * (i - 150)) / 29;
}

// Reservoir sample per 20-point rating bucket so the whole file never sits in memory.
const buckets = new Map();
const seen = new Map();
const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
let first = true;
let rows = 0;
for await (const line of rl) {
  if (first) {
    first = false;
    continue;
  }
  rows++;
  const [id, fen, moves, rating, rd, pop, plays, themes] = line.split(',');
  const r = Number(rating);
  if (!(r >= 950 && r <= 2250)) continue;
  if (Number(rd) > 90 || Number(pop) < 85 || Number(plays) < 1000) continue;
  const mv = moves.split(' ');
  if (mv.length < 4 || mv.length > 8) continue;
  const th = themes.split(' ');
  const primary = PRIMARY.find(([k]) => th.includes(k));
  if (!primary) continue;
  const b = Math.floor(r / 20);
  const n = (seen.get(b) ?? 0) + 1;
  seen.set(b, n);
  const arr = buckets.get(b) ?? [];
  buckets.set(b, arr);
  const item = { id, fen, mv, r, th, primary: primary[0], label: primary[1] };
  if (arr.length < POOL_PER_BUCKET) arr.push(item);
  else {
    const j = Math.floor(rng() * n);
    if (j < POOL_PER_BUCKET) arr[j] = item;
  }
}
console.log(`Read ${rows} puzzles.`);

const uci = (m) => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });

// Lichess starts from the position before the opponent's move. We play that move so the app starts with the player to move.
function build(it) {
  const g = new Chess(it.fen);
  try {
    g.move(uci(it.mv[0]));
  } catch {
    return null;
  }
  const fen = g.fen();
  const side = g.turn();
  const line = it.mv.slice(1);
  for (const m of line) {
    try {
      g.move(uci(m));
    } catch {
      return null;
    }
  }
  return { fen, side, line };
}

const used = new Set();
const themeCount = {};
const recent = [];
const out = [];
for (let i = 0; i < DAYS; i++) {
  const t = target(i);
  let pick = null;
  for (const width of [40, 80, 140, 220, 320]) {
    const cands = [];
    for (let b = Math.floor((t - width) / 20); b <= Math.floor((t + width) / 20); b++) {
      for (const it of buckets.get(b) ?? []) {
        if (used.has(it.id) || Math.abs(it.r - t) > width) continue;
        if ((themeCount[it.primary] ?? 0) >= THEME_CAP) continue;
        if (width <= 140 && recent.includes(it.primary)) continue;
        cands.push(it);
      }
    }
    while (cands.length && !pick) {
      const k = Math.floor(rng() * cands.length);
      const built = build(cands[k]);
      if (built) pick = { it: cands[k], ...built };
      else cands.splice(k, 1);
    }
    if (pick) break;
  }
  if (!pick) {
    console.error(`No puzzle found for day ${i + 1}. Is this the full Lichess file?`);
    process.exit(1);
  }
  const { it, fen, side, line } = pick;
  used.add(it.id);
  themeCount[it.primary] = (themeCount[it.primary] ?? 0) + 1;
  recent.push(it.primary);
  if (recent.length > 2) recent.shift();
  const mate = it.th.find((x) => /^mateIn\d$/.test(x));
  const who = side === 'w' ? 'White' : 'Black';
  out.push({
    id: `lichess-${it.id}`,
    title: it.label,
    theme: it.label,
    fen,
    goal: mate ? `${who} to move. Checkmate in ${mate.slice(-1)}.` : `${who} to move. Find the best move.`,
    solutions: [line[0]],
    line,
    difficulty: it.r < 1300 ? 1 : it.r < 1800 ? 2 : 3,
    rating: it.r,
  });
}

const body = `import type { Puzzle } from './puzzles';

// Generated by scripts/build-puzzles.mjs from the Lichess open puzzle database (CC0). Do not edit by hand.
export const dailyPuzzles: Puzzle[] = ${JSON.stringify(out, null, 2)};
`;
fs.writeFileSync(OUT, body);
console.log(`Wrote ${out.length} puzzles to ${OUT}`);
console.log('Themes:', themeCount);
console.log(`Ratings: ${out[0].rating} (day 1) to ${out[out.length - 1].rating} (day ${out.length})`);
