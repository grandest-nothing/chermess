import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { HermBackdrop } from '@/components/art/HermBackdrop';
import { Logo } from '@/components/brand/Logo';
import { FlameIcon, PlayIcon } from '@/components/nav/icons';
import { Bar, Ring } from '@/components/ui/Meters';
import { Page } from '@/components/ui/Page';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { demo } from '@/content/demo';
import { hermLine, hermStageForLevel } from '@/content/herm';
import { section1Units } from '@/content/sections';
import { firstOpenNode } from '@/lib/progress';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

const GAP = 12;

export default function Home() {
  const { width } = useWindowDimensions();
  const [w, setW] = useState(Math.min(width, 560) - 32);
  // Both rows use the same two pixel-exact columns, so the split line is identical.
  const side = Math.floor((w - GAP) / 2);
  const topH = Math.round(side * 0.8);
  const stage = hermStageForLevel(demo.level);
  const [line] = useState(() => hermLine('welcome'));
  const unit = Math.floor(firstOpenNode() / 10);
  const header = (
    <Reveal index={0} style={s.top}>
      <Logo size={52} />
      <View style={s.nameCol}>
        <Text style={[ui.h1, s.name]}>CHERMESS</Text>
        <View style={s.lvlRow}>
          <Text style={s.lvl}>LEVEL {demo.level} {stage.name.toUpperCase()}</Text>
          <Text style={s.lvl}>{demo.xp} / {demo.xpToNext} XP</Text>
        </View>
        <Bar progress={demo.xp / demo.xpToNext} height={6} />
      </View>
    </Reveal>
  );
  const footer = (
    <Reveal index={3} style={s.buttons}>
      <PressableScale style={[ui.button, ui.secondary]} onPress={() => router.navigate('/puzzles')}>
        <Text style={ui.buttonText}>Daily puzzle</Text>
      </PressableScale>
      <PressableScale style={[ui.button, ui.primary]} onPress={() => router.push('/play')}>
        <Text style={ui.buttonText}>Play a game</Text>
      </PressableScale>
    </Reveal>
  );
  return (
    <Page
      header={header}
      topExtra={68}
      footer={footer}
      footerExtra={132}
      backdrop={<HermBackdrop bottom={150} opacity={0.5} />}
    >
      <View style={s.stack} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <Reveal index={1} style={s.row}>
          <View style={[ui.bubble, s.phrase, { width: side, height: topH }]}>
            <Text style={ui.eyebrow}>HERM</Text>
            <Text style={s.phraseText}>{line}</Text>
          </View>
          <View style={[ui.card, s.streak, { width: side, height: topH }]}>
            <FlameIcon size={46} color={colors.amber} />
            <Text style={s.streakNum}>{demo.streak}</Text>
            <Text style={s.streakLabel}>DAY STREAK</Text>
          </View>
        </Reveal>

        <Reveal index={2} style={s.row}>
          <View style={[ui.card, s.goal, { width: side, height: side }]}>
            <Ring progress={demo.goalDone / demo.goalTotal} size={84} stroke={10} />
            <Text style={ui.h2}>Daily goal</Text>
            <Text style={[ui.muted, s.center]}>{demo.goalDone} of {demo.goalTotal} lessons</Text>
          </View>
          <PressableScale containerStyle={{ width: side, height: side }} style={[ui.card, s.cont]} onPress={() => router.navigate('/learn')}>
            <View>
              <Text style={ui.eyebrow}>CONTINUE</Text>
              <Text style={s.contUnit}>UNIT {unit + 1}</Text>
              <Text style={ui.muted}>{section1Units[unit]}</Text>
            </View>
            <View style={s.go}>
              <PlayIcon size={30} color="white" />
            </View>
          </PressableScale>
        </Reveal>
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nameCol: { flex: 1, gap: 4 },
  name: { fontSize: 26, lineHeight: 30, letterSpacing: 1 },
  lvlRow: { flexDirection: 'row', justifyContent: 'space-between' },
  lvl: { color: colors.muted, fontSize: 11, letterSpacing: 0.6 },
  stack: { width: '100%', gap: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  phrase: { justifyContent: 'center', borderRadius: 22, borderBottomWidth: 5, flexGrow: 0, flexShrink: 0 },
  phraseText: { color: colors.parchment, fontSize: 15 },
  streak: { alignItems: 'center', justifyContent: 'center', gap: 2, flexGrow: 0, flexShrink: 0 },
  streakNum: { color: colors.amber, fontSize: 44, lineHeight: 48 },
  streakLabel: { color: colors.muted, fontSize: 11, letterSpacing: 0.8 },
  goal: { alignItems: 'center', justifyContent: 'center', gap: 4, flexGrow: 0, flexShrink: 0 },
  center: { textAlign: 'center' },
  cont: { justifyContent: 'space-between' },
  contUnit: { color: colors.parchment, fontSize: 26, lineHeight: 30 },
  go: {
    alignSelf: 'flex-end',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttons: { gap: 12 },
});
