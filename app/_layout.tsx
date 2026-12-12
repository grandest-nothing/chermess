import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme/colors';

export default function RootLayout() {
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
