// Checks every Section 1 lesson: legal positions, reachable answers, verified multiple-choice facts.
// Run: npm run check:lessons
import { section1 } from '../src/content/section1/index';
import { applyUci, legalUcis, load, moveMeetsGoal, solutions, squareIsDark, statusOf, targetsOf } from '../src/lib/lessons/goals';
import { scoreMoves } from '../src/lib/engine/search';
import { chooseMove } from '../src/lib/engine/bot';
import type { Exercise, Goal } from '../src/content/types';

let errors = 0;
let warnings = 0;
const err = (where: string, msg: string) => {
  errors++;
  console.log(`ERROR  ${where}: ${msg}`);
};
const warn = (where: string, msg: string) => {
  warnings++;
  console.log(`warn   ${where}: ${msg}`);
};
const SQ = /^[a-h][1-8]$/;
const deep = process.argv.includes('--deep');

function checkFen(where: string, fen: string, needKings: boolean) {
  let c;
  try {
    c = load(fen);
  } catch (e) {
    err(where, `bad FEN ${fen}`);
    return false;
  }
  const board = c.board().flat().filter(Boolean) as { type: string; color: string; square: string }[];
  const kings = board.filter((p) => p.type === 'k');
  const wk = kings.filter((k) => k.color === 'w').length;
  const bk = kings.filter((k) => k.color === 'b').length;
  if (needKings && (wk !== 1 || bk !== 1)) err(where, `needs exactly one king each: ${fen}`);
  if (wk > 1 || bk > 1) err(where, `too many kings: ${fen}`);
  for (const p of board) if (p.type === 'p' && (p.square[1] === '1' || p.square[1] === '8')) err(where, `pawn on back rank ${p.square}`);
  if (wk === 1 && bk === 1) {
    const [a, b] = kings.map((k) => k.square);
    if (Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) <= 1 && Math.abs(Number(a[1]) - Number(b[1])) <= 1) err(where, `kings touch: ${fen}`);
    const parts = fen.split(' ');
    parts[1] = parts[1] === 'w' ? 'b' : 'w';
    parts[3] = '-';
    if (load(parts.join(' ')).inCheck()) err(where, `side not to move is in check: ${fen}`);
  }
  return true;
}

function goalNeedsKings(g: Goal) {
  return g.type === 'mate' || g.type === 'check' || g.type === 'castle';
}

function checkMoveGoal(where: string, fen: string, goal: Goal, strictTactic: boolean) {
  const sols = solutions(fen, goal);
  const legal = [...new Set(legalUcis(fen))];
  if (goal.type === 'moves') for (const u of goal.uci) if (!legal.includes(u.slice(0, 4))) err(where, `listed move ${u} is illegal`);
  if (!sols.length) {
    err(where, `no legal move meets the goal ${JSON.stringify(goal)} in ${fen}`);
    return sols;
  }
  if (legal.length > 1 && sols.length === legal.length) warn(where, `every legal move meets the goal (${goal.type})`);
  // For "find the move" goals with kings on the board, the engine should agree.
  if (strictTactic && goal.type === 'moves') {
    const scored = scoreMoves(fen, 4, 4000, true, true);
    const best = scored[0];
    if (!goal.uci.some((u) => u.slice(0, 4) === best.uci.slice(0, 4))) {
      const mine = scored.find((s) => goal.uci.some((u) => u.slice(0, 4) === s.uci.slice(0, 4)));
      if (!mine || best.score - mine.score > 40) warn(where, `engine prefers ${best.uci} (${best.score}) over ${goal.uci} (${mine?.score})`);
    }
  }
  return sols;
}

