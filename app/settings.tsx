import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, AVATAR_KINDS } from '@/components/ui/Avatar';
import { BackButton } from '@/components/ui/BackButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { availability, deleteRemoteAccount, PROVIDERS, signIn, type ProviderInfo } from '@/lib/auth';
import { useT } from '@/i18n';
import {
  deleteEverything,
  linkAccount,
  resetProgress,
  setAvatar,
  setGoalTarget,
  setProfileName,
  setSetting,
  unlinkAccount,
  useStore,
} from '@/lib/store';
import { leave } from '@/lib/nav';
import { useTopInset } from '@/lib/useTopInset';
import { colors } from '@/theme/colors';
import { ui } from '@/theme/ui';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={ui.eyebrow}>{title}</Text>
      <View style={[ui.card, s.card]}>{children}</View>
    </View>
  );
}

function Row({ label, detail, right }: { label: string; detail?: string; right?: ReactNode }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={ui.body}>{label}</Text>
        {detail ? <Text style={ui.muted}>{detail}</Text> : null}
      </View>
      {right}
    </View>
  );
}

function Toggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={[s.toggle, on && s.toggleOn]}>
      <View style={[s.knob, on && { alignSelf: 'flex-end' }]} />
    </PressableScale>
  );
}

function Segments<T extends string | number>({ items, value, onChange }: { items: { label: string; value: T }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={s.segments}>
      {items.map((it) => (
        <PressableScale key={String(it.value)} onPress={() => onChange(it.value)} containerStyle={{ flex: 1 }} style={[s.segment, it.value === value && s.segmentOn]}>
          <Text style={[s.segmentText, it.value === value && { color: colors.ink }]}>{it.label}</Text>
        </PressableScale>
      ))}
    </View>
  );
}

// Destructive actions ask for a second tap instead of a popup, which behaves the same on phones and the web.
function ConfirmButton({ label, confirm, onConfirm }: { label: string; confirm: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <PressableScale
      onPress={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}
      style={[ui.button, armed ? s.danger : ui.secondary]}
    >
      <Text style={ui.buttonText}>{armed ? confirm : label}</Text>
    </PressableScale>
  );
}

function AccountRow({ p }: { p: ProviderInfo }) {
  const t = useT();
  const linked = useStore((st) => st.accounts.find((a) => a.provider === p.id));
  const [status, setStatus] = useState<{ ready: boolean; why?: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void availability(p.id).then(setStatus);
  }, [p.id]);

  const connect = async () => {
    setBusy(true);
    setMsg(null);
    const r = await signIn(p.id);
    setBusy(false);
    if (r.ok) linkAccount(r.account);
    else if (r.reason !== 'cancelled') setMsg(r.message);
  };

  const who = linked ? (linked.email ?? linked.name) : undefined;
  const detail = linked
    ? who
      ? t('settings.connectedAs', { who })
      : t('settings.connected')
    : (msg ?? (status && !status.ready ? `${status.why} ${p.note}` : p.note));

  return (
    <Row
      label={p.label}
      detail={detail}
      right={
        linked ? (
          <PressableScale onPress={() => unlinkAccount(p.id)} style={[s.pill, ui.secondary]}>
            <Text style={s.pillText}>{t('settings.disconnect')}</Text>
          </PressableScale>
        ) : (
          <PressableScale onPress={connect} disabled={busy} style={[s.pill, status?.ready ? s.pillReady : s.pillIdle]}>
            <Text style={[s.pillText, status?.ready && { color: colors.ink }]}>{busy ? '...' : t('settings.connect')}</Text>
          </PressableScale>
        )
      }
    />
  );
}

