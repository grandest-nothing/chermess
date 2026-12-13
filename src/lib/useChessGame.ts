import { useCallback, useMemo, useRef, useState } from 'react';
import { Chess, type Move, type Square } from 'chess.js';
import { load } from '@/lib/lessons/goals';
import type { PieceColor, PieceType } from '@/assets/pieces/pieceData';
import { playSound } from '@/lib/sound';

export type PieceInst = { id: string; type: PieceType; color: PieceColor; square: Square };
export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';
export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

type State = {
  fen: string;
  pieces: PieceInst[];
  dying: PieceInst[];
  selected: Square | null;
  lastMove: { from: Square; to: Square } | null;
  landedId: string | null;
  // A pawn move that reaches the last rank and is waiting for the player to pick a piece.
  pending: { from: Square; to: Square; color: PieceColor } | null;
};

function toType(t: string): PieceType {
  return t.toUpperCase() as PieceType;
}

function initialState(game: Chess): State {
  const pieces: PieceInst[] = [];
  let n = 0;
  for (const row of game.board()) {
    for (const cell of row) {
      if (cell) pieces.push({ id: `p${n++}`, type: toType(cell.type), color: cell.color, square: cell.square });
    }
  }
  return { fen: game.fen(), pieces, dying: [], selected: null, lastMove: null, landedId: null, pending: null };
}

// Draw rules (insufficient material and so on) only make sense when both kings are on the board.
// Lesson positions often have no kings, and chess.js would call a queen, a pawn and a knight "insufficient material"
// and lock the board, so draws only count in real games.
function bothKings(game: Chess): boolean {
  let kings = 0;
  for (const row of game.board()) for (const c of row) if (c && c.type === 'k') kings++;
  return kings >= 2;
}

function isOver(game: Chess): boolean {
  if (game.isCheckmate() || game.isStalemate()) return true;
  return bothKings(game) && game.isDraw();
}

export type GameOptions = {
  // Which side the person can move. 'both' is pass-and-play.
  player?: 'w' | 'b' | 'both';
  // Blocks input, e.g. while the computer thinks or a lesson step is being checked.
  locked?: boolean;
  // Called after every move the person makes, with the position before it.
  onMove?: (move: Move, fenBefore: string) => void;
  // 'queen' promotes straight to a queen; 'choose' asks the person which piece they want.
  promotion?: 'queen' | 'choose';
};

// Lesson positions can be deliberately incomplete (no kings), so positions load without validation.
const open = (fen?: string) => (fen ? load(fen) : new Chess());

