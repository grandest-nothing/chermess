import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Board } from '@/components/board/Board';
import { PressableScale } from '@/components/ui/PressableScale';
import { dailyPuzzle, puzzleById } from '@/content/puzzles';
import { hermLine } from '@/content/herm';
import { useT } from '@/i18n';
import { getState, recordLoss, solvePuzzle, useStore } from '@/lib/store';
import { useChessGame } from '@/lib/useChessGame';
import { leave } from '@/lib/nav';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

// Same x10 scale as lessons (60) and bot games (100).
const PUZZLE_XP = 50;

// 'reply' is the short moment when the opponent answers your move in a multi-move puzzle.
type Phase = 'idle' | 'reply' | 'wrong' | 'solved';

export default function PuzzleScreen() {
  const t = useT();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const puzzle = (id ? puzzleById(id) : undefined) ?? dailyPuzzle();
  const [phase, setPhase] = useState<Phase>('idle');
  const side = puzzle.fen.split(' ')[1] === 'b' ? 'b' : 'w';
  const game = useChessGame(puzzle.fen, { player: side, locked: phase !== 'idle' });
  const top = useTopInset();
  const coords = useStore((st) => st.settings.showCoords);
  const [earned, setEarned] = useState(0);
  const [line, setLine] = useState('');
  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Index of the next move of the solution line the player has to find.
  const step = useRef(0);
  // True while the opponent's scripted reply is being played, so it isn't mistaken for the player's move.
  const scripted = useRef(false);
  // Puzzles you already solved can be replayed and left freely, they never count as a loss.
  const alreadySolved = useRef(getState().solvedPuzzles.includes(puzzle.id));

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    [],
  );

  // Leaving an unsolved puzzle counts as a loss. It asks for a second tap first.
  const onBack = () => {
    if (phase !== 'solved' && !alreadySolved.current) {
      if (!leaving) {
        setLeaving(true);
        if (leaveTimer.current) clearTimeout(leaveTimer.current);
        leaveTimer.current = setTimeout(() => setLeaving(false), 4000);
        return;
      }
      recordLoss('puzzle');
    }
    leave('/puzzles');
  };

  const restart = () => {
    step.current = 0;
    scripted.current = false;
    game.reset();
    setPhase('idle');
  };

  const key = game.lastMove ? `${game.lastMove.from}${game.lastMove.to}` : null;
  useEffect(() => {
    if (!key) return;
    if (scripted.current) {
      scripted.current = false;
      return;
    }
    const full = puzzle.line;
    const mated = game.status === 'checkmate';
    const correct = full ? key === full[step.current]?.slice(0, 4) || mated : puzzle.solutions.includes(key);
    if (!correct) {
      setPhase('wrong');
      setLine(hermLine('wrong'));
      const timer = setTimeout(restart, 1000);
      return () => clearTimeout(timer);
    }
    if (full && !mated && step.current + 1 < full.length) {
      // Right so far: the opponent answers, then it is your turn again.
      step.current += 1;
      setPhase('reply');
      const timer = setTimeout(() => {
        scripted.current = true;
        game.playUci(full[step.current]);
        step.current += 1;
        setPhase('idle');
      }, 550);
      return () => clearTimeout(timer);
    }
    const { firstTime } = solvePuzzle(puzzle.id, PUZZLE_XP);
    setEarned(firstTime ? PUZZLE_XP : 0);
    setPhase('solved');
    setLeaving(false);
    setLine(hermLine('correct'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <View style={[s.screen, { paddingTop: top }]}>
      <View style={[ui.bubble, s.wide]}>
        <Text style={ui.eyebrow}>{puzzle.theme.toUpperCase()}</Text>
        <Text style={ui.bubbleText}>{phase === 'idle' || phase === 'reply' ? puzzle.goal : line}</Text>
      </View>
      <View style={s.wide}>
        <Board game={game} orientation={side} showCoords={coords} />
      </View>
      {phase === 'solved' ? (
        <Animated.View entering={FadeInDown.duration(320)} style={[ui.card, s.wide, s.solved]}>
          <Text style={ui.h2}>{t('puzzle.solved')}</Text>
          <Text style={ui.muted}>{earned ? t('game.xp', { xp: earned }) : t('puzzle.already')}</Text>
          <PressableScale style={[ui.button, ui.primary]} onPress={() => leave('/puzzles')}>
            <Text style={ui.buttonText}>{t('puzzle.done')}</Text>
          </PressableScale>
        </Animated.View>
      ) : (
        <>
          {leaving ? <Text style={[ui.muted, s.wide, { textAlign: 'center' }]}>{t('puzzle.leaveNote')}</Text> : null}
          <View style={[s.row, s.wide]}>
            <PressableScale style={[ui.button, leaving ? s.danger : ui.secondary, { flex: 1 }]} onPress={onBack}>
              <Text style={ui.buttonText}>{leaving ? t('puzzle.leaveLoss') : t('puzzle.back')}</Text>
            </PressableScale>
            <PressableScale style={[ui.button, ui.secondary, { flex: 1 }]} onPress={restart}>
              <Text style={ui.buttonText}>{t('puzzle.reset')}</Text>
            </PressableScale>
          </View>
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, gap: 16, alignItems: 'center' },
  wide: { width: '100%', maxWidth: 560 },
  row: { flexDirection: 'row', gap: 12 },
  solved: { gap: 12 },
  danger: { backgroundColor: '#C9374B', borderBottomColor: '#8A2231' },
});
