import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Logo } from '@/components/brand/Logo';
import { colors } from '@/theme/colors';
import { hermLine, hermStageForLevel } from '@/content/herm';

export default function Home() {
  const level = 1;
  const stage = hermStageForLevel(level);
  return (
    <View style={styles.screen}>
      <Logo size={150} />
      <Text style={styles.title}>Chermess</Text>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{hermLine('welcome')}</Text>
      </View>
      <Text style={styles.caption}>
        Herm the {stage.name} - level {level}
      </Text>
      <Link href="/play" asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Play a test game</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { color: colors.amber, fontSize: 36, fontWeight: '800' },
  bubble: {
    backgroundColor: colors.surface,
    borderColor: colors.violet,
    borderWidth: 2,
    borderRadius: 18,
    padding: 16,
    maxWidth: 320,
  },
  bubbleText: { color: colors.parchment, fontSize: 18 },
  caption: { color: colors.muted, fontSize: 14 },
  button: {
    backgroundColor: colors.success,
    borderBottomColor: '#3C964A',
    borderBottomWidth: 5,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 16,
  },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '800' },
});
