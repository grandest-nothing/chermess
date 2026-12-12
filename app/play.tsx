import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Board } from '@/components/board/Board';
import { useChessGame, type GameStatus } from '@/lib/useChessGame';
import { isSoundEnabled, setSoundEnabled } from '@/lib/sound';
import { colors } from '@/theme/colors';

function hermSays(status: GameStatus, turn: 'w' | 'b'): string {
  switch (status) {
    case 'check':
      return 'Check! The king is wiggling. Save him!';
    case 'checkmate':
      return `Checkmate! ${turn === 'w' ? 'Black' : 'White'} wins. I need a moment.`;
    case 'stalemate':
      return 'Stalemate! Nobody wins, nobody loses, everybody sighs.';
    case 'draw':
      return 'A draw! Everybody gets a snack.';
    default:
      return turn === 'w' ? 'White to move. Tap a piece, brave pawn!' : 'Black to move. Take your time, I am not going anywhere.';
  }
}

export default function Play() {
  const game = useChessGame();
  const [sound, setSound] = useState(isSoundEnabled());
  const toggleSound = () => {
    setSoundEnabled(!sound);
    setSound(!sound);
  };
  return (
    <View style={styles.screen}>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{hermSays(game.status, game.turn)}</Text>
      </View>
      <View style={styles.boardWrap}>
        <Board game={game} />
      </View>
      <View style={styles.row}>
        <Pressable style={[styles.button, styles.secondary]} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.secondary]} onPress={toggleSound}>
          <Text style={styles.buttonText}>{sound ? 'Sound on' : 'Sound off'}</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.primary]} onPress={game.reset}>
          <Text style={styles.buttonText}>New game</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16, paddingTop: 48, gap: 16, alignItems: 'center' },
  bubble: {
    backgroundColor: colors.surface,
    borderColor: colors.violet,
    borderWidth: 2,
    borderRadius: 18,
    padding: 14,
    width: '100%',
    maxWidth: 560,
  },
  bubbleText: { color: colors.parchment, fontSize: 16, fontWeight: '600' },
  boardWrap: { width: '100%', maxWidth: 560 },
  row: { flexDirection: 'row', gap: 12, width: '100%', maxWidth: 560 },
  button: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderBottomWidth: 5 },
  primary: { backgroundColor: colors.success, borderBottomColor: '#3C964A' },
  secondary: { backgroundColor: colors.surface, borderBottomColor: '#22123F' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '800' },
});
