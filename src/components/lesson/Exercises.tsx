import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Move } from 'chess.js';
import { Board, type Pick } from '@/components/board/Board';
import { PressableScale } from '@/components/ui/PressableScale';
import type { ChoiceEx, Exercise, MoveEx, PlayEx, TapEx } from '@/content/types';
import { botFor, chooseMoveAsync } from '@/lib/engine/bot';
import { moveMeetsGoal, targetsOf } from '@/lib/lessons/goals';
import { useStore } from '@/lib/store';
import { useChessGame } from '@/lib/useChessGame';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

// One exercise on screen. It reports mistakes (the screen takes a heart or shows the hint)
// and calls onSolved once. Each exercise is remounted with a fresh key, so state never leaks between them.
export type ExerciseProps = {
  onMistake: (why?: string) => void;
  onSolved: () => void;
  // Lets an exercise change Herm's line, e.g. after the scripted reply in a two-step puzzle.
  onPrompt: (text: string) => void;
  showHint: boolean;
};

const EMPTY = '8/8/8/8/8/8/8/8 w - - 0 1';
const uciOf = (m: Move) => m.from + m.to + (m.promotion ?? '');
const turnOf = (fen: string) => (fen.split(' ')[1] === 'b' ? 'b' : 'w');

export function ExerciseView({ ex, ...p }: ExerciseProps & { ex: Exercise }) {
  switch (ex.kind) {
    case 'info':
      return ex.fen ? <StaticBoard fen={ex.fen} marks={ex.marks} /> : null;
    case 'tap':
      return <TapExercise ex={ex} {...p} />;
    case 'choice':
      return <ChoiceExercise ex={ex} {...p} />;
    case 'move':
      return <MoveExercise ex={ex} {...p} />;
    case 'play':
      return <PlayExercise ex={ex} {...p} />;
  }
}

function useCoords() {
  return useStore((s) => s.settings.showCoords);
}

function StaticBoard({ fen, marks }: { fen: string; marks?: string[] }) {
  const game = useChessGame(fen, { locked: true });
  return <Board game={game} marks={marks} onSquarePress={() => {}} orientation={turnOf(fen)} showCoords={useCoords()} />;
}

