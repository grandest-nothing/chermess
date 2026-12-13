import { useEffect } from 'react';
import { Rakkas_400Regular, useFonts } from '@expo-google-fonts/rakkas';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { applyDefaultFont } from '@/lib/font';
import { setClicksEnabled, setSoundEnabled } from '@/lib/sound';
import { hydrate, useStore } from '@/lib/store';
import { colors } from '@/theme/colors';

applyDefaultFont();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Rakkas_400Regular });
  const hydrated = useStore((st) => st.hydrated);
  const sound = useStore((st) => st.settings.sound);
  const clicks = useStore((st) => st.settings.clicks);
  useEffect(() => {
    void hydrate();
  }, []);
  useEffect(() => setSoundEnabled(sound), [sound]);
  useEffect(() => setClicksEnabled(clicks), [clicks]);
  // Wait for the font and the saved progress, so nothing flashes with the wrong numbers.
  if ((!loaded && !error) || !hydrated) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="play" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="puzzle" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="lesson/[node]" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}
