import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Space reserved above content so it clears the status bar, notch or camera pill.
// The minimum covers browsers that report no safe area.
export function useTopInset(): number {
  const { top } = useSafeAreaInsets();
  return Math.max(top, 34) + 14;
}
