import { Text, View, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';
import { hermStageForLevel, hermLine } from '@/content/herm';

export default function Home() {
  const level = 1;
  const stage = hermStageForLevel(level);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Chermess</Text>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{hermLine('welcome')}</Text>
      </View>
      <Text style={styles.caption}>
        Herm the {stage.name} - level {level}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  title: { color: colors.amber, fontSize: 40, fontWeight: '800' },
  bubble: {
    backgroundColor: colors.surface,
    borderColor: colors.ember,
    borderWidth: 2,
    borderRadius: 18,
    padding: 16,
    maxWidth: 320,
  },
  bubbleText: { color: colors.parchment, fontSize: 18 },
  caption: { color: colors.muted, fontSize: 14 },
});
