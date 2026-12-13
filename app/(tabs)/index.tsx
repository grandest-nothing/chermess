import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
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
const LIP = 8;

export default function Home() {
  const { width } = useWindowDimensions();
  const side = Math.floor((Math.min(width, 560) - 32 - GAP) / 2);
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
    <Page header={header} topExtra={68} footer={footer} footerExtra={132}>
      <Reveal index={1} style={s.row}>
        <View style={[ui.bubble, s.col, s.phrase]}>
          <Text style={ui.eyebrow}>HERM</Text>
          <Text style={s.phraseText}>{line}</Text>
        </View>
        <View style={[ui.card, s.col, s.streak]}>
          <FlameIcon size={46} color={colors.amber} />
          <Text style={s.streakNum}>{demo.streak}</Text>
          <Text style={s.streakLabel}>DAY STREAK</Text>
        </View>
      </Reveal>

      <Reveal index={2} style={s.row}>
        <View style={[ui.card, s.col, s.goal, { height: side }]}>
          <Ring progress={demo.goalDone / demo.goalTotal} size={84} stroke={10} />
          <Text style={ui.h2}>Daily goal</Text>
          <Text style={[ui.muted, s.center]}>{demo.goalDone} of {demo.goalTotal} lessons</Text>
        </View>
        <PressableScale containerStyle={[s.col, { height: side }]} style={[ui.card, s.cont]} onPress={() => router.navigate('/learn')}>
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
    </Page>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nameCol: { flex: 1, gap: 4 },
  name: { fontSize: 26, lineHeight: 30, letterSpacing: 1 },
  lvlRow: { flexDirection: 'row', justifyContent: 'space-between' },
  lvl: { color: colors.muted, fontSize: 11, letterSpacing: 0.6 },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: GAP },
  col: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  phrase: { justifyContent: 'center', marginBottom: LIP },
  phraseText: { color: colors.parchment, fontSize: 15 },
  streak: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  streakNum: { color: colors.amber, fontSize: 44, lineHeight: 48 },
  streakLabel: { color: colors.muted, fontSize: 11, letterSpacing: 0.8 },
  goal: { alignItems: 'center', justifyContent: 'center', gap: 4 },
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
