import { Easing } from 'react-native-reanimated';

export const TAB_BAR_HEIGHT = 64;
export const TAB_FLOAT = 14;

export const motion = {
  enter: { duration: 340, easing: Easing.out(Easing.cubic) },
  quick: { duration: 160, easing: Easing.out(Easing.quad) },
  slide: { damping: 34, stiffness: 300, mass: 0.9, overshootClamping: true },
  stagger: 60,
};
