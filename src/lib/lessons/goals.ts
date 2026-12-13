import { Chess, type Move, type Square } from 'chess.js';
import type { Goal } from '../../content/types';

// Shared by the lesson player and the content checker, so they can never disagree.

export function load(fen: string): Chess {
  return new Chess(fen, { skipValidation: true });
}

export function applyUci(chess: Chess, uci: string): Move | null {
  try {
    return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] ?? 'q' });
  } catch {
    return null;
  }
}

export function moveMeetsGoal(fen: string, uci: string, goal: Goal): boolean {
  const c = load(fen);
  const m = applyUci(c, uci);
  if (!m) return false;
  switch (goal.type) {
    case 'moves':
      return goal.uci.some((u) => u.slice(0, 4) === uci.slice(0, 4));
    case 'to':
      return m.to === goal.to && (!goal.from || m.from === goal.from);
    case 'mate':
      return c.isCheckmate();
    case 'check':
      return c.inCheck();
    case 'capture':
      return !!m.captured && (!goal.on || m.to === goal.on || (m.flags.includes('e') && goal.on === `${m.to[0]}${m.from[1]}`));
    case 'safe':
      return m.from === goal.from && !c.isAttacked(m.to as Square, c.turn());
    case 'castle':
      return goal.side ? m.flags.includes(goal.side) : m.flags.includes('k') || m.flags.includes('q');
    case 'promote':
      return !!m.promotion;
    case 'enpassant':
      return m.flags.includes('e');
  }
}

export function legalUcis(fen: string): string[] {
  return load(fen)
    .moves({ verbose: true })
    .map((m) => m.from + m.to);
}

export function solutions(fen: string, goal: Goal): string[] {
  return [...new Set(legalUcis(fen))].filter((u) => moveMeetsGoal(fen, u, goal));
}

export function targetsOf(fen: string, square: string): string[] {
  const c = load(fen);
  const piece = c.get(square as Square);
  if (!piece) return [];
  // Read the piece's moves even when it isn't that side's turn.
  const parts = c.fen().split(' ');
  parts[1] = piece.color;
  parts[3] = '-';
  const view = load(parts.join(' '));
  return [...new Set(view.moves({ square: square as Square, verbose: true }).map((m) => m.to))];
}

export type Status = 'Check' | 'Checkmate' | 'Stalemate' | 'None';

export function statusOf(fen: string): Status {
  const c = load(fen);
  if (c.isCheckmate()) return 'Checkmate';
  if (c.isStalemate()) return 'Stalemate';
  if (c.inCheck()) return 'Check';
  return 'None';
}

export const squareIsDark = (sq: string) => (sq.charCodeAt(0) - 96 + Number(sq[1])) % 2 === 0;
