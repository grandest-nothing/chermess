import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

export default function Home() {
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
      <View style={s.chip}>
        <FlameIcon size={18} color={colors.amber} />
        <Text style={s.chipText}>{demo.streak}</Text>
      </View>
    </Reveal>
  );
  return (
    <Page header={header} topExtra={68}>
      <Reveal index={1}>
        <View style={ui.bubble}>
          <Text style={ui.eyebrow}>HERM</Text>
          <Text style={ui.bubbleText}>{line}</Text>
        </View>
      </Reveal>

      <Reveal index={2}>
        <View style={[ui.card, s.goal]}>
          <Ring progress={demo.goalDone / demo.goalTotal} />
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>Daily goal</Text>
            <Text style={ui.muted}>{demo.goalDone} of {demo.goalTotal} lessons done today</Text>
          </View>
        </View>
      </Reveal>

      <Reveal index={3}>
        <PressableScale style={[ui.card, s.cont]} onPress={() => router.navigate('/learn')}>
          <View style={{ flex: 1 }}>
            <Text style={ui.eyebrow}>CONTINUE · SECTION 1 · UNIT {unit + 1}</Text>
            <Text style={ui.h2}>{section1Units[unit]}</Text>
          </View>
          <View style={s.go}>
            <PlayIcon size={26} color="white" />
          </View>
        </PressableScale>
      </Reveal>

      <Reveal index={4} style={s.actions}>
        <PressableScale style={[ui.button, ui.primary]} onPress={() => router.push('/play')}>
          <Text style={ui.buttonText}>Play a game</Text>
        </PressableScale>
        <PressableScale style={[ui.button, ui.secondary]} onPress={() => router.navigate('/puzzles')}>
          <Text style={ui.buttonText}>Daily puzzle</Text>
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
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  chipText: { color: colors.amber, fontWeight: '800', fontSize: 16 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  cont: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  go: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: 12 },
});
