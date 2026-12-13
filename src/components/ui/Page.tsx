import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTopInset } from '@/lib/useTopInset';
import { TAB_BAR_HEIGHT, TAB_FLOAT } from '@/theme/motion';
import { TopGlass } from './TopGlass';

type Props = {
  children: ReactNode;
  scrollY?: SharedValue<number>;
  scrollRef?: React.RefObject<Animated.ScrollView | null>;
  // Pinned above the blur. Give topExtra the height of the header so content starts below it.
  header?: ReactNode;
  topExtra?: number;
  tabs?: boolean;
};

export function Page({ children, scrollY, scrollRef, header, topExtra = 0, tabs = true }: Props) {
  const insets = useSafeAreaInsets();
  const topInset = useTopInset();
  const onScroll = useAnimatedScrollHandler((e) => {
    if (scrollY) scrollY.value = e.contentOffset.y;
  });
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        ref={scrollRef as never}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        decelerationRate="normal"
        contentContainerStyle={{
          paddingTop: topInset + 8 + topExtra,
          paddingBottom: (tabs ? TAB_BAR_HEIGHT + TAB_FLOAT : 0) + insets.bottom + 40,
          paddingHorizontal: 16,
          alignItems: 'center',
        }}
      >
        <View style={{ width: '100%', maxWidth: 560, gap: 16 }}>{children}</View>
      </Animated.ScrollView>
      <TopGlass height={topInset + topExtra + 34} />
      {header ? (
        <View pointerEvents="box-none" style={[styles.fixed, { top: topInset }]}>
          <View pointerEvents="box-none" style={styles.inner}>
            {header}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fixed: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 9 },
  inner: { width: '100%', maxWidth: 560, paddingHorizontal: 16 },
});
