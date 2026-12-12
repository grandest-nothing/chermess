import { Tabs } from 'expo-router';
import { TabBar } from '@/components/nav/TabBar';
import { colors } from '@/theme/colors';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="puzzles" />
      <Tabs.Screen name="learn" />
      <Tabs.Screen name="scoreboard" />
    </Tabs>
  );
}