function checkExercise(where: string, ex: Exercise) {
  switch (ex.kind) {
    case 'info':
      if (ex.fen) checkFen(where, ex.fen, false);
      if (ex.text.length > 220) warn(where, 'info text is long');
      return;
    case 'tap': {
      if (ex.fen) checkFen(where, ex.fen, false);
      const squares = ex.targetsOf ? targetsOf(ex.fen!, ex.targetsOf) : (ex.squares ?? []);
      if (!squares.length) err(where, 'tap has no correct squares');
      for (const s of squares) if (!SQ.test(s)) err(where, `bad square ${s}`);
      if (ex.targetsOf && !ex.fen) err(where, 'targetsOf needs a fen');
      if (ex.all && squares.length > 14) warn(where, `${squares.length} squares to tap is a lot`);
      return;
    }
    case 'choice': {
      if (ex.answer < 0 || ex.answer >= ex.options.length) err(where, 'answer index out of range');
      if (new Set(ex.options).size !== ex.options.length) err(where, 'duplicate options');
      if (ex.fen) checkFen(where, ex.fen, ex.verify === 'status');
      if (ex.verify === 'status') {
        const s = statusOf(ex.fen!);
        const want = ['Check', 'Checkmate', 'Stalemate', 'None'][ex.answer];
        if (s !== want) err(where, `status is ${s}, answer says ${want}: ${ex.fen}`);
      } else if (ex.verify && 'castle' in ex.verify) {
        const side = ex.verify.castle;
        const can = load(ex.fen!).moves({ verbose: true }).some((m) => m.flags.includes(side));
        const says = ex.options[ex.answer].toLowerCase().startsWith('yes');
        if (can !== says) err(where, `castling ${side} is ${can ? 'legal' : 'illegal'}, answer says ${says ? 'yes' : 'no'}`);
      } else if (ex.verify && 'color' in ex.verify) {
        const dark = squareIsDark(ex.verify.color);
        const opt = ex.options[ex.answer].toLowerCase();
        if (opt.includes('dark') !== dark) err(where, `${ex.verify.color} is ${dark ? 'dark' : 'light'}`);
      }
      return;
    }
    case 'move': {
      const kings = goalNeedsKings(ex.goal) || (ex.goal.type === 'moves' && /k/.test(ex.fen.split(' ')[0]) && /K/.test(ex.fen.split(' ')[0]));
      if (!checkFen(where, ex.fen, goalNeedsKings(ex.goal))) return;
      let frontier = [ex.fen];
      let sols = checkMoveGoal(where, ex.fen, ex.goal, kings && !ex.then);
      if (!ex.then) return;
      for (let i = 0; i < ex.then.length; i++) {
        const step = ex.then[i];
        const next: string[] = [];
        for (const f of frontier) {
          for (const u of solutions(f, i === 0 ? ex.goal : ex.then[i - 1].goal)) {
            const c = load(f);
            applyUci(c, u);
            if (c.isGameOver()) {
              err(`${where} step ${i + 1}`, `game ends after ${u}, can't play reply ${step.reply}`);
              continue;
            }
            if (!applyUci(c, step.reply)) {
              err(`${where} step ${i + 1}`, `reply ${step.reply} is illegal after ${u}`);
              continue;
            }
            next.push(c.fen());
          }
        }
        frontier = next;
        for (const f of frontier) sols = checkMoveGoal(`${where} step ${i + 1}`, f, step.goal, false);
      }
      return;
    }
    case 'play': {
      if (!checkFen(where, ex.fen, true)) return;
      if (load(ex.fen).isGameOver()) err(where, 'game already over');
      if (deep && ex.need !== 'result') {
        // A strong player should be able to finish within the limit against this bot.
        const c = load(ex.fen);
        const me = c.turn();
        const limit = ex.maxMoves ?? 60;
        let n = 0;
        while (!c.isGameOver() && n < limit) {
          const u = c.turn() === me ? scoreMoves(c.fen(), 5, 1500)[0].uci : chooseMove(c.fen(), ex.botLevel)!;
          applyUci(c, u);
          if (c.turn() !== me) n++;
        }
        if (!c.isCheckmate() || c.turn() === me) warn(where, `engine couldn't mate within ${limit} moves (${n} played)`);
        else console.log(`ok     ${where}: engine mates in ${n} moves (limit ${limit})`);
      }
      return;
    }
  }
}

let lessons = 0;
let exercises = 0;
if (section1.length !== 10) err('section1', `has ${section1.length} units, expected 10`);
section1.forEach((unit, u) => {
  if (unit.lessons.length !== 9) err(`unit ${u + 1}`, `has ${unit.lessons.length} lessons, expected 9`);
  [...unit.lessons, unit.test].forEach((lesson, i) => {
    lessons++;
    const name = `U${u + 1} ${i === 9 || lesson === unit.test ? 'test' : `L${i + 1}`} "${lesson.title}"`;
    const real = lesson.exercises.filter((e) => e.kind !== 'info').length;
    if (real < 4) warn(name, `only ${real} exercises`);
    if (lesson === unit.test && real < 8) warn(name, `test has only ${real} exercises`);
    lesson.exercises.forEach((ex, k) => {
      exercises++;
      checkExercise(`${name} #${k + 1}`, ex);
    });
  });
});
console.log(`\n${lessons} lessons, ${exercises} exercises, ${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
