import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Board } from '@/components/board/Board';
import { PressableScale } from '@/components/ui/PressableScale';
import { dailyPuzzle, puzzleById } from '@/content/puzzles';
import { hermLine } from '@/content/herm';
import { useChessGame } from '@/lib/useChessGame';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

type Phase = 'idle' | 'wrong' | 'solved';

export default function PuzzleScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const puzzle = (id ? puzzleById(id) : undefined) ?? dailyPuzzle();
  const game = useChessGame(puzzle.fen);
  const [phase, setPhase] = useState<Phase>('idle');
  const [line, setLine] = useState('');

  const key = game.lastMove ? `${game.lastMove.from}${game.lastMove.to}` : null;
  useEffect(() => {
    if (!key) return;
    if (puzzle.solutions.includes(key)) {
      setPhase('solved');
      setLine(hermLine('correct'));
      return;
    }
    setPhase('wrong');
    setLine(hermLine('wrong'));
    const t = setTimeout(() => {
      game.reset();
      setPhase('idle');
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <View style={s.screen}>
      <View style={[ui.bubble, s.wide]}>
        <Text style={ui.eyebrow}>{puzzle.theme.toUpperCase()}</Text>
        <Text style={ui.bubbleText}>{phase === 'idle' ? puzzle.goal : line}</Text>
      </View>
      <View style={s.wide}>
        <Board game={game} />
      </View>
      {phase === 'solved' ? (
        <Animated.View entering={FadeInDown.duration(320)} style={[ui.card, s.wide, s.solved]}>
          <Text style={ui.h2}>Solved!</Text>
          <PressableScale style={[ui.button, ui.primary]} onPress={() => router.back()}>
            <Text style={ui.buttonText}>Done</Text>
          </PressableScale>
        </Animated.View>
      ) : (
        <View style={[s.row, s.wide]}>
          <PressableScale style={[ui.button, ui.secondary, { flex: 1 }]} onPress={() => router.back()}>
            <Text style={ui.buttonText}>Back</Text>
          </PressableScale>
          <PressableScale
            style={[ui.button, ui.secondary, { flex: 1 }]}
            onPress={() => {
              game.reset();
              setPhase('idle');
            }}
          >
            <Text style={ui.buttonText}>Reset</Text>
          </PressableScale>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, paddingTop: 48, gap: 16, alignItems: 'center' },
  wide: { width: '100%', maxWidth: 560 },
  row: { flexDirection: 'row', gap: 12 },
  solved: { gap: 12 },
});
