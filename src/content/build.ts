import type { ChoiceEx, Exercise, Goal, InfoEx, Lesson, MoveEx, MoveStep, PlayEx, TapEx } from './types';

// Tiny helpers so lesson files read like a script.

// Builds a FEN from "Ke1 Ra1 ke8 pe7": uppercase is White, lowercase is Black.
export function F(spec: string, turn: 'w' | 'b' = 'w', castling = '-', ep = '-'): string {
  const grid: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
  for (const tok of spec.trim().split(/\s+/).filter(Boolean)) {
    const p = tok[0];
    const file = tok.charCodeAt(1) - 97;
    const rank = Number(tok[2]) - 1;
    if (!'KQRBNPkqrbnp'.includes(p) || file < 0 || file > 7 || rank < 0 || rank > 7 || tok.length !== 3) {
      throw new Error(`Bad piece token: ${tok}`);
    }
    if (grid[7 - rank][file]) throw new Error(`Two pieces on ${tok.slice(1)}`);
    grid[7 - rank][file] = p;
  }
  const rows = grid.map((row) => {
    let out = '';
    let empty = 0;
    for (const c of row) {
      if (!c) empty++;
      else {
        if (empty) out += empty;
        empty = 0;
        out += c;
      }
    }
    return out + (empty ? empty : '');
  });
  return `${rows.join('/')} ${turn} ${castling} ${ep} 0 1`;
}

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const L = (title: string, ...exercises: Exercise[]): Lesson => ({ title, exercises });

export const info = (title: string, text: string, fen?: string, marks?: string[]): InfoEx => ({ kind: 'info', title, text, fen, marks });

export const tap = (prompt: string, squares: string[], hint: string, fen?: string, opts: Partial<TapEx> = {}): TapEx => ({
  kind: 'tap',
  prompt,
  squares,
  hint,
  fen,
  ...opts,
});

export const reach = (prompt: string, fen: string, from: string, hint: string): TapEx => ({
  kind: 'tap',
  prompt,
  fen,
  targetsOf: from,
  all: true,
  hint,
  marks: [from],
});

export const choice = (prompt: string, options: string[], answer: number, hint: string, extra: Partial<ChoiceEx> = {}): ChoiceEx => ({
  kind: 'choice',
  prompt,
  options,
  answer,
  hint,
  ...extra,
});

// "Is this check, checkmate, stalemate or nothing?" The checker confirms the answer from the position.
const STATUS = ['Check', 'Checkmate', 'Stalemate', 'None of these'];
export const status = (prompt: string, fen: string, answer: 'Check' | 'Checkmate' | 'Stalemate' | 'None', hint: string): ChoiceEx => ({
  kind: 'choice',
  prompt,
  fen,
  options: STATUS,
  answer: ['Check', 'Checkmate', 'Stalemate', 'None'].indexOf(answer),
  hint,
  verify: 'status',
});

export const mv = (prompt: string, fen: string, goal: Goal, hint: string, then?: MoveStep[]): MoveEx => ({
  kind: 'move',
  prompt,
  fen,
  goal,
  hint,
  then,
});

export const play = (prompt: string, fen: string, botLevel: number, hint: string, extra: Partial<PlayEx> = {}): PlayEx => ({
  kind: 'play',
  prompt,
  fen,
  botLevel,
  hint,
  need: 'mate',
  ...extra,
});

export const to = (sq: string, from?: string): Goal => ({ type: 'to', to: sq, from });
export const only = (...uci: string[]): Goal => ({ type: 'moves', uci });
export const MATE: Goal = { type: 'mate' };
export const CHECK: Goal = { type: 'check' };
export const take = (on?: string): Goal => ({ type: 'capture', on });
export const safe = (from: string): Goal => ({ type: 'safe', from });