function TapExercise({ ex, onMistake, onSolved, showHint }: ExerciseProps & { ex: TapEx }) {
  const fen = ex.fen ?? EMPTY;
  const game = useChessGame(fen, { locked: true });
  const correct = useMemo(() => (ex.targetsOf ? targetsOf(fen, ex.targetsOf) : (ex.squares ?? [])), [ex, fen]);
  const needAll = !!ex.all;
  const [picks, setPicks] = useState<Pick[]>([]);
  const done = useRef(false);
  const found = picks.filter((p) => p.ok).length;

  const press = (sq: string) => {
    if (done.current || picks.some((p) => p.square === sq && p.ok)) return;
    const ok = correct.includes(sq);
    setPicks((prev) => [...prev.filter((p) => p.square !== sq), { square: sq, ok }]);
    if (!ok) {
      onMistake();
      setTimeout(() => setPicks((prev) => prev.filter((p) => p.square !== sq || p.ok)), 650);
      return;
    }
    if (!needAll || found + 1 >= correct.length) {
      done.current = true;
      onSolved();
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Board
        game={game}
        marks={ex.marks}
        picks={picks}
        hints={showHint && !needAll ? correct.slice(0, 1) : undefined}
        onSquarePress={press}
        showCoords={useCoords()}
      />
      {needAll ? (
        <Text style={[ui.muted, s.center]}>
          {found} of {correct.length} found
        </Text>
      ) : null}
    </View>
  );
}

function ChoiceExercise({ ex, onMistake, onSolved }: ExerciseProps & { ex: ChoiceEx }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const pick = (i: number) => {
    if (right || wrong.includes(i)) return;
    if (i === ex.answer) {
      setRight(true);
      onSolved();
    } else {
      setWrong((w) => [...w, i]);
      onMistake();
    }
  };
  return (
    <View style={{ gap: 14 }}>
      {ex.fen ? <StaticBoard fen={ex.fen} marks={ex.marks} /> : null}
      <View style={{ gap: 10 }}>
        {ex.options.map((o, i) => {
          const isRight = right && i === ex.answer;
          const isWrong = wrong.includes(i);
          return (
            <PressableScale
              key={o}
              onPress={() => pick(i)}
              disabled={right || isWrong}
              style={[
                ui.button,
                ui.secondary,
                s.option,
                isRight && { backgroundColor: colors.success, borderBottomColor: '#3C964A' },
                isWrong && { opacity: 0.45 },
              ]}
            >
              <Text style={[ui.buttonText, isRight && { color: colors.ink }]}>{o}</Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

function MoveExercise({ ex, onMistake, onSolved, onPrompt, showHint }: ExerciseProps & { ex: MoveEx }) {
  const player = turnOf(ex.fen);
  const step = useRef(0);
  const stepFen = useRef(ex.fen);
  const [locked, setLocked] = useState(false);
  const game = useChessGame(ex.fen, {
    player,
    locked,
    onMove: (m, before) => {
      const goal = step.current === 0 ? ex.goal : ex.then![step.current - 1].goal;
      if (!moveMeetsGoal(before, uciOf(m), goal)) {
        setLocked(true);
        onMistake();
        setTimeout(() => {
          game.reset(stepFen.current);
          setLocked(false);
        }, 750);
        return;
      }
      const next = ex.then?.[step.current];
      if (!next) {
        setLocked(true);
        onSolved();
        return;
      }
      setLocked(true);
      setTimeout(() => {
        game.playUci(next.reply);
        step.current += 1;
        stepFen.current = game.liveFen();
        onPrompt(next.prompt);
        setLocked(false);
      }, 600);
    },
  });
  const hintSquares = useMemo(() => {
    if (!showHint) return undefined;
    const goal = step.current === 0 ? ex.goal : ex.then![step.current - 1].goal;
    if (goal.type === 'moves') return [goal.uci[0].slice(0, 2)];
    if (goal.type === 'safe') return [goal.from];
    if (goal.type === 'to' && goal.from) return [goal.from];
    return undefined;
  }, [showHint, ex]);
  return <Board game={game} orientation={player} hints={hintSquares} showCoords={useCoords()} />;
}

function PlayExercise({ ex, onMistake, onSolved, onPrompt }: ExerciseProps & { ex: PlayEx }) {
  const player = turnOf(ex.fen);
  const bot = botFor(ex.botLevel);
  const limit = ex.maxMoves ?? 60;
  const [moves, setMoves] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [over, setOver] = useState<null | 'won' | 'lost'>(null);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const finish = (won: boolean, why: string) => {
    setOver(won ? 'won' : 'lost');
    if (won) onSolved();
    else {
      onPrompt(why);
      onMistake(why);
    }
  };

  // Decides whether the finished game counts for this exercise.
  const judge = () => {
    if (!game.isGameOver()) return false;
    const winner = game.winner();
    if (winner === player) finish(true, '');
    else if (winner) finish(false, "He got you this time. Tap Restart and try again.");
    else if (ex.need === 'result') finish(true, '');
    else finish(false, "That's a draw, and we need checkmate. Tap Restart.");
    return true;
  };

  const game = useChessGame(ex.fen, {
    player,
    locked: thinking || !!over,
    onMove: () => {
      const n = moves + 1;
      setMoves(n);
      if (judge()) return;
      if (ex.need !== 'result' && n >= limit) {
        finish(false, `Out of moves: mate within ${limit}. Tap Restart.`);
        return;
      }
      setThinking(true);
      void chooseMoveAsync(game.liveFen(), ex.botLevel).then((uci) => {
        if (!alive.current) return;
        if (uci) game.playUci(uci);
        setThinking(false);
        judge();
      });
    },
  });

  const restart = () => {
    game.reset(ex.fen);
    setMoves(0);
    setOver(null);
    onPrompt(ex.prompt);
  };

  return (
    <View style={{ gap: 10 }}>
      <View style={s.botRow}>
        <Text style={ui.body}>
          vs {bot.name} <Text style={ui.muted}>({bot.rating})</Text>
        </Text>
        <Text style={ui.muted}>{thinking ? 'Thinking...' : ex.need === 'result' ? `Move ${moves + 1}` : `Move ${moves + 1} of ${limit}`}</Text>
      </View>
      <Board game={game} orientation={player} showCoords={useCoords()} />
      {over === 'lost' ? (
        <PressableScale onPress={restart} style={[ui.button, ui.secondary]}>
          <Text style={ui.buttonText}>Restart</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  center: { textAlign: 'center' },
  option: { paddingVertical: 12 },
  botRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