export function useChessGame(startFen?: string, options: GameOptions = {}) {
  const gameRef = useRef<Chess | null>(null);
  if (!gameRef.current) gameRef.current = open(startFen);
  const opts = useRef(options);
  opts.current = options;
  const game = gameRef.current;
  const landedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<State>(() => initialState(game));

  const targets: Move[] = useMemo(
    () => (state.selected ? game.moves({ square: state.selected, verbose: true }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.selected, state.fen],
  );

  const makeMove = useCallback(
    (from: Square, to: Square, promotion = 'q') => {
      let move: Move | null = null;
      try {
        move = game.move({ from, to, promotion });
      } catch {
        move = null;
      }
      if (!move) return false;
      const m = move;
      playSound(m.captured ? 'capture' : 'place', 170);
      setState((prev) => {
        const pieces = prev.pieces.map((p) => ({ ...p }));
        const mover = pieces.find((p) => p.square === m.from);
        if (!mover) return prev;
        let captured: PieceInst | undefined;
        if (m.flags.includes('e')) {
          const capSq = `${m.to[0]}${m.from[1]}` as Square;
          captured = pieces.find((p) => p.square === capSq);
        } else if (m.captured) {
          captured = pieces.find((p) => p.square === m.to && p.id !== mover.id);
        }
        if (m.flags.includes('k') || m.flags.includes('q')) {
          const rank = m.from[1];
          const kingside = m.flags.includes('k');
          const rookFrom = `${kingside ? 'h' : 'a'}${rank}`;
          const rookTo = `${kingside ? 'f' : 'd'}${rank}` as Square;
          const rook = pieces.find((p) => p.square === rookFrom);
          if (rook) rook.square = rookTo;
        }
        mover.square = m.to;
        if (m.promotion) mover.type = toType(m.promotion);
        const remaining = captured ? pieces.filter((p) => p.id !== captured!.id) : pieces;
        const dying = captured ? [...prev.dying, { ...captured }] : prev.dying;
        return {
          ...prev,
          fen: game.fen(),
          pieces: remaining,
          dying,
          selected: null,
          pending: null,
          lastMove: { from: m.from, to: m.to },
          landedId: mover.id,
        };
      });
      if (landedTimer.current) clearTimeout(landedTimer.current);
      landedTimer.current = setTimeout(() => setState((s) => ({ ...s, landedId: null })), 450);
      return true;
    },
    [game],
  );

  const pressSquare = useCallback(
    (sq: Square) => {
      const { player = 'both', locked, onMove, promotion = 'queen' } = opts.current;
      if (isOver(game) || locked || state.pending) return;
      if (player !== 'both' && game.turn() !== player) return;
      const target = state.selected ? targets.find((m) => m.to === sq) : undefined;
      if (state.selected && target) {
        if (target.promotion && promotion === 'choose') {
          const color = game.turn() as PieceColor;
          setState((s) => ({ ...s, pending: { from: state.selected as Square, to: sq, color } }));
          return;
        }
        const before = game.fen();
        if (makeMove(state.selected, sq)) {
          const last = game.history({ verbose: true }).at(-1);
          if (last && onMove) onMove(last, before);
        }
        return;
      }
      const piece = state.pieces.find((p) => p.square === sq);
      if (piece && piece.color === game.turn()) {
        if (state.selected !== sq) playSound('lift');
        setState((s) => ({ ...s, selected: s.selected === sq ? null : sq }));
      } else {
        setState((s) => ({ ...s, selected: null }));
      }
    },
    [game, makeMove, state.pieces, state.selected, state.pending, targets],
  );

  // Finishes a promotion the player picked from the chooser.
  const choosePromotion = useCallback(
    (piece: PromotionPiece) => {
      const pend = state.pending;
      if (!pend) return;
      const before = game.fen();
      if (makeMove(pend.from, pend.to, piece)) {
        const last = game.history({ verbose: true }).at(-1);
        const { onMove } = opts.current;
        if (last && onMove) onMove(last, before);
      }
    },
    [game, makeMove, state.pending],
  );

  const cancelPromotion = useCallback(() => setState((s) => ({ ...s, pending: null })), []);

  const onExploded = useCallback((id: string) => {
    setState((s) => ({ ...s, dying: s.dying.filter((p) => p.id !== id) }));
  }, []);

  // Plays a move given as "e2e4" (the computer, or a scripted lesson reply). Animates like a normal move.
  const playUci = useCallback((uci: string) => makeMove(uci.slice(0, 2) as Square, uci.slice(2, 4) as Square, uci[4] ?? 'q'), [makeMove]);

  const reset = useCallback(
    (fen?: string) => {
      gameRef.current = open(fen ?? startFen);
      setState(initialState(gameRef.current));
    },
    [startFen],
  );

  const status: GameStatus = game.isCheckmate()
    ? 'checkmate'
    : game.isStalemate()
      ? 'stalemate'
      : bothKings(game) && game.isDraw()
        ? 'draw'
        : game.isCheck()
          ? 'check'
          : 'playing';

  const checkSquare =
    status === 'check' || status === 'checkmate'
      ? (state.pieces.find((p) => p.type === 'K' && p.color === game.turn())?.square ?? null)
      : null;

  return {
    pieces: state.pieces,
    dying: state.dying,
    selected: state.selected,
    targets,
    lastMove: state.lastMove,
    landedId: state.landedId,
    promoting: state.pending,
    status,
    turn: game.turn() as PieceColor,
    checkSquare,
    fen: state.fen,
    liveFen: () => gameRef.current!.fen(),
    history: () => gameRef.current!.history(),
    isGameOver: () => isOver(gameRef.current!),
    winner: (): PieceColor | null => (gameRef.current!.isCheckmate() ? (gameRef.current!.turn() === 'w' ? 'b' : 'w') : null),
    pressSquare,
    makeMove,
    playUci,
    choosePromotion,
    cancelPromotion,
    onExploded,
    reset,
  };
}

export type ChessGame = ReturnType<typeof useChessGame>;
