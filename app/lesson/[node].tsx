import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Herm, type Face } from '@/components/art/Herm';
import { ExerciseView } from '@/components/lesson/Exercises';
import { HermSays } from '@/components/lesson/HermSays';
import { PressableScale } from '@/components/ui/PressableScale';
import { XP } from '@/config/xp';
import { section1 } from '@/content/section1';
import type { Exercise } from '@/content/types';
import { hermLine } from '@/content/herm';
import { useT } from '@/i18n';
import { completeNode, getState, recordLoss, REPLAYS_PER_DAY } from '@/lib/store';
import { leave } from '@/lib/nav';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

const HEARTS = 3;

type Phase = 'work' | 'right' | 'end' | 'out';

const promptOf = (ex: Exercise) => (ex.kind === 'info' ? ex.text : ex.prompt);

function Heart({ full }: { full: boolean }) {
  return (
    <Svg width={22} height={20} viewBox="0 0 24 22">
      <Path
        d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z"
        fill={full ? '#F05A6E' : 'none'}
        stroke={full ? '#F05A6E' : colors.muted}
        strokeWidth={2}
      />
    </Svg>
  );
}

export default function LessonScreen() {
  const t = useT();
  const { node } = useLocalSearchParams<{ node: string }>();
  const g = Number(node);
  const unit = section1[Math.floor(g / 10)];
  const isTest = g % 10 === 9;
  const lesson = unit ? (isTest ? unit.test : unit.lessons[g % 10]) : undefined;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const w = Math.min(width - 32, 460);

  const [run, setRun] = useState(0); // bumps on retry so every exercise remounts fresh
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('work');
  const [hearts, setHearts] = useState(HEARTS);
  const [hint, setHint] = useState(false);
  const [line, setLine] = useState<{ text: string; face: Face; tone: 'plain' | 'good' | 'bad' } | null>(null);
  const [say, setSay] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A test you already passed can be replayed and left freely; only a test you haven't passed can count as a loss.
  const wasPassed = useRef(getState().completed.includes(g));
  const missed = useRef(new Set<number>());
  const [reward, setReward] = useState<{ xp: number; score: number; first: boolean; left: number; skipped: number; bonus: number } | null>(null);

  const ex = lesson?.exercises[idx];
  const graded = useMemo(() => lesson?.exercises.filter((e) => e.kind !== 'info').length ?? 0, [lesson]);

  useEffect(() => {
    setHint(false);
    setLine(null);
    setSay(null);
  }, [idx, run]);

  useEffect(
    () => () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    },
    [],
  );

  if (!lesson || !ex) {
    return (
      <View style={[s.screen, { paddingTop: top }]}>
        <HermSays text={t('lesson.missing')} face="worried" />
        <PressableScale onPress={() => leave('/learn')} style={[ui.button, ui.secondary, { marginTop: 20 }]}>
          <Text style={ui.buttonText}>{t('lesson.back')}</Text>
        </PressableScale>
      </View>
    );
  }

  // Leaving a unit test half way counts as a lost test. It asks for a second tap first.
  const onClose = () => {
    if (isTest && !wasPassed.current && phase !== 'end' && phase !== 'out') {
      if (!leaving) {
        setLeaving(true);
        if (leaveTimer.current) clearTimeout(leaveTimer.current);
        leaveTimer.current = setTimeout(() => setLeaving(false), 4000);
        return;
      }
      recordLoss('test');
    }
    leave('/learn');
  };

  const finishLesson = () => {
    const score = graded ? Math.round(((graded - missed.current.size) / graded) * 100) : 100;
    const base = isTest ? XP.test : XP.lesson;
    const r = completeNode(g, score, base);
    setReward({ xp: r.xp, score, first: r.firstTime, left: r.replaysLeft, skipped: r.skipped, bonus: r.bonus });
    setPhase('end');
  };

  const next = () => {
    if (idx + 1 >= lesson.exercises.length) finishLesson();
    else {
      setIdx(idx + 1);
      setPhase('work');
    }
  };

  const onMistake = () => {
    missed.current.add(idx);
    setLine({ text: hermLine('wrong'), face: 'worried', tone: 'bad' });
    if (isTest) {
      const left = hearts - 1;
      setHearts(left);
      if (left <= 0) {
        if (!wasPassed.current) recordLoss('test');
        setPhase('out');
      }
    }
  };

  const onSolved = () => {
    setLine({ text: hermLine('correct'), face: 'excited', tone: 'good' });
    setPhase('right');
  };

  const retry = () => {
    missed.current = new Set();
    setHearts(HEARTS);
    setIdx(0);
    setLeaving(false);
    setPhase('work');
    setRun((r) => r + 1);
  };

  const progress = (idx + (phase === 'right' || phase === 'end' ? 1 : 0)) / lesson.exercises.length;
  const prompt = say ?? promptOf(ex);

  if (phase === 'end' && reward) {
    const replayNote = reward.first
      ? null
      : reward.xp > 0
        ? reward.left === 1
          ? t('lesson.replayOne')
          : t('lesson.replayMany', { n: reward.left })
        : t('lesson.replayNone', { n: REPLAYS_PER_DAY });
    return (
      <View style={[s.screen, s.center, { paddingTop: top, paddingBottom: insets.bottom + 20 }]}>
        <Svg width={150} height={204} viewBox="0 0 100 136">
          <Herm face="proud" />
        </Svg>
        <Text style={[ui.h1, s.centerText]}>{isTest ? t('lesson.testPassed') : t('lesson.done')}</Text>
        <Text style={[ui.body, s.centerText]}>{lesson.title}</Text>
        <View style={s.stats}>
          <View style={[ui.card, s.stat]}>
            <Text style={ui.eyebrow}>{t('lesson.xp')}</Text>
            <Text style={ui.h1}>+{reward.xp}</Text>
          </View>
          <View style={[ui.card, s.stat]}>
            <Text style={ui.eyebrow}>{t('lesson.accuracy')}</Text>
            <Text style={ui.h1}>{reward.score}%</Text>
          </View>
        </View>
        {reward.skipped > 0 ? <Text style={[ui.muted, s.centerText]}>{t('lesson.skipped', { n: reward.skipped, xp: reward.bonus })}</Text> : null}
        {replayNote ? <Text style={[ui.muted, s.centerText]}>{replayNote}</Text> : null}
        {isTest ? <Text style={[ui.muted, s.centerText]}>{t('lesson.nextUnit')}</Text> : null}
        <PressableScale onPress={() => leave('/learn')} containerStyle={{ alignSelf: 'stretch' }} style={[ui.button, ui.primary]}>
          <Text style={[ui.buttonText, { color: colors.ink }]}>{t('lesson.continue')}</Text>
        </PressableScale>
      </View>
    );
  }

  if (phase === 'out') {
    return (
      <View style={[s.screen, s.center, { paddingTop: top, paddingBottom: insets.bottom + 20 }]}>
        <Svg width={130} height={177} viewBox="0 0 100 136">
          <Herm face="worried" />
        </Svg>
        <Text style={[ui.h1, s.centerText]}>{t('lesson.outTitle')}</Text>
        <Text style={[ui.body, s.centerText]}>{t('lesson.outBody')}</Text>
        <PressableScale onPress={retry} containerStyle={{ alignSelf: 'stretch' }} style={[ui.button, ui.primary]}>
          <Text style={[ui.buttonText, { color: colors.ink }]}>{t('lesson.tryAgain')}</Text>
        </PressableScale>
        <PressableScale onPress={() => leave('/learn')} containerStyle={{ alignSelf: 'stretch' }} style={[ui.button, ui.secondary]}>
          <Text style={ui.buttonText}>{t('lesson.backToPath')}</Text>
        </PressableScale>
      </View>
    );
  }

  return (
    <View style={[s.screen, { paddingTop: top }]}>
      <View style={[s.header, { width: w }]}>
        <PressableScale onPress={onClose} style={s.close}>
          <Svg width={18} height={18} viewBox="0 0 18 18">
            <Path d="M3 3l12 12M15 3L3 15" stroke={leaving ? '#F05A6E' : colors.muted} strokeWidth={3} strokeLinecap="round" />
          </Svg>
        </PressableScale>
        <View style={s.track}>
          <View style={[s.fill, { width: `${Math.max(4, progress * 100)}%` }]} />
        </View>
        {isTest ? (
          <View style={s.hearts}>
            {Array.from({ length: HEARTS }, (_, i) => (
              <Heart key={i} full={i < hearts} />
            ))}
          </View>
        ) : null}
      </View>
      {leaving ? (
        <View style={[ui.card, s.leaveNote, { width: w }]}>
          <Text style={ui.muted}>{t('lesson.leaveNote')}</Text>
        </View>
      ) : null}

      <ScrollView style={{ alignSelf: 'stretch' }} contentContainerStyle={[s.body, { width: w }]} showsVerticalScrollIndicator={false}>
        {ex.kind === 'info' ? <Text style={[ui.h1, s.infoTitle]}>{ex.title}</Text> : null}
        <HermSays
          key={`say-${run}-${idx}`}
          text={phase === 'right' && line ? line.text : line ? `${line.text} ${prompt}` : prompt}
          face={line?.face ?? (ex.kind === 'info' ? 'happy' : 'determined')}
          tone={line?.tone ?? 'plain'}
        />
        <ExerciseView
          key={`ex-${run}-${idx}`}
          ex={ex}
          showHint={hint}
          onMistake={onMistake}
          onSolved={onSolved}
          onPrompt={(text) => {
            setLine(null);
            setSay(text);
          }}
        />
        {hint && ex.kind !== 'info' ? (
          <View style={[ui.card, s.hint]}>
            <Text style={ui.eyebrow}>{t('lesson.hint')}</Text>
            <Text style={ui.body}>{ex.hint}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={[s.footer, { width: w, paddingBottom: insets.bottom + 16 }]}>
        {ex.kind === 'info' || phase === 'right' ? (
          <PressableScale onPress={next} containerStyle={{ flex: 1 }} style={[ui.button, ui.primary]}>
            <Text style={[ui.buttonText, { color: colors.ink }]}>{idx + 1 >= lesson.exercises.length ? t('lesson.finish') : t('lesson.continue')}</Text>
          </PressableScale>
        ) : (
          <PressableScale onPress={() => setHint(true)} disabled={hint} containerStyle={{ flex: 1 }} style={[ui.button, ui.secondary, hint && { opacity: 0.5 }]}>
            <Text style={ui.buttonText}>{t('lesson.hint')}</Text>
          </PressableScale>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  center: { justifyContent: 'center', gap: 14, paddingHorizontal: 24 },
  centerText: { textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 44 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 14, borderRadius: 7, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 7, backgroundColor: colors.success },
  hearts: { flexDirection: 'row', gap: 4 },
  leaveNote: { paddingVertical: 10, marginTop: 4 },
  body: { alignSelf: 'center', gap: 14, paddingTop: 12, paddingBottom: 20 },
  infoTitle: { textAlign: 'center' },
  hint: { gap: 4, paddingVertical: 12 },
  footer: { flexDirection: 'row', gap: 12, paddingTop: 10 },
  stats: { flexDirection: 'row', gap: 12, alignSelf: 'stretch' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
});
