import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, AVATAR_KINDS } from '@/components/ui/Avatar';
import { BackButton } from '@/components/ui/BackButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { availability, deleteRemoteAccount, PROVIDERS, signIn, type ProviderInfo } from '@/lib/auth';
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

  const detail = linked
    ? `Connected${linked.email ? ` as ${linked.email}` : linked.name ? ` as ${linked.name}` : ''}`
    : (msg ?? (status && !status.ready ? `${status.why} ${p.note}` : p.note));

  return (
    <Row
      label={p.label}
      detail={detail}
      right={
        linked ? (
          <PressableScale onPress={() => unlinkAccount(p.id)} style={[s.pill, ui.secondary]}>
            <Text style={s.pillText}>DISCONNECT</Text>
          </PressableScale>
        ) : (
          <PressableScale onPress={connect} disabled={busy} style={[s.pill, status?.ready ? s.pillReady : s.pillIdle]}>
            <Text style={[s.pillText, status?.ready && { color: colors.ink }]}>{busy ? '...' : 'CONNECT'}</Text>
          </PressableScale>
        )
      }
    />
  );
}

export default function Settings() {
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
        <Text style={ui.h1}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: insets.bottom + 40 }]} showsVerticalScrollIndicator={false}>
        <Section title="PROFILE">
          <Text style={ui.muted}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => setProfileName(name)}
            onSubmitEditing={() => setProfileName(name)}
            maxLength={24}
            placeholder="Your name"
            placeholderTextColor={colors.muted}
            style={s.input}
          />
          <Text style={ui.muted}>Avatar</Text>
          <View style={s.avatars}>
            {AVATAR_KINDS.map((k, i) => (
              <PressableScale key={k} onPress={() => setAvatar(i)} style={[s.avatar, profile.avatar === i && s.avatarOn]}>
                <Avatar index={i} size={60} />
              </PressableScale>
            ))}
          </View>
        </Section>

        <Section title="ACCOUNT">
          <Text style={ui.body}>{accounts.length ? 'Your progress is linked to the accounts below.' : "You're playing as a guest."}</Text>
          <Text style={ui.muted}>
            {accounts.length
              ? 'Cloud sync turns on once the Chermess server is live. Until then everything is saved on this device.'
              : 'Progress is saved on this device only. Connect an account to keep it when you switch phones.'}
          </Text>
          <View style={s.divider} />
          {PROVIDERS.map((p) => (
            <AccountRow key={p.id} p={p} />
          ))}
        </Section>

        <Section title="GAME">
          <Row label="Sound" right={<Toggle on={settings.sound} onPress={() => setSetting('sound', !settings.sound)} />} />
          <Row
            label="Click sound"
            detail="A soft tuk when you tap buttons, plus a light vibration on phones."
            right={<Toggle on={settings.clicks} onPress={() => setSetting('clicks', !settings.clicks)} />}
          />
          <Row label="Board coordinates" detail="Letters and numbers on the board edge." right={<Toggle on={settings.showCoords} onPress={() => setSetting('showCoords', !settings.showCoords)} />} />
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>Pawn promotion</Text>
            <Text style={ui.muted}>When a pawn reaches the last row: always become a queen, or choose the piece each time.</Text>
            <Segments
              items={[
                { label: 'ALWAYS QUEEN', value: 'queen' as const },
                { label: 'CHOOSE', value: 'choose' as const },
              ]}
              value={settings.promotion}
              onChange={(v) => setSetting('promotion', v)}
            />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>Computer strength</Text>
            <Text style={ui.muted}>Auto follows your level and recent results. Easier or Harder shifts it by two steps.</Text>
            <Segments
              items={[
                { label: 'EASIER', value: -2 },
                { label: 'AUTO', value: 0 },
                { label: 'HARDER', value: 2 },
              ]}
              value={settings.botPreference}
              onChange={(v) => setSetting('botPreference', v)}
            />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={ui.body}>Daily goal</Text>
            <Segments
              items={[1, 3, 5, 10].map((n) => ({ label: `${n} ${n === 1 ? 'LESSON' : 'LESSONS'}`, value: n }))}
              value={goal}
              onChange={setGoalTarget}
            />
          </View>
        </Section>

        <Section title="DATA">
          <ConfirmButton
            label="RESET PROGRESS"
            confirm="TAP AGAIN TO RESET"
            onConfirm={() => {
              resetProgress();
              setDone('Progress reset. Your profile and settings stayed.');
            }}
          />
          <ConfirmButton
            label="DELETE ACCOUNT AND DATA"
            confirm="TAP AGAIN TO DELETE EVERYTHING"
            onConfirm={async () => {
              await deleteRemoteAccount();
              await deleteEverything();
              setName('Player');
              setDone('Everything was deleted from this device.');
            }}
          />
          {done ? <Text style={ui.muted}>{done}</Text> : null}
        </Section>

        <Section title="ABOUT">
          <Row label="Version" detail={Constants.expoConfig?.version ?? '0.1.0'} />
          <Row label="Privacy policy" detail="Coming before the store release." />
          <Row label="Terms of use" detail="Coming before the store release." />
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