export default function Settings() {
  const t = useT();
  const top = useTopInset();
  const insets = useSafeAreaInsets();
  const profile = useStore((st) => st.profile);
  const accounts = useStore((st) => st.accounts);
  const settings = useStore((st) => st.settings);
  const goal = useStore((st) => st.goalTarget);
  const [name, setName] = useState(profile.name);
  const [done, setDone] = useState<string | null>(null);

  return (
    <View style={[s.screen, { paddingTop: top }]}>
      <View style={s.header}>
        <BackButton onPress={() => leave('/')} />
        <Text style={ui.h1}>{t('settings.title')}</Text>
      </View>
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
        <Section title={t('settings.profile')}>
          <Text style={ui.muted}>{t('settings.name')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => setProfileName(name)}
            onSubmitEditing={() => setProfileName(name)}
            maxLength={24}
            placeholder={t('settings.namePlaceholder')}
            placeholderTextColor={colors.muted}
            style={s.input}
          />
          <Text style={ui.muted}>{t('settings.avatar')}</Text>
          <View style={s.avatars}>
            {AVATAR_KINDS.map((k, i) => (
              <PressableScale key={k} onPress={() => setAvatar(i)} style={[s.avatar, profile.avatar === i && s.avatarOn]}>
                <Avatar index={i} size={60} />
              </PressableScale>
            ))}
          </View>
        </Section>

        <Section title={t('settings.account')}>
          <Text style={ui.body}>{accounts.length ? t('settings.linked') : t('settings.guest')}</Text>
          <Text style={ui.muted}>{accounts.length ? t('settings.syncLater') : t('settings.localOnly')}</Text>
          <View style={s.divider} />
          {PROVIDERS.map((p) => (
            <AccountRow key={p.id} p={p} />
          ))}
        </Section>

        <Section title={t('settings.game')}>
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>{t('settings.language')}</Text>
            <Text style={ui.muted}>{t('settings.languageDetail')}</Text>
            <Segments
              items={[
                { label: t('settings.langAuto'), value: 'auto' as const },
                { label: 'ENGLISH', value: 'en' as const },
                { label: 'PORTUGUÊS', value: 'pt' as const },
              ]}
              value={settings.language}
              onChange={(v) => setSetting('language', v)}
            />
          </View>
          <Row label={t('settings.sound')} right={<Toggle on={settings.sound} onPress={() => setSetting('sound', !settings.sound)} />} />
          <Row
            label={t('settings.click')}
            detail={t('settings.clickDetail')}
            right={<Toggle on={settings.clicks} onPress={() => setSetting('clicks', !settings.clicks)} />}
          />
          <Row label={t('settings.coords')} detail={t('settings.coordsDetail')} right={<Toggle on={settings.showCoords} onPress={() => setSetting('showCoords', !settings.showCoords)} />} />
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>{t('settings.promotion')}</Text>
            <Text style={ui.muted}>{t('settings.promotionDetail')}</Text>
            <Segments
              items={[
                { label: t('settings.alwaysQueen'), value: 'queen' as const },
                { label: t('settings.choose'), value: 'choose' as const },
              ]}
              value={settings.promotion}
              onChange={(v) => setSetting('promotion', v)}
            />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>{t('settings.botStrength')}</Text>
            <Text style={ui.muted}>{t('settings.botDetail')}</Text>
            <Segments
              items={[
                { label: t('settings.easier'), value: -2 },
                { label: t('settings.auto'), value: 0 },
                { label: t('settings.harder'), value: 2 },
              ]}
              value={settings.botPreference}
              onChange={(v) => setSetting('botPreference', v)}
            />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>{t('settings.dailyGoal')}</Text>
            <Segments
              items={[1, 3, 5, 10].map((n) => ({ label: n === 1 ? t('settings.lesson1') : t('settings.lessons', { n }), value: n }))}
              value={goal}
              onChange={setGoalTarget}
            />
          </View>
        </Section>

        <Section title={t('settings.data')}>
          <ConfirmButton
            label={t('settings.reset')}
            confirm={t('settings.resetConfirm')}
            onConfirm={() => {
              resetProgress();
              setDone(t('settings.resetDone'));
            }}
          />
          <ConfirmButton
            label={t('settings.delete')}
            confirm={t('settings.deleteConfirm')}
            onConfirm={async () => {
              await deleteRemoteAccount();
              await deleteEverything();
              setName('Player');
              setDone(t('settings.deleteDone'));
            }}
          />
          {done ? <Text style={ui.muted}>{done}</Text> : null}
        </Section>

        <Section title={t('settings.about')}>
          <Row label={t('settings.version')} detail={Constants.expoConfig?.version ?? '0.1.0'} />
          <Row label={t('settings.privacy')} detail={t('settings.soon')} />
          <Row label={t('settings.terms')} detail={t('settings.soon')} />
        </Section>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, width: '100%', maxWidth: 560, alignSelf: 'center', paddingBottom: 8 },
  body: { paddingHorizontal: 16, gap: 18, width: '100%', maxWidth: 560, alignSelf: 'center', paddingTop: 8 },
  section: { gap: 8 },
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  divider: { height: 1, backgroundColor: 'rgba(160,140,205,0.25)' },
  input: {
    backgroundColor: colors.bg,
    color: colors.parchment,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Rakkas_400Regular',
  },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  avatar: { padding: 3, borderRadius: 22, borderWidth: 3, borderColor: 'transparent' },
  avatarOn: { borderColor: colors.amber },
  toggle: { width: 52, height: 30, borderRadius: 15, backgroundColor: colors.bg, padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: colors.success },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.parchment },
  segments: { flexDirection: 'row', gap: 6, backgroundColor: colors.bg, borderRadius: 14, padding: 4 },
  segment: { paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segmentOn: { backgroundColor: colors.amber },
  segmentText: { color: colors.parchment, fontSize: 12, letterSpacing: 0.6 },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderBottomWidth: 3 },
  pillReady: { backgroundColor: colors.amber, borderBottomColor: '#C98A10' },
  pillIdle: { backgroundColor: colors.bg, borderBottomColor: '#0E0820' },
  pillText: { color: colors.parchment, fontSize: 12, letterSpacing: 0.6 },
  danger: { backgroundColor: '#C9374B', borderBottomColor: '#8A2231' },
});
