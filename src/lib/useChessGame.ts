import { useCallback, useMemo, useRef, useState } from 'react';
import { Chess, type Move, type Square } from 'chess.js';
import type { PieceColor, PieceType } from '@/assets/pieces/pieceData';
import { playSound } from '@/lib/sound';

export type PieceInst = { id: string; type: PieceType; color: PieceColor; square: Square };
export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';

type State = {
  fen: string;
  pieces: PieceInst[];
  dying: PieceInst[];
  selected: Square | null;
  lastMove: { from: Square; to: Square } | null;
  landedId: string | null;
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
  return { fen: game.fen(), pieces, dying: [], selected: null, lastMove: null, landedId: null };
}

export function useChessGame(startFen?: string) {
  const gameRef = useRef<Chess | null>(null);
  if (!gameRef.current) gameRef.current = new Chess(startFen);
  const game = gameRef.current;
  const landedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<State>(() => initialState(game));

  const targets: Move[] = useMemo(
    () => (state.selected ? game.moves({ square: state.selected, verbose: true }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.selected, state.fen],
  );

  const makeMove = useCallback(
    (from: Square, to: Square) => {
      let move: Move | null = null;
      try {
        move = game.move({ from, to, promotion: 'q' });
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
      if (game.isGameOver()) return;
      if (state.selected && targets.some((m) => m.to === sq)) {
        makeMove(state.selected, sq);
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
    [game, makeMove, state.pieces, state.selected, targets],
  );

  const onExploded = useCallback((id: string) => {
    setState((s) => ({ ...s, dying: s.dying.filter((p) => p.id !== id) }));
  }, []);

  const reset = useCallback(() => {
    gameRef.current = new Chess(startFen);
    setState(initialState(gameRef.current));
  }, [startFen]);

  const status: GameStatus = game.isCheckmate()
    ? 'checkmate'
    : game.isStalemate()
      ? 'stalemate'
      : game.isDraw()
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
    status,
    turn: game.turn() as PieceColor,
    checkSquare,
    pressSquare,
    makeMove,
    onExploded,
    reset,
  };
}

export type ChessGame = ReturnType<typeof useChessGame>;
