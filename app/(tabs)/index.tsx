import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/brand/Logo';
import { FlameIcon, GearIcon, PlayIcon } from '@/components/nav/icons';
import { Bar, Ring } from '@/components/ui/Meters';
import { Page } from '@/components/ui/Page';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { hermLine, hermStageForLevel } from '@/content/herm';
import { section1Units } from '@/content/sections';
import { useLevel, useProgress } from '@/lib/progress';
import { dayKey, useStore } from '@/lib/store';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { TAB_BAR_HEIGHT, TAB_FLOAT } from '@/theme/motion';
import { ui } from '@/theme/ui';

const GAP = 12;
const HEADER = 68;
const FOOTER = 136;
const MARGIN = 16;

export default function Home() {
  const { width, height } = useWindowDimensions();
  const topInset = useTopInset();
  const insets = useSafeAreaInsets();
  const [w, setW] = useState(Math.min(width, 560) - 32);
  // Both rows use the same two pixel-exact columns, so the split line is identical.
  const side = Math.floor((w - GAP) / 2);
  const topH = Math.round(side * 0.8);
  const lvl = useLevel();
  const progress = useProgress();
  const name = useStore((st) => st.profile.name);
  const streak = useStore((st) => st.streak);
  const daily = useStore((st) => st.daily);
  const goalTarget = useStore((st) => st.goalTarget);
  const stage = hermStageForLevel(lvl.level);
  const [line] = useState(() => hermLine('welcome'));
  const unit = Math.floor(progress.firstOpenNode() / 10);
  // A streak only counts if the last active day was today or yesterday (hydrate clears older ones).
  const streakCount = streak.count;
  const goalDone = daily.day === dayKey() ? daily.lessons : 0;

  // The helmet sits in the free space between the squares and the pinned buttons, so nothing covers it.
  const contentBottom = topInset + 8 + HEADER + topH + 16 + side;
  const footerTop = height - (TAB_BAR_HEIGHT + TAB_FLOAT + insets.bottom + 12 + FOOTER);
  const free = footerTop - contentBottom - MARGIN * 2;
  const logoSize = Math.min(180, Math.floor(free));
  const backdrop =
    logoSize >= 72 ? (
      <View
        pointerEvents="none"
        style={[s.backdrop, { top: contentBottom + MARGIN + (free - logoSize) / 2 }]}
      >
        <View style={{ opacity: 0.3 }}>
          <Logo size={logoSize} background={false} />
        </View>
      </View>
    ) : null;

  const header = (
    <Reveal index={0} style={s.top}>
      <Logo size={52} />
      <View style={s.nameCol}>
        <Text style={[ui.h1, s.name]} numberOfLines={1}>{name.toUpperCase()}</Text>
        <View style={s.lvlRow}>
          <Text style={s.lvl}>{lvl.hermes ? 'HERMES' : `LEVEL ${lvl.level}`} {stage.name.toUpperCase()}</Text>
          <Text style={s.lvl}>{lvl.hermes ? `${lvl.xp} XP` : `${lvl.xpIntoLevel} / ${lvl.xpForNext} XP`}</Text>
        </View>
        <Bar progress={lvl.hermes ? 1 : lvl.xpIntoLevel / lvl.xpForNext} height={6} />
      </View>
      <PressableScale onPress={() => router.push('/settings')} style={s.gear}>
        <GearIcon size={26} color={colors.muted} />
      </PressableScale>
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
    <Page header={header} topExtra={HEADER} footer={footer} footerExtra={132} backdrop={backdrop}>
      <View style={s.stack} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <Reveal index={1} style={s.row}>
          <View style={[ui.bubble, s.phrase, { width: side, height: topH }]}>
            <Text style={ui.eyebrow}>HERM</Text>
            <Text style={s.phraseText}>{line}</Text>
          </View>
          <View style={[ui.card, s.streak, { width: side, height: topH }]}>
            <FlameIcon size={46} color={colors.amber} />
            <Text style={s.streakNum}>{streakCount}</Text>
            <Text style={s.streakLabel}>DAY STREAK</Text>
          </View>
        </Reveal>

        <Reveal index={2} style={s.row}>
          <View style={[ui.card, s.goal, { width: side, height: side }]}>
            <Ring progress={Math.min(1, goalDone / goalTarget)} size={84} stroke={10} />
            <Text style={ui.h2}>Daily goal</Text>
            <Text style={[ui.muted, s.center]}>{Math.min(goalDone, goalTarget)} of {goalTarget} lessons</Text>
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
  backdrop: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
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
  gear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
