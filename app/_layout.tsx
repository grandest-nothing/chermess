import { Rakkas_400Regular, useFonts } from '@expo-google-fonts/rakkas';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { applyDefaultFont } from '@/lib/font';
import { colors } from '@/theme/colors';

applyDefaultFont();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Rakkas_400Regular });
  if (!loaded && !error) return null;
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
      </Stack>
    </>
  );
}
